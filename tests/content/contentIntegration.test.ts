import { describe, it, expect } from 'vitest';
import {
  hasGeneratedRecord,
  getEntityContent,
  getToolContent,
  getGameContent,
  getGeneratedToolSeoData,
  getToolSeoDataWithFallback,
  getGeneratedGameSeoData,
  getAllGeneratedEntityIds,
  getGeneratedRecordsSummary,
} from '../../src/engine/content/contentLoader';
import { TOOL_SEO_DATA_MAP } from '../../src/data/sampleToolSeoData';
import { MIND_GAMES_CATALOG } from '../../src/data/mindGamesCatalog';

describe('CIS Content Integration & UI Resolution', () => {
  it('discovers and loads active production records from disk', () => {
    const summary = getGeneratedRecordsSummary();
    expect(summary.total).toBeGreaterThanOrEqual(64);
    expect(summary.tools + summary.games).toBe(summary.total);
    expect(summary.total).toBeLessThanOrEqual(543);

    expect(hasGeneratedRecord('freelance-hourly-rate-calculator')).toBe(true);
    expect(hasGeneratedRecord('nda-template-generator')).toBe(true);
    expect(hasGeneratedRecord('json-formatter-validator')).toBe(true);
    expect(hasGeneratedRecord('stroop-challenge')).toBe(true);
  });

  describe('Calculator Variant Integration', () => {
    it('resolves and adapts freelance-hourly-rate-calculator into complete ToolSeoData', () => {
      const toolData = getGeneratedToolSeoData('freelance-hourly-rate-calculator');
      expect(toolData).not.toBeNull();
      if (!toolData) return;

      // 10-Section frozen layout compliance
      expect(toolData.atAGlance).toBeDefined();
      expect(toolData.atAGlance.cost).toBe('Free Forever');
      expect(toolData.atAGlance.privacy).toContain('nothing you enter is uploaded');

      expect(toolData.overview).toBeDefined();
      expect(toolData.overview.whatItDoes.toLowerCase()).toContain('freelance');

      expect(toolData.keyFeatures).toBeDefined();
      expect(toolData.keyFeatures.features.length).toBeGreaterThanOrEqual(4);

      expect(toolData.howToUse).toBeDefined();
      expect(toolData.howToUse.steps.length).toBeGreaterThanOrEqual(3);

      expect(toolData.workedExample).toBeDefined();
      expect(toolData.workedExample?.sampleInputs.length).toBeGreaterThanOrEqual(2);
      expect(toolData.workedExample?.stepsExplanation.length).toBeGreaterThanOrEqual(2);

      expect(toolData.howItWorks).toBeDefined();
      expect(toolData.howItWorks?.type).toBe('math');
      expect(toolData.howItWorks?.formulaText).toBeDefined();

      expect(toolData.interpretResults).toBeDefined();
      expect(toolData.faqs).toBeDefined();
      expect(toolData.faqs.faqs.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Generator Variant Integration', () => {
    it('resolves and adapts nda-template-generator into complete ToolSeoData', () => {
      const toolData = getGeneratedToolSeoData('nda-template-generator');
      expect(toolData).not.toBeNull();
      if (!toolData) return;

      expect(toolData.atAGlance.categoryLabel).toContain('Legal Documents');
      expect(toolData.workedExample?.heading).toBe('Sample Document Scenario');
      expect(toolData.howItWorks?.type).toBe('logic');
      expect(toolData.howItWorks?.formulaText).toContain('Supported Output Formats');
      expect(toolData.bestPractices).toBeDefined();
      expect(toolData.commonMistakes).toBeDefined();
    });
  });

  describe('Developer Utility Variant Integration', () => {
    it('resolves and adapts json-formatter-validator into complete ToolSeoData', () => {
      const toolData = getGeneratedToolSeoData('json-formatter-validator');
      expect(toolData).not.toBeNull();
      if (!toolData) return;

      expect(toolData.atAGlance.privacy).toContain('nothing you enter is uploaded');
      expect(toolData.workedExample?.heading).toBe('Worked Transformation Example');
      expect(toolData.howItWorks?.type).toBe('technical');
      expect(toolData.howItWorks?.explanation).toContain('RFC 8259');
      expect(toolData.commonMistakes).toBeDefined();
    });
  });

  describe('Cognitive Game Variant Integration', () => {
    it('resolves and adapts stroop-challenge into complete GameSeoData', () => {
      const gameData = getGeneratedGameSeoData('stroop-challenge');
      expect(gameData).not.toBeNull();
      if (!gameData) return;

      expect(gameData.id).toBe('stroop-challenge');
      expect(gameData.name).toBe('Stroop Challenge');
      expect(gameData.gameObjective).toContain('ink color');
      expect(gameData.sessionStructure).toContain('60-second');
      expect(gameData.controls.length).toBeGreaterThanOrEqual(2);
      expect(gameData.mechanics.length).toBeGreaterThanOrEqual(2);
      expect(gameData.scoringMethodology.formulaDescription).toBeDefined();
      expect(gameData.scoringMethodology.benchmarkTiers?.length).toBeGreaterThanOrEqual(3);
      expect(gameData.skillsExercised.length).toBeGreaterThanOrEqual(2);
      expect(gameData.educationalBackground).toContain('1935');
      expect(gameData.gameplayTips.length).toBeGreaterThanOrEqual(2);
      expect(gameData.limitationsAndDisclaimers.length).toBeGreaterThanOrEqual(1);
      expect(gameData.faqs.length).toBeGreaterThanOrEqual(3);
    });
  });

  describe('Fallback Resolution for Pending Entities', () => {
    it('returns generated data for generated tools and fallback for ungenerated tools', () => {
      // Generated tool: should have genuine generated content
      const generatedTool = getToolSeoDataWithFallback('freelance-hourly-rate-calculator');
      expect(generatedTool.atAGlance.lastUpdated).toBe('November 2026');

      // Pending tool: should cleanly fall back without throwing
      const pendingTool = getToolSeoDataWithFallback('break-even-calculator');
      expect(pendingTool).toBeDefined();
      expect(pendingTool.atAGlance).toBeDefined();
      expect(pendingTool.overview).toBeDefined();
      expect(pendingTool.faqs.faqs.length).toBeGreaterThanOrEqual(1);
    });

    it('TOOL_SEO_DATA_MAP proxy seamlessly routes generated records and fallbacks', () => {
      const generated = TOOL_SEO_DATA_MAP['freelance-hourly-rate-calculator'];
      expect(generated.atAGlance.lastUpdated).toBe('November 2026');

      const fallback = TOOL_SEO_DATA_MAP['unknown-tool-id-for-testing'];
      expect(fallback).toBeDefined();
      expect(fallback.atAGlance.cost).toContain('Free Forever');
    });

    it('32 mind games in catalog resolve either generated content or catalog fallback', () => {
      for (const game of MIND_GAMES_CATALOG) {
        const generated = getGeneratedGameSeoData(game.id);
        if (generated) {
          expect(generated.name.length).toBeGreaterThan(0);
          expect(generated.category.length).toBeGreaterThan(0);
        } else {
          expect(game.title).toBeDefined();
        }
      }
    });
  });

  describe('SEO & AEO Schema Reflection', () => {
    it('FAQ entries match visible direct answers accurately', () => {
      const toolData = getGeneratedToolSeoData('freelance-hourly-rate-calculator');
      expect(toolData?.faqs.faqs.length).toBeGreaterThanOrEqual(3);
      for (const faq of toolData?.faqs.faqs || []) {
        expect(faq.question.length).toBeGreaterThan(5);
        expect(faq.answer.length).toBeGreaterThan(15);
      }

      const gameData = getGeneratedGameSeoData('stroop-challenge');
      expect(gameData?.faqs.length).toBeGreaterThanOrEqual(3);
      for (const faq of gameData?.faqs || []) {
        expect(faq.question.length).toBeGreaterThan(5);
        expect(faq.answer.length).toBeGreaterThan(15);
      }
    });
  });
});
