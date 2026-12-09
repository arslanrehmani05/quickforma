import { describe, it, expect } from 'vitest';
import {
  buildDependencyGraph,
  getDependenciesForEntity,
  findDependentEntities,
  auditDependencyGraph,
  detectDependencyChanges,
  categorizeDependency,
  getRelevantContentSectionsForCategory,
  normalizeRepoPath,
  DependencyGraph,
} from '../../src/engine/content/dependencyGraph.ts';
import { inspectFileImpact } from '../../src/engine/content/changeDetector.ts';

describe('CIS Dependency Graph & Affected-Content Mapping', () => {
  const graph = buildDependencyGraph();

  describe('Graph Construction & Entity Coverage', () => {
    it('builds complete dependency graph across all 510 registered entities', () => {
      expect(graph).toBeDefined();
      expect(graph.entityMaps.size).toBe(510);
      expect(graph.nodes.size).toBeGreaterThan(30);
      expect(graph.fileToEntitiesIndex.size).toBeGreaterThan(30);
    });

    it('generates an accurate system-wide audit summary', () => {
      const audit = auditDependencyGraph();
      expect(audit.totalEntities).toBe(510);
      expect(audit.totalEdges).toBeGreaterThan(2000);
      expect(audit.sharedDependencyFiles).toBeGreaterThan(25);
      expect(audit.isolatedDependencyFiles).toBeGreaterThanOrEqual(0);
      expect(audit.byCategory.calculation_engine).toBeGreaterThan(0);
      expect(audit.byCategory.game_engine).toBeGreaterThan(0);
      expect(audit.byCategory.ui_presentation).toBeGreaterThan(0);
      expect(audit.topSharedDependencies.length).toBeGreaterThan(5);
    });
  });

  describe('Direct Entity Dependency Resolution', () => {
    it('resolves direct calculation engine dependency for freelance-hourly-rate-calculator', () => {
      const map = getDependenciesForEntity('freelance-hourly-rate-calculator');
      expect(map).not.toBeNull();
      expect(map?.entityId).toBe('freelance-hourly-rate-calculator');
      expect(map?.entityKind).toBe('tool');
      expect(map?.primaryComponent).toContain('FreelanceHourlyRateCalculator.tsx');

      const calcEdge = map?.edges.find((e) =>
        e.dependencyFilePath.includes('src/utils/calculators/freelanceRate.ts')
      );
      expect(calcEdge).toBeDefined();
      expect(calcEdge?.isDirect).toBe(true);
      expect(calcEdge?.category).toBe('calculation_engine');
      expect(calcEdge?.lineNumber).toBeGreaterThan(0);
      expect(calcEdge?.importStatement).toContain('calculateFreelanceRate');
      expect(calcEdge?.relevantContentSections).toContain('howItWorks.formula');
      expect(calcEdge?.relevantContentSections).toContain('workedExample.stepsExplanation');
    });

    it('resolves direct dependencies for a cognitive game', () => {
      const map = getDependenciesForEntity('math-sprint');
      expect(map).not.toBeNull();
      expect(map?.entityKind).toBe('game');
      expect(map?.primaryComponent).toContain('MathSprint.tsx');

      const gameEdge = map?.edges.find((e) =>
        e.dependencyFilePath.includes('src/utils/mindGenerators.ts')
      );
      expect(gameEdge).toBeDefined();
      expect(gameEdge?.category).toBe('game_engine');
      expect(gameEdge?.relevantContentSections).toContain('scoringMethodology');
      expect(gameEdge?.relevantContentSections).toContain('mechanics');
    });
  });

  describe('Shared Dependency Impact & Content Section Mapping', () => {
    it('identifies all 5 tools dependent on statisticsEngine.ts with calculation_engine impact', () => {
      const impact = findDependentEntities('src/utils/math/statisticsEngine.ts');
      expect(impact.isShared).toBe(true);
      expect(impact.category).toBe('calculation_engine');
      expect(impact.dependentCount).toBe(5);

      const dependentIds = impact.dependentEntities.map((d) => d.entityId);
      expect(dependentIds).toContain('average-calculator');
      expect(dependentIds).toContain('descriptive-statistics-calculator');
      expect(dependentIds).toContain('z-score-calculator');
      expect(dependentIds).toContain('probability-distributions-calculator');
      expect(dependentIds).toContain('confidence-interval-calculator');

      // Every dependent must have regenerate_content recommended action
      impact.dependentEntities.forEach((dep) => {
        expect(dep.recommendedAction).toBe('regenerate_content');
        expect(dep.affectedContentSections).toContain('howItWorks.formula');
        expect(dep.affectedContentSections).toContain('workedExample.stepsExplanation');
        expect(dep.affectedContentSections).toContain('interpretResults');
      });
    });

    it('identifies all 6 sprint games dependent on mindGenerators.ts with game_engine impact', () => {
      const impact = findDependentEntities('src/utils/mindGenerators.ts');
      expect(impact.isShared).toBe(true);
      expect(impact.category).toBe('game_engine');
      expect(impact.dependentCount).toBe(6);

      const dependentIds = impact.dependentEntities.map((d) => d.entityId);
      expect(dependentIds).toContain('math-sprint');
      expect(dependentIds).toContain('number-sense');
      expect(dependentIds).toContain('pattern-challenge');
      expect(dependentIds).toContain('logic-challenge');
      expect(dependentIds).toContain('probability-challenge');
      expect(dependentIds).toContain('focus-challenge');

      impact.dependentEntities.forEach((dep) => {
        expect(dep.recommendedAction).toBe('regenerate_content');
        expect(dep.affectedContentSections).toContain('scoringMethodology');
        expect(dep.affectedContentSections).toContain('mechanics');
        expect(dep.affectedContentSections).toContain('sessionStructure');
      });
    });

    it('identifies physicsEngine.ts dependent tools', () => {
      const impact = findDependentEntities('src/utils/science/physicsEngine.ts');
      expect(impact.isShared).toBe(true);
      expect(impact.category).toBe('calculation_engine');
      expect(impact.dependentCount).toBe(5);
      impact.dependentEntities.forEach((dep) => {
        expect(dep.recommendedAction).toBe('regenerate_content');
      });
    });

    it('identifies SimpleCalculatorTemplate.tsx as shared_template affecting howToUse and keyFeatures', () => {
      // Only the discount calculator still uses this template (loan payoff now has its own layout), so it is not "shared".
      const impact = findDependentEntities('src/components/templates/SimpleCalculatorTemplate.tsx');
      expect(impact.category).toBe('shared_template');
      expect(impact.dependentCount).toBeGreaterThanOrEqual(1);

      impact.dependentEntities.forEach((dep) => {
        expect(dep.recommendedAction).toBe('review_and_regenerate');
        expect(dep.affectedContentSections).toContain('howToUse.steps');
        expect(dep.affectedContentSections).toContain('keyFeatures');
      });
    });

    it('classifies UI presentation components as non-formula impacting', () => {
      const impact = findDependentEntities('src/components/ui/ToolHeader.tsx');
      expect(impact.isShared).toBe(true);
      expect(impact.category).toBe('ui_presentation');
      expect(impact.dependentCount).toBeGreaterThan(400);

      impact.dependentEntities.forEach((dep) => {
        expect(dep.recommendedAction).toBe('update_fingerprint_only');
        expect(dep.affectedContentSections).not.toContain('howItWorks.formula');
      });
    });
  });

  describe('Edge Cases & Change Detection Integration', () => {
    it('returns zero dependents gracefully for an unimported or non-existent file', () => {
      const impact = findDependentEntities('src/utils/nonExistentUtility.ts');
      expect(impact.isShared).toBe(false);
      expect(impact.dependentCount).toBe(0);
      expect(impact.dependentEntities).toHaveLength(0);
      expect(impact.summary).toContain('0 dependents');
    });

    it('normalizes relative, absolute, and Windows/Unix file paths consistently', () => {
      const p1 = normalizeRepoPath('src/utils/math/statisticsEngine.ts');
      const p2 = normalizeRepoPath(`${process.cwd()}/src/utils/math/statisticsEngine.ts`);
      expect(p1).toBe('src/utils/math/statisticsEngine.ts');
      expect(p2).toBe('src/utils/math/statisticsEngine.ts');
    });

    it('detects added and removed dependency deltas between graph snapshots', () => {
      const mockOldGraph: DependencyGraph = {
        nodes: new Map(),
        fileToEntitiesIndex: new Map(),
        entityMaps: new Map([
          [
            'test-tool',
            {
              entityId: 'test-tool',
              entityKind: 'tool',
              primaryComponent: 'src/components/tools/TestTool.tsx',
              directDependencies: ['src/utils/math/statisticsEngine.ts'],
              transitiveDependencies: [],
              allDependencies: ['src/utils/math/statisticsEngine.ts'],
              sharedDependencies: ['src/utils/math/statisticsEngine.ts'],
              edges: [
                {
                  entityId: 'test-tool',
                  entityKind: 'tool',
                  primaryComponentPath: 'src/components/tools/TestTool.tsx',
                  dependencyFilePath: 'src/utils/math/statisticsEngine.ts',
                  category: 'calculation_engine',
                  isDirect: true,
                  dependencyChain: ['src/utils/math/statisticsEngine.ts'],
                  importStatement: "import { mean } from '../../utils/math/statisticsEngine';",
                  lineNumber: 4,
                  relevantContentSections: ['howItWorks.formula'],
                },
              ],
            },
          ],
        ]),
      };

      const mockNewGraph: DependencyGraph = {
        nodes: new Map(),
        fileToEntitiesIndex: new Map(),
        entityMaps: new Map([
          [
            'test-tool',
            {
              entityId: 'test-tool',
              entityKind: 'tool',
              primaryComponent: 'src/components/tools/TestTool.tsx',
              directDependencies: ['src/utils/calculators/newEngine.ts'],
              transitiveDependencies: [],
              allDependencies: ['src/utils/calculators/newEngine.ts'],
              sharedDependencies: [],
              edges: [
                {
                  entityId: 'test-tool',
                  entityKind: 'tool',
                  primaryComponentPath: 'src/components/tools/TestTool.tsx',
                  dependencyFilePath: 'src/utils/calculators/newEngine.ts',
                  category: 'calculation_engine',
                  isDirect: true,
                  dependencyChain: ['src/utils/calculators/newEngine.ts'],
                  importStatement: "import { calc } from '../../utils/calculators/newEngine';",
                  lineNumber: 5,
                  relevantContentSections: ['howItWorks.formula'],
                },
              ],
            },
          ],
        ]),
      };

      const delta = detectDependencyChanges(mockOldGraph, mockNewGraph);
      expect(delta.addedDependencies).toHaveLength(1);
      expect(delta.addedDependencies[0].filePath).toBe('src/utils/calculators/newEngine.ts');
      expect(delta.removedDependencies).toHaveLength(1);
      expect(delta.removedDependencies[0].filePath).toBe('src/utils/math/statisticsEngine.ts');
    });

    it('inspectFileImpact forwards cleanly to findDependentEntities via changeDetector export', () => {
      const impact1 = findDependentEntities('src/utils/math/statisticsEngine.ts');
      const impact2 = inspectFileImpact('src/utils/math/statisticsEngine.ts');
      expect(impact1.dependentCount).toBe(impact2.dependentCount);
      expect(impact1.category).toBe(impact2.category);
      expect(impact1.isShared).toBe(impact2.isShared);
    });
  });
});

