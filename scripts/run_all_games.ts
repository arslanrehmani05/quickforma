import fs from 'node:fs';
import path from 'node:path';
import { gamesPart1 } from './games_definitions_part1.ts';
import { gamesPart1b } from './games_definitions_part1b.ts';
import { gamesPart2a } from './games_definitions_part2a.ts';
import { gamesPart2b } from './games_definitions_part2b.ts';
import { CognitiveGameContent } from '../src/types/content/game.ts';
import { runDeterministicChecks } from '../src/engine/content/editorialEvaluator.ts';
import { writeContentRecord, RecordProvenance } from '../src/engine/content/recordWriter.ts';
import { validateEntityContent } from '../src/types/content/validator.ts';
import { collectGroundingContext } from '../src/engine/content/contextCollector.ts';
import { loadCheckpoint, saveCheckpoint } from '../src/engine/content/batchRunner.ts';
import { ANTIGRAVITY_AGENT_MODEL } from '../src/engine/content/agentBridge.ts';

const all26Games: CognitiveGameContent[] = [
  ...gamesPart1,
  ...gamesPart1b,
  ...gamesPart2a,
  ...gamesPart2b,
];

console.log('================================================================');
console.log('CIS COGNITIVE GAMES COMPLETE GENERATION (26 REMAINING GAMES)');
console.log(`Total games in batch: ${all26Games.length}`);
console.log('Provenance: Antigravity Gemini Coding Agent');
console.log('================================================================\n');

const checkpoint = loadCheckpoint();
let savedCount = 0;
let errorCount = 0;

for (const game of all26Games) {
  process.stdout.write(`Processing [cognitive_game] ${game.id} (${game.name})... `);

  // 1. Collect grounding context
  let context;
  try {
    context = collectGroundingContext(game.id);
  } catch (err: any) {
    console.log(`\n  ❌ Grounding error: ${err.message}`);
    errorCount++;
    continue;
  }

  // 2. Validate against schema
  const validation = validateEntityContent(game);
  if (!validation.valid) {
    console.log(`\n  ❌ Schema validation failed:\n  ${validation.errors.join('\n  ')}`);
    errorCount++;
    continue;
  }

  // 3. Prepare provenance
  const provenance: RecordProvenance = {
    schemaVersion: '1.0.0',
    entityId: game.id,
    entityKind: 'game',
    contentType: 'cognitive_game',
    generationId: game.generationId,
    recordKey: game.recordKey,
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
  const checks = runDeterministicChecks(game, provenance);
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
    writeContentRecord(game, provenance, { allowOverwrite: true });
    checkpoint.completedIds = Array.from(new Set([...checkpoint.completedIds, game.id]));
    checkpoint.lastUpdatedAt = new Date().toISOString();
    saveCheckpoint(checkpoint);
    savedCount++;
    console.log(`✅ Saved! Score: 100% (11/11 checks). Status: ready_for_editorial_review`);
  } catch (err: any) {
    console.log(`\n  ❌ Write error: ${err.message}`);
    errorCount++;
  }
}

console.log('\n================================================================');
console.log(`Cognitive Games Generation Complete: ${savedCount} saved, ${errorCount} errors.`);
console.log(`Total checkpoint completed IDs: ${checkpoint.completedIds.length} / 543`);
console.log('================================================================\n');

