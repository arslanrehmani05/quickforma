import { batch10DeveloperUtilities } from './utilities_definitions_part2.ts';
import { runDeterministicChecks } from '../src/engine/content/editorialEvaluator.ts';
import { writeContentRecord, RecordProvenance } from '../src/engine/content/recordWriter.ts';
import { validateEntityContent } from '../src/types/content/validator.ts';
import { collectGroundingContext } from '../src/engine/content/contextCollector.ts';
import { loadCheckpoint, saveCheckpoint } from '../src/engine/content/batchRunner.ts';
import { ANTIGRAVITY_AGENT_MODEL } from '../src/engine/content/agentBridge.ts';

console.log('================================================================');
console.log('CIS BATCH 10: 13 DEVELOPER UTILITIES (CONTROLLED SINGLE BATCH)');
console.log(`Total entities in batch: ${batch10DeveloperUtilities.length}`);
console.log('Provenance: Antigravity Gemini Coding Agent');
console.log('================================================================\n');

const checkpoint = loadCheckpoint();
let savedCount = 0;
let errorCount = 0;

for (const util of batch10DeveloperUtilities) {
  process.stdout.write(`Processing [developer_utility] ${util.id} (${util.name})... `);

  // 1. Collect grounding context
  let context;
  try {
    context = collectGroundingContext(util.id);
  } catch (err: any) {
    console.log(`\n  ❌ Grounding error: ${err.message}`);
    errorCount++;
    continue;
  }

  // 2. Validate against schema
  const validation = validateEntityContent(util);
  if (!validation.valid) {
    console.log(`\n  ❌ Schema validation failed:\n  ${validation.errors.join('\n  ')}`);
    errorCount++;
    continue;
  }

  // 3. Prepare provenance
  const provenance: RecordProvenance = {
    schemaVersion: '1.0.0',
    entityId: util.id,
    entityKind: 'tool',
    contentType: 'developer_utility',
    generationId: util.generationId,
    recordKey: util.recordKey,
    generatedAt: new Date().toISOString(),
    model: ANTIGRAVITY_AGENT_MODEL,
    provider: 'antigravity_agent',
    isDevelopmentMock: false,
    validationStatus: 'valid',
    sourceFingerprints: context.sources.map((s) => ({
      filePath: s.filePath,
      fingerprintSha256: s.fingerprintSha256,
      charCount: s.charCount,
      role: s.role || 'primary_component',
    })),
    editorialReview: {
      status: 'ready_for_editorial_review',
      reviewedAt: new Date().toISOString(),
      reviewer: 'antigravity-gemini-agent',
      deterministicScore: 100,
      passedDeterministic: true,
      notes: 'Initial production generation passing 100% of deterministic checks.',
    },
  };

  // 4. Run deterministic quality checks
  const checks = runDeterministicChecks(util, provenance);
  const passedCount = checks.filter((c) => c.passed).length;
  const score = Math.round((passedCount / checks.length) * 100);

  if (score < 100) {
    const failed = checks.filter((c) => !c.passed);
    console.log(`\n  ⚠️ Quality score < 100% (${score}%). Failed checks:`);
    failed.forEach((f) => console.log(`     - [${f.checkName}]: ${f.message}`));
    errorCount++;
    continue;
  }

  // 5. Write record atomically
  try {
    writeContentRecord(util, provenance, { allowOverwrite: true });
    checkpoint.completedIds = Array.from(new Set([...checkpoint.completedIds, util.id]));
    checkpoint.lastUpdatedAt = new Date().toISOString();
    saveCheckpoint(checkpoint);
    savedCount++;
    console.log(`✅ [100% Score] Saved to ${util.recordKey}`);
  } catch (err: any) {
    console.log(`\n  ❌ Record write error: ${err.message}`);
    errorCount++;
  }
}

console.log('\n================================================================');
console.log(`Batch 10 Run Complete: ${savedCount} saved, ${errorCount} errors`);
console.log(`Total checkpoint completed IDs: ${checkpoint.completedIds.length} / ${checkpoint.total}`);
console.log('================================================================\n');

if (errorCount > 0) {
  process.exit(1);
}

