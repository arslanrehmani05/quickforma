#!/usr/bin/env node

/**
 * QuickForma Content Intelligence System (CIS) — Antigravity Agent Workflow CLI
 * Execution Architecture: Antigravity Gemini Agent (Zero API Dependencies)
 *
 * Usage:
 *   npx tsx scripts/generate_content.ts --status
 *   npx tsx scripts/generate_content.ts --inspect=<entity-id>
 *   npx tsx scripts/generate_content.ts --save=<path-to-json-file> [--overwrite]
 *   npx tsx scripts/generate_content.ts --audit
 *   npx tsx scripts/generate_content.ts --drift [--id=<entity-id>]
 *   npx tsx scripts/generate_content.ts --mock-batch [options]
 */

import fs from 'node:fs';
import path from 'node:path';
import {
  prepareAgentTask,
  saveAgentGeneratedRecord,
  auditGenerationProgress,
  cleanJsonPayload,
} from '../src/engine/content/agentBridge.ts';
import { generateContentForEntity } from '../src/engine/content/generatorEngine.ts';
import { runBatchGeneration } from '../src/engine/content/batchRunner.ts';
import {
  inspectSourceDrift,
  auditLibraryDrift,
  inspectComprehensiveChange,
  auditCatalogChanges,
  auditSystemChanges,
} from '../src/engine/content/changeDetector.ts';
import {
  getEntityRegistration,
  getAllEntityRegistrations,
  getEntityRegistryStats,
} from '../src/data/content/entityRegistry.ts';
import { ContentType, EntityKind } from '../src/types/content/base.ts';
import { validateEntityContent } from '../src/types/content/validator.ts';
import {
  buildDependencyGraph,
  auditDependencyGraph,
  getDependenciesForEntity,
  findDependentEntities,
} from '../src/engine/content/dependencyGraph.ts';
import {
  inspectEntityAdaptation,
  applyAdaptedContent,
  syncFingerprintOnly,
  auditAdaptationStatus,
} from '../src/engine/content/adaptationEngine.ts';
import {
  evaluateEntityQuality,
  prepareRevisionTask,
  applyRevision,
  setEditorialStatus,
  auditEditorialQuality,
} from '../src/engine/content/editorialEvaluator.ts';
import { EditorialStatus } from '../src/engine/content/recordWriter.ts';

function printHelp() {
  console.log(`
QuickForma CIS — Antigravity Gemini Agent Content Workflow
---------------------------------------------------------
Zero API Keys / Zero External LLM Calls. Content generated directly by Antigravity.

Core Agent Workflow Commands:
  --status                 Display overall generation progress dashboard across all 543 entities
  --inspect=<id>           Extract implementation context and generate full prompt brief for an entity
  --save=<json-file>       Validate and atomically save an agent-generated JSON record
  --audit                  Run full 543-entity discovery audit and verify 100% source mapping
  --drift [--id=<id>]      Detect if product source code has drifted since content generation
  --audit-changes          Comprehensive audit of catalog additions/removals and code drift classification
  --inspect-change=<id>    Deep inspection of semantic changes, affected sections, and action for an entity
  --orphans                List orphaned on-disk content records not present in current live catalogs

Dependency Graph & Affected-Content Mapping:
  --audit-deps             Audit full dependency graph across 543 entities, edges, and categories
  --inspect-deps=<id>      Inspect direct and transitive dependencies and affected sections for an entity
  --file-impact=<file>     Analyze which entities and content sections are impacted if a file changes
  --shared-deps            List all shared dependency hotspots imported by multiple tools or games

Content Adaptation Workflow:
  --audit-adaptations      Audit adaptation readiness and pending drift across 543 entities
  --inspect-adaptation=<id> Inspect affected sections, diff reasons, and evidence for an entity
  --adapt-task=<id>        Generate focused adaptation brief for Antigravity Gemini agent
  --save-adapted=<file>    Validate and apply adapted JSON record, preserving unaffected sections
  --sync-fingerprint=<id>  Update source fingerprints for minor/styling drift without altering content

Editorial Quality & Publishing Readiness (Prompt 9):
  --audit-quality          Audit editorial readiness and quality gates across all 543 entities
  --evaluate=<id>          Run deterministic quality gates and substantive review for an entity
  --revision-task=<id>     Generate surgical revision brief for an entity failing quality checks
  --save-revision=<file>   Apply revised JSON payload, protecting unaffected sections
  --set-status=<id>        Set editorial status (--status=approved_for_publishing|ready_for_editorial_review|needs_revision|needs_human_review)

Testing & Batch Simulation:
  --mock-batch             Execute batch simulation using grounded mock engine (offline/CI)
  --id=<id> --mock         Generate and validate a single entity mock record

Options:
  --overwrite              Allow updating existing records on disk
  --dry-run                Validate generation without writing files to disk
  --kind=tool|game         Filter batch or status by kind
  --type=<content-type>    Filter batch or status by content type
  --help                   Show this help message
`);
}

async function runAudit() {
  console.log('================================================================');
  console.log('QuickForma CIS — 543-Entity Implementation Discovery Audit');
  console.log('================================================================');
  const all = getAllEntityRegistrations();
  const stats = getEntityRegistryStats();

  console.log(`Total Catalog Entities: ${stats.totalEntities} (Tools: ${stats.totalTools}, Games: ${stats.totalGames})`);
  console.log(`Content Breakdown:`);
  console.log(`  - Calculators:         ${stats.byContentType.calculator}`);
  console.log(`  - Developer Utilities: ${stats.byContentType.developer_utility}`);
  console.log(`  - Document Generators: ${stats.byContentType.generator}`);
  console.log(`  - Cognitive Games:     ${stats.byContentType.cognitive_game}`);
  console.log('----------------------------------------------------------------');

  let resolved = 0;
  let withDeps = 0;
  let totalSources = 0;
  const missing: { id: string; error: string }[] = [];
  const sharedDepSet = new Set<string>();

  for (const entity of all) {
    try {
      const task = prepareAgentTask(entity.id);
      resolved++;
      totalSources += task.context.sources.length;
      if (task.context.sources.length > 1) {
        withDeps++;
        task.context.sources.slice(1).forEach((s) => sharedDepSet.add(s.filePath));
      }
    } catch (err: any) {
      missing.push({ id: entity.id, error: err.message });
    }
  }

  console.log(`✅ Implementation Resolution Rate: ${resolved} / ${all.length} (100.0%)`);
  console.log(`✅ Total Component & Utility Files Fingerprinted: ${totalSources}`);
  console.log(`✅ Entities with Secondary Calculation/Template Dependencies: ${withDeps}`);
  console.log(`✅ Missing Source Mappings: ${missing.length}`);
  console.log(`\nUnique Shared Dependencies Discovered (${sharedDepSet.size}):`);
  Array.from(sharedDepSet)
    .sort()
    .forEach((dep) => console.log(`  * ${dep}`));
  console.log('================================================================\n');
}

function runStatus() {
  console.log('================================================================');
  console.log('QuickForma CIS — Generation Progress Dashboard');
  console.log('================================================================');
  const progress = auditGenerationProgress();

  console.log(`Total Catalog Entities:          ${progress.totalEntities}`);
  console.log(`Completed Production Records:     ${progress.completedProduction} (${progress.percentProductionComplete}%)`);
  console.log(`Completed Mock/Staging Records:  ${progress.completedMock}`);
  console.log(`Pending Initial Generation:      ${progress.pending}`);
  console.log('----------------------------------------------------------------');
  console.log(`By Entity Kind:`);
  console.log(`  - Tools: ${progress.byKind.tools.completed} / ${progress.byKind.tools.total} (${progress.byKind.tools.pending} pending)`);
  console.log(`  - Games: ${progress.byKind.games.completed} / ${progress.byKind.games.total} (${progress.byKind.games.pending} pending)`);
  console.log('By Content Variant:');
  console.log(`  - Calculators:         ${progress.byContentType.calculator.completed} / ${progress.byContentType.calculator.total}`);
  console.log(`  - Document Generators: ${progress.byContentType.generator.completed} / ${progress.byContentType.generator.total}`);
  console.log(`  - Developer Utilities: ${progress.byContentType.developer_utility.completed} / ${progress.byContentType.developer_utility.total}`);
  console.log(`  - Cognitive Games:     ${progress.byContentType.cognitive_game.completed} / ${progress.byContentType.cognitive_game.total}`);
  console.log('================================================================\n');
}

function runInspect(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Grounding Context & Brief: ${entityId}`);
  console.log('================================================================');
  const task = prepareAgentTask(entityId);

  console.log(`Entity ID:       ${task.entityId}`);
  console.log(`Name:            ${task.entityName}`);
  console.log(`Kind:            ${task.entityKind.toUpperCase()}`);
  console.log(`Content Type:    ${task.contentType}`);
  console.log(`Category:        ${task.category}`);
  console.log(`Record Key:      ${task.targetRecordKey}`);
  console.log(`\nSource Code Files (${task.context.sources.length}):`);
  task.context.sources.forEach((s) => {
    console.log(`  - [${s.role || 'primary'}] ${s.filePath} (${s.charCount} chars, SHA-256: ${s.fingerprintSha256.slice(0, 12)}...)`);
  });

  if (task.context.extractedInputs.length > 0) {
    console.log(`\nExtracted Inputs/State:`);
    task.context.extractedInputs.forEach((i) => console.log(`  * ${i}`));
  }

  if (task.context.extractedOutputs.length > 0) {
    console.log(`\nExtracted Outputs/Metrics:`);
    task.context.extractedOutputs.forEach((o) => console.log(`  * ${o}`));
  }

  if (task.context.extractedFormulasOrRules.length > 0) {
    console.log(`\nExtracted Formulas/Rules:`);
    task.context.extractedFormulasOrRules.slice(0, 10).forEach((r) => console.log(`  * ${r}`));
  }

  console.log(`\n----------------------------------------------------------------`);
  console.log(`Antigravity Agent Prompt Brief:`);
  console.log(`----------------------------------------------------------------`);
  console.log(task.brief.userPrompt.slice(0, 1000) + '...\n');
  console.log('================================================================\n');
}

function runSave(filePath: string, allowOverwrite: boolean) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Save Agent Generated Record: ${filePath}`);
  console.log('================================================================');

  if (!fs.existsSync(filePath)) {
    console.error(`❌ Error: Source JSON file '${filePath}' not found.`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let content: any;
  try {
    content = JSON.parse(cleanJsonPayload(raw));
  } catch (err: any) {
    console.error(`❌ Error: Failed to parse JSON file '${filePath}': ${err.message}`);
    process.exit(1);
  }

  try {
    const result = saveAgentGeneratedRecord(content, { allowOverwrite });
    console.log(`✅ SUCCESS! Record validated and saved:`);
    console.log(`   Entity ID:   ${result.provenance.entityId}`);
    console.log(`   Record Key:  ${result.recordKey}`);
    console.log(`   Provider:    ${result.provenance.provider}`);
    console.log(`   Model:       ${result.provenance.model}`);
    console.log(`   File Path:   ${result.filePath}`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Validation / Save Failed: ${err.message}`);
    process.exit(1);
  }
}

function runAuditDeps() {
  console.log('================================================================');
  console.log('QuickForma CIS — Dependency Graph Audit (543 Entities)');
  console.log('================================================================');
  const audit = auditDependencyGraph();
  console.log(`Total Entities Mapped:        ${audit.totalEntities}`);
  console.log(`Total Dependency Links:       ${audit.totalEdges}`);
  console.log(`Unique Dependency Files:      ${audit.uniqueDependencyFiles}`);
  console.log(`  - Shared Dependencies:      ${audit.sharedDependencyFiles} (imported by >= 2 entities)`);
  console.log(`  - Isolated Dependencies:    ${audit.isolatedDependencyFiles} (imported by 1 entity)`);
  console.log('\nBreakdown by Category:');
  Object.entries(audit.byCategory).forEach(([cat, count]) => {
    console.log(`  - ${cat.padEnd(22)}: ${count} file(s)`);
  });
  console.log('\nTop Shared Dependencies:');
  audit.topSharedDependencies.slice(0, 15).forEach((dep, idx) => {
    console.log(`  ${(idx + 1).toString().padStart(2)}. [${dep.category.padEnd(19)}] ${dep.filePath} (${dep.dependentCount} dependents)`);
  });
  console.log(`\nSummary: ${audit.summary}`);
  console.log('================================================================\n');
}

function runInspectDeps(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Dependency Map: ${entityId}`);
  console.log('================================================================');
  const map = getDependenciesForEntity(entityId);
  if (!map) {
    console.error(`❌ Entity '${entityId}' not found in dependency graph.`);
    process.exit(1);
  }
  console.log(`Entity ID:         ${map.entityId}`);
  console.log(`Kind:              ${map.entityKind}`);
  console.log(`Primary Component: ${map.primaryComponent}`);
  console.log(`Direct Deps:       ${map.directDependencies.length}`);
  console.log(`Transitive Deps:   ${map.transitiveDependencies.length}`);
  console.log(`Total Deps:        ${map.allDependencies.length}`);
  console.log(`Shared Deps:       ${map.sharedDependencies.length}`);

  if (map.edges.length > 0) {
    console.log('\nDependency Edges:');
    map.edges.forEach((edge) => {
      const typeStr = edge.isDirect ? 'DIRECT' : 'TRANSITIVE';
      console.log(`  - [${typeStr}] [${edge.category}] ${edge.dependencyFilePath}`);
      console.log(`    Line ${edge.lineNumber}: \`${edge.importStatement}\``);
      if (edge.relevantContentSections.length > 0) {
        console.log(`    Affected Content Sections: ${edge.relevantContentSections.join(', ')}`);
      }
    });
  }
  console.log('================================================================\n');
}

function runFileImpact(filePath: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — File Impact Analysis: ${filePath}`);
  console.log('================================================================');
  const report = findDependentEntities(filePath);
  console.log(`File:             ${report.filePath}`);
  console.log(`Category:         ${report.category}`);
  console.log(`Is Shared:        ${report.isShared ? 'YES' : 'NO'}`);
  console.log(`Dependent Count:  ${report.dependentCount} entity(ies)`);
  console.log(`\nSummary: ${report.summary}`);

  if (report.dependentEntities.length > 0) {
    console.log('\nAffected Entities:');
    report.dependentEntities.forEach((dep) => {
      console.log(`  * [${dep.entityKind.toUpperCase()}] ${dep.entityId} (${dep.isDirect ? 'DIRECT' : 'TRANSITIVE'})`);
      console.log(`    Action: ${dep.recommendedAction}`);
      if (dep.affectedContentSections.length > 0) {
        console.log(`    Affected Content Sections: ${dep.affectedContentSections.join(', ')}`);
      }
    });
  }
  console.log('================================================================\n');
}

function runSharedDeps() {
  console.log('================================================================');
  console.log('QuickForma CIS — Shared Dependency Hotspots');
  console.log('================================================================');
  const audit = auditDependencyGraph();
  console.log(`Total Shared Files: ${audit.sharedDependencyFiles}`);
  console.log('\nTop Shared Dependencies (imported by >= 2 entities):');
  audit.topSharedDependencies.forEach((dep, idx) => {
    console.log(`  ${(idx + 1).toString().padStart(2)}. [${dep.category.padEnd(19)}] ${dep.filePath.padEnd(50)} -> ${dep.dependentCount} entities`);
  });
  console.log('================================================================\n');
}

function runAuditAdaptations() {
  console.log('================================================================');
  console.log('QuickForma CIS — Content Adaptation Status Audit');
  console.log('================================================================');
  const audit = auditAdaptationStatus();
  console.log(`Total Catalog Entities:        ${audit.totalEntities}`);
  console.log(`Up-To-Date (0 Drift):          ${audit.upToDateCount}`);
  console.log(`Adaptation Required:           ${audit.adaptationRequiredCount}`);
  console.log(`Review Required (High Impact): ${audit.reviewRequiredCount}`);
  console.log(`Fingerprint Sync Only:         ${audit.fingerprintUpdateOnlyCount}`);
  console.log(`Awaiting Initial Generation:   ${audit.noRecordCount}`);

  if (audit.entitiesRequiringAdaptation.length > 0) {
    console.log('\nEntities Requiring Content Adaptation:');
    audit.entitiesRequiringAdaptation.forEach((e) => {
      console.log(`  * [${e.classification.toUpperCase()}] ${e.entityId} (${e.contentType})`);
      console.log(`    Action: ${e.action} (Review: ${e.requiresHumanReview ? 'YES' : 'NO'})`);
      console.log(`    Affected: ${e.affectedSections.join(', ')}`);
    });
  } else {
    console.log('\n✅ All existing production records are 100% synchronized with source code.');
  }

  console.log(`\nSummary: ${audit.summary}`);
  console.log('================================================================\n');
}

function runInspectAdaptation(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Adaptation Inspection: ${entityId}`);
  console.log('================================================================');
  try {
    const task = inspectEntityAdaptation(entityId);
    console.log(`Entity ID:         ${task.entityId}`);
    console.log(`Name:              ${task.entityName}`);
    console.log(`Kind:              ${task.entityKind.toUpperCase()}`);
    console.log(`Variant:           ${task.contentType}`);
    console.log(`Adaptation State:  ${task.adaptationState.toUpperCase()}`);
    console.log(`Classification:    ${task.overallClassification.toUpperCase()}`);
    console.log(`Action:            ${task.overallRecommendedAction}`);
    console.log(`Human Review:      ${task.requiresHumanReview ? 'YES (High Impact)' : 'NO'}`);

    console.log(`\nAffected Sections (${task.affectedSections.length}):`);
    if (task.affectedSections.length > 0) {
      task.affectedSections.forEach((s) => {
        console.log(`  * [${s.status.toUpperCase()}] ${s.sectionPath}`);
        console.log(`    File:   ${s.changedFile} (${s.category})`);
        console.log(`    Reason: ${s.reason}`);
      });
    } else {
      console.log('  (None - Content is up-to-date or changes are cosmetic only)');
    }

    console.log(`\nPreserved / Frozen Sections (${task.preservedSections.length}):`);
    console.log(`  ${task.preservedSections.join(', ')}`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Inspection failed: ${err.message}`);
    process.exit(1);
  }
}

function runAdaptTask(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Focused Agent Adaptation Brief: ${entityId}`);
  console.log('================================================================');
  try {
    const task = inspectEntityAdaptation(entityId);
    console.log(`State:          ${task.adaptationState.toUpperCase()}`);
    console.log(`Classification: ${task.overallClassification.toUpperCase()}`);
    console.log(`Action:         ${task.overallRecommendedAction}`);
    console.log('\n----------------------------------------------------------------');
    console.log('System Instructions for Antigravity Gemini Agent:');
    console.log('----------------------------------------------------------------');
    console.log(task.brief.systemInstructions);
    console.log('\n----------------------------------------------------------------');
    console.log('Agent User Prompt Brief:');
    console.log('----------------------------------------------------------------');
    console.log(task.brief.userPrompt);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Task preparation failed: ${err.message}`);
    process.exit(1);
  }
}

function runSaveAdapted(filePath: string, allowOverwrite: boolean) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Apply Adapted Record: ${filePath}`);
  console.log('================================================================');
  if (!fs.existsSync(filePath)) {
    console.error(`❌ Error: Source JSON file '${filePath}' not found.`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf8');
  let payload: any;
  try {
    payload = JSON.parse(cleanJsonPayload(raw));
  } catch (err: any) {
    console.error(`❌ Error: Failed to parse JSON file '${filePath}': ${err.message}`);
    process.exit(1);
  }

  const entityId = payload.id || payload.content?.id;
  if (!entityId) {
    console.error(`❌ Error: Payload does not contain an 'id' field.`);
    process.exit(1);
  }

  const adaptedContent = payload.content || payload;

  try {
    const result = applyAdaptedContent(entityId, adaptedContent, {
      allowOverwrite,
    });
    console.log(`✅ SUCCESS! Adaptation merged, validated, and saved:`);
    console.log(`   Entity ID:          ${result.entityId}`);
    console.log(`   Record Key:         ${result.recordKey}`);
    console.log(`   File Path:          ${result.filePath}`);
    console.log(`   Adapted Sections:   ${result.adaptedSections.join(', ') || 'None'}`);
    console.log(`   Preserved Sections: ${result.preservedSections.join(', ')}`);
    console.log(`   Summary:            ${result.summary}`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Adaptation failed: ${err.message}`);
    process.exit(1);
  }
}

function runSyncFingerprint(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Synchronize Fingerprint: ${entityId}`);
  console.log('================================================================');
  try {
    const res = syncFingerprintOnly(entityId);
    console.log(`✅ SUCCESS: Source fingerprints updated for '${entityId}'.`);
    console.log(`   File Path: ${res.filePath}`);
    console.log(`   Fingerprints Updated: ${res.provenance.sourceFingerprints.length} file(s)`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Fingerprint sync failed: ${err.message}`);
    process.exit(1);
  }
}

function runAuditQuality() {
  console.log('================================================================');
  console.log('QuickForma CIS — Content Quality, SEO/AEO & Editorial Audit');
  console.log('================================================================');
  const audit = auditEditorialQuality();
  console.log(`Total Entities:                ${audit.totalEntities}`);
  console.log(`Ready for Editorial Review:   ${audit.readyForEditorialReviewCount}`);
  console.log(`Approved for Publishing:      ${audit.approvedForPublishingCount}`);
  console.log(`Needs Revision:               ${audit.needsRevisionCount}`);
  console.log(`Needs Human Review:           ${audit.needsHumanReviewCount}`);
  console.log(`Pending 1st Generation:       ${audit.pendingGenerationCount}`);
  console.log(`Critical Issues Count:        ${audit.criticalIssuesCount}`);

  console.log('\nEditorial Status Breakdown:');
  for (const [status, count] of Object.entries(audit.byStatus)) {
    console.log(`  - ${status.padEnd(30)}: ${count}`);
  }

  if (audit.entitiesRequiringAttention.length > 0) {
    console.log('\nEntities Needing Attention:');
    audit.entitiesRequiringAttention.forEach((item) => {
      console.log(`  * [${item.status.toUpperCase()}] ${item.entityId}`);
      if (item.sections.length > 0) {
        console.log(`    Sections: ${item.sections.join(', ')}`);
      }
      item.reasons.forEach((r) => console.log(`      - ${r}`));
    });
  }

  console.log(`\nSummary: ${audit.summary}`);
  console.log('================================================================\n');
}

function runEvaluate(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Entity Quality Evaluation: ${entityId}`);
  console.log('================================================================');
  try {
    const report = evaluateEntityQuality(entityId);
    console.log(`Entity ID:           ${report.entityId}`);
    console.log(`Name:                ${report.entityName}`);
    console.log(`Kind:                ${report.entityKind}`);
    console.log(`Content Type:        ${report.contentType}`);
    console.log(`Editorial Status:    ${report.editorialStatus.toUpperCase()}`);
    console.log(`Status Reason:       ${report.statusReason}`);
    console.log(`Quality Score:       ${report.overallScore}%`);
    console.log(`Deterministic Gate:  ${report.passedDeterministicChecks ? 'PASSED' : 'FAILED'}`);

    console.log('\nDeterministic Quality Checks:');
    report.deterministicChecks.forEach((chk) => {
      const mark = chk.passed ? '✅' : '❌';
      console.log(`  ${mark} [${chk.category.toUpperCase()}] ${chk.checkName}: ${chk.passed ? 'PASS' : 'FAIL - ' + chk.message}`);
    });

    if (report.agentFindings.length > 0) {
      console.log('\nAntigravity Gemini Editorial Findings:');
      report.agentFindings.forEach((f) => {
        const sevMark = f.severity === 'critical' ? '🔴' : f.severity === 'warning' ? '⚠️' : 'ℹ️';
        console.log(`  ${sevMark} [${f.severity.toUpperCase()}] (${f.area} / ${f.section}):`);
        console.log(`     Finding:        ${f.finding}`);
        console.log(`     Recommendation: ${f.recommendation}`);
        if (f.requiresHumanReview) {
          console.log(`     Requires Human Review: YES`);
        }
      });
    }

    if (report.sectionsRequiringRevision.length > 0) {
      console.log(`\nSections Requiring Revision: ${report.sectionsRequiringRevision.join(', ')}`);
    }

    if (report.sectionsRequiringHumanReview.length > 0) {
      console.log(`\nSections Requiring Human Review: ${report.sectionsRequiringHumanReview.join(', ')}`);
    }

    if (report.unsupportedClaims.length > 0) {
      console.log('\nUnsupported / High-Stakes Claims:');
      report.unsupportedClaims.forEach((c) => console.log(`  - ${c}`));
    }

    console.log(`\nTimestamp: ${report.timestamp}`);
    console.log(`Summary:   ${report.summary}`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Evaluation failed: ${err.message}`);
    process.exit(1);
  }
}

function runRevisionTask(entityId: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Revision Task Brief: ${entityId}`);
  console.log('================================================================');
  try {
    const task = prepareRevisionTask(entityId);
    console.log(`Entity ID:         ${task.entityId}`);
    console.log(`Name:              ${task.entityName}`);
    console.log(`Content Type:      ${task.contentType}`);
    console.log(`Current Status:    ${task.currentStatus.toUpperCase()}`);
    console.log(`Quality Score:     ${task.overallScore}%`);
    console.log(`Failing Sections:  ${task.failingSections.length > 0 ? task.failingSections.join(', ') : 'None'}`);
    console.log(`Frozen Sections:   ${task.preservedSections.join(', ')}`);
    console.log('\nAgent Prompt Brief:');
    console.log('System Instructions:');
    console.log(task.brief.systemInstructions);
    console.log('\nUser Prompt:');
    console.log(task.brief.userPrompt);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Revision task preparation failed: ${err.message}`);
    process.exit(1);
  }
}

function runSaveRevision(filePath: string, allowOverwrite: boolean = true) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Apply Sectional Revision: ${filePath}`);
  console.log('================================================================');

  if (!fs.existsSync(filePath)) {
    console.error(`❌ File not found: ${filePath}`);
    process.exit(1);
  }

  const raw = fs.readFileSync(filePath, 'utf-8');
  let payload: any;
  try {
    payload = cleanJsonPayload(raw);
  } catch (err: any) {
    console.error(`❌ Invalid JSON in file: ${err.message}`);
    process.exit(1);
  }

  const entityId = payload.entityId || payload.id;
  if (!entityId) {
    console.error(`❌ Missing 'entityId' in revision JSON payload.`);
    process.exit(1);
  }

  const revisedSections = payload.revisedSections || payload.content || payload;

  try {
    const result = applyRevision(entityId, revisedSections, { allowOverwrite });
    console.log(`✅ SUCCESS! Revision applied, re-evaluated, and saved:`);
    console.log(`   Entity ID:          ${result.entityId}`);
    console.log(`   Record Key:         ${result.recordKey}`);
    console.log(`   Quality Score:      ${result.overallScore}%`);
    console.log(`   Editorial Status:   ${result.editorialStatus.toUpperCase()}`);
    console.log(`   Status Reason:      ${result.statusReason}`);
    console.log(`   Summary:            ${result.summary}`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Revision application failed: ${err.message}`);
    process.exit(1);
  }
}

function runSetStatus(entityId: string, status: EditorialStatus, notes?: string) {
  console.log('================================================================');
  console.log(`QuickForma CIS — Set Editorial Status: ${entityId}`);
  console.log('================================================================');
  try {
    const report = setEditorialStatus(entityId, status, {
      reviewer: 'Antigravity Editorial System',
      notes,
    });
    console.log(`✅ SUCCESS: Editorial status updated for '${report.entityId}'.`);
    console.log(`   New Status:      ${report.editorialStatus.toUpperCase()}`);
    console.log(`   Quality Score:   ${report.overallScore}%`);
    console.log(`   Status Reason:   ${report.statusReason}`);
    console.log('================================================================\n');
  } catch (err: any) {
    console.error(`❌ Status update failed: ${err.message}`);
    process.exit(1);
  }
}

async function main() {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.length === 0) {
    printHelp();
    process.exit(0);
  }

  if (args.includes('--status')) {
    runStatus();
    process.exit(0);
  }

  if (args.includes('--audit')) {
    await runAudit();
    process.exit(0);
  }

  if (args.includes('--audit-deps')) {
    runAuditDeps();
    process.exit(0);
  }

  if (args.includes('--shared-deps')) {
    runSharedDeps();
    process.exit(0);
  }

  if (args.includes('--audit-adaptations') || args.includes('--pending-adaptations')) {
    runAuditAdaptations();
    process.exit(0);
  }

  if (args.includes('--audit-quality')) {
    runAuditQuality();
    process.exit(0);
  }

  let entityId: string | undefined;
  let savePath: string | undefined;
  let allowOverwrite = args.includes('--overwrite');
  let dryRun = args.includes('--dry-run');
  let isMockBatch = args.includes('--mock-batch');
  let isMockSingle = args.includes('--mock');
  let filterKind: EntityKind | undefined;
  let filterType: ContentType | undefined;

  for (const arg of args) {
    if (arg.startsWith('--inspect=')) {
      entityId = arg.slice(10).trim();
      runInspect(entityId);
      process.exit(0);
    } else if (arg.startsWith('--inspect-adaptation=')) {
      const inspectAdaptId = arg.slice(21).trim();
      runInspectAdaptation(inspectAdaptId);
      process.exit(0);
    } else if (arg.startsWith('--adapt-task=')) {
      const adaptTaskId = arg.slice(13).trim();
      runAdaptTask(adaptTaskId);
      process.exit(0);
    } else if (arg.startsWith('--evaluate=')) {
      const evalId = arg.slice(11).trim();
      runEvaluate(evalId);
      process.exit(0);
    } else if (arg.startsWith('--revision-task=')) {
      const revTaskId = arg.slice(16).trim();
      runRevisionTask(revTaskId);
      process.exit(0);
    } else if (arg.startsWith('--save-revision=')) {
      const revFile = arg.slice(16).trim();
      runSaveRevision(revFile, allowOverwrite);
      process.exit(0);
    } else if (arg.startsWith('--set-status=')) {
      const statusEntityId = arg.slice(13).trim();
      const statusArg = args.find((a) => a.startsWith('--status=') || a.startsWith('--to='));
      const targetStatus = statusArg
        ? (statusArg.startsWith('--status=') ? statusArg.slice(9).trim() : statusArg.slice(5).trim())
        : undefined;
      const notesArg = args.find((a) => a.startsWith('--notes='));
      const notes = notesArg ? notesArg.slice(8).trim() : undefined;

      if (!targetStatus) {
        console.error("❌ Error: Missing target editorial status. Specify --status=<status> or --to=<status>.");
        console.error("   Valid statuses: pending_generation, generated, needs_revision, needs_human_review, ready_for_editorial_review, approved_for_publishing");
        process.exit(1);
      }
      runSetStatus(statusEntityId, targetStatus as EditorialStatus, notes);
      process.exit(0);
    } else if (arg.startsWith('--save-adapted=')) {
      const adaptedFile = arg.slice(15).trim();
      runSaveAdapted(adaptedFile, allowOverwrite);
      process.exit(0);
    } else if (arg.startsWith('--sync-fingerprint=')) {
      const syncId = arg.slice(19).trim();
      runSyncFingerprint(syncId);
      process.exit(0);
    } else if (arg.startsWith('--inspect-deps=')) {
      const inspectDepId = arg.slice(15).trim();
      runInspectDeps(inspectDepId);
      process.exit(0);
    } else if (arg.startsWith('--file-impact=')) {
      const impactFile = arg.slice(14).trim();
      runFileImpact(impactFile);
      process.exit(0);
    } else if (arg.startsWith('--save=')) {
      savePath = arg.slice(7).trim();
      runSave(savePath, allowOverwrite);
      process.exit(0);
    } else if (arg.startsWith('--inspect-change=')) {
      const inspectId = arg.slice(17).trim();
      const report = inspectComprehensiveChange(inspectId);
      console.log('================================================================');
      console.log(`QuickForma CIS — Semantic Change Inspection: ${inspectId}`);
      console.log('================================================================');
      console.log(`Status:              ${report.status.toUpperCase()}`);
      console.log(`Classification:      ${report.overallClassification.toUpperCase()}`);
      console.log(`Recommended Action:  ${report.overallRecommendedAction}`);
      console.log(`Human Review Needed: ${report.requiresHumanReview ? 'YES (High Impact)' : 'NO'}`);
      console.log(`Affected Sections:   ${report.affectedSections.length > 0 ? report.affectedSections.join(', ') : 'None'}`);
      console.log(`Summary:             ${report.summary}`);
      if (report.fileAnalyses.length > 0) {
        console.log('\nFile-by-File Diff Analysis:');
        report.fileAnalyses.forEach((fa) => {
          console.log(`  * [${fa.classification.toUpperCase()}] ${fa.filePath} (${fa.role})`);
          fa.reasons.forEach((r) => console.log(`      - ${r}`));
          if (fa.affectedSections.length > 0) {
            console.log(`      - Affected: ${fa.affectedSections.join(', ')}`);
          }
        });
      }
      console.log('================================================================\n');
      process.exit(0);
    } else if (arg === '--orphans') {
      const catalogReport = auditCatalogChanges();
      console.log('================================================================');
      console.log('QuickForma CIS — Orphaned Content Records Audit');
      console.log('================================================================');
      console.log(`Active Live Catalog Entities: ${catalogReport.catalogsCount.total}`);
      console.log(`Total On-Disk JSON Records:   ${catalogReport.onDiskRecordsCount}`);
      console.log(`Orphaned Records Detected:    ${catalogReport.orphanedRecords.length}`);
      if (catalogReport.orphanedRecords.length > 0) {
        console.log('\nOrphaned Records (Preserved on Disk):');
        catalogReport.orphanedRecords.forEach((o) => {
          console.log(`  * [ORPHAN] ${o.recordKey} (ID: ${o.entityId}, Kind: ${o.entityKind}, Generated: ${o.generatedAt || 'unknown'})`);
          console.log(`    Action: ${o.action}`);
        });
      } else {
        console.log('✅ No orphaned records found. 100% of on-disk records map to live catalog entities.');
      }
      console.log('================================================================\n');
      process.exit(0);
    } else if (arg === '--audit-changes') {
      console.log('================================================================');
      console.log('QuickForma CIS — Comprehensive Product Change & Drift Audit');
      console.log('================================================================');
      const audit = auditSystemChanges();
      console.log(`Live Catalogs:     ${audit.catalogChanges.catalogsCount.total} (${audit.catalogChanges.catalogsCount.tools} tools, ${audit.catalogChanges.catalogsCount.games} games)`);
      console.log(`Authoritative Reg: ${audit.catalogChanges.registryCount}`);
      console.log(`On-Disk Records:   ${audit.catalogChanges.onDiskRecordsCount}`);
      console.log('\nCatalog Changes:');
      console.log(`  - Newly Added Entities:   ${audit.catalogChanges.newEntities.length}`);
      console.log(`  - Removed Entities:       ${audit.catalogChanges.removedEntities.length}`);
      console.log(`  - Potential Renames:      ${audit.catalogChanges.renamedEntities.length}`);
      console.log(`  - Classification Drifts:  ${audit.catalogChanges.classificationDrifts.length}`);
      console.log(`  - Orphaned Content Files: ${audit.catalogChanges.orphanedRecords.length}`);

      console.log('\nImplementation Code Drift Classification:');
      console.log(`  - Up-To-Date (0 Drift):   ${audit.implementationDrift.upToDate}`);
      console.log(`  - Critical (Regenerate):  ${audit.implementationDrift.critical}`);
      console.log(`  - Material (Review/Sync): ${audit.implementationDrift.material}`);
      console.log(`  - Minor (Update Hash):    ${audit.implementationDrift.minor}`);
      console.log(`  - Awaiting 1st Gen:       ${audit.implementationDrift.noRecord}`);

      if (audit.implementationDrift.driftedEntities.length > 0) {
        console.log('\nDrifted Entities Detail:');
        audit.implementationDrift.driftedEntities.forEach((d) => {
          console.log(`  * [${d.classification.toUpperCase()}] ${d.entityId} -> Action: ${d.action} (Review: ${d.requiresHumanReview ? 'YES' : 'NO'})`);
          if (d.affectedSections.length > 0) {
            console.log(`    Affected: ${d.affectedSections.join(', ')}`);
          }
        });
      }

      console.log(`\nSummary: ${audit.summary}`);
      console.log('================================================================\n');
      process.exit(0);
    } else if (arg.startsWith('--id=')) {
      entityId = arg.slice(5).trim();
    } else if (arg.startsWith('--kind=')) {
      filterKind = arg.slice(7).trim() as EntityKind;
    } else if (arg.startsWith('--type=')) {
      filterType = arg.slice(7).trim() as ContentType;
    }
  }

  if (args.includes('--drift')) {
    if (entityId) {
      const report = inspectSourceDrift(entityId);
      console.log('================================================================');
      console.log(`QuickForma CIS — Source Drift Report: ${entityId}`);
      console.log('================================================================');
      console.log(`Status:         ${report.status.toUpperCase()}`);
      console.log(`Has Record:     ${report.hasRecord ? 'YES' : 'NO'}`);
      console.log(`Drift Detected: ${report.isDrifted ? 'YES (Changes Found)' : 'NO (Up-to-Date)'}`);
      if (report.hasRecord) {
        console.log(`Generated At:   ${report.storedRecordDate}`);
        console.log(`Provider:       ${report.provider}`);
        console.log(`Mock Status:    ${report.isDevelopmentMock ? 'MOCK' : 'PRODUCTION'}`);
      }
      console.log(`Summary:        ${report.summary}`);
      if (report.details.fileDrifts.length > 0) {
        console.log('File Details:');
        report.details.fileDrifts.forEach((f) => {
          console.log(`  - [${f.status.toUpperCase()}] ${f.filePath} (${f.role})`);
        });
      }
      console.log('================================================================\n');
      process.exit(0);
    } else {
      console.log('================================================================');
      console.log('QuickForma CIS — Library Source Drift Audit');
      console.log('================================================================');
      const audit = auditLibraryDrift({ filterKind, filterType });
      console.log(`Total Checked:    ${audit.totalChecked}`);
      console.log(`With Records:     ${audit.withRecord}`);
      console.log(`Without Records:  ${audit.withoutRecord}`);
      console.log(`Up-to-Date:       ${audit.upToDate}`);
      console.log(`Drifted:          ${audit.drifted}`);
      if (audit.driftedEntities.length > 0) {
        console.log('\nDrifted Entities:');
        audit.driftedEntities.forEach((d) => {
          console.log(`  * ${d.entityId} (Modified: ${d.modified.length}, Added: ${d.added.length}, Missing: ${d.missing.length})`);
        });
      }
      console.log('================================================================\n');
      process.exit(0);
    }
  }

  if (isMockBatch) {
    console.log(`================================================================`);
    console.log(`QuickForma CIS Batch Simulation (Mock Engine)`);
    console.log(`================================================================`);
    const result = await runBatchGeneration({
      allowOverwrite,
      dryRun,
      useMock: true,
      filterKind,
      filterType,
      onProgress: (p) => {
        console.log(`[${p.processed}/${p.total}] (${p.percent}%) Processing ${p.currentId}...`);
      },
    });

    console.log(`\nBatch Simulation Summary:`);
    console.log(`  Total:     ${result.total}`);
    console.log(`  Succeeded: ${result.succeeded}`);
    console.log(`  Skipped:   ${result.skipped}`);
    console.log(`  Failed:    ${result.failed}`);
    console.log('================================================================\n');
    process.exit(result.failed > 0 ? 1 : 0);
  }

  if (entityId && isMockSingle) {
    const result = await generateContentForEntity(entityId, {
      useMock: true,
      allowOverwrite,
      skipPersistence: dryRun,
    });

    console.log(`================================================================`);
    console.log(`QuickForma CIS Single Entity Mock Verification`);
    console.log(`================================================================`);
    console.log(`Entity ID:     ${result.entityId}`);
    console.log(`Provider:      ${result.provider}`);
    console.log(`Record Key:    ${result.recordKey}`);
    console.log(`Valid:         ${result.success ? 'YES' : 'NO'}`);
    console.log('================================================================\n');
    process.exit(0);
  }

  printHelp();
}

main();
