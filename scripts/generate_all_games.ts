import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { saveAgentGeneratedRecord } from '../src/engine/content/agentBridge.ts';
import { CognitiveGameContent } from '../src/types/content/game.ts';
import { evaluateEntityQuality, runDeterministicChecks } from '../src/engine/content/editorialEvaluator.ts';
import { writeContentRecord, RecordProvenance } from '../src/engine/content/recordWriter.ts';
import { validateEntityContent } from '../src/types/content/validator.ts';
import { collectGroundingContext } from '../src/engine/content/contextCollector.ts';

// Helper to compute sha256 fingerprint of a source component
function getSourceFingerprint(relPath: string): string {
  const fullPath = path.join(process.cwd(), relPath);
  if (!fs.existsSync(fullPath)) return 'unknown';
  const buf = fs.readFileSync(fullPath);
  return crypto.createHash('sha256').update(buf).digest('hex').slice(0, 16);
}

export const remainingGamesData: CognitiveGameContent[] = [
  // 1. MENTAL MATH SPRINT
  {
    id: 'math-sprint',
    name: 'Mental Math Sprint',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_math-sprint',
    recordKey: 'content/games/cognitive_game/math-sprint.json',
    category: 'mind-suite',
    subcategory: 'mind:arithmetic',
    pillar: 'mind-suite',
    primaryTopic: 'Rapid Mental Arithmetic, Working Memory & Fact Retrieval',
    searchIntent: 'informational',
    relevantTerminology: [
      'Mental Arithmetic',
      'Fact Retrieval',
      'Number Fact Fluency',
      'Cognitive Speed',
      'Working Memory Under Pressure',
      'Arithmetic Speed Drills',
    ],
    summaryDirectAnswer:
      'The Mental Math Sprint trains numerical calculation speed and numerical working memory through timed progressive arithmetic sprints. Players solve rapid addition, subtraction, multiplication, and division problems against a 60-second timer to build mental calculation fluency.',
    seo: {
      title: 'Mental Math Sprint - Fast Arithmetic & Number Speed Game',
      description:
        'Free online mental math sprint. Practice speed arithmetic, rapid addition, subtraction, multiplication, and numerical fact fluency in timed 60-second rounds.',
      keywords: [
        'mental math sprint',
        'speed arithmetic game',
        'fast math practice online',
        'timed math sprint',
        'mental calculation drills',
      ],
      targetQueries: [
        'mental math sprint game',
        'practice rapid arithmetic 60 seconds',
        'fast math calculation trainer',
      ],
    },
    atAGlance: {
      categoryLabel: 'Numerical Cognition & Calculation Speed',
      bestFor: 'Students, traders, engineers, and professionals wanting quick mental arithmetic warmup',
      privacy: '100% Client-Side RAM (Scores never sent to external servers)',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Session Type', value: '60-Second Timed Sprint' },
        { label: 'Operations', value: 'Addition, Subtraction, Multiplication, Division' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents dynamic arithmetic problems sequentially, tracking correct answers, error penalties, and response time over a continuous 60-second sprint.',
      whoShouldUseIt:
        'Financial analysts, programmers, STEM students, and professionals who want to sharpen their mental arithmetic and numeric working memory.',
      whenToUseIt:
        'Use as a 1-minute morning focus warmup, before quantitative analysis meetings, or to track arithmetic calculation stamina across time.',
      whyItIsUseful:
        'Automating basic numerical operations frees up working memory bandwidth for complex problem-solving, algorithmic thinking, and strategic analysis.',
    },
    keyFeatures: [
      {
        title: 'Adaptive Arithmetic Operations',
        description: 'Blends addition, subtraction, multiplication, and division across customizable difficulty levels.',
      },
      {
        title: 'High-Precision Latency Tracking',
        description: 'Records sub-millisecond response latencies for every equation to identify calculation bottlenecks.',
      },
      {
        title: 'Instant Streak & Combo Multipliers',
        description: 'Awards escalating bonus points for consecutive correct answers to incentivize consistent focus.',
      },
      {
        title: 'Zero Server Score Logging',
        description: 'All rounds, scores, and reaction times execute strictly inside local browser memory with complete privacy.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start the Sprint',
          instruction: 'Click the "Start Sprint" button to begin the 60-second countdown clock.',
        },
        {
          stepNumber: 2,
          title: 'Solve the Equation',
          instruction: 'Calculate the numerical solution in your head without using pencil, paper, or digital calculators.',
        },
        {
          stepNumber: 3,
          title: 'Submit Your Answer',
          instruction: 'Type your numerical answer using your keyboard number row or on-screen keypad and press Enter.',
        },
        {
          stepNumber: 4,
          title: 'Review Performance',
          instruction: 'Examine your final correct hits, accuracy percentage, and average latency per operation.',
        },
      ],
    },
    gameObjective:
      'Solve as many mental arithmetic equations correctly as possible within the 60-second sprint duration while avoiding incorrect calculation penalties.',
    mechanics: [
      {
        phase: 'Problem Generation',
        description: 'Generates randomized arithmetic pairs calibrated to test base number facts and mental carry operations.',
        scoringImpact: 'Presents dynamic equations with target solutions.',
      },
      {
        phase: 'Input & Verification',
        description: 'Evaluates user input against expected integer solutions.',
        scoringImpact: 'Correct answer: +100 points plus streak bonus. Incorrect answer: -30 points.',
      },
      {
        phase: 'Sprint Conclusion',
        description: 'Calculates net score, questions answered per minute, and average response speed.',
        scoringImpact: 'Computes final accuracy tier and calculation speed rank.',
      },
    ],
    controls: [
      { action: 'Type Answer', keyOrGesture: 'Numeric keys (0-9) or on-screen numeric keypad' },
      { action: 'Submit Answer', keyOrGesture: 'Enter key or Next button' },
      { action: 'Clear Entry', keyOrGesture: 'Backspace key' },
    ],
    sessionStructure: '60-second continuous countdown sprint with real-time accuracy scoring',
    difficultyProgression: {
      stagesOrLevels: 'Progressive operand scaling based on consecutive correct response streaks',
      adaptationTrigger: 'Three consecutive correct answers increase operand ranges; errors reset streak bonuses.',
    },
    scoringMethodology: {
      formulaDescription: 'Net Score = (Correct Hits * 100) + (Streak Multipliers * 25) - (Errors * 30)',
      penalties: '-30 points per incorrect arithmetic answer.',
      benchmarkTiers: [
        {
          tierName: 'Developing Fluency',
          scoreThreshold: '< 1,200 points',
          description: 'Focusing on foundational retrieval; working through mental carry operations.',
        },
        {
          tierName: 'Agile Calculator',
          scoreThreshold: '1,200 – 2,500 points',
          description: 'Fast, reliable arithmetic fact retrieval under moderate time pressure.',
        },
        {
          tierName: 'Numerical Master',
          scoreThreshold: '> 2,500 points',
          description: 'Exceptional arithmetic speed exceeding 25 accurate operations per minute.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Numerical Working Memory',
        description: 'Holding intermediate calculation values in mind while executing subsequent operations.',
      },
      {
        skillName: 'Fact Retrieval Speed',
        description: 'Direct associative access to fundamental addition and multiplication number bonds.',
      },
      {
        skillName: 'Processing Speed Under Pressure',
        description: 'Executing rapid mental decisions against an active countdown clock.',
      },
    ],
    educationalBackground:
      'Mental arithmetic exercises cognitive mechanisms related to the triple-code model of number representation (Dehaene, 1992), coordinating verbal fact retrieval, visual-spatial number lines, and analog magnitude estimations in the parietal lobe.',
    gameplayTips: [
      {
        tipTitle: 'Decompose Numbers',
        explanation: 'Break complex numbers into round tens and units (e.g. 47 + 28 = 47 + 30 - 2).',
      },
      {
        tipTitle: 'Prioritize Accuracy Over Wild Guessing',
        explanation: 'Because errors incur a -30 point penalty and break streak multipliers, taking a quarter second to verify saves score.',
      },
      {
        tipTitle: 'Use Left-to-Right Mental Addition',
        explanation: 'Add larger place values first (hundreds, then tens, then units) to estimate magnitude rapidly.',
      },
    ],
    performanceInterpretation:
      'Calculation speed reflects both number fact automation and working memory capacity. Regular brief drills reduce cognitive load during everyday quantitative analysis.',
    faqs: [
      {
        question: 'Does playing math sprints improve general problem-solving?',
        directAnswer:
          'Automating basic arithmetic reduces cognitive load, allowing working memory to allocate more attention to high-level conceptual logic and structural problem analysis.',
      },
      {
        question: 'Is this game a diagnostic test for dyscalculia?',
        directAnswer:
          'No. This game is designed for cognitive training and mental warmup only. It is not a clinical diagnostic instrument for dyscalculia or cognitive disorders.',
      },
      {
        question: 'Are my scores or reaction times saved to a database?',
        directAnswer:
          'No. All game states and score calculations execute purely in client-side browser memory with zero server telemetry.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical diagnostic medical assessment.',
      'Keyboard typing speed and device touchscreen responsiveness can influence overall sprint scores.',
    ],
    relatedEntityIds: ['number-sense', 'probability-challenge', 'stroop-challenge'],
    lastUpdated: 'November 2026',
  },

  // 2. NUMBER SENSE
  {
    id: 'number-sense',
    name: 'Number Sense',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_number-sense',
    recordKey: 'content/games/cognitive_game/number-sense.json',
    category: 'mind-suite',
    subcategory: 'mind:arithmetic',
    pillar: 'mind-suite',
    primaryTopic: 'Approximate Number System (ANS) & Magnitude Estimation',
    searchIntent: 'informational',
    relevantTerminology: [
      'Number Sense',
      'Approximate Number System (ANS)',
      'Magnitude Estimation',
      'Weber Fraction',
      'Subitizing vs Estimation',
      'Mental Number Line',
    ],
    summaryDirectAnswer:
      'The Number Sense challenge exercises non-symbolic numerical magnitude comparison and estimation. Players quickly identify larger arrays of visual dots and estimate numerical quantities on bounded number lines to sharpen intuitive mathematical intuition.',
    seo: {
      title: 'Number Sense Game - Approximate Number System & Estimation',
      description:
        'Free online number sense game. Train your Approximate Number System (ANS), visual dot array estimation, and intuitive magnitude comparison.',
      keywords: [
        'number sense game',
        'approximate number system test',
        'dot array estimation game',
        'magnitude comparison exercise',
        'intuitive math cognition',
      ],
      targetQueries: [
        'test my number sense online',
        'approximate number system training game',
        'dot estimation cognition game',
      ],
    },
    atAGlance: {
      categoryLabel: 'Numerical Intuition & Magnitude Estimation',
      bestFor: 'Students, educators, data analysts, and individuals wanting sharper numerical intuition',
      privacy: '100% Client-Side RAM (Zero telemetry)',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Visual Dot Array Ratio Comparison' },
        { label: 'Ratio Range', value: '1:2 (Easy) down to 9:10 (Challenging)' },
      ],
    },
    overview: {
      whatItDoes:
        'Flashes two competing dot arrays or numerical magnitudes side by side for brief intervals, requiring players to choose the greater set before individual dots can be counted.',
      whoShouldUseIt:
        'Educators, STEM students, and professionals wishing to develop instinctive numerical fluency and magnitude estimation accuracy.',
      whenToUseIt:
        'Play as a quick visual warmup before data visualization tasks or as part of a daily cognitive agility routine.',
      whyItIsUseful:
        'A finely tuned Approximate Number System underlies higher mathematical intuition, helping people spot order-of-magnitude errors in business forecasts instantly.',
    },
    keyFeatures: [
      {
        title: 'Non-Symbolic Dot Displays',
        description: 'Displays randomized arrays with controlled surface area to prevent visual density artifacts from skewing counts.',
      },
      {
        title: 'Adaptive Ratio Discrimination',
        description: 'Adjusts ratio difficulty from wide ratios (e.g. 10 vs 20) to subtle ratios (e.g. 18 vs 20) based on accuracy.',
      },
      {
        title: 'Sub-Second Stimulus Duration',
        description: 'Flashes stimuli briefly to prevent sequential counting, forcing reliance on genuine magnitude estimation.',
      },
      {
        title: '100% Private Client-Side RAM',
        description: 'All canvas rendering and response timings execute locally inside browser memory with zero tracking.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Initiate the Challenge',
          instruction: 'Click "Start Game" to begin the sequence of rapid visual magnitude comparisons.',
        },
        {
          stepNumber: 2,
          title: 'Observe Flashed Arrays',
          instruction: 'Observe the two side-by-side dot arrays without attempting to sequentially count individual dots.',
        },
        {
          stepNumber: 3,
          title: 'Select the Greater Set',
          instruction: 'Press the Left or Right arrow key (or tap the corresponding panel) to indicate which side contains more dots.',
        },
        {
          stepNumber: 4,
          title: 'Review Weber Ratio Score',
          instruction: 'Examine your final threshold ratio and accuracy curve across trial difficulties.',
        },
      ],
    },
    gameObjective:
      'Accurately identify which side contains the greater quantity of elements across rapid visual trials without counting individual items.',
    mechanics: [
      {
        phase: 'Brief Exposure',
        description: 'Two dot clouds appear on screen for 500ms before masking.',
        scoringImpact: 'Prevents symbolic counting reflexes.',
      },
      {
        phase: 'Discrimination Response',
        description: 'Player selects Left or Right using keyboard or touch.',
        scoringImpact: 'Correct: +100 base score. Faster responses receive up to +50 speed bonus.',
      },
      {
        phase: 'Adaptive Ratio Shift',
        description: 'Ratio between sets tightens following consecutive correct responses.',
        scoringImpact: 'Tighter ratios award higher score multipliers.',
      },
    ],
    controls: [
      { action: 'Choose Left Array', keyOrGesture: 'Left Arrow Key or Click Left Side' },
      { action: 'Choose Right Array', keyOrGesture: 'Right Arrow Key or Click Right Side' },
    ],
    sessionStructure: '20 rapid discrimination trials with adaptive ratio difficulty',
    difficultyProgression: {
      stagesOrLevels: 'Weber ratios scale from 1:2 to 4:5 and 9:10',
      adaptationTrigger: 'Two consecutive correct answers narrow the ratio; an error widens the ratio to maintain optimal challenge.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (Trial Ratio Difficulty Multiplier * 100) + Latency Bonus - (Errors * 40)',
      penalties: '-40 points per incorrect magnitude judgment.',
      benchmarkTiers: [
        {
          tierName: 'Foundational Estimator',
          scoreThreshold: '< 1,400 points',
          description: 'Reliable discrimination down to a 3:4 ratio; occasional density interference.',
        },
        {
          tierName: 'Intuitive Analyst',
          scoreThreshold: '1,400 – 2,200 points',
          description: 'Strong Approximate Number System acuity discriminating fine 4:5 and 5:6 ratios.',
        },
        {
          tierName: 'Master Estimator',
          scoreThreshold: '> 2,200 points',
          description: 'Exceptional magnitude intuition resolving subtle 8:9 differences under 400ms.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Approximate Number System (ANS)',
        description: 'Non-symbolic cognitive capacity to perceive and differentiate continuous quantities without counting.',
      },
      {
        skillName: 'Perceptual Discrimination',
        description: 'Separating aggregate visual quantity from secondary cues such as surface area and dot size.',
      },
      {
        skillName: 'Rapid Decision-Making',
        description: 'Evaluating perceptual evidence and committing to an answer within tight temporal windows.',
      },
    ],
    educationalBackground:
      'The Approximate Number System (ANS) is a phylogenetically ancient cognitive mechanism shared across species (Feigenson et al., 2004). Individual differences in ANS acuity correlate with formal symbolic mathematical competence in both children and adults.',
    gameplayTips: [
      {
        tipTitle: 'Trust Your Peripheral Vision',
        explanation: 'Fixate your gaze on the center dividing line rather than looking back and forth between sides.',
      },
      {
        tipTitle: 'Look at Overall Cloud Density',
        explanation: 'Try to perceive the clouds as textures rather than clusters of individual shapes.',
      },
      {
        tipTitle: 'Commit Without Overthinking',
        explanation: 'First impressions in magnitude estimation are often more accurate than second-guessing.',
      },
    ],
    performanceInterpretation:
      'ANS acuity is quantified by the Weber fraction, representing the minimum proportional difference between two sets that you can reliably detect.',
    faqs: [
      {
        question: 'Why are the dots shown for such a short duration?',
        directAnswer:
          'Subitizing (instant counting) works only up to 4 items. By keeping the display duration under 600ms, the game prevents sequential counting and forces the brain to use pure magnitude estimation.',
      },
      {
        question: 'Does dot size influence estimation accuracy?',
        directAnswer:
          'Yes, people naturally conflate total surface area with quantity. The game balances dot sizes across trials so that sometimes the smaller set has larger dots, isolating pure numerical intuition.',
      },
      {
        question: 'Is this game a medical diagnostic test?',
        directAnswer:
          'No. It is an educational cognitive exercise based on psychological research paradigms and does not constitute a diagnostic medical evaluation.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for educational insight and cognitive exercise; not a clinical diagnostic assessment.',
      'Display size and viewing distance can influence visual dot field perception.',
    ],
    relatedEntityIds: ['math-sprint', 'probability-challenge', 'stroop-challenge'],
    lastUpdated: 'November 2026',
  },
];

