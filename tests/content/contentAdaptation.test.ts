import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {
  inspectEntityAdaptation,
  mergeAdaptedSections,
  applyAdaptedContent,
  syncFingerprintOnly,
  auditAdaptationStatus,
} from '../../src/engine/content/adaptationEngine.ts';
import {
  readContentRecord,
  writeContentRecord,
  StoredContentRecord,
} from '../../src/engine/content/recordWriter.ts';
import { EntityContent } from '../../types/content/index.ts';

describe('CIS Content Adaptation Engine (Prompt 8)', () => {
  // Use existing freelance-hourly-rate-calculator production record as authoritative fixture
  const fixtureKey = 'content/tools/calculator/freelance-hourly-rate-calculator.json';
  const existingRecord = readContentRecord(fixtureKey);

  it('reads the existing production record fixture cleanly', () => {
    expect(existingRecord).not.toBeNull();
    expect(existingRecord?.provenance.entityId).toBe('freelance-hourly-rate-calculator');
    expect(existingRecord?.provenance.isDevelopmentMock).toBe(false);
  });

  describe('Section Merging & Frozen Content Protection', () => {
    it('updates only the allowed affected sections and preserves all other sections verbatim', () => {
      const baseline = existingRecord!.content as any;
      const originalOverview = JSON.parse(JSON.stringify(baseline.overview));
      const originalAtAGlance = JSON.parse(JSON.stringify(baseline.atAGlance));
      const originalFaqs = JSON.parse(JSON.stringify(baseline.faqs));

      const proposedUpdates: Partial<EntityContent> = {
        // Unsolicited modifications to frozen sections (should be REJECTED/DROPPED)
        overview: {
          whatItDoes: 'Hacked overview description',
          whoShouldUseIt: 'Nobody',
          whenToUseIt: 'Never',
          whyItIsUseful: 'Not useful',
        },
        atAGlance: {
          categoryLabel: 'Hacked Label',
          bestFor: 'Hacked',
          privacy: 'Hacked',
          timeRequired: '10 hours',
          cost: '$1000',
          lastUpdated: '2099',
        },
        // Legitimate affected section update matching CalculatorWorkedExample schema
        workedExample: {
          title: 'Adapted Scenario: Senior DevOps Consultant in NYC',
          scenarioDescription: 'A software engineer transitioning to DevOps consulting in New York City.',
          inputs: [
            { name: 'targetSalary', label: 'Target Annual Take-Home', sampleValue: 160000, unit: 'USD' },
            { name: 'expenses', label: 'Annual Overhead Expenses', sampleValue: 15000, unit: 'USD' },
            { name: 'taxRate', label: 'Tax Buffer', sampleValue: 30, unit: '%' },
            { name: 'vacationWeeks', label: 'Vacation Weeks', sampleValue: 4, unit: 'weeks' },
            { name: 'workHoursPerWeek', label: 'Hours Per Week', sampleValue: 40, unit: 'hours' },
            { name: 'unbillablePercent', label: 'Unbillable Admin', sampleValue: 20, unit: '%' },
          ],
          steps: [
            {
              stepIndex: 1,
              label: 'Calculate Required Gross Revenue',
              calculation: 'Gross = 15,000 + (160,000 / (1 - 0.30))',
              result: '$243,571.43',
            },
            {
              stepIndex: 2,
              label: 'Calculate Annual Billable Hours',
              calculation: '(52 - 4) * 40 * (1 - 0.20)',
              result: '1,536 hours',
            },
            {
              stepIndex: 3,
              label: 'Calculate Minimum Hourly Rate',
              calculation: '$243,571.43 / 1,536 hours',
              result: '$158.58 / hour',
            },
          ],
          finalResult: {
            label: 'Recommended Minimum Rate',
            value: '$158.58 / hour',
          },
          interpretation: 'Ensures adequate cash flow with updated expense models.',
        },
      } as any;

      // Merge only allowing 'workedExample'
      const merged = mergeAdaptedSections(baseline, proposedUpdates, ['workedExample']) as any;

      // 1. Worked example MUST be updated
      expect(merged.workedExample.title).toBe(
        'Adapted Scenario: Senior DevOps Consultant in NYC'
      );
      expect(merged.workedExample.finalResult.value).toBe(
        '$158.58 / hour'
      );

      // 2. Overview, AtAGlance, and FAQs MUST be 100% preserved verbatim
      expect(merged.overview).toEqual(originalOverview);
      expect(merged.atAGlance).toEqual(originalAtAGlance);
      expect(merged.faqs).toEqual(originalFaqs);

      // 3. Identity and classification fields MUST remain untouched
      expect(merged.id).toBe(baseline.id);
      expect(merged.name).toBe(baseline.name);
      expect(merged.contentType).toBe('calculator');
    });

    it('supports granular nested sub-section updates (e.g. formula.equationText)', () => {
      const baseline = existingRecord!.content as any;
      const originalLatex = baseline.formula.latexExpression;
      const originalVariables = [...baseline.formula.variables];

      const proposedUpdates: Partial<EntityContent> = {
        formula: {
          ...baseline.formula,
          equationText: 'GrossRevenueNeeded = Overhead + [TargetSalary / (1 - TaxRate)]',
          latexExpression: 'Hacked latex that should be ignored',
        },
      } as any;

      const merged = mergeAdaptedSections(baseline, proposedUpdates, [
        'formula.equationText',
      ]) as any;

      expect(merged.formula.equationText).toBe(
        'GrossRevenueNeeded = Overhead + [TargetSalary / (1 - TaxRate)]'
      );
      // latexExpression must remain original because only formula.equationText was allowed
      expect(merged.formula.latexExpression).toBe(originalLatex);
      expect(merged.formula.variables).toEqual(originalVariables);
    });

    it('strictly protects immutable identity fields even if included in updates', () => {
      const baseline = existingRecord!.content;
      const updates = {
        id: 'corrupted-id',
        contentType: 'cognitive_game' as any,
        recordKey: 'hacked/path.json',
      };

      const merged = mergeAdaptedSections(baseline, updates, ['id', 'contentType']);
      expect(merged.id).toBe(baseline.id);
      expect(merged.contentType).toBe(baseline.contentType);
      expect(merged.recordKey).toBe(baseline.recordKey);
    });
  });

  describe('Adaptation Application & Validation in Isolated Workspace', () => {
    let tempDir: string;

    beforeEach(() => {
      tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'qf-adapt-test-'));
      // Copy production record to temp workspace
      const targetDir = path.join(tempDir, 'content', 'tools', 'calculator');
      fs.mkdirSync(targetDir, { recursive: true });
      // The isolated workspace tests the adaptation logic from a clean provenance: the real record accumulates history entries
      // (fingerprint syncs, adaptations) over time, and these assertions must not depend on how many it already has.
      const clean = JSON.parse(JSON.stringify(existingRecord));
      if (clean.provenance) clean.provenance.adaptationHistory = [];
      fs.writeFileSync(
        path.join(tempDir, fixtureKey),
        JSON.stringify(clean, null, 2),
        'utf8'
      );
    });

    afterEach(() => {
      if (fs.existsSync(tempDir)) {
        fs.rmSync(tempDir, { recursive: true, force: true });
      }
    });

    it('successfully applies a valid adaptation and records provenance and history', () => {
      const adaptedPayload: Partial<EntityContent> = {
        workedExample: {
          title: 'Adapted Scenario: Fractional CFO Consulting Rate',
          scenarioDescription: 'A seasoned finance executive launching an independent fractional CFO practice.',
          inputs: [
            { name: 'targetSalary', label: 'Target Salary', sampleValue: 180000, unit: 'USD' },
            { name: 'expenses', label: 'Annual Overhead', sampleValue: 20000, unit: 'USD' },
            { name: 'taxRate', label: 'Tax Buffer', sampleValue: 30, unit: '%' },
            { name: 'vacationWeeks', label: 'Vacation', sampleValue: 4, unit: 'weeks' },
            { name: 'workHoursPerWeek', label: 'Work Hours', sampleValue: 35, unit: 'hrs / week' },
            { name: 'unbillablePercent', label: 'Admin Overhead', sampleValue: 25, unit: '%' },
          ],
          steps: [
            {
              stepIndex: 1,
              label: 'Calculate billable weeks and hours per year',
              calculation: '(52 - 4) * 35 * (1 - 0.25)',
              result: '1,260 billable hours',
            },
            {
              stepIndex: 2,
              label: 'Calculate gross business revenue required',
              calculation: '20,000 + (180,000 / (1 - 0.30))',
              result: '$277,143',
            },
            {
              stepIndex: 3,
              label: 'Calculate required hourly rate',
              calculation: '$277,143 / 1,260',
              result: '$219.95 / hour',
            },
          ],
          finalResult: {
            label: 'Recommended Minimum Rate',
            value: '$220.00 / hour',
          },
          interpretation: 'Provides required business reserves for self-employment.',
        },
      } as any;

      const result = applyAdaptedContent(
        'freelance-hourly-rate-calculator',
        adaptedPayload,
        {
          baseDir: tempDir,
          allowOverwrite: true,
          forceAffectedSections: ['workedExample'],
          adaptationReason: 'Updated worked example to feature Fractional CFO scenario.',
          sectionEvidences: [
            {
              sectionPath: 'workedExample',
              changedSourceFile: 'src/utils/calculators/freelanceRate.ts',
              implementationChange: 'Refined billable rate calculation benchmarks',
              adaptationReason: 'Clarified worked example steps',
              adaptedAt: new Date().toISOString(),
            },
          ],
        }
      );

      expect(result.success).toBe(true);
      expect(result.adaptedSections).toContain('workedExample');
      expect(result.preservedSections).toContain('overview');
      expect(result.preservedSections).toContain('formula');

      // Verify on-disk file
      const diskRecord = readContentRecord(fixtureKey, tempDir);
      expect(diskRecord).not.toBeNull();
      expect(diskRecord?.content.workedExample.title).toBe(
        'Adapted Scenario: Fractional CFO Consulting Rate'
      );
      // Preserved section check
      expect(diskRecord?.content.overview.whatItDoes).toBe(
        existingRecord?.content.overview.whatItDoes
      );

      // Provenance check
      expect(diskRecord?.provenance.lastAdaptedAt).toBeDefined();
      expect(diskRecord?.provenance.adaptationHistory).toHaveLength(1);
      expect(diskRecord?.provenance.adaptationHistory?.[0].adaptedSections).toContain(
        'workedExample'
      );
      expect(diskRecord?.provenance.adaptationHistory?.[0].overallReason).toBe(
        'Updated worked example to feature Fractional CFO scenario.'
      );
      expect(
        diskRecord?.provenance.adaptationHistory?.[0].sectionEvidences?.[0]
          .changedSourceFile
      ).toBe('src/utils/calculators/freelanceRate.ts');
    });

    it('rejects invalid adaptations and preserves existing on-disk record unchanged', () => {
      const invalidPayload = {
        workedExample: {
          title: 'Broken Example',
          scenarioDescription: 'Missing required fields',
          inputs: [], // Empty inputs (schema violation)
          steps: [], // Empty steps (schema violation)
          finalResult: { label: '', value: '' },
          interpretation: '',
        },
      } as any;

      expect(() => {
        applyAdaptedContent('freelance-hourly-rate-calculator', invalidPayload, {
          baseDir: tempDir,
          allowOverwrite: true,
          forceAffectedSections: ['workedExample'],
        });
      }).toThrow(/Schema validation failed after merge/);

      // Verify on-disk record was NOT corrupted
      const diskRecord = readContentRecord(fixtureKey, tempDir);
      expect(diskRecord?.content.workedExample.scenarioTitle).toBe(
        existingRecord?.content.workedExample.scenarioTitle
      );
    });

    it('prevents mock development adaptations from overwriting production records', () => {
      const mockPayload = {
        workedExample: existingRecord!.content.workedExample,
      };

      expect(() => {
        applyAdaptedContent('freelance-hourly-rate-calculator', mockPayload, {
          baseDir: tempDir,
          allowOverwrite: true,
          isMock: true, // Prohibited on production record
          forceAffectedSections: ['workedExample'],
        });
      }).toThrow(/PROHIBITED OPERATION/);
    });

    it('synchronizes source fingerprints without modifying content for cosmetic changes', () => {
      const syncResult = syncFingerprintOnly('freelance-hourly-rate-calculator', {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      expect(syncResult.success).toBe(true);

      const diskRecord = readContentRecord(fixtureKey, tempDir);
      expect(diskRecord?.content).toEqual(existingRecord?.content);
      expect(diskRecord?.provenance.lastAdaptedAt).toBeDefined();
      expect(diskRecord?.provenance.adaptationHistory?.[0].overallReason).toContain(
        'non-impacting/cosmetic changes detected'
      );
      expect(diskRecord?.provenance.adaptationHistory?.[0].adaptedSections).toHaveLength(0);
    });
  });

  describe('Task Preparation & Inspection', () => {
    it('prepares an accurate adaptation inspection for freelance-hourly-rate-calculator', () => {
      const task = inspectEntityAdaptation('freelance-hourly-rate-calculator');
      expect(task.entityId).toBe('freelance-hourly-rate-calculator');
      expect(task.entityKind).toBe('tool');
      expect(task.contentType).toBe('calculator');
      expect(task.adaptationState).toBe('up_to_date');
      expect(task.preservedSections.length).toBeGreaterThanOrEqual(10);
      expect(task.brief.systemInstructions).toContain('PRESERVE UNAFFECTED SECTIONS EXACTLY');
      expect(task.brief.userPrompt).toContain('QUICKFORMA CIS ADAPTATION TASK');
    });

    it('throws when attempting to adapt an entity with no existing record', () => {
      expect(() => {
        inspectEntityAdaptation('non-existent-tool');
      }).toThrow();
    });
  });

  describe('Catalog-Wide Adaptation Status', () => {
    it('audits adaptation status across all 543 entities accurately', () => {
      const audit = auditAdaptationStatus();
      expect(audit.totalEntities).toBe(543);
      expect(audit.upToDateCount + audit.noRecordCount).toBe(543);
      expect(audit.upToDateCount).toBeGreaterThanOrEqual(64);
      expect(audit.adaptationRequiredCount).toBe(0);
      expect(audit.reviewRequiredCount).toBe(0);
      expect(audit.fingerprintUpdateOnlyCount).toBe(0);
      expect(audit.summary).toContain(`Up-To-Date: ${audit.upToDateCount}`);
    });
  });
});
