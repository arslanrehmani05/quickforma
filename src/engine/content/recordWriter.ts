import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { EntityContent } from '../../types/content/index.ts';
import { validateEntityContent } from '../../types/content/validator.ts';
import { SourceInventoryItem } from './contextCollector.ts';

export interface SectionAdaptationEvidence {
  sectionPath: string;
  changedSourceFile: string;
  implementationChange: string;
  adaptationReason: string;
  evidenceSnippet?: string;
  adaptedAt: string;
}

export interface AdaptationHistoryEntry {
  adaptedAt: string;
  model: string;
  provider: string;
  overallReason: string;
  modifiedFiles: string[];
  adaptedSections: string[];
  preservedSections: string[];
  reviewRequiredSections?: string[];
  sectionEvidences?: SectionAdaptationEvidence[];
}

export type EditorialStatus =
  | 'pending_generation'
  | 'generated'
  | 'needs_revision'
  | 'needs_human_review'
  | 'ready_for_editorial_review'
  | 'approved_for_publishing';

export interface EditorialReviewMetadata {
  status: EditorialStatus;
  reviewedAt: string;
  reviewer: string;
  deterministicScore: number;
  passedDeterministic: boolean;
  notes?: string;
  flags?: string[];
}

export interface RecordProvenance {
  schemaVersion: string;
  entityId: string;
  entityKind: string;
  contentType: string;
  generationId: string;
  recordKey: string;
  generatedAt: string;
  model: string;
  provider:
    | 'antigravity_agent'
    | 'mock_agent'
    | 'gemini_api'
    | 'anthropic_api'
    | 'mock_gemini_engine'
    | 'mock_claude_engine';
  isDevelopmentMock: boolean;
  validationStatus: 'valid' | 'invalid';
  sourceFingerprints: SourceInventoryItem[];
  lastAdaptedAt?: string;
  adaptationHistory?: AdaptationHistoryEntry[];
  editorialReview?: EditorialReviewMetadata;
}

export interface StoredContentRecord {
  provenance: RecordProvenance;
  content: EntityContent;
}

export interface WriteRecordOptions {
  allowOverwrite?: boolean;
  baseDir?: string;
}

export interface WriteRecordResult {
  success: boolean;
  filePath: string;
  recordKey: string;
  provenance: RecordProvenance;
}

/**
 * Atomically writes an individual content record to disk with validation,
 * provenance tracking, and strict protection against mock contamination of production records.
 */
export function writeContentRecord(
  content: EntityContent,
  metadata: {
    model: string;
    provider:
      | 'antigravity_agent'
      | 'mock_agent'
      | 'gemini_api'
      | 'anthropic_api'
      | 'mock_gemini_engine'
      | 'mock_claude_engine';
    sources: SourceInventoryItem[];
    lastAdaptedAt?: string;
    adaptationHistory?: AdaptationHistoryEntry[];
    editorialReview?: EditorialReviewMetadata;
  },
  options?: WriteRecordOptions
): WriteRecordResult {
  // 1. Strict validation check
  const validation = validateEntityContent(content);
  if (!validation.valid) {
    throw new Error(
      `Cannot write invalid content record for '${content.id}':\n${validation.errors.join('\n')}`
    );
  }

  const baseDir = options?.baseDir || process.cwd();
  const targetRelativePath = content.recordKey; // e.g. "content/tools/calculator/freelance-hourly-rate-calculator.json"
  const targetAbsolutePath = path.join(baseDir, targetRelativePath);

  const isDevelopmentMock =
    metadata.provider === 'mock_agent' ||
    metadata.provider === 'mock_gemini_engine' ||
    metadata.provider === 'mock_claude_engine';

  let existingRecord: StoredContentRecord | null = null;

  // 2. Overwrite protection and mock isolation
  if (fs.existsSync(targetAbsolutePath)) {
    existingRecord = readContentRecord(targetRelativePath, baseDir);
    if (existingRecord && !existingRecord.provenance.isDevelopmentMock && isDevelopmentMock) {
      throw new Error(
        `PROHIBITED OPERATION: Cannot overwrite production generated record '${content.id}' with mock development data.`
      );
    }
    if (!options?.allowOverwrite) {
      throw new Error(
        `Content record already exists at '${targetRelativePath}'. Pass allowOverwrite: true to update.`
      );
    }
  }

  // Preserve initial generatedAt timestamp if this is an adaptation/update
  const initialGeneratedAt = existingRecord?.provenance.generatedAt || new Date().toISOString();

  // Combine previous adaptation history with any new entries
  const existingHistory = existingRecord?.provenance.adaptationHistory || [];
  const combinedHistory = metadata.adaptationHistory
    ? [...existingHistory, ...metadata.adaptationHistory]
    : existingHistory.length > 0
    ? existingHistory
    : undefined;

  // 3. Assemble complete provenance
  const provenance: RecordProvenance = {
    schemaVersion: content.schemaVersion,
    entityId: content.id,
    entityKind: content.entityKind,
    contentType: content.contentType,
    generationId: content.generationId,
    recordKey: content.recordKey,
    generatedAt: initialGeneratedAt,
    model: metadata.model,
    provider: metadata.provider,
    isDevelopmentMock,
    validationStatus: 'valid',
    sourceFingerprints:
      metadata.sources ||
      (metadata as any).sourceFingerprints ||
      existingRecord?.provenance.sourceFingerprints ||
      [],
    lastAdaptedAt: metadata.lastAdaptedAt || existingRecord?.provenance.lastAdaptedAt,
    adaptationHistory: combinedHistory,
    editorialReview: metadata.editorialReview || existingRecord?.provenance.editorialReview,
  };

  const recordPayload: StoredContentRecord = {
    provenance,
    content,
  };

  // 4. Ensure directory exists
  const targetDir = path.dirname(targetAbsolutePath);
  fs.mkdirSync(targetDir, { recursive: true });

  // 5. Atomic write via temporary file
  const randomSuffix = crypto.randomBytes(6).toString('hex');
  const tempPath = `${targetAbsolutePath}.tmp.${randomSuffix}`;

  const jsonString = JSON.stringify(recordPayload, null, 2);
  fs.writeFileSync(tempPath, jsonString, 'utf8');
  fs.renameSync(tempPath, targetAbsolutePath);

  return {
    success: true,
    filePath: targetAbsolutePath,
    recordKey: targetRelativePath,
    provenance,
  };
}

/**
 * Reads an existing content record from disk if present.
 */
export function readContentRecord(
  recordKey: string,
  baseDir?: string
): StoredContentRecord | null {
  const root = baseDir || process.cwd();
  const absolutePath = path.join(root, recordKey);
  if (!fs.existsSync(absolutePath)) return null;

  try {
    const raw = fs.readFileSync(absolutePath, 'utf8');
    return JSON.parse(raw) as StoredContentRecord;
  } catch {
    return null;
  }
}
