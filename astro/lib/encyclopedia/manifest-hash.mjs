// Deterministic fingerprint of the published Encyclopedia state (ids + revisions only).
// Shared by the Astro build (build-manifest.json) and scripts/encyclopedia_sync_check.mjs, so the check
// "has Sanity changed since the live site was built?" compares like with like.
import { createHash } from 'node:crypto';

/** @param {{_id: string, _rev: string}[]} docs  entries and categories together */
export function manifestHash(docs) {
  const lines = docs.map((d) => `${d._id}:${d._rev}`).sort();
  return createHash('sha256').update(lines.join('\n')).digest('hex').slice(0, 32);
}
