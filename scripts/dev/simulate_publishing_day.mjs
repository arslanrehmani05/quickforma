// Prints how the publishing guard behaves over a simulated day. Usage: node scripts/dev/simulate_publishing_day.mjs
import { simulateDay } from '../lib/simulate_publishing.mjs';
const rng = (seed) => () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const spread = (n, seed) => { const r = rng(seed); return Array.from({ length: n }, () => Math.floor(r() * 24 * 60)).sort((a, b) => a - b); };
console.log('publishes/day | deploys | max deploys in any 24 h | median publish-to-live (min) | worst (min) | alerts');
for (const [n, seed] of [[5, 1], [10, 4], [20, 2], [50, 5], [100, 3]]) { const r = simulateDay(spread(n, seed)); console.log(String(n).padStart(13), '|', String(r.deploys).padStart(7), '|', String(r.maxWindow24h).padStart(23), '|', String(r.p50).padStart(28), '|', String(r.maxLatency).padStart(11), '|', r.alerts); }
const burst = simulateDay(Array.from({ length: 15 }, (_, i) => 600 + i)); console.log('burst of 15 in 15 min ->', burst.deploys, 'deploys, worst latency', burst.maxLatency, 'min');
