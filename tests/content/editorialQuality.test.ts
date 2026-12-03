import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import {
  runDeterministicChecks,
  evaluateEntityQuality,
  prepareRevisionTask,
  applyRevision,
  setEditorialStatus,
  auditEditorialQuality,
} from '../../src/engine/content/editorialEvaluator.ts';
import { readContentRecord, writeContentRecord } from '../../src/engine/content/recordWriter.ts';
import { getEntityRegistration } from '../../src/data/content/entityRegistry.ts';

describe('QuickForma CIS — Editorial Quality & Review System (Prompt 9)', () => {
  let tempDir: string;
  const projectRoot = process.cwd();

  beforeEach(() => {
    tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'cis-quality-test-'));
    // Copy existing production content into tempDir
    const srcContent = path.join(projectRoot, 'content');
    const dstContent = path.join(tempDir, 'content');
    if (fs.existsSync(srcContent)) {
      fs.cpSync(srcContent, dstContent, { recursive: true });
    }
  });

  afterEach(() => {
    fs.rmSync(tempDir, { recursive: true, force: true });
  });

  describe('1. Deterministic Quality Rules & Gate Evaluations', () => {
    it('evaluates all 4 representative production records and achieves 100% pass rate', () => {
      const representativeIds = [
        'freelance-hourly-rate-calculator',
        'nda-template-generator',
        'json-formatter-validator',
        'stroop-challenge',
      ];

      for (const id of representativeIds) {
        const report = evaluateEntityQuality(id, { baseDir: tempDir });
        expect(report.overallScore).toBe(100);
        expect(report.passedDeterministicChecks).toBe(true);
        expect(report.editorialStatus).toBe('ready_for_editorial_review');
        expect(report.sectionsRequiringRevision).toHaveLength(0);
        expect(report.sectionsRequiringHumanReview).toHaveLength(0);

        // Every individual deterministic check must pass
        for (const check of report.deterministicChecks) {
          expect(check.passed).toBe(true);
        }
      }
    });

    it('detects placeholder residue and transitions status to needs_revision', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      // Inject placeholder residue
      const corruptedContent = JSON.parse(JSON.stringify(record.content));
      corruptedContent.summaryDirectAnswer = 'TODO: Insert answer here. Lorem ipsum dolor sit amet.';

      writeContentRecord(corruptedContent, record.provenance, {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      const report = evaluateEntityQuality('freelance-hourly-rate-calculator', { baseDir: tempDir });
      expect(report.passedDeterministicChecks).toBe(false);
      expect(report.overallScore).toBeLessThan(100);
      expect(report.editorialStatus).toBe('needs_revision');

      const placeholderCheck = report.deterministicChecks.find((c) => c.checkName === 'placeholder_scan');
      expect(placeholderCheck).toBeDefined();
      expect(placeholderCheck?.passed).toBe(false);
      expect(report.sectionsRequiringRevision).toContain('summaryDirectAnswer');
    });

    it('detects duplicate text across different sections', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const duplicatedContent = JSON.parse(JSON.stringify(record.content));
      const repeatedText = 'This exact paragraph is copied across multiple sections to test duplication detection algorithms.';
      duplicatedContent.overview.whatItDoes = repeatedText;
      duplicatedContent.overview.whyItIsUseful = repeatedText;

      writeContentRecord(duplicatedContent, record.provenance, {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      const report = evaluateEntityQuality('freelance-hourly-rate-calculator', { baseDir: tempDir });
      const dupCheck = report.deterministicChecks.find((c) => c.checkName === 'duplication_check');
      expect(dupCheck).toBeDefined();
      expect(dupCheck?.passed).toBe(false);
      expect(report.sectionsRequiringRevision).toContain('overview');
    });

    it('flags SEO metadata bounds violations', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const shortSeoContent = JSON.parse(JSON.stringify(record.content));
      shortSeoContent.seo.title = 'Short'; // < 15 chars
      shortSeoContent.seo.description = 'Too brief.'; // < 45 chars

      writeContentRecord(shortSeoContent, record.provenance, {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      const report = evaluateEntityQuality('freelance-hourly-rate-calculator', { baseDir: tempDir });
      const seoCheck = report.deterministicChecks.find((c) => c.checkName === 'seo_metadata_bounds');
      expect(seoCheck).toBeDefined();
      expect(seoCheck?.passed).toBe(false);
      expect(report.sectionsRequiringRevision).toContain('seo');
    });

    it('flags insufficient FAQs and shallow answers', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const shallowFaqContent = JSON.parse(JSON.stringify(record.content));
      shallowFaqContent.faqs = [
        { question: 'What is a freelance rate?', directAnswer: 'Too short.' }, // < 25 chars
        { question: 'How is rate calculated?', directAnswer: 'Another short answer.' },
        { question: 'When do I raise my rate?', directAnswer: 'Brief reply.' },
      ];

      writeContentRecord(shallowFaqContent, record.provenance, {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      const report = evaluateEntityQuality('freelance-hourly-rate-calculator', { baseDir: tempDir });
      const faqCheck = report.deterministicChecks.find((c) => c.checkName === 'faqs_completeness');
      expect(faqCheck).toBeDefined();
      expect(faqCheck?.passed).toBe(false);
      expect(report.sectionsRequiringRevision).toContain('faqs');
    });
  });

  describe('2. High-Stakes Assertions & Human Review Detection', () => {
    it('detects ungrounded high-stakes assertions and transitions status to needs_human_review', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const highStakesContent = JSON.parse(JSON.stringify(record.content));
      highStakesContent.overview.whyItIsUseful =
        'Using this calculator guarantees IRS approval and guarantees investment return for all your freelance deductions.';

      writeContentRecord(highStakesContent, record.provenance, {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      const report = evaluateEntityQuality('freelance-hourly-rate-calculator', { baseDir: tempDir });
      expect(report.editorialStatus).toBe('needs_human_review');
      expect(report.sectionsRequiringHumanReview.length).toBeGreaterThan(0);
      expect(report.unsupportedClaims.length).toBeGreaterThan(0);

      const criticalFinding = report.agentFindings.find((f) => f.requiresHumanReview);
      expect(criticalFinding).toBeDefined();
      expect(criticalFinding?.severity).toBe('critical');
    });
  });

  describe('3. Editorial Status Transition Guardrails', () => {
    it('blocks setting approved_for_publishing when a record does not exist', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const filePath = path.join(tempDir, reg.recordKey);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
      expect(() => {
        setEditorialStatus('freelance-hourly-rate-calculator', 'approved_for_publishing', { baseDir: tempDir });
      }).toThrow(/does not exist on disk/);
    });

    it('blocks setting approved_for_publishing when deterministic checks fail', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const invalidContent = JSON.parse(JSON.stringify(record.content));
      invalidContent.summaryDirectAnswer = 'TODO: Placeholder text here.';
      writeContentRecord(invalidContent, record.provenance, { baseDir: tempDir, allowOverwrite: true });

      expect(() => {
        setEditorialStatus('freelance-hourly-rate-calculator', 'approved_for_publishing', {
          baseDir: tempDir,
        });
      }).toThrow(/TRANSITION PROHIBITED.*Deterministic quality gates failed/);
    });

    it('blocks setting approved_for_publishing when unresolved human review flags exist', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const claimContent = JSON.parse(JSON.stringify(record.content));
      claimContent.overview.whyItIsUseful =
        'Using this tool guarantees IRS approval on every audit.';
      writeContentRecord(claimContent, record.provenance, { baseDir: tempDir, allowOverwrite: true });

      expect(() => {
        setEditorialStatus('freelance-hourly-rate-calculator', 'approved_for_publishing', {
          baseDir: tempDir,
        });
      }).toThrow(/TRANSITION PROHIBITED/);
    });

    it('successfully updates to approved_for_publishing when quality gate is 100% satisfied', () => {
      const report = setEditorialStatus('freelance-hourly-rate-calculator', 'approved_for_publishing', {
        baseDir: tempDir,
        reviewer: 'Lead Editorial Director',
        notes: 'Quality gate verified 100% compliant. Approved.',
      });

      expect(report.editorialStatus).toBe('approved_for_publishing');
      expect(report.overallScore).toBe(100);

      // Verify persistence on disk
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const saved = readContentRecord(reg.recordKey, tempDir)!;
      expect(saved.provenance.editorialReview?.status).toBe('approved_for_publishing');
      expect(saved.provenance.editorialReview?.reviewer).toBe('Lead Editorial Director');
    });
  });

  describe('4. Controlled Surgical Revision Workflow', () => {
    it('prepares a revision task brief listing only failing sections and freezing passing ones', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      const flawedContent = JSON.parse(JSON.stringify(record.content));
      flawedContent.summaryDirectAnswer = 'TODO: fill in answer.';
      writeContentRecord(flawedContent, record.provenance, { baseDir: tempDir, allowOverwrite: true });

      const task = prepareRevisionTask('freelance-hourly-rate-calculator', { baseDir: tempDir });
      expect(task.currentStatus).toBe('needs_revision');
      expect(task.failingSections).toContain('summaryDirectAnswer');
      expect(task.preservedSections).toContain('workedExample');
      expect(task.preservedSections).toContain('formula');
      expect(task.brief.userPrompt).toContain('summaryDirectAnswer');
      expect(task.brief.systemInstructions).toContain('REVISE ONLY FAILING SECTIONS');
    });

    it('applies revision surgically: repairs failing section while freezing unaffected sections', () => {
      const reg = getEntityRegistration('freelance-hourly-rate-calculator')!;
      const record = readContentRecord(reg.recordKey, tempDir)!;

      // 1. Introduce defect
      const flawedContent = JSON.parse(JSON.stringify(record.content));
      flawedContent.summaryDirectAnswer = 'TODO: placeholder text.';
      writeContentRecord(flawedContent, record.provenance, { baseDir: tempDir, allowOverwrite: true });

      const preReport = evaluateEntityQuality('freelance-hourly-rate-calculator', { baseDir: tempDir });
      expect(preReport.editorialStatus).toBe('needs_revision');

      // 2. Prepare surgical revision payload for only summaryDirectAnswer
      const revisedSummary =
        'A freelancer hourly rate should cover target net personal income, business operating expenses, self-employment taxes, and unbillable business development hours across billable annual capacity.';
      const revisionPayload = {
        summaryDirectAnswer: revisedSummary,
        // Attempt an unauthorized modification to workedExample
        workedExample: {
          title: 'HACKED TITLE THAT SHOULD BE DISCARDED',
        },
      };

      // 3. Apply revision
      const postReport = applyRevision('freelance-hourly-rate-calculator', revisionPayload, {
        baseDir: tempDir,
        allowOverwrite: true,
      });

      expect(postReport.overallScore).toBe(100);
      expect(postReport.editorialStatus).toBe('ready_for_editorial_review');

      // Verify the failing section was updated
      const updated = readContentRecord(reg.recordKey, tempDir)!;
      expect((updated.content as any).summaryDirectAnswer).toBe(revisedSummary);

      // Verify the frozen section was NOT overwritten by the unauthorized payload!
      expect((updated.content as any).workedExample.title).toBe(
        (record.content as any).workedExample.title
      );
      expect((updated.content as any).workedExample.title).not.toContain('HACKED');
    });
  });

  describe('5. Catalog-Wide Editorial Audit', () => {
    it('audits all 510 entities accurately across all editorial statuses', () => {
      const audit = auditEditorialQuality({ baseDir: tempDir });
      expect(audit.totalEntities).toBe(510);
      expect(audit.readyForEditorialReviewCount + audit.pendingGenerationCount).toBe(510);
      expect(audit.readyForEditorialReviewCount).toBeGreaterThanOrEqual(64);
      expect(audit.approvedForPublishingCount).toBe(0);
      expect(audit.needsRevisionCount).toBe(0);
      expect(audit.needsHumanReviewCount).toBe(0);
      expect(audit.criticalIssuesCount).toBe(0);
      expect(audit.entitiesRequiringAttention).toHaveLength(0);
      expect(audit.byStatus.pending_generation).toBe(audit.pendingGenerationCount);
      expect(audit.byStatus.ready_for_editorial_review).toBe(audit.readyForEditorialReviewCount);
    });
  });
});

