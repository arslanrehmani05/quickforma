import { describe, it, expect } from 'vitest';
import {
  classifySourceDiff,
  auditCatalogChanges,
  inspectComprehensiveChange,
  calculateSimilarity,
  stripCommentsAndWhitespace,
  stripStylingAndJSXAttrs,
} from '../../src/engine/content/changeDetector.ts';
import { TOOLS_CATALOG } from '../../src/data/toolsCatalog.ts';
import { MIND_GAMES_CATALOG } from '../../src/data/mindGamesCatalog.ts';
import { getAllEntityRegistrations } from '../../src/data/content/entityRegistry.ts';
import { readContentRecord } from '../../src/engine/content/recordWriter.ts';
import { ToolMetadata } from '../../types/index.ts';
import { MindGameMeta } from '../../types/mindExpanded.ts';

describe('CIS Change Detection & Semantic Classification', () => {
  describe('Semantic Diff Normalization & Helpers', () => {
    it('normalizes whitespace and comments cleanly', () => {
      const codeWithComments = `
        // Single line comment
        function test() {
          /* Multi line comment */
          return 42;
        }
      `;
      const codeWithoutComments = `function test() { return 42; }`;
      expect(stripCommentsAndWhitespace(codeWithComments)).toBe(
        stripCommentsAndWhitespace(codeWithoutComments)
      );
    });

    it('strips Tailwind classes and styling JSX attributes to isolate logic', () => {
      const styledCode = `<button className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl" onClick={handleClick}>Submit</button>`;
      const restyledCode = `<button className="p-2 bg-blue-500 text-slate-100 shadow-md" onClick={handleClick}>Submit</button>`;
      expect(stripStylingAndJSXAttrs(styledCode)).toBe(
        stripStylingAndJSXAttrs(restyledCode)
      );
    });

    it('calculates string similarity for rename detection', () => {
      expect(calculateSimilarity('freelance-rate-calculator', 'freelance-hourly-rate-calculator')).toBeGreaterThan(0.7);
      expect(calculateSimilarity('stroop-test', 'stroop-challenge')).toBeGreaterThan(0.4);
      expect(calculateSimilarity('json-formatter', 'freelance-rate')).toBeLessThan(0.3);
    });
  });

  describe('Change Classification Accuracy', () => {
    const baselineToolComponent = `
      import React, { useState } from 'react';
      export const SampleCalculator = () => {
        const [revenue, setRevenue] = useState(10000);
        const [expenses, setExpenses] = useState(4000);
        const netProfit = revenue - expenses;
        return (
          <div className="p-4 bg-white">
            <input type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
            <p>Net: {netProfit}</p>
          </div>
        );
      };
    `;

    it('classifies identical files as non_impacting with no_action', () => {
      const analysis = classifySourceDiff(
        'src/components/tools/SampleCalculator.tsx',
        baselineToolComponent,
        baselineToolComponent,
        'tool',
        'calculator'
      );
      expect(analysis.classification).toBe('non_impacting');
      expect(analysis.recommendedAction).toBe('no_action');
      expect(analysis.requiresHumanReview).toBe(false);
      expect(analysis.affectedSections.length).toBe(0);
    });

    it('classifies comment-only and whitespace-only changes as non_impacting', () => {
      const formattedCode = `
        import React, { useState } from 'react';
        // Updated internal engineering documentation
        export const SampleCalculator = () => {
          /* Refactored inline spacing */
          const [revenue, setRevenue] = useState(10000);
          const [expenses, setExpenses] = useState(4000);
          const netProfit = revenue - expenses;
          return (
            <div className="p-4 bg-white">
              <input type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
              <p>Net: {netProfit}</p>
            </div>
          );
        };
      `;
      const analysis = classifySourceDiff(
        'src/components/tools/SampleCalculator.tsx',
        baselineToolComponent,
        formattedCode,
        'tool',
        'calculator'
      );
      expect(analysis.classification).toBe('non_impacting');
      expect(analysis.details.formattingOnly).toBe(true);
      expect(analysis.recommendedAction).toBe('update_fingerprint_only');
      expect(analysis.requiresHumanReview).toBe(false);
      expect(analysis.affectedSections.length).toBe(0);
    });

    it('classifies Tailwind CSS styling updates as minor without triggering content regeneration', () => {
      const restyledCode = `
        import React, { useState } from 'react';
        export const SampleCalculator = () => {
          const [revenue, setRevenue] = useState(10000);
          const [expenses, setExpenses] = useState(4000);
          const netProfit = revenue - expenses;
          return (
            <div className="p-6 bg-slate-900 text-white rounded-3xl shadow-xl">
              <input type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
              <p>Net: {netProfit}</p>
            </div>
          );
        };
      `;
      const analysis = classifySourceDiff(
        'src/components/tools/SampleCalculator.tsx',
        baselineToolComponent,
        restyledCode,
        'tool',
        'calculator'
      );
      expect(analysis.classification).toBe('minor');
      expect(analysis.details.stylingOnly).toBe(true);
      expect(analysis.recommendedAction).toBe('update_fingerprint_only');
      expect(analysis.requiresHumanReview).toBe(false);
      expect(analysis.affectedSections.length).toBe(0);
    });

    it('classifies new input fields as material requiring review_and_regenerate', () => {
      const codeWithNewInput = `
        import React, { useState } from 'react';
        export const SampleCalculator = () => {
          const [revenue, setRevenue] = useState(10000);
          const [expenses, setExpenses] = useState(4000);
          const [taxRate, setTaxRate] = useState(15);
          const netProfit = (revenue - expenses);
          return (
            <div className="p-4 bg-white">
              <input type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
              <input type="number" value={taxRate} onChange={(e) => setTaxRate(Number(e.target.value))} />
              <p>Net: {netProfit}</p>
            </div>
          );
        };
      `;
      const analysis = classifySourceDiff(
        'src/components/tools/SampleCalculator.tsx',
        baselineToolComponent,
        codeWithNewInput,
        'tool',
        'calculator'
      );
      expect(analysis.classification).toBe('material');
      expect(analysis.details.inputsChanged).toBe(true);
      expect(analysis.recommendedAction).toBe('review_and_regenerate');
      expect(analysis.affectedSections).toContain('howToUse.steps');
      expect(analysis.affectedSections).toContain('howItWorks.variables');
    });

    it('classifies mathematical formula mutations as critical requiring regenerate_content', () => {
      const codeWithChangedFormula = `
        import React, { useState } from 'react';
        export const SampleCalculator = () => {
          const [revenue, setRevenue] = useState(10000);
          const [expenses, setExpenses] = useState(4000);
          // Formula changed to apply margin multiplier
          const netProfit = Math.round((revenue - expenses) * 0.85);
          return (
            <div className="p-4 bg-white">
              <input type="number" value={revenue} onChange={(e) => setRevenue(Number(e.target.value))} />
              <p>Net: {netProfit}</p>
            </div>
          );
        };
      `;
      const analysis = classifySourceDiff(
        'src/components/tools/SampleCalculator.tsx',
        baselineToolComponent,
        codeWithChangedFormula,
        'tool',
        'calculator'
      );
      expect(analysis.classification).toBe('critical');
      expect(analysis.details.formulasChanged).toBe(true);
      expect(analysis.requiresHumanReview).toBe(true);
      expect(analysis.recommendedAction).toBe('regenerate_content');
      expect(analysis.affectedSections).toContain('howItWorks.formula');
      expect(analysis.affectedSections).toContain('workedExample.stepsExplanation');
    });

    it('classifies any calculation utility file modification as critical', () => {
      const oldUtility = `export function calc(a: number): number { return a * 2; }`;
      const newUtility = `export function calc(a: number): number { return a * 2.5; }`;
      const analysis = classifySourceDiff(
        'src/utils/calculators/sampleUtility.ts',
        oldUtility,
        newUtility,
        'tool',
        'calculator',
        'secondary_utility'
      );
      expect(analysis.classification).toBe('critical');
      expect(analysis.recommendedAction).toBe('regenerate_content');
      expect(analysis.requiresHumanReview).toBe(true);
      expect(analysis.reasons[0]).toContain('calculation engine utility file');
    });

    it('classifies game scoring and mechanics mutations as critical', () => {
      const oldGameCode = `
        const handleAnswer = () => {
          score += 100;
          timeLeft = 60;
        };
      `;
      const newGameCode = `
        const handleAnswer = () => {
          score += 150;
          streak += 1;
          timeLeft = 45;
        };
      `;
      const analysis = classifySourceDiff(
        'src/components/mind/SampleGame.tsx',
        oldGameCode,
        newGameCode,
        'game',
        'cognitive_game'
      );
      expect(analysis.classification).toBe('critical');
      expect(analysis.details.gameplayChanged).toBe(true);
      expect(analysis.recommendedAction).toBe('regenerate_content');
      expect(analysis.affectedSections).toContain('scoringMethodology');
      expect(analysis.affectedSections).toContain('mechanics');
    });
  });

  describe('Catalog Change Detection Simulation', () => {
    it('detects newly added tools and cognitive games awaiting initial generation', () => {
      const simulatedTools: ToolMetadata[] = [
        ...TOOLS_CATALOG,
        {
          id: 'freelance-project-margin-calculator',
          name: 'Freelance Project Margin Calculator',
          category: 'finance',
          verticals: ['business'],
          status: 'stable',
          description: 'Calculate project margins and billing overhead.',
          author: 'QuickForma',
        },
      ];

      const simulatedGames: MindGameMeta[] = [
        ...MIND_GAMES_CATALOG,
        {
          id: 'visual-memory-span',
          title: 'Visual Memory Span',
          category: 'memory',
          badge: 'Memory Span',
          cognitiveSkill: 'Visual Working Memory Capacity',
          description: 'Memorize expanding matrix grids.',
          format: '60s Sprint',
          iconName: 'Grid',
        },
      ];

      const report = auditCatalogChanges({
        catalogs: {
          tools: simulatedTools,
          games: simulatedGames,
        },
      });

      expect(report.newEntities.length).toBe(2);
      const newTool = report.newEntities.find((e) => e.id === 'freelance-project-margin-calculator');
      expect(newTool).toBeDefined();
      expect(newTool?.entityKind).toBe('tool');
      expect(newTool?.inferredContentType).toBe('calculator');
      expect(newTool?.status).toBe('awaiting_initial_generation');
      expect(newTool?.action).toBe('register_and_generate');

      const newGame = report.newEntities.find((e) => e.id === 'visual-memory-span');
      expect(newGame).toBeDefined();
      expect(newGame?.entityKind).toBe('game');
      expect(newGame?.inferredContentType).toBe('cognitive_game');
    });

    it('detects removed entities and mandates content preservation', () => {
      // Remove one tool from live catalog
      const simulatedTools = TOOLS_CATALOG.filter((t) => t.id !== 'freelance-hourly-rate-calculator');
      const report = auditCatalogChanges({
        catalogs: { tools: simulatedTools, games: MIND_GAMES_CATALOG },
      });

      expect(report.removedEntities.length).toBe(1);
      const removed = report.removedEntities[0];
      expect(removed.id).toBe('freelance-hourly-rate-calculator');
      expect(removed.hasOnDiskRecord).toBe(true);
      expect(removed.action).toBe('preserve_content_do_not_delete');
    });

    it('detects renamed entities via slug similarity', () => {
      // Simulate renaming freelance-hourly-rate-calculator to freelance-rate-estimator
      const simulatedTools: ToolMetadata[] = [
        ...TOOLS_CATALOG.filter((t) => t.id !== 'freelance-hourly-rate-calculator'),
        {
          id: 'freelance-hourly-rate-estimator',
          name: 'Freelancer Hourly Rate Estimator',
          category: 'hr',
          verticals: ['business'],
          status: 'stable',
          description: 'Calculates target freelance hourly rates.',
          author: 'QuickForma',
        },
      ];

      const report = auditCatalogChanges({
        catalogs: { tools: simulatedTools, games: MIND_GAMES_CATALOG },
      });

      expect(report.renamedEntities.length).toBeGreaterThanOrEqual(1);
      const rename = report.renamedEntities.find(
        (r) => r.oldId === 'freelance-hourly-rate-calculator' && r.newId === 'freelance-hourly-rate-estimator'
      );
      expect(rename).toBeDefined();
      expect(rename?.confidence).toBeGreaterThan(0.7);
      expect(rename?.action).toBe('migrate_record_key_with_review');
    });
  });

  describe('Comprehensive Entity Inspection', () => {
    it('accurately reports status for existing up-to-date production records', () => {
      const report = inspectComprehensiveChange('freelance-hourly-rate-calculator');
      expect(report.hasRecord).toBe(true);
      expect(report.status).toBe('up_to_date');
      expect(report.overallClassification).toBe('non_impacting');
      expect(report.overallRecommendedAction).toBe('no_action');
      expect(report.requiresHumanReview).toBe(false);
      expect(report.affectedSections.length).toBe(0);
    });

    it('handles pending entities gracefully without crashing', () => {
      const allRegs = getAllEntityRegistrations();
      const pendingReg = allRegs.find((r) => !readContentRecord(r.recordKey));
      if (pendingReg) {
        const report = inspectComprehensiveChange(pendingReg.id);
        expect(report.hasRecord).toBe(false);
        expect(report.status).toBe('no_record');
        expect(report.summary).toContain('Awaiting initial generation');
      } else {
        const report = inspectComprehensiveChange('freelance-hourly-rate-calculator');
        expect(report.hasRecord).toBe(true);
        expect(report.status).toBe('up_to_date');
      }
    });
  });
});
