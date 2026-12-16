import React, { useState, useEffect, useRef } from 'react';
import { GameTopBar } from './GameTopBar';
import { PersonalBestPanel } from './PersonalBestPanel';
import { generateLogicGrid, type LogicGridPuzzle } from '../../utils/mind/puzzleGenerators';
import { seeded, type Rng } from '../../utils/mind/rng';
import { ArrowLeft, Play, RotateCcw, Table, CheckCircle2, XCircle, Award, Check, X } from 'lucide-react';

interface LogicGridGameProps {
  onBack: () => void;
}

type GameState = 'idle' | 'playing' | 'puzzle-solved' | 'results';

// A new set every session: one 3×3 and two 4×4 grids, each with exactly one solution and no redundant clues.
const makePuzzles = (rng?: Rng): LogicGridPuzzle[] => [3, 4, 4].map((n) => generateLogicGrid(n, rng));
const emptyGrid = (n: number) => Array.from({ length: n }, () => Array<null | 'x' | 'check'>(n).fill(null));

export const LogicGridGame: React.FC<LogicGridGameProps> = ({ onBack }) => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [puzzleIndex, setPuzzleIndex] = useState<number>(0);
  const [PUZZLES, setPuzzles] = useState<LogicGridPuzzle[]>(() => makePuzzles(seeded(1)));
  const [score, setScore] = useState<number>(0);

  // 3x3 grid state: null | 'x' | 'check'
  const [gridState, setGridState] = useState<(null | 'x' | 'check')[][]>(emptyGrid(3));

  const [assignments, setAssignments] = useState<(number | null)[]>([null, null, null]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const startPuzzle = (index: number, set: LogicGridPuzzle[] = PUZZLES) => {
    const n = set[index].itemsA.length;
    setGridState(emptyGrid(n));
    setAssignments(Array(n).fill(null));
    setErrorMessage(null);
    setGameState('playing');
  };

  const handleStartGame = () => {
    const fresh = makePuzzles();
    setPuzzles(fresh);
    setPuzzleIndex(0);
    setScore(0);
    startPuzzle(0, fresh);
  };

  const toggleGridCell = (r: number, c: number) => {
    setGridState((prev) => {
      const next = prev.map((row) => [...row]);
      const cur = next[r][c];
      if (cur === null) next[r][c] = 'x';
      else if (cur === 'x') next[r][c] = 'check';
      else next[r][c] = null;
      return next;
    });
  };

  const setPlayerAssignment = (personIdx: number, targetIdx: number | null) => {
    setAssignments((prev) => {
      const next = [...prev];
      next[personIdx] = targetIdx;
      return next;
    });
    setErrorMessage(null);
  };

  const handleVerifySolution = () => {
    const cur = PUZZLES[puzzleIndex];
    if (assignments.some((a) => a === null)) {
      setErrorMessage(`Please make an assignment for all ${cur.itemsA.length} people before submitting.`);
      return;
    }

    const isAllCorrect = assignments.every((a, idx) => a === cur.solution[idx]);

    if (isAllCorrect) {
      setScore((s) => s + 300);
      setGameState('puzzle-solved');
    } else {
      setErrorMessage('One or more assignments contradict the deductive clues. Check your grid!');
    }
  };

  const handleNextPuzzle = () => {
    const next = puzzleIndex + 1;
    if (next >= PUZZLES.length) {
      setGameState('results');
    } else {
      setPuzzleIndex(next);
      startPuzzle(next);
    }
  };

  const currentPuzzle = PUZZLES[puzzleIndex];

  return (
    <div className="space-y-8 py-4 max-w-4xl mx-auto">
      <GameTopBar onBack={onBack} icon={<Table className="w-3.5 h-3.5" />} label="Deductive Logic Grid" />

      {gameState === 'idle' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-xs space-y-8 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <Table className="w-8 h-8" />
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              Deductive Logic Grid
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Based on constraint satisfaction and deductive cross-elimination. Read clues, toggle cells on the elimination
              matrix (tap to mark eliminated ✕ or confirmed ✓), and deduce the unique assignment.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Clue Deduction</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">Propositional Constraints</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Interactive Matrix</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">3×3 Cross-Elimination</p>
            </div>
          </div>

          <PersonalBestPanel gameId="logic-grid" mode="summary" />
          <button
            onClick={handleStartGame}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mx-auto"
          >
            <Play className="w-4 h-4 fill-white" />
            Begin Logic Puzzles
          </button>
        </div>
      )}

      {(gameState === 'playing' || gameState === 'puzzle-solved') && currentPuzzle && (
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Header */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
              Puzzle {puzzleIndex + 1} of {PUZZLES.length}: {currentPuzzle.title}
            </span>
            <div className="text-xs font-bold text-slate-800">
              Score: {score} pts
            </div>
          </div>

          {/* Clues & Matrix Container */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            {/* Clues List */}
            <div className="bg-indigo-50/50 border border-indigo-100 rounded-2xl p-5 space-y-2">
              <span className="text-xs font-black uppercase text-indigo-900 block">Deductive Clues:</span>
              <ul className="space-y-1.5 text-sm text-slate-700 font-medium">
                {currentPuzzle.clues.map((clue, idx) => (
                  <li key={idx} className="bg-white px-3 py-1.5 rounded-lg border border-indigo-100/60">
                    {clue}
                  </li>
                ))}
              </ul>
            </div>

            {/* Interactive Elimination Grid */}
            <div className="space-y-3">
              <span className="text-xs font-extrabold text-slate-500 uppercase tracking-wider block text-center">
                Deduction Matrix (Tap cells to toggle ✕ / ✓):
              </span>

              <div className="overflow-x-auto">
                <table className="w-full text-center border-collapse">
                  <thead>
                    <tr>
                      <th scope="col" className="p-2 border border-slate-200 bg-slate-50 text-xs font-bold text-slate-500"><span className="sr-only">Row item</span></th>
                      {currentPuzzle.itemsB.map((itemB, c) => (
                        <th scope="col" key={c} className="p-2 border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700">
                          {itemB}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {currentPuzzle.itemsA.map((itemA, r) => (
                      <tr key={r}>
                        <th scope="row" className="p-2 border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 text-left">
                          {itemA}
                        </th>
                        {currentPuzzle.itemsB.map((_, c) => {
                          const state = gridState[r][c];
                          return (
                            <td key={c} className="border border-slate-200 p-0 text-sm font-black">
                              {/* a real button, so the grid can be used from the keyboard and read by a screen reader */}
                              <button
                                type="button"
                                onClick={() => toggleGridCell(r, c)}
                                aria-label={`${itemA} and ${currentPuzzle.itemsB[c]}: ${state === 'x' ? 'ruled out' : state === 'check' ? 'a match' : 'not marked'}. Activate to change.`}
                                className="block w-full p-3 hover:bg-slate-50 cursor-pointer transition-colors"
                              >
                                {state === 'x' && <span className="text-rose-700" aria-hidden="true">✕</span>}
                                {state === 'check' && <span className="text-emerald-700" aria-hidden="true">✓</span>}
                                {state === null && <span className="text-slate-500" aria-hidden="true">·</span>}
                              </button>
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Assignment Dropdowns / Pickers */}
            <div className="space-y-3 pt-2 border-t border-slate-100">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider block text-center">
                Final Deductive Solution:
              </span>

              <div className={`grid grid-cols-2 gap-3 ${currentPuzzle.itemsA.length > 3 ? 'sm:grid-cols-4' : 'sm:grid-cols-3'}`}>
                {currentPuzzle.itemsA.map((person, pIdx) => (
                  <div key={pIdx} className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-center">
                    <span className="text-xs font-bold text-slate-600 block">{person}</span>
                    <select
                      aria-label={`Match for ${person}`}
                      value={assignments[pIdx] ?? ''}
                      onChange={(e) => setPlayerAssignment(pIdx, e.target.value === '' ? null : Number(e.target.value))}
                      className="w-full text-xs font-bold py-1.5 px-2 rounded-lg border border-slate-200 bg-white text-slate-800"
                    >
                      <option value="">Select...</option>
                      {currentPuzzle.itemsB.map((dest, dIdx) => (
                        <option key={dIdx} value={dIdx}>
                          {dest}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>

              {errorMessage && (
                <p className="text-xs font-bold text-rose-700 text-center">{errorMessage}</p>
              )}
            </div>

            {/* Action Bar */}
            {gameState === 'puzzle-solved' ? (
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-center space-y-3">
                <span className="text-sm font-extrabold text-emerald-800 flex items-center justify-center gap-1.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                  Puzzle Deductions 100% Correct!
                </span>
                <button
                  onClick={handleNextPuzzle}
                  className="px-6 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow-sm transition-all"
                >
                  {puzzleIndex + 1 >= PUZZLES.length ? 'View Final Results' : 'Next Puzzle →'}
                </button>
              </div>
            ) : (
              <button
                onClick={handleVerifySolution}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all"
              >
                Submit Deductions
              </button>
            )}
          </div>
        </div>
      )}

      {gameState === 'results' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-xs space-y-8 text-center max-w-xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <Award className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-900">All Logic Grids Solved!</h2>
            <p className="text-sm text-slate-500">
              Evaluated on propositional elimination, matrix deduction, and constraint satisfaction.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Puzzles Cleared</span>
              <p className="text-3xl font-black text-indigo-600 mt-1">{PUZZLES.length} / {PUZZLES.length}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Logic Score</span>
              <p className="text-3xl font-black text-slate-900 mt-1">{score}</p>
            </div>
          </div>

          <PersonalBestPanel gameId="logic-grid" mode="result" value={score} />
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              onClick={handleStartGame}
              className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            <button
              onClick={onBack}
              className="px-6 py-3 bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 rounded-2xl font-bold text-sm transition-all"
            >
              Return to Mind Suite
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
