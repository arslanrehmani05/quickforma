import { collectGroundingContext, GroundingContext } from './contextCollector.ts';
import { buildGenerationBrief, GenerationBrief } from './promptBuilder.ts';
import {
  generateMockContent,
  ANTIGRAVITY_AGENT_MODEL,
} from './agentBridge.ts';
import { writeContentRecord, StoredContentRecord, WriteRecordOptions } from './recordWriter.ts';
import { EntityContent } from '../../types/content/index.ts';
import { validateEntityContent } from '../../types/content/validator.ts';

export interface GenerationEngineOptions {
  useMock?: boolean;
  allowOverwrite?: boolean;
  baseDir?: string;
  skipPersistence?: boolean;
  generatedContent?: EntityContent;
  model?: string;
}

export interface GenerationEngineResult {
  success: boolean;
  entityId: string;
  entityKind: string;
  contentType: string;
  model: string;
  provider: 'antigravity_agent' | 'mock_agent';
  recordKey: string;
  filePath?: string;
  context: GroundingContext;
  brief: GenerationBrief;
  content: EntityContent;
  validationErrors?: string[];
}

/**
 * Main Content Generation Engine entry point.
 * Integrates Antigravity Gemini Agent generated content, validates against CIS schemas,
 * and writes deterministic individual content records with cryptographic provenance.
 */
export async function generateContentForEntity(
  entityId: string,
  options?: GenerationEngineOptions
): Promise<GenerationEngineResult> {
  // 1. Collect implementation context
  const context = collectGroundingContext(entityId);

  // 2. Build grounded variant-specific brief
  const brief = buildGenerationBrief(context);

  // 3. Determine content: either passed directly from Antigravity agent or generated via grounded mock
  let content: EntityContent;
  let provider: 'antigravity_agent' | 'mock_agent';
  const model = options?.model || ANTIGRAVITY_AGENT_MODEL;

  if (options?.generatedContent) {
    content = options.generatedContent;
    provider = 'antigravity_agent';
  } else {
    content = generateMockContent(context, brief);
    provider = 'mock_agent';
  }

  // 4. Validate parsed content
  const validation = validateEntityContent(content);
  if (!validation.valid) {
    throw new Error(
      `Content for '${entityId}' failed CIS schema validation:\n${validation.errors.join('\n')}`
    );
  }

  let filePath: string | undefined;

  // 5. Persist record atomically unless skipped (e.g. in read-only dry runs)
  if (!options?.skipPersistence) {
    const writeResult = writeContentRecord(
      content,
      {
        model,
        provider,
        sources: context.sources,
      },
      {
        allowOverwrite: options?.allowOverwrite,
        baseDir: options?.baseDir,
      }
    );
    filePath = writeResult.filePath;
  }

  return {
    success: true,
    entityId: context.entityId,
    entityKind: context.entityKind,
    contentType: context.contentType,
    model,
    provider,
    recordKey: content.recordKey,
    filePath,
    context,
    brief,
    content,
  };
}
