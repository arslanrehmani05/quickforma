import React, { useState } from 'react';
import {
  Brain,
  Clock,
  Sparkles,
  Gamepad2,
  Trophy,
  Target,
  Sliders,
  HelpCircle,
  ChevronDown,
  ShieldCheck,
  AlertTriangle,
  Lightbulb,
  CheckCircle2,
  Flame,
} from 'lucide-react';
import { getGeneratedGameSeoData } from '../../engine/content/contentLoader';
import { MIND_GAMES_CATALOG } from '../../data/mindGamesCatalog';
import { GameSeoData } from '../../types/content/index';

interface GameEducationalSectionProps {
  gameId: string;
  /** Optional canonical URL for this game's JSON-LD. Defaults to the legacy /mind?game=<id> URL. */
  canonicalUrl?: string;
}

export const GameEducationalSection: React.FC<GameEducationalSectionProps> = ({ gameId, canonicalUrl }) => {
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const generatedData = getGeneratedGameSeoData(gameId);
  const catalogMeta = MIND_GAMES_CATALOG.find((g) => g.id === gameId);

  // If no generated data and no catalog entry, return nothing
  if (!generatedData && !catalogMeta) {
    return null;
  }

  const name = generatedData?.name || catalogMeta?.title || 'Cognitive Challenge';
  const category = generatedData?.category || catalogMeta?.category || 'Cognitive';
  const currentUrl = canonicalUrl ?? `https://www.quickforma.com/mind?game=${gameId}`;

  // Build fallback data if pending generation
  const activeData: GameSeoData = generatedData || {
    id: gameId,
    name: catalogMeta?.title || 'Cognitive Challenge',
    pillar: 'Cognitive',
    category: catalogMeta?.category || 'attention',
    seo: {
      title: `${catalogMeta?.title || 'Cognitive Challenge'} — QuickForma Mind Suite`,
      description: catalogMeta?.description || 'Free interactive cognitive challenge on QuickForma.',
      keywords: ['cognitive game', 'brain training', 'client side game'],
    },
    atAGlance: {
      categoryLabel: catalogMeta?.badge || 'Cognitive Agility',
      bestFor: 'Knowledge workers, students, and professionals seeking mental warmups',
      privacy: '100% Client-Side RAM (Zero score logging to external servers)',
      timeRequired: catalogMeta?.format || '60 Seconds',
      cost: 'Free Forever ($0 No Signup)',
      lastUpdated: 'November 2026',
    },
    overview: {
      whatItDoes: catalogMeta?.description || 'Interactive client-side cognitive challenge.',
      whoShouldUseIt: 'Anyone looking to exercise working memory, reaction speed, and focus.',
      whenToUseIt: 'During work breaks, morning warmups, or study intervals.',
      whyItIsUseful: 'Exercises specific cognitive faculties in rapid, zero-latency micro-sessions.',
    },
    gameObjective: catalogMeta?.description || 'Achieve the highest accurate score within the session.',
    sessionStructure: catalogMeta?.format || '60-second timed sprint',
    mechanics: [
      {
        phase: 'Stimulus Presentation',
        description: 'Interactive targets are displayed sequentially on screen.',
        scoringImpact: 'Prompt responses maintain multiplier streak.',
      },
      {
        phase: 'Decision & Input',
        description: 'Input your response using on-screen buttons or keyboard shortcuts.',
        scoringImpact: 'Correct responses award points; mistakes deduct points or reset streak.',
      },
    ],
    controls: [
      { action: 'Select Option', keyOrGesture: 'Mouse Click or Touch Tap' },
      { action: 'Start / Retry', keyOrGesture: 'Start Game Button' },
    ],
    difficultyProgression: {
      stagesOrLevels: 'Dynamic pacing based on consecutive correct answers.',
      adaptationTrigger: 'Maintained accuracy increases stimulus presentation frequency.',
    },
    scoringMethodology: {
      formulaDescription: 'Net Score = (Correct Trials × Base Points) - Errors.',
      penalties: 'Incorrect selections deduct penalty points from active score.',
    },
    skillsExercised: [
      {
        skillName: catalogMeta?.cognitiveSkill || 'Cognitive Agility',
        description: 'Rapid decision-making under speed and accuracy constraints.',
      },
    ],
    howToPlay: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start the Session',
          instruction: 'Click the "Start Challenge" button to initiate the timer and activate the interactive board.',
        },
        {
          stepNumber: 2,
          title: 'Observe the Prompt',
          instruction: 'Evaluate the displayed stimulus according to the target challenge rules.',
        },
        {
          stepNumber: 3,
          title: 'Submit Responses Rapidly',
          instruction: 'Input your choice as quickly as possible before the trial window expires.',
        },
        {
          stepNumber: 4,
          title: 'Review Performance Metrics',
          instruction: 'At the end of the session, analyze your accuracy rate, reaction speed, and score breakdown.',
        },
      ],
    },
    gameplayTips: [
      {
        tipTitle: 'Focus on Accuracy First',
        explanation: 'Speed naturally follows once pattern recognition becomes consistent.',
      },
    ],
    faqs: [
      {
        question: `Is ${name} free to play?`,
        answer: 'Yes, 100% free with no registration, ads, or paywalls.',
      },
      {
        question: 'Are my scores or cognitive data recorded on your servers?',
        answer: 'No. All gameplay state, reaction times, and performance metrics exist ephemerally in your browser RAM.',
      },
      {
        question: 'Can I use this challenge offline?',
        answer: 'Yes, once the page loads, the challenge executes completely client-side without network requests.',
      },
    ],
    limitationsAndDisclaimers: [
      'This challenge is an educational cognitive training task and is not a clinical diagnostic medical instrument.',
    ],
    relatedEntityIds: ['math-sprint', 'stroop-challenge', 'dual-n-back'],
  };

  // 1. WebApplication Schema
  const webAppSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: `${name} — QuickForma Mind Suite`,
    url: currentUrl,
    applicationCategory: 'GameApplication',
    operatingSystem: 'All',
    browserRequirements: 'Requires JavaScript',
    offers: {
      '@type': 'Offer',
      price: '0.00',
      priceCurrency: 'USD',
    },
  };

  // 2. BreadcrumbList Schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: 'https://www.quickforma.com',
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Mind Suite',
        item: 'https://www.quickforma.com/mind',
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: name,
        item: currentUrl,
      },
    ],
  };

  // 3. FAQPage Schema
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: activeData.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <article className="mt-16 pt-12 border-t border-slate-200 space-y-16 max-w-5xl mx-auto text-slate-800">
      {/* Dynamic Schema.org JSON-LD Injections */}
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(webAppSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />

      {/* Section 1: At a Glance Card */}
      <section className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
          <Sparkles className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl font-black text-slate-900 tracking-tight">Challenge at a Glance</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Focus</span>
            <p className="text-xs font-bold text-slate-900 line-clamp-2">{activeData.atAGlance.categoryLabel}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Best For</span>
            <p className="text-xs font-bold text-slate-900 line-clamp-2">{activeData.atAGlance.bestFor}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Privacy</span>
            <p className="text-xs font-bold text-emerald-600">{activeData.atAGlance.privacy}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Duration</span>
            <p className="text-xs font-bold text-indigo-600">{activeData.atAGlance.timeRequired}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Cost</span>
            <p className="text-xs font-bold text-slate-900">{activeData.atAGlance.cost}</p>
          </div>
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-3.5 space-y-1">
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Verified</span>
            <p className="text-xs font-bold text-slate-900">{activeData.atAGlance.lastUpdated}</p>
          </div>
        </div>
      </section>

      {/* Section 2: Objective & Session Structure */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Target className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Task Objective & Session Structure</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider">Primary Objective</span>
            <p className="text-sm text-slate-700 leading-relaxed">{activeData.gameObjective}</p>
          </div>
          <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-3">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider">Session Format</span>
            <p className="text-sm text-slate-700 leading-relaxed">{activeData.sessionStructure}</p>
          </div>
        </div>
      </section>

      {/* Section 3: How to Play (Step-by-Step) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Gamepad2 className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">How to Play (Step-by-Step)</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {activeData.howToPlay.steps.map((step) => (
            <div key={step.stepNumber} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-2">
              <span className="w-7 h-7 rounded-full bg-indigo-50 border border-indigo-200 text-indigo-700 text-xs font-black flex items-center justify-center">
                {step.stepNumber}
              </span>
              <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{step.instruction}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: Interactive Controls Mapping */}
      {activeData.controls && activeData.controls.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Sliders className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Supported Input Controls</h2>
          </div>
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-extrabold uppercase tracking-wider">
                <tr>
                  <th className="py-3 px-6">In-Game Action</th>
                  <th className="py-3 px-6">Input Method / Shortcut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {activeData.controls.map((ctrl, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/50">
                    <td className="py-3.5 px-6 font-bold text-slate-900">{ctrl.action}</td>
                    <td className="py-3.5 px-6 text-indigo-700 font-mono font-semibold">{ctrl.keyOrGesture}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Section 5: Concrete Mechanics & Trial Lifecycle */}
      {activeData.mechanics && activeData.mechanics.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Clock className="w-5 h-5 text-indigo-600" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Trial Mechanics & Lifecycle</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeData.mechanics.map((mech, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-slate-900">{mech.phase}</h3>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                    Scoring Impact
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{mech.description}</p>
                <p className="text-[11px] text-slate-500 font-medium italic border-t border-slate-100 pt-2">
                  {mech.scoringImpact}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 6: Scoring Methodology & Benchmark Tiers */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Trophy className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Scoring & Benchmark Tiers</h2>
        </div>
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="space-y-1">
            <span className="text-xs font-extrabold text-indigo-600 uppercase tracking-wider">Scoring Formula</span>
            <p className="text-sm text-slate-800 font-medium">{activeData.scoringMethodology.formulaDescription}</p>
            <p className="text-xs text-slate-500">{activeData.scoringMethodology.penalties}</p>
          </div>

          {activeData.scoringMethodology.benchmarkTiers && activeData.scoringMethodology.benchmarkTiers.length > 0 && (
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <span className="text-xs font-extrabold text-slate-700 uppercase tracking-wider">Performance Benchmarks</span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {activeData.scoringMethodology.benchmarkTiers.map((tier, idx) => (
                  <div key={idx} className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-indigo-600">{tier.tierName}</span>
                    <p className="text-base font-black text-slate-900">{tier.scoreThreshold}</p>
                    <p className="text-xs text-slate-500">{tier.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 7: Defensible Cognitive Skills & Scientific Foundations */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <Brain className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Cognitive Faculties Exercised</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeData.skillsExercised.map((skill, idx) => (
            <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-indigo-600" />
                <h3 className="text-sm font-bold text-slate-900">{skill.skillName}</h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">{skill.description}</p>
            </div>
          ))}
        </div>

        {activeData.educationalBackground && (
          <div className="bg-indigo-50/50 border border-indigo-100 rounded-3xl p-6 shadow-xs space-y-2">
            <div className="flex items-center gap-2">
              <Lightbulb className="w-4 h-4 text-indigo-700" />
              <h3 className="text-sm font-extrabold text-indigo-900">Scientific Background & Paradigm</h3>
            </div>
            <p className="text-xs text-indigo-950/80 leading-relaxed">{activeData.educationalBackground}</p>
          </div>
        )}
      </section>

      {/* Section 8: Practical Gameplay Strategy Tips */}
      {activeData.gameplayTips && activeData.gameplayTips.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
            <Flame className="w-5 h-5 text-amber-500" />
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Gameplay Strategy & High-Score Tips</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {activeData.gameplayTips.map((tip, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-2">
                <h3 className="text-sm font-bold text-slate-900">{tip.tipTitle}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{tip.explanation}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Section 9: Honest Non-Clinical Disclaimers */}
      {activeData.limitationsAndDisclaimers && activeData.limitationsAndDisclaimers.length > 0 && (
        <section className="bg-amber-50/60 border border-amber-200/80 rounded-3xl p-6 shadow-xs space-y-2">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-amber-700" />
            <h3 className="text-sm font-bold text-amber-900">Non-Clinical Educational Disclaimer</h3>
          </div>
          <ul className="text-xs text-amber-950/80 space-y-1 list-disc list-inside">
            {activeData.limitationsAndDisclaimers.map((disc, idx) => (
              <li key={idx}>{disc}</li>
            ))}
          </ul>
        </section>
      )}

      {/* Section 10: Frequently Asked Questions (Accordion) */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-3">
          <HelpCircle className="w-5 h-5 text-indigo-600" />
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900">Frequently Asked Questions</h2>
        </div>
        <div className="space-y-3">
          {activeData.faqs.map((faq, idx) => {
            const isOpen = openFaqIndex === idx;
            return (
              <div key={idx} className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden transition-all">
                <button
                  onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                  className="w-full p-5 text-left flex justify-between items-center gap-4 hover:bg-slate-50 transition-colors"
                >
                  <span className="font-bold text-slate-900 text-sm sm:text-base">{faq.question}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-slate-500 shrink-0 transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-indigo-600' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-5 pb-5 text-slate-600 text-xs sm:text-sm leading-relaxed border-t border-slate-100 pt-3">
                    {faq.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>
    </article>
  );
};

