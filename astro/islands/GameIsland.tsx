import React from 'react';
import { MentalMathSprint } from '../../src/components/mind/MentalMathSprint';

/**
 * Pilot game island. The legacy games take an `onBack` callback (a function, which cannot be passed
 * as a prop from an .astro page), so this wrapper supplies it. In the Astro site "back" is a normal navigation.
 * Pilot covers one game only (math-sprint); the full 32-game map is Stage 60-70%.
 */
const GAMES: Record<string, React.ComponentType<{ onBack: () => void }>> = {
  'math-sprint': MentalMathSprint,
};

export default function GameIsland({ gameId }: { gameId: string }) {
  const Game = GAMES[gameId];
  if (!Game) return null;
  return <Game onBack={() => window.location.assign('/mind')} />;
}
