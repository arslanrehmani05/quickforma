import fs from 'node:fs';
import path from 'node:path';
import { ENTITY_REGISTRY_LIST, getEntityRegistration } from '../../data/content/entityRegistry.ts';
import { generateContentForEntity, GenerationEngineResult } from './generatorEngine.ts';
import { ContentType, EntityKind } from '../../types/content/base.ts';

export interface BatchOptions {
  batchSize?: number;
  delayMs?: number;
  allowOverwrite?: boolean;
  filterKind?: EntityKind;
  filterType?: ContentType;
  filterIds?: string[];
  dryRun?: boolean;
  useMock?: boolean;
  baseDir?: string;
  model?: string;
  onProgress?: (progress: BatchProgress) => void;
}

export interface BatchProgress {
  total: number;
  processed: number;
  succeeded: number;
  failed: number;
  skipped: number;
  currentId?: string;
  percent: number;
}

export interface BatchCheckpoint {
  startedAt: string;
  lastUpdatedAt: string;
  total: number;
  completedIds: string[];
  failedEntries: { id: string; error: string; timestamp: string }[];
}

const CHECKPOINT_FILE = path.join(process.cwd(), 'content', '.generation_checkpoint.json');

export function loadCheckpoint(customPath?: string): BatchCheckpoint | null {
  const target = customPath || CHECKPOINT_FILE;
  if (!fs.existsSync(target)) return null;
  try {
    const raw = fs.readFileSync(target, 'utf8');
    return JSON.parse(raw) as BatchCheckpoint;
  } catch {
    return null;
  }
}

export function saveCheckpoint(checkpoint: BatchCheckpoint, customPath?: string): void {
  const target = customPath || CHECKPOINT_FILE;
  const dir = path.dirname(target);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(target, JSON.stringify(checkpoint, null, 2), 'utf8');
}

/**
 * Runs controlled batch generation across QuickForma entities with checkpointing,
 * failure isolation, and duplicate prevention.
 */
export async function runBatchGeneration(options?: BatchOptions): Promise<{
  total: number;
  succeeded: number;
  failed: number;
  skipped: number;
  failures: { id: string; error: string }[];
}> {
  // Filter candidates
  let candidates = ENTITY_REGISTRY_LIST;
  if (options?.filterKind) {
    candidates = candidates.filter((e) => e.entityKind === options.filterKind);
  }
  if (options?.filterType) {
    candidates = candidates.filter((e) => e.contentType === options.filterType);
  }
  if (options?.filterIds && options.filterIds.length > 0) {
    const set = new Set(options.filterIds);
    candidates = candidates.filter((e) => set.has(e.id));
  }

  const root = options?.baseDir || process.cwd();
  const checkpointPath = path.join(root, 'content', '.generation_checkpoint.json');
  const existingCheckpoint = loadCheckpoint(checkpointPath);
  const completedSet = new Set(existingCheckpoint?.completedIds || []);
  const failedEntries: { id: string; error: string; timestamp: string }[] =
    existingCheckpoint?.failedEntries || [];

  const checkpoint: BatchCheckpoint = {
    startedAt: existingCheckpoint?.startedAt || new Date().toISOString(),
    lastUpdatedAt: new Date().toISOString(),
    total: candidates.length,
    completedIds: Array.from(completedSet),
    failedEntries,
  };

  let succeeded = 0;
  let failed = 0;
  let skipped = 0;
  const failures: { id: string; error: string }[] = [];

  const delayMs = options?.delayMs ?? 0;

  for (let i = 0; i < candidates.length; i++) {
    const entity = candidates[i];
    const recordPath = path.join(root, entity.recordKey);

    // Skip if already generated and overwrite is not requested
    if (!options?.allowOverwrite && fs.existsSync(recordPath)) {
      skipped++;
      continue;
    }

    if (!options?.allowOverwrite && completedSet.has(entity.id)) {
      skipped++;
      continue;
    }

    const progress: BatchProgress = {
      total: candidates.length,
      processed: i + 1,
      succeeded,
      failed,
      skipped,
      currentId: entity.id,
      percent: Math.round(((i + 1) / candidates.length) * 100),
    };
    if (options?.onProgress) {
      options.onProgress(progress);
    }

    try {
      await generateContentForEntity(entity.id, {
        useMock: options?.useMock ?? true,
        allowOverwrite: options?.allowOverwrite,
        skipPersistence: options?.dryRun,
        baseDir: options?.baseDir,
        model: options?.model,
      });

      succeeded++;
      completedSet.add(entity.id);
      checkpoint.completedIds = Array.from(completedSet);
      checkpoint.failedEntries = checkpoint.failedEntries.filter((f) => f.id !== entity.id);
      checkpoint.lastUpdatedAt = new Date().toISOString();
      saveCheckpoint(checkpoint, checkpointPath);
    } catch (err: any) {
      failed++;
      failures.push({ id: entity.id, error: err.message });
      failedEntries.push({
        id: entity.id,
        error: err.message,
        timestamp: new Date().toISOString(),
      });
      checkpoint.failedEntries = failedEntries;
      checkpoint.lastUpdatedAt = new Date().toISOString();
      saveCheckpoint(checkpoint, checkpointPath);
    }

    if (delayMs > 0 && i < candidates.length - 1) {
      await new Promise((resolve) => setTimeout(resolve, delayMs));
    }
  }

  return {
    total: candidates.length,
    succeeded,
    failed,
    skipped,
    failures,
  };
}
