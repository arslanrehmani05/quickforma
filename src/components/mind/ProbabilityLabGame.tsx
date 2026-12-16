import React, { useState, useEffect } from 'react';
import { GameTopBar } from './GameTopBar';
import { PersonalBestPanel } from './PersonalBestPanel';
import { generateLabExperiments, type LabExperiment } from '../../utils/mind/puzzleGenerators';
import { seeded, type Rng } from '../../utils/mind/rng';
import { ArrowLeft, Play, RotateCcw, PieChart, Sparkles, CheckCircle2, Award, RefreshCw } from 'lucide-react';

interface ProbabilityLabGameProps {
  onBack: () => void;
}

type LabPhase = 'predict' | 'simulating' | 'results';

// Three experiments per session, drawn from eight families with random parameters (dice sums, coin runs, draws without
// replacement, shared weekdays, card draws...). The stated percentage is exact and the simulation runs live.
const makeExperiments = (rng?: Rng): LabExperiment[] => generateLabExperiments(3, rng);

export const ProbabilityLabGame: React.FC<ProbabilityLabGameProps> = ({ onBack }) => {
  const [experimentIdx, setExperimentIdx] = useState<number>(0);
  const [phase, setPhase] = useState<LabPhase>('predict');
  const [userPrediction, setUserPrediction] = useState<number>(20);

  // Simulation results
  const [simCount, setSimCount] = useState<number>(0);
  const [successCount, setSuccessCount] = useState<number>(0);
  const [score, setScore] = useState<number>(0);

  // Server render uses a fixed set; the browser swaps in a fresh random set as soon as the game loads.
  const [EXPERIMENTS, setExperiments] = useState<LabExperiment[]>(() => makeExperiments(seeded(1)));
  useEffect(() => { setExperiments(makeExperiments()); }, []);
  const currentExp = EXPERIMENTS[experimentIdx];

  const handleRunSimulation = () => {
    setPhase('simulating');
    setSimCount(0);
    setSuccessCount(0);

    const totalSims = 1000;
    let localSuccess = 0;

    // Run batch simulation in increments for visual feedback
    let current = 0;
    const interval = setInterval(() => {
      const step = 50;
      for (let i = 0; i < step; i++) {
        if (currentExp.runTrial()) {
          localSuccess++;
        }
      }
      current += step;
      setSimCount(current);
      setSuccessCount(localSuccess);

      if (current >= totalSims) {
        clearInterval(interval);
        // Calculate points based on prediction error
        const error = Math.abs(userPrediction - currentExp.theoreticalPct);
        const pts = Math.max(50, Math.round(300 - error * 15));
        setScore((s) => s + pts);
        setPhase('results');
      }
    }, 25);
  };

  const handleNextExperiment = () => {
    const next = experimentIdx + 1;
    if (next < EXPERIMENTS.length) {
      setExperimentIdx(next);
      setUserPrediction(20);
      setPhase('predict');
    }
  };

  const empiricalPct = simCount > 0 ? ((successCount / simCount) * 100).toFixed(1) : '0';

  return (
    <div className="space-y-8 py-4 max-w-4xl mx-auto">
      <GameTopBar onBack={onBack} icon={<PieChart className="w-3.5 h-3.5" />} label="Probability &amp; Monte Carlo Lab" />

      <div className="space-y-6 max-w-2xl mx-auto">
        {/* Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center justify-between">
          <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-full">
            Experiment {experimentIdx + 1} of {EXPERIMENTS.length}: {currentExp.title}
          </span>
          <span className="text-xs font-bold text-slate-800">
            Total Score: {score} pts
          </span>
        </div>

        {/* Experiment Arena */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="space-y-2">
            <h2 className="text-xl font-black text-slate-900">{currentExp.title}</h2>
            <p className="text-sm text-slate-600 leading-relaxed">{currentExp.description}</p>
          </div>

          {phase === 'predict' && experimentIdx === 0 && <PersonalBestPanel gameId="probability-lab" mode="summary" />}

          {phase === 'predict' && (
            <div className="space-y-6 p-6 bg-slate-50 border border-slate-200 rounded-2xl">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-extrabold uppercase text-slate-500">
                    Your Probability Prediction:
                  </span>
                  <span className="text-2xl font-black text-indigo-600">{userPrediction}%</span>
                </div>
                <input
                  type="range"
                  aria-label="Your probability prediction, in percent"
                  aria-valuetext={`${userPrediction} percent`}
                  min="0"
                  max="100"
                  step="0.5"
                  value={userPrediction}
                  onChange={(e) => setUserPrediction(parseFloat(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
              </div>

              <button
                onClick={handleRunSimulation}
                className="w-full py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Run 1,000 Monte Carlo Simulations
              </button>
            </div>
          )}

          {(phase === 'simulating' || phase === 'results') && (
            <div className="space-y-6 p-6 bg-slate-50 border border-slate-200 rounded-2xl">
              {/* Progress Counters */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                  <span className="text-[10px] font-extrabold text-slate-600 uppercase">Simulated Trials</span>
                  <p className="text-2xl font-black text-slate-900 mt-0.5">{simCount} / 1,000</p>
                </div>
                <div className="bg-white border border-slate-200 rounded-xl p-4 text-center">
                  <span className="text-[10px] font-extrabold text-slate-600 uppercase">Observed Frequency</span>
                  <p className="text-2xl font-black text-emerald-700 mt-0.5">{empiricalPct}%</p>
                </div>
              </div>

              {phase === 'results' && (
                <div className="space-y-4 pt-2 border-t border-slate-200">
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-600 block font-bold uppercase text-[10px]">Theoretical Exact</span>
                      <strong className="text-indigo-600 text-base">{currentExp.theoreticalPct}%</strong>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-slate-200">
                      <span className="text-slate-600 block font-bold uppercase text-[10px]">Your Prediction</span>
                      <strong className="text-slate-800 text-base">{userPrediction}%</strong>
                    </div>
                  </div>

                  <div className="p-4 bg-indigo-50/70 border border-indigo-200 rounded-xl text-xs space-y-1 text-slate-700">
                    <span className="font-extrabold text-indigo-900 block">Law of Large Numbers:</span>
                    <p>{currentExp.explanation}</p>
                    <p className="text-[11px] text-slate-600 pt-1">
                      * As sample size increases toward infinity, empirical trial frequencies converge upon the theoretical probability.
                    </p>
                  </div>

                  {experimentIdx + 1 < EXPERIMENTS.length ? (
                    <button
                      onClick={handleNextExperiment}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all"
                    >
                      Next Experiment →
                    </button>
                  ) : (
                    <>
                    <PersonalBestPanel gameId="probability-lab" mode="result" value={score} />
                    <button
                      onClick={() => {
                        setExperiments(makeExperiments());
                        setExperimentIdx(0);
                        setUserPrediction(20);
                        setScore(0); // a new set of three starts a new total (it used to keep adding to the last set's score)
                        setPhase('predict');
                      }}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-sm transition-all"
                    >
                      Run 3 new experiments
                    </button>
                    </>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
