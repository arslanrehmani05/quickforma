/**
 * Content-readiness gate (Stage 30-40). Classification comes from astro/registry/content-readiness.generated.json
 * (written by scripts/astro_content_readiness.ts). Behaviour is controlled by ASTRO_INDEX_GATE:
 *   unset / "report" (default): nothing changes for visitors or crawlers; held pages stay indexable.
 *   "enforce": pages classified hold-* get <meta name="robots" content="noindex, follow">.
 * Metadata overrides (astro/registry/meta-overrides.json) apply only when an entry exists; empty by default.
 */
import readiness from './content-readiness.generated.json';
import metaOverrides from './meta-overrides.json';

type Row = { id: string; tier: string };
const tools = new Map<string, Row>((readiness.tools as Row[]).map((r) => [r.id, r]));
const games = new Map<string, Row>((readiness.games as Row[]).map((r) => [r.id, r]));

export const GATE_MODE: 'report' | 'enforce' = process.env.ASTRO_INDEX_GATE === 'enforce' ? 'enforce' : 'report';
export const tierOfTool = (id: string): string => tools.get(id)?.tier ?? 'hold-generic';
export const tierOfGame = (id: string): string => games.get(id)?.tier ?? 'hold-generic';
export const isHeldTier = (tier: string): boolean => tier.startsWith('hold');

/** robots meta value for a page, or undefined for "no robots meta". */
export const robotsFor = (kind: 'tool' | 'game', id: string): string | undefined => {
  if (GATE_MODE !== 'enforce') return undefined;
  const tier = kind === 'tool' ? tierOfTool(id) : tierOfGame(id);
  return isHeldTier(tier) ? 'noindex, follow' : undefined;
};

export const metaFor = (id: string, catalog: { metaTitle: string; metaDescription: string }): { title: string; description: string } => {
  const o = (metaOverrides as Record<string, { title: string; description: string }>)[id];
  return o ? { title: o.title, description: o.description } : { title: catalog.metaTitle, description: catalog.metaDescription };
};
