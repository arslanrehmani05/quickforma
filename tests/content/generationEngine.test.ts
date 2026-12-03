import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { collectGroundingContext } from '../../src/engine/content/contextCollector.ts';
import { buildGenerationBrief } from '../../src/engine/content/promptBuilder.ts';
import {
  prepareAgentTask,
  saveAgentGeneratedRecord,
  auditGenerationProgress,
  cleanJsonPayload,
  generateMockContent,
  ANTIGRAVITY_AGENT_MODEL,
} from '../../src/engine/content/agentBridge.ts';
import { writeContentRecord, readContentRecord } from '../../src/engine/content/recordWriter.ts';
import { generateContentForEntity } from '../../src/engine/content/generatorEngine.ts';
import { runBatchGeneration } from '../../src/engine/content/batchRunner.ts';
import { inspectSourceDrift, auditLibraryDrift } from '../../src/engine/content/changeDetector.ts';
import { validateEntityContent } from '../../src/types/content/validator.ts';
import { ENTITY_REGISTRY_LIST } from '../../src/data/content/entityRegistry.ts';

const TEST_DIR = path.join(process.cwd(), 'tests', 'fixtures', 'test-content-records');

describe('Antigravity Agent Content Intelligence System', () => {
  beforeEach(() => {
    fs.mkdirSync(TEST_DIR, { recursive: true });
  });

  afterEach(() => {
    if (fs.existsSync(TEST_DIR)) {
      fs.rmSync(TEST_DIR, { recursive: true, force: true });
    }
  });

  describe('Context Collector', () => {
    it('resolves primary component and secondary calculation utility for calculator', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      expect(context.entityId).toBe('freelance-hourly-rate-calculator');
      expect(context.contentType).toBe('calculator');
      expect(context.sources.length).toBe(2);
      expect(context.sources[0].filePath).toContain('FreelanceHourlyRateCalculator.tsx');
      expect(context.sources[0].fingerprintSha256).toMatch(/^[a-f0-9]{64}$/);
      expect(context.sources[1].filePath).toContain('freelanceRate.ts');
      expect(context.extractedInputs.length).toBeGreaterThan(0);
      expect(context.primaryComponentSource.length).toBeGreaterThan(500);
    });

    it('resolves component source for document generator', () => {
      const context = collectGroundingContext('nda-template-generator');
      expect(context.entityId).toBe('nda-template-generator');
      expect(context.contentType).toBe('generator');
      expect(context.sources[0].filePath).toContain('NdaTemplateGenerator.tsx');
    });

    it('resolves component source for developer utility', () => {
      const context = collectGroundingContext('json-formatter-validator');
      expect(context.entityId).toBe('json-formatter-validator');
      expect(context.contentType).toBe('developer_utility');
      expect(context.sources[0].filePath).toContain('JsonFormatterValidator.tsx');
    });

    it('resolves component source for cognitive game in Mind Suite', () => {
      const context = collectGroundingContext('stroop-challenge');
      expect(context.entityId).toBe('stroop-challenge');
      expect(context.entityKind).toBe('game');
      expect(context.contentType).toBe('cognitive_game');
      expect(context.sources[0].filePath).toContain('StroopGame.tsx');
    });

    it('throws clear error for unknown entity ID', () => {
      expect(() => collectGroundingContext('non-existent-tool-id')).toThrow(
        /not found in authoritative ENTITY_REGISTRY/
      );
    });
  });

  describe('Prompt Construction & Agent Task Preparation', () => {
    it('constructs a grounded brief enforcing zero-fabrication rules', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      const brief = buildGenerationBrief(context);

      expect(brief.systemPrompt).toContain('STRICT GROUNDING IN SOURCE CODE');
      expect(brief.systemPrompt).toContain('ZERO FABRICATION');
      expect(brief.userPrompt).toContain(context.entityId);
      expect(brief.userPrompt).toContain('FreelanceHourlyRateCalculator.tsx');
      expect(brief.userPrompt).toContain('REQUIRED JSON SCHEMA STRUCTURE');
      expect(brief.expectedContentType).toBe('calculator');
    });

    it('prepares complete agent task payload with context and brief', () => {
      const task = prepareAgentTask('freelance-hourly-rate-calculator');
      expect(task.entityId).toBe('freelance-hourly-rate-calculator');
      expect(task.context.sources.length).toBe(2);
      expect(task.brief.expectedContentType).toBe('calculator');
      expect(task.targetRecordKey).toContain('freelance-hourly-rate-calculator.json');
    });

    it('tailors schema requirements specifically for cognitive games', () => {
      const context = collectGroundingContext('stroop-challenge');
      const brief = buildGenerationBrief(context);

      expect(brief.systemPrompt).toContain('FOR COGNITIVE GAMES');
      expect(brief.systemPrompt).toContain('Never make clinical, medical, or unsubstantiated neuroscience claims');
      expect(brief.userPrompt).toContain('gameObjective');
      expect(brief.userPrompt).toContain('mechanics');
      expect(brief.userPrompt).toContain('controls');
      expect(brief.expectedContentType).toBe('cognitive_game');
    });
  });

  describe('Agent Bridge & Mock Generation', () => {
    it('strips markdown code fences from JSON strings', () => {
      const wrapped = '```json\n{"status": "ok"}\n```';
      expect(cleanJsonPayload(wrapped)).toBe('{"status": "ok"}');

      const bare = '{"status": "ok"}';
      expect(cleanJsonPayload(bare)).toBe('{"status": "ok"}');
    });

    it('mock engine generates 100% schema-compliant content for all 4 variants', () => {
      const entities = [
        'freelance-hourly-rate-calculator',
        'nda-template-generator',
        'json-formatter-validator',
        'stroop-challenge',
      ];

      for (const id of entities) {
        const context = collectGroundingContext(id);
        const brief = buildGenerationBrief(context);
        const mockContent = generateMockContent(context, brief);

        const validation = validateEntityContent(mockContent);
        expect(validation.valid).toBe(true);
        expect(validation.errors).toEqual([]);
      }
    });

    it('audits progress dashboard correctly across library', () => {
      const progress = auditGenerationProgress(TEST_DIR);
      expect(progress.totalEntities).toBe(543);
      expect(progress.completedProduction).toBe(0);
      expect(progress.pending).toBe(543);
      expect(progress.byKind.tools.total).toBe(511);
      expect(progress.byKind.games.total).toBe(32);
    });
  });

  describe('Record Writer & Atomic Storage', () => {
    it('writes valid record with complete provenance and source fingerprints', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      const brief = buildGenerationBrief(context);
      const mockContent = generateMockContent(context, brief);

      const result = writeContentRecord(
        mockContent,
        {
          model: ANTIGRAVITY_AGENT_MODEL,
          provider: 'antigravity_agent',
          sources: context.sources,
        },
        { baseDir: TEST_DIR }
      );

      expect(result.success).toBe(true);
      expect(fs.existsSync(result.filePath)).toBe(true);

      const loaded = readContentRecord(mockContent.recordKey, TEST_DIR);
      expect(loaded).toBeDefined();
      expect(loaded?.provenance.entityId).toBe(mockContent.id);
      expect(loaded?.provenance.provider).toBe('antigravity_agent');
      expect(loaded?.provenance.isDevelopmentMock).toBe(false);
      expect(loaded?.provenance.sourceFingerprints.length).toBe(2);
      expect(loaded?.content.id).toBe(mockContent.id);
    });

    it('enforces overwrite protection unless explicitly permitted', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      const brief = buildGenerationBrief(context);
      const mockContent = generateMockContent(context, brief);

      writeContentRecord(
        mockContent,
        { model: 'mock', provider: 'mock_agent', sources: context.sources },
        { baseDir: TEST_DIR }
      );

      expect(() => {
        writeContentRecord(
          mockContent,
          { model: 'mock', provider: 'mock_agent', sources: context.sources },
          { baseDir: TEST_DIR, allowOverwrite: false }
        );
      }).toThrow(/Content record already exists/);

      // Overwrite allowed
      const updated = writeContentRecord(
        mockContent,
        { model: 'mock', provider: 'mock_agent', sources: context.sources },
        { baseDir: TEST_DIR, allowOverwrite: true }
      );
      expect(updated.success).toBe(true);
    });

    it('rejects writing invalid records that fail schema validation', () => {
      const invalidContent = { id: 'test' } as any;
      expect(() => {
        writeContentRecord(
          invalidContent,
          { model: 'mock', provider: 'mock_agent', sources: [] },
          { baseDir: TEST_DIR }
        );
      }).toThrow(/Cannot write invalid content record/);
    });

    it('protects production Antigravity records from mock overwrite', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      const brief = buildGenerationBrief(context);
      const mockContent = generateMockContent(context, brief);

      // Write genuine production record
      writeContentRecord(
        mockContent,
        { model: ANTIGRAVITY_AGENT_MODEL, provider: 'antigravity_agent', sources: context.sources },
        { baseDir: TEST_DIR }
      );

      // Attempt mock overwrite must be rejected
      expect(() => {
        writeContentRecord(
          mockContent,
          { model: 'mock', provider: 'mock_agent', sources: context.sources },
          { baseDir: TEST_DIR, allowOverwrite: true }
        );
      }).toThrow(/PROHIBITED OPERATION/);
    });
  });

  describe('End-to-End Generation Engine Orchestrator', () => {
    it('executes generation, validation, and storage for calculator', async () => {
      const result = await generateContentForEntity('freelance-hourly-rate-calculator', {
        useMock: true,
        baseDir: TEST_DIR,
      });

      expect(result.success).toBe(true);
      expect(result.provider).toBe('mock_agent');
      expect(result.context.sources.length).toBe(2);
      expect(result.filePath).toBeDefined();
      expect(fs.existsSync(result.filePath!)).toBe(true);
    });

    it('executes generation, validation, and storage for cognitive game', async () => {
      const result = await generateContentForEntity('stroop-challenge', {
        useMock: true,
        baseDir: TEST_DIR,
      });

      expect(result.success).toBe(true);
      expect(result.entityKind).toBe('game');
      expect(result.contentType).toBe('cognitive_game');
      expect(result.content.name).toContain('Stroop');
      expect(fs.existsSync(result.filePath!)).toBe(true);
    });
  });

  describe('Zero-API Security & Browser Bundle Isolation', () => {
    it('verifies zero hardcoded API keys exist in the generation engine', () => {
      const engineFiles = [
        'src/engine/content/contextCollector.ts',
        'src/engine/content/promptBuilder.ts',
        'src/engine/content/agentBridge.ts',
        'src/engine/content/recordWriter.ts',
        'src/engine/content/generatorEngine.ts',
      ];

      for (const rel of engineFiles) {
        const content = fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
        expect(content).not.toMatch(/sk-ant-[a-zA-Z0-9_-]{20,}/);
        expect(content).not.toMatch(/AIzaSy[a-zA-Z0-9_-]{30,}/);
      }
    });

    it('verifies client browser entry points do not import generation engine', () => {
      // The browser entry points are the Astro pages and the React tool and game components they hydrate.
      const files = [
        path.join(process.cwd(), 'astro', 'pages', 'tools', '[id].astro'),
        path.join(process.cwd(), 'astro', 'pages', 'mind', '[game].astro'),
        ...fs.readdirSync(path.join(process.cwd(), 'src', 'components', 'tools')).map((f) => path.join(process.cwd(), 'src', 'components', 'tools', f)),
        ...fs.readdirSync(path.join(process.cwd(), 'src', 'components', 'mind')).map((f) => path.join(process.cwd(), 'src', 'components', 'mind', f)),
      ];
      for (const f of files) {
        const text = fs.readFileSync(f, 'utf8');
        expect(text, f).not.toContain('generatorEngine');
        expect(text, f).not.toContain('agentBridge');
        expect(text, f).not.toContain('promptBuilder');
      }
    });
  });

  describe('Full 543-Entity Implementation Coverage & Batch Runner', () => {
    it('successfully resolves implementation context for all 543 catalog entities (100% rate)', () => {
      expect(ENTITY_REGISTRY_LIST.length).toBe(543);

      let resolvedCount = 0;
      for (const entity of ENTITY_REGISTRY_LIST) {
        const ctx = collectGroundingContext(entity.id);
        expect(ctx.sources.length).toBeGreaterThanOrEqual(1);
        expect(ctx.primaryComponentSource.length).toBeGreaterThan(100);
        resolvedCount++;
      }
      expect(resolvedCount).toBe(543);
    });

    it('batch runner executes without any API keys or network requests', async () => {
      const progressEvents: number[] = [];

      const result = await runBatchGeneration({
        useMock: true,
        dryRun: true,
        allowOverwrite: true,
        baseDir: TEST_DIR,
        filterIds: ['freelance-hourly-rate-calculator', 'nda-template-generator'],
        onProgress: (p) => progressEvents.push(p.processed),
      });

      expect(result.total).toBe(2);
      expect(result.succeeded).toBe(2);
      expect(result.failed).toBe(0);
      expect(progressEvents.length).toBe(2);
    });
  });

  describe('Source Drift Detector', () => {
    it('reports no_record when content record has not been generated', () => {
      const report = inspectSourceDrift('freelance-hourly-rate-calculator', {
        baseDir: TEST_DIR,
      });

      expect(report.hasRecord).toBe(false);
      expect(report.isDrifted).toBe(false);
      expect(report.status).toBe('no_record');
      expect(report.summary).toContain('No content record exists');
    });

    it('reports up_to_date when source fingerprints match current implementation', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      const brief = buildGenerationBrief(context);
      const mockContent = generateMockContent(context, brief);

      writeContentRecord(
        mockContent,
        {
          model: ANTIGRAVITY_AGENT_MODEL,
          provider: 'antigravity_agent',
          sources: context.sources,
        },
        { baseDir: TEST_DIR }
      );

      const report = inspectSourceDrift('freelance-hourly-rate-calculator', {
        baseDir: TEST_DIR,
      });

      expect(report.hasRecord).toBe(true);
      expect(report.isDrifted).toBe(false);
      expect(report.status).toBe('up_to_date');
      expect(report.details.unchangedFiles.length).toBe(2);
      expect(report.details.modifiedFiles.length).toBe(0);
      expect(report.details.addedFiles.length).toBe(0);
    });

    it('detects drift when stored fingerprint differs from current implementation', () => {
      const context = collectGroundingContext('freelance-hourly-rate-calculator');
      const brief = buildGenerationBrief(context);
      const mockContent = generateMockContent(context, brief);

      // Artificially alter one of the fingerprints in stored sources
      const alteredSources = context.sources.map((s, idx) =>
        idx === 0
          ? { ...s, fingerprintSha256: '0000000000000000000000000000000000000000000000000000000000000000' }
          : s
      );

      writeContentRecord(
        mockContent,
        {
          model: ANTIGRAVITY_AGENT_MODEL,
          provider: 'antigravity_agent',
          sources: alteredSources,
        },
        { baseDir: TEST_DIR, allowOverwrite: true }
      );

      const report = inspectSourceDrift('freelance-hourly-rate-calculator', {
        baseDir: TEST_DIR,
      });

      expect(report.hasRecord).toBe(true);
      expect(report.isDrifted).toBe(true);
      expect(report.status).toBe('drift_detected');
      expect(report.details.modifiedFiles.length).toBe(1);
      expect(report.details.unchangedFiles.length).toBe(1);
      expect(report.summary).toContain('Implementation drift detected');
    });

    it('auditLibraryDrift runs across all entities accurately', () => {
      const audit = auditLibraryDrift({ baseDir: TEST_DIR });
      expect(audit.totalChecked).toBe(543);
      expect(audit.withoutRecord).toBe(543);
      expect(audit.withRecord).toBe(0);
      expect(audit.drifted).toBe(0);
    });
  });
});
