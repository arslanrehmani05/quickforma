import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

// Regression: Tower of Hanoi's "Cognitive Faculties Exercised" used different field names (skill, cognitiveDomain,
// realWorldApplication) from the page template (skillName, description), so its two cards rendered empty on the live
// page. Every list the game page renders must have non-empty text in the fields the template reads.
const dir = path.resolve(__dirname, '../../content/games/cognitive_game');
const shape: Record<string, string[]> = {
  skillsExercised: ['skillName', 'description'],
  keyFeatures: ['title', 'description'],
  mechanics: ['phase', 'description'],
  gameplayTips: ['tipTitle', 'explanation'],
  controls: ['action', 'keyOrGesture'],
  faqs: ['question', 'directAnswer'],
};

describe('game page content has the fields the page template reads', () => {
  const files = fs.readdirSync(dir).filter((f) => f.endsWith('.json'));
  it('there are 32 game records', () => expect(files).toHaveLength(32));
  for (const f of files) {
    it(`${f}: no empty cards or questions`, () => {
      const c = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')).content;
      for (const [field, keys] of Object.entries(shape)) {
        expect(Array.isArray(c[field]), `${f} ${field}`).toBe(true);
        c[field].forEach((item: any, i: number) => {
          for (const k of keys) expect(String(item?.[k] ?? '').trim(), `${f} ${field}[${i}].${k}`).not.toBe('');
        });
      }
    });
  }
});
