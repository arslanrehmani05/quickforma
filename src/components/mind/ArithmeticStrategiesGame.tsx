import React, { useState, useEffect } from 'react';
import { GameTopBar } from './GameTopBar';
import { PersonalBestPanel } from './PersonalBestPanel';
import { generateStrategyProblems, type StrategyProblem } from '../../utils/mind/puzzleGenerators';
import { seeded, type Rng } from '../../utils/mind/rng';
import { ArrowLeft, Play, RotateCcw, Calculator, CheckCircle2, XCircle, Award, Sparkles } from 'lucide-react';

interface ArithmeticStrategiesGameProps {
  onBack: () => void;
}

type GameState = 'idle' | 'playing' | 'round-feedback' | 'results';

// Six problems per session, one from each of six different shortcut strategies (out of nine), with random numbers.
const make = (rng?: Rng): StrategyProblem[] => generateStrategyProblems(6, rng);

export const ArithmeticStrategiesGame: React.FC<ArithmeticStrategiesGameProps> = ({ onBack }) => {
  const [gameState, setGameState] = useState<GameState>('idle');
  const [STRATEGY_PROBLEMS, setSet] = useState<StrategyProblem[]>(() => make(seeded(1)));
  const [problemIndex, setProblemIndex] = useState<number>(0);
  const [score, setScore] = useState<number>(0);
  const [correctCount, setCorrectCount] = useState<number>(0);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [lastCorrect, setLastCorrect] = useState<boolean | null>(null);

  const handleStartGame = () => {
    setSet(make());
    setProblemIndex(0);
    setScore(0);
    setCorrectCount(0);
    setSelectedOption(null);
    setLastCorrect(null);
    setGameState('playing');
  };

  const handleSelectOption = (choice: number) => {
    if (gameState !== 'playing') return;

    setSelectedOption(choice);
    const p = STRATEGY_PROBLEMS[problemIndex];
    const isCorrect = choice === p.answer;
    setLastCorrect(isCorrect);
    setGameState('round-feedback');

    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setScore((s) => s + 250);
    }
  };

  const handleNext = () => {
    const next = problemIndex + 1;
    if (next >= STRATEGY_PROBLEMS.length) {
      setGameState('results');
    } else {
      setProblemIndex(next);
      setSelectedOption(null);
      setLastCorrect(null);
      setGameState('playing');
    }
  };

  const currentProblem = STRATEGY_PROBLEMS[problemIndex];

  return (
    <div className="space-y-8 py-4 max-w-4xl mx-auto">
      <GameTopBar onBack={onBack} icon={<Calculator className="w-3.5 h-3.5" />} label="Mental Arithmetic Strategies" />

      {gameState === 'idle' && (
        <div className="bg-white border border-slate-200 rounded-3xl p-8 sm:p-12 shadow-xs space-y-8 text-center max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 text-indigo-600 flex items-center justify-center mx-auto">
            <Calculator className="w-8 h-8" />
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">
              Mental Arithmetic Strategies
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Master elegant mental decomposition techniques including rounding compensation, doubling/halving, difference of
              squares, and Vedic shortcut formulas.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-left">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Focus</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">Decomposition &amp; Shortcuts</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Problems</span>
              <p className="font-bold text-slate-800 text-sm mt-0.5">{STRATEGY_PROBLEMS.length} Strategic Drills</p>
            </div>
          </div>

          <PersonalBestPanel gameId="mental-arithmetic-strategies" mode="summary" />
          <button
            onClick={handleStartGame}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2 mx-auto"
          >
            <Play className="w-4 h-4 fill-white" />
            Begin Arithmetic Strategies
          </button>
        </div>
      )}

      {(gameState === 'playing' || gameState === 'round-feedback') && currentProblem && (
        <div className="space-y-6 max-w-2xl mx-auto">
          {/* Header */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center justify-between">
            <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
              Problem {problemIndex + 1} of {STRATEGY_PROBLEMS.length}
            </span>
            <div className="text-xs font-bold text-slate-800">
              Score: {score} pts
            </div>
          </div>

          {/* Problem Card */}
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
            <div className="text-center space-y-2">
              <span className="text-xs font-extrabold uppercase text-indigo-600 bg-indigo-50 px-3 py-1 rounded-full inline-block">
                Strategy: {currentProblem.strategyName}
              </span>
              <div className="py-6">
                <span className="text-4xl sm:text-5xl font-black text-slate-900 tracking-tight">
                  {currentProblem.problemText.replace('Calculate: ', '')}
                </span>
              </div>
            </div>

            {/* Answer Options */}
            <div className="grid grid-cols-2 gap-3">
              {currentProblem.options.map((opt) => {
                const isSelected = selectedOption === opt;
                const isCorrect = opt === currentProblem.answer;

                let btnClass = 'border-slate-200 bg-white hover:bg-slate-50 text-slate-800';
                if (gameState === 'round-feedback') {
                  if (isCorrect) btnClass = 'border-emerald-500 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200';
                  else if (isSelected && !isCorrect) btnClass = 'border-rose-500 bg-rose-50 text-rose-900 ring-2 ring-rose-200';
                }

                return (
                  <button
                    key={opt}
                    disabled={gameState !== 'playing'}
                    onClick={() => handleSelectOption(opt)}
                    className={`py-3.5 px-4 rounded-2xl border-2 font-bold text-base transition-all active:scale-95 disabled:cursor-default ${btnClass}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>

            {/* Step-by-Step Mental Explanation */}
            {gameState === 'round-feedback' && (
              <div className="space-y-4 pt-2 border-t border-slate-100">
                <div className={`p-5 rounded-2xl border text-xs space-y-2 ${
                  lastCorrect ? 'bg-emerald-50 border-emerald-200 text-emerald-900' : 'bg-slate-50 border-slate-200 text-slate-800'
                }`}>
                  <span className="font-black uppercase tracking-wider block">
                    {lastCorrect ? '✓ Correct Answer!' : 'Step-by-Step Mental Shortcut:'}
                  </span>
                  <ul className="space-y-1 font-medium text-slate-700">
                    {currentProblem.stepsExplanation.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ul>
                </div>

                <button
                  onClick={handleNext}
                  className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-xs shadow-md transition-all"
                >
                  {problemIndex + 1 >= STRATEGY_PROBLEMS.length ? 'View Final Results' : 'Next Strategy Drill →'}
                </button>
              </div>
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
            <h2 className="text-2xl font-black text-slate-900">Drills Completed!</h2>
            <p className="text-sm text-slate-500">
              Evaluated on mental decomposition, compensation, and algebraic shortcut execution.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Correct Drills</span>
              <p className="text-3xl font-black text-indigo-600 mt-1">{correctCount} / {STRATEGY_PROBLEMS.length}</p>
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 text-center">
              <span className="text-[10px] font-extrabold text-slate-600 uppercase">Total Score</span>
              <p className="text-3xl font-black text-slate-900 mt-1">{score}</p>
            </div>
          </div>

          <PersonalBestPanel gameId="mental-arithmetic-strategies" mode="result" value={score} />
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
