/**
 * Safe access to a tool's SEO content for the static build.
 *
 * The Content Intelligence System adapter (src/types/content) throws for generator records that use an
 * older layout (e.g. `sampleDocument.sectionsOrClauses` instead of `keyIncludedSections`). Those records are
 * owned by the content workflow and are NOT modified here. Instead the build degrades to the generic
 * fallback for that tool and records it, so the page still builds and the defect is visible (see
 * tests/astro/seoDataAll.test.ts, which pins the known list).
 */
import { getToolSeoDataWithFallback } from '../../src/engine/content/contentLoader';
import { createFallbackToolSeoData } from '../../src/data/sampleToolSeoData';
import type { ToolSeoData } from '../../src/types/seo';

export const SEO_DEGRADED: string[] = [];

export function safeToolSeoData(id: string): ToolSeoData {
  try {
    return getToolSeoDataWithFallback(id);
  } catch (e) {
    SEO_DEGRADED.push(id);
    console.warn(`[seo] content record for "${id}" is incompatible with the adapter (${(e as Error).message}); using generic fallback`);
    return createFallbackToolSeoData(id);
  }
}
