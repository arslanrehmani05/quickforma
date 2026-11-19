import { CognitiveGameContent } from '../src/types/content/game.ts';

export const gamesPart1: CognitiveGameContent[] = [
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

  // 3. PATTERN CHALLENGE
  {
    id: 'pattern-challenge',
    name: 'Pattern Challenge',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_pattern-challenge',
    recordKey: 'content/games/cognitive_game/pattern-challenge.json',
    category: 'mind-suite',
    subcategory: 'mind:pattern',
    pillar: 'mind-suite',
    primaryTopic: 'Inductive Pattern Recognition & Sequence Extrapolation',
    searchIntent: 'informational',
    relevantTerminology: [
      'Inductive Reasoning',
      'Pattern Recognition',
      'Sequence Extrapolation',
      'Fluid Intelligence',
      'Abstract Visual Logic',
      'Rule Induction',
    ],
    summaryDirectAnswer:
      'The Pattern Challenge exercises inductive logical reasoning by presenting visual, numerical, and geometric sequences with missing elements. Players deduce the underlying transformation rule (such as rotation, progression, or alternation) to select the correct completing piece.',
    seo: {
      title: 'Pattern Challenge - Inductive Logic & Sequence Reasoning Game',
      description:
        'Free pattern reasoning game. Train abstract pattern recognition, inductive logic, and geometric sequence extrapolation in progressive 60-second rounds.',
      keywords: [
        'pattern challenge game',
        'inductive reasoning game',
        'sequence pattern puzzle',
        'visual pattern recognition',
        'abstract logic exercises',
      ],
      targetQueries: [
        'online pattern challenge game',
        'test visual pattern recognition',
        'abstract sequence completion practice',
      ],
    },
    atAGlance: {
      categoryLabel: 'Inductive Logic & Abstract Reasoning',
      bestFor: 'Software developers, strategists, chess players, and logic enthusiasts',
      privacy: '100% Client-Side RAM (Zero score transmission)',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Sequence Types', value: 'Geometric, Numerical, Alternating' },
        { label: 'Rule Transformations', value: 'Rotation, Reflection, Incrementation' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents abstract symbol and number sequences with a question mark in place of the final item, requiring players to identify the governing pattern and select the correct completing tile from multiple candidates.',
      whoShouldUseIt:
        'Data analysts, software engineers, problem-solvers, and anyone preparing for technical interviews or cognitive assessments.',
      whenToUseIt:
        'Play before debugging complex systems or as a daily workout to stimulate pattern recognition faculties in the prefrontal cortex.',
      whyItIsUseful:
        'Recognizing abstract patterns allows engineers and managers to detect structural anomalies, anticipate workflow bottlenecks, and synthesize complex datasets.',
    },
    keyFeatures: [
      {
        title: 'Multi-Modal Pattern Sequences',
        description: 'Combines geometric rotations, arithmetic step progressions, and modular alternating symbol sequences.',
      },
      {
        title: 'Distractor Option Generation',
        description: 'Features plausible distractor options that test common cognitive failure modes (e.g. inverted rotations or off-by-one steps).',
      },
      {
        title: 'Dynamic Streak Multipliers',
        description: 'Boosts final scores for sustained strings of accurate rule inductions without hesitation.',
      },
      {
        title: 'Complete Local Execution',
        description: 'Runs entirely in browser state with zero third-party scripts, trackers, or cookies.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start the Challenge',
          instruction: 'Click "Start Challenge" to open the first sequence and trigger the 60-second timer.',
        },
        {
          stepNumber: 2,
          title: 'Deduce the Transformation Rule',
          instruction: 'Analyze how the shapes, numbers, or symbols evolve from left to right across the sequence.',
        },
        {
          stepNumber: 3,
          title: 'Select the Matching Option',
          instruction: 'Click the answer card that correctly completes the sequence based on the deduced rule.',
        },
        {
          stepNumber: 4,
          title: 'Review Inductive Accuracy',
          instruction: 'Check your streak count, accuracy percentage, and average seconds spent per deduction.',
        },
      ],
    },
    gameObjective:
      'Deduce the logical rule governing each presented sequence and select the correct completing tile as quickly and accurately as possible.',
    mechanics: [
      {
        phase: 'Sequence Display',
        description: 'Shows 3 to 5 sequence items followed by a target query tile.',
        scoringImpact: 'Establishes the problem stimulus.',
      },
      {
        phase: 'Candidate Selection',
        description: 'Player evaluates 4 multiple-choice options.',
        scoringImpact: 'Correct: +120 points. Incorrect: -40 points.',
      },
      {
        phase: 'Feedback Transition',
        description: 'Flashes green or red highlight and immediately loads the next procedural pattern.',
        scoringImpact: 'Maintains rapid problem-solving tempo.',
      },
    ],
    controls: [
      { action: 'Select Candidate Option', keyOrGesture: 'Click or Tap Option Card (A, B, C, D) or Keys 1-4' },
      { action: 'Skip Question', keyOrGesture: 'Click Skip Button' },
    ],
    sessionStructure: '60-second timed sprint with sequential multiple-choice pattern questions',
    difficultyProgression: {
      stagesOrLevels: 'Levels scale from single-variable arithmetic to multi-attribute geometric transforms',
      adaptationTrigger: 'Consecutive correct answers advance difficulty from 1-rule to 2-rule compound transformations.',
    },
    scoringMethodology: {
      formulaDescription: 'Total Score = (Correct Answers * 120) + (Streak Bonus * 30) - (Incorrect * 40)',
      penalties: '-40 points per incorrect option selected.',
      benchmarkTiers: [
        {
          tierName: 'Novice Patternist',
          scoreThreshold: '< 1,200 points',
          description: 'Solves basic linear arithmetic and straightforward color rotations.',
        },
        {
          tierName: 'Logical Deductor',
          scoreThreshold: '1,200 – 2,400 points',
          description: 'Quickly identifies multi-rule sequences including simultaneous size and angle shifts.',
        },
        {
          tierName: 'Abstract Visionary',
          scoreThreshold: '> 2,400 points',
          description: 'Exceptional fluid induction resolving complex matrix patterns in under 2 seconds.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Inductive Reasoning',
        description: 'Deriving general transformational principles from a limited set of visual observations.',
      },
      {
        skillName: 'Visual Feature Decomposition',
        description: 'Isolating distinct visual attributes (color, position, shape, scale) to test hypotheses independently.',
      },
      {
        skillName: 'Hypothesis Testing',
        description: 'Formulating a proposed rule and verifying it against all prior sequence items before selecting an answer.',
      },
    ],
    educationalBackground:
      'Pattern sequence tasks draw heavily on Spearman\'s concept of "g" (general intelligence) and Cattell\'s fluid reasoning (Gf), engaging bilateral frontoparietal networks to manipulate abstract relations without verbal mediation.',
    gameplayTips: [
      {
        tipTitle: 'Track One Attribute at a Time',
        explanation: 'If items change in both color and rotation, check the color rule first, eliminate wrong options, then check rotation.',
      },
      {
        tipTitle: 'Look for Step Differences',
        explanation: 'In numerical sequences, write down the delta between consecutive terms (+2, +4, +8) to identify exponential trends.',
      },
      {
        tipTitle: 'Check for Alternation Cycles',
        explanation: 'Some patterns skip every other item (A-B-A-B). If items don\'t progress smoothly, check odd vs even positions.',
      },
    ],
    performanceInterpretation:
      'Inductive performance measures how effectively your brain discards irrelevant visual noise and isolates governing rules under time pressure.',
    faqs: [
      {
        question: 'Are the pattern challenges randomly generated?',
        directAnswer:
          'Yes. The game procedurally generates sequences using algorithmic rules (linear, quadratic, alternating, geometric rotation) so you never encounter the exact same test repeatedly.',
      },
      {
        question: 'What happens if I make a mistake?',
        directAnswer:
          'Incorrect selections deduct 40 points and reset your current streak multiplier back to 1x.',
      },
      {
        question: 'Does this game test IQ?',
        directAnswer:
          'No. While similar matrix items appear on nonverbal fluid reasoning tests, this game is a recreational exercise designed for mental warmup and cognitive agility.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical diagnostic assessment or standardized IQ score.',
      'Small mobile screens may require zoom adjustments to discern fine visual geometric rotations.',
    ],
    relatedEntityIds: ['matrix-reasoning', 'rule-discovery', 'logic-challenge'],
    lastUpdated: 'November 2026',
  },

  // 4. LOGIC CHALLENGE
  {
    id: 'logic-challenge',
    name: 'Logic Challenge',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_logic-challenge',
    recordKey: 'content/games/cognitive_game/logic-challenge.json',
    category: 'mind-suite',
    subcategory: 'mind:logic',
    pillar: 'mind-suite',
    primaryTopic: 'Deductive Logic, Syllogisms & Propositional Truth Values',
    searchIntent: 'informational',
    relevantTerminology: [
      'Deductive Logic',
      'Categorical Syllogism',
      'Modus Ponens & Modus Tollens',
      'Propositional Logic',
      'Fallacy Avoidance',
      'Truth Value Evaluation',
    ],
    summaryDirectAnswer:
      'The Logic Challenge tests deductive logical reasoning through formal premises, conditional rules, and syllogistic evaluations. Players assess whether conclusions follow necessarily from stated premises, sharpening formal propositional deduction.',
    seo: {
      title: 'Logic Challenge - Deductive Reasoning & Syllogism Game',
      description:
        'Free deductive logic puzzle game. Test syllogisms, conditional arguments, and formal propositional truth values in fast-paced 60-second rounds.',
      keywords: [
        'logic challenge game',
        'deductive reasoning puzzles',
        'syllogism practice online',
        'propositional logic game',
        'critical thinking exercises',
      ],
      targetQueries: [
        'deductive logic practice game',
        'test deductive reasoning online',
        'syllogism logic game 60 seconds',
      ],
    },
    atAGlance: {
      categoryLabel: 'Deductive Logic & Critical Reasoning',
      bestFor: 'Law students, software architects, debaters, and philosophy enthusiasts',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Logic Frameworks', value: 'Categorical Syllogisms, Conditionals' },
        { label: 'Evaluation Types', value: 'Valid, Invalid, Logically Sound' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents paired premises (e.g. "All A are B; Some B are C") alongside proposed conclusions, requiring players to determine whether the conclusion is logically guaranteed or invalid.',
      whoShouldUseIt:
        'Lawyers, developers, technical writers, and students preparing for the LSAT, GMAT, or coding logic interviews.',
      whenToUseIt:
        'Play before drafting technical specifications, reviewing contractual terms, or structuring philosophical arguments.',
      whyItIsUseful:
        'Untrained human reasoning frequently confuses real-world plausibility with formal logical validity. Practicing formal syllogisms builds immunity to deductive fallacies.',
    },
    keyFeatures: [
      {
        title: 'Formal Syllogistic Arguments',
        description: 'Features universal affirmatives (All), particular negatives (Some not), and hypothetical syllogisms.',
      },
      {
        title: 'Belief-Bias Fallacy Traps',
        description: 'Presents factually counter-intuitive premises that are formally valid to test strict logical adherence.',
      },
      {
        title: 'Rapid True/False Verification',
        description: 'Quick binary or multi-choice responses allow rapid evaluation of 15+ arguments per minute.',
      },
      {
        title: 'Zero Cloud Storage',
        description: 'No telemetry, user tracking, or backend recording; runs strictly in your local browser.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Round',
          instruction: 'Click "Start Logic Challenge" to launch the timed argument evaluation sprint.',
        },
        {
          stepNumber: 2,
          title: 'Read Stated Premises',
          instruction: 'Accept all stated premises as 100% true, regardless of real-world scientific or everyday facts.',
        },
        {
          stepNumber: 3,
          title: 'Evaluate Proposed Conclusion',
          instruction: 'Determine whether the conclusion MUST be true based solely on the provided premises.',
        },
        {
          stepNumber: 4,
          title: 'Review Deductive Accuracy',
          instruction: 'Analyze your correct hit count, error deductions, and average seconds taken per argument.',
        },
      ],
    },
    gameObjective:
      'Correctly classify the logical validity of as many formal deductive conclusions as possible within the 60-second limit.',
    mechanics: [
      {
        phase: 'Argument Display',
        description: 'Shows Major Premise, Minor Premise, and Proposed Conclusion.',
        scoringImpact: 'Establishes the logical framework.',
      },
      {
        phase: 'Validity Decision',
        description: 'Player selects "Logically Valid" or "Invalid / Does Not Follow".',
        scoringImpact: 'Correct: +110 points. Incorrect: -45 points.',
      },
      {
        phase: 'Feedback Cycle',
        description: 'Shows brief explanation of the governing rule (e.g. undistributed middle) before advancing.',
        scoringImpact: 'Enhances educational reinforcement.',
      },
    ],
    controls: [
      { action: 'Choose Valid', keyOrGesture: 'Click "Valid" Button or Left Arrow Key' },
      { action: 'Choose Invalid', keyOrGesture: 'Click "Invalid" Button or Right Arrow Key' },
    ],
    sessionStructure: '60-second timed sprint with randomized formal deductive logic trials',
    difficultyProgression: {
      stagesOrLevels: 'Progresses from simple Modus Ponens to complex negative categorical syllogisms',
      adaptationTrigger: 'Four consecutive correct answers introduce multi-step hypothetical chain syllogisms.',
    },
    scoringMethodology: {
      formulaDescription: 'Net Score = (Correct Validations * 110) + (Streak Bonus * 25) - (Errors * 45)',
      penalties: '-45 points per incorrect validity judgment.',
      benchmarkTiers: [
        {
          tierName: 'Apprentice Thinker',
          scoreThreshold: '< 1,100 points',
          description: 'Solid intuition on basic conditionals; susceptible to belief-bias traps.',
        },
        {
          tierName: 'Rigorous Deductor',
          scoreThreshold: '1,100 – 2,200 points',
          description: 'Distinguishes validity from factual plausibility with high consistency.',
        },
        {
          tierName: 'Master Logician',
          scoreThreshold: '> 2,200 points',
          description: 'Flawless deductive execution across complex syllogistic structures.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Formal Deductive Reasoning',
        description: 'Evaluating argument structures strictly by inferential validity independent of empirical content.',
      },
      {
        skillName: 'Belief-Bias Suppression',
        description: 'Inhibiting the reflex to accept an invalid conclusion simply because it sounds true in everyday life.',
      },
      {
        skillName: 'Propositional Analysis',
        description: 'Tracing logical implications through conditional (if-then) and disjunctive (either-or) statements.',
      },
    ],
    educationalBackground:
      'Deductive reasoning originated with Aristotle\'s Prior Analytics (4th century BC) and forms the foundation of modern mathematical proof and Boolean computer architecture. Psychological research (Evans et al., 1983) shows that separating validity from prior belief requires active prefrontal cognitive control.',
    gameplayTips: [
      {
        tipTitle: 'Never Use Outside Knowledge',
        explanation: 'If a premise says "All fish can fly", you must treat flying fish as a guaranteed truth within the puzzle.',
      },
      {
        tipTitle: 'Search for Counterexamples',
        explanation: 'An argument is valid ONLY if there is zero possible universe where the premises are true and the conclusion is false.',
      },
      {
        tipTitle: 'Watch for "Some" vs "All"',
        explanation: '"Some" means at least one; it never implies "all". Many invalid arguments depend on conflating the two.',
      },
    ],
    performanceInterpretation:
      'Deductive accuracy reflects your ability to decouple structural logical necessity from prior subjective beliefs and verbal intuition.',
    faqs: [
      {
        question: 'What is the difference between valid and true?',
        directAnswer:
          'Validity refers strictly to the argument structure: if the premises are true, the conclusion MUST follow. Truth refers to empirical facts. An argument can be 100% valid even if its premises are factually absurd.',
      },
      {
        question: 'Why did I lose points on an argument that made sense?',
        directAnswer:
          'You likely fell into the "belief-bias" trap—a conclusion may sound sensible in real life, but if it does not strictly follow from the provided premises, it is logically invalid.',
      },
      {
        question: 'Does this game prepare for standardized tests?',
        directAnswer:
          'Yes. Formal syllogisms and conditional evaluations form the core of the LSAT Logical Reasoning and GMAT Critical Reasoning sections.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and critical thinking practice; not an accredited academic credential.',
      'Operates under classical two-valued Boolean logic; does not model fuzzy or non-monotonic logic systems.',
    ],
    relatedEntityIds: ['pattern-challenge', 'logic-grid', 'rule-discovery'],
    lastUpdated: 'November 2026',
  },

  // 5. PROBABILITY CHALLENGE
  {
    id: 'probability-challenge',
    name: 'Probability Challenge',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_probability-challenge',
    recordKey: 'content/games/cognitive_game/probability-challenge.json',
    category: 'mind-suite',
    subcategory: 'mind:probability',
    pillar: 'mind-suite',
    primaryTopic: 'Probabilistic Reasoning, Combinatorics & Expected Value',
    searchIntent: 'informational',
    relevantTerminology: [
      'Probability Estimation',
      'Combinatorics',
      'Expected Value (EV)',
      'Bayesian Thinking',
      'Gambler\'s Fallacy',
      'Base Rate Neglect',
    ],
    summaryDirectAnswer:
      'The Probability Challenge tests statistical intuition, combinatorics, and risk estimation. Players evaluate coin tosses, dice rolls, card draws, and compound event odds against a 60-second timer to overcome common probabilistic cognitive biases.',
    seo: {
      title: 'Probability Challenge - Statistical Intuition & Odds Game',
      description:
        'Free online probability game. Practice rapid odds calculation, expected value estimation, and combinatorics in competitive 60-second rounds.',
      keywords: [
        'probability challenge game',
        'statistical intuition game',
        'odds calculation practice',
        'expected value game',
        'combinatorics training online',
      ],
      targetQueries: [
        'probability training game online',
        'test my statistical intuition',
        'odds and probability speed drills',
      ],
    },
    atAGlance: {
      categoryLabel: 'Statistical Cognition & Risk Estimation',
      bestFor: 'Traders, poker players, data scientists, and risk managers',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Event Scenarios', value: 'Coins, Dice, Urns, Card Permutations' },
        { label: 'Calculations', value: 'Independent, Conditional, Compound Odds' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents rapid-fire probability scenarios (e.g. "What are the odds of rolling at least one 6 on three dice?"), challenging players to select the correct probability fraction or comparative likelihood.',
      whoShouldUseIt:
        'Quantitative traders, game designers, poker enthusiasts, investors, and students seeking to eliminate gut-feeling fallacies in risk calculations.',
      whenToUseIt:
        'Play before trading sessions, financial risk evaluations, or strategic games requiring rapid odds calculation.',
      whyItIsUseful:
        'Human brains evolved to look for patterns rather than probabilities, making us deeply vulnerable to the Gambler\'s Fallacy, base rate neglect, and loss aversion. Deliberate practice builds authentic statistical intuition.',
    },
    keyFeatures: [
      {
        title: 'Diverse Random Event Scenarios',
        description: 'Features dice permutations, urn draws with and without replacement, and independent coin trials.',
      },
      {
        title: 'Comparative Odds Decisions',
        description: 'Tests which of two competing probabilistic wagers carries higher expected value or win probability.',
      },
      {
        title: 'Fallacy-Busting Prompts',
        description: 'Includes classic cognitive traps (e.g. hot hand fallacy, Monty Hall dilemmas) to test genuine understanding.',
      },
      {
        title: 'Zero Latency Client-Side Computation',
        description: 'Evaluates permutations locally in browser memory with zero server roundtrips.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Sprint',
          instruction: 'Click "Start Probability Sprint" to initiate the 60-second countdown timer.',
        },
        {
          stepNumber: 2,
          title: 'Assess Probability Conditions',
          instruction: 'Read the event scenario and determine whether events are independent, mutually exclusive, or conditional.',
        },
        {
          stepNumber: 3,
          title: 'Select Odds or Compare Scenarios',
          instruction: 'Click the fraction, percentage, or favored option that accurately reflects the mathematical probability.',
        },
        {
          stepNumber: 4,
          title: 'Examine Probabilistic Accuracy',
          instruction: 'Review your total score, speed-accuracy balance, and accuracy on compound vs simple odds.',
        },
      ],
    },
    gameObjective:
      'Accurately calculate and compare probability values across varied scenarios within 60 seconds to maximize net score.',
    mechanics: [
      {
        phase: 'Scenario Presentation',
        description: 'Displays a probability problem with sample space and target event.',
        scoringImpact: 'Establishes the statistical query.',
      },
      {
        phase: 'Probability Selection',
        description: 'Player selects from 4 probability options (fractions/percentages).',
        scoringImpact: 'Correct: +115 points. Incorrect: -40 points.',
      },
      {
        phase: 'Analytical Feedback',
        description: 'Displays exact mathematical formula breakdown (e.g. P(A∪B) = P(A)+P(B)-P(A∩B)) on error.',
        scoringImpact: 'Reinforces foundational statistical mechanics.',
      },
    ],
    controls: [
      { action: 'Choose Option', keyOrGesture: 'Click or Tap Option Card (A, B, C, D) or Keys 1-4' },
      { action: 'Skip', keyOrGesture: 'Click Skip Button' },
    ],
    sessionStructure: '60-second timed sprint with procedural probability calculations',
    difficultyProgression: {
      stagesOrLevels: 'Scales from single-die odds (1/6) to multi-stage conditional draws without replacement',
      adaptationTrigger: 'Three consecutive correct answers introduce compound permutations and binomial coefficients.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Hits * 115) + (Streak Multipliers * 25) - (Errors * 40)',
      penalties: '-40 points per incorrect probability calculation.',
      benchmarkTiers: [
        {
          tierName: 'Heuristic Thinker',
          scoreThreshold: '< 1,150 points',
          description: 'Good intuition on simple independent events; occasionally misled by conditional dependencies.',
        },
        {
          tierName: 'Statistical Analyst',
          scoreThreshold: '1,150 – 2,300 points',
          description: 'Rapid, dependable calculation of compound probabilities and sample space ratios.',
        },
        {
          tierName: 'Quant Strategist',
          scoreThreshold: '> 2,300 points',
          description: 'Exceptional probabilistic fluency calculating expected values in under 2 seconds.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Probabilistic Modeling',
        description: 'Translating narrative real-world scenarios into formal sample spaces and event probabilities.',
      },
      {
        skillName: 'Combinatorial Counting',
        description: 'Calculating permutations and combinations under replacement and non-replacement constraints.',
      },
      {
        skillName: 'Cognitive Bias Resistance',
        description: 'Overcoming the Gambler\'s Fallacy and availability heuristic through systematic mathematical logic.',
      },
    ],
    educationalBackground:
      'Probability theory emerged from correspondence between Blaise Pascal and Pierre de Fermat in 1654 regarding the division of gambling stakes. Research by Kahneman and Tversky (1974) demonstrated that human decision-makers rely on flawed heuristics (representativeness, availability) rather than normative probability axioms.',
    gameplayTips: [
      {
        tipTitle: 'Calculate the Complementary Event',
        explanation: 'For "at least one" problems, calculate the probability of ZERO occurrences and subtract from 1 (1 - P(none)).',
      },
      {
        tipTitle: 'Remember Past Rolls Have No Memory',
        explanation: 'Flipping 5 heads in a row does NOT make tails more likely on the 6th flip. Independent trials remain 50/50.',
      },
      {
        tipTitle: 'Simplify Fractions First',
        explanation: 'Reduce fractions early (e.g. 12/36 = 1/3) to quickly match multiple-choice answers.',
      },
    ],
    performanceInterpretation:
      'Probabilistic accuracy indicates your capacity to evaluate uncertain outcomes rationally rather than emotionally under time constraints.',
    faqs: [
      {
        question: 'Why is calculating "at least one" easier via the complement?',
        directAnswer:
          'Calculating all combinations of 1, 2, or 3 successes requires multiple binomial terms. Calculating zero successes requires only one term: (5/6)^3. Subtracting from 1 gives the exact answer instantly.',
      },
      {
        question: 'Does this game require advanced calculus?',
        directAnswer:
          'No. All questions rely on discrete probability, basic fractions, and combinatorics suitable for mental calculation.',
      },
      {
        question: 'Is my statistical performance logged anywhere?',
        directAnswer:
          'No. All calculations and scores remain strictly local to your browser session with zero server tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a professional financial or actuarial certification.',
      'Mental approximation is encouraged; scratch paper may be used during practice if needed.',
    ],
    relatedEntityIds: ['probability-lab', 'evidence-update', 'number-sense'],
    lastUpdated: 'November 2026',
  },

  // 6. FOCUS CHALLENGE
  {
    id: 'focus-challenge',
    name: 'Focus Challenge',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_focus-challenge',
    recordKey: 'content/games/cognitive_game/focus-challenge.json',
    category: 'mind-suite',
    subcategory: 'mind:attention',
    pillar: 'mind-suite',
    primaryTopic: 'Visual Flanker Interference & Distractor Suppression',
    searchIntent: 'informational',
    relevantTerminology: [
      'Eriksen Flanker Task',
      'Selective Attention',
      'Distractor Suppression',
      'Inhibitory Control',
      'Visual Spatial Resolution',
      'Flanker Interference Cost',
    ],
    summaryDirectAnswer:
      'The Focus Challenge tests selective visual attention and distractor suppression based on the classic Eriksen Flanker Task. Players identify the direction of a central target arrow while actively ignoring conflicting surrounding arrows.',
    seo: {
      title: 'Focus Challenge - Visual Flanker Attention & Reaction Game',
      description:
        'Free visual focus game. Train selective attention, flanker interference suppression, and millisecond reaction speed in timed 60-second sprints.',
      keywords: [
        'focus challenge game',
        'eriksen flanker task online',
        'selective attention test',
        'distractor suppression game',
        'visual focus reaction speed',
      ],
      targetQueries: [
        'online flanker task focus game',
        'test selective attention 60 seconds',
        'visual distractor suppression exercise',
      ],
    },
    atAGlance: {
      categoryLabel: 'Selective Visual Attention & Inhibition',
      bestFor: 'Gamers, pilots, drivers, athletes, and knowledge workers',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Eriksen Flanker Arrow Array' },
        { label: 'Stimulus Set', value: '5-Arrow Horizontal Arrays' },
      ],
    },
    overview: {
      whatItDoes:
        'Displays horizontal rows of 5 arrows (e.g. "<<<<<" or "<<><<"). The player must respond exclusively to the pointing direction of the SINGLE CENTER ARROW while ignoring the flanking distractors.',
      whoShouldUseIt:
        'Anyone seeking to sharpen selective visual focus, reduce distractibility during deep work, or benchmark reaction times under cognitive conflict.',
      whenToUseIt:
        'Use as an executive warmup before high-stimulus tasks or between study sessions to reset visual attention.',
      whyItIsUseful:
        'Surrounding visual noise automatically activates motor response preparation in the brain. Overriding conflicting flanking stimuli trains executive attention networks in the anterior cingulate cortex.',
    },
    keyFeatures: [
      {
        title: 'Congruent & Incongruent Arrow Arrays',
        description: 'Randomizes matching flankers (>>>>>) and conflicting flankers (>><>>) to measure visual interference cost.',
      },
      {
        title: 'Sub-Millisecond Response Latency',
        description: 'Captures precise keydown timestamps using performance.now() to measure exact flanker delay.',
      },
      {
        title: 'High-Paced Saccadic Flow',
        description: 'Brief inter-stimulus intervals demand continuous visual fixation and rapid motor execution.',
      },
      {
        title: 'Completely Air-Gapped Local State',
        description: 'Zero external network calls; executes 100% inside your browser memory.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Game',
          instruction: 'Click "Start 60s Focus Sprint" to initiate the session.',
        },
        {
          stepNumber: 2,
          title: 'Fixate on Center',
          instruction: 'Keep your eyes anchored to the center fixation point where the arrow array appears.',
        },
        {
          stepNumber: 3,
          title: 'Respond to Center Arrow',
          instruction: 'Press Left Arrow if the center arrow points left (<); press Right Arrow if it points right (>).',
        },
        {
          stepNumber: 4,
          title: 'Review Flanker Cost',
          instruction: 'Examine your average reaction times across congruent vs incongruent arrays.',
        },
      ],
    },
    gameObjective:
      'Accurately identify the direction of the center target arrow as rapidly as possible while ignoring conflicting flanking distractors.',
    mechanics: [
      {
        phase: 'Array Display',
        description: 'Displays a 5-arrow array (e.g. "<<><<") against high-contrast background.',
        scoringImpact: 'Establishes target and distractor stimuli.',
      },
      {
        phase: 'Directional Response',
        description: 'Player responds with Left or Right key/touch.',
        scoringImpact: 'Correct: +100 base score + latency bonus. Error: -50 penalty.',
      },
      {
        phase: 'Feedback & Saccade',
        description: 'Immediate 100ms blank interval before next array presentation.',
        scoringImpact: 'Prevents stimulus overlapping.',
      },
    ],
    controls: [
      { action: 'Target Points Left', keyOrGesture: 'Left Arrow Key or Left Touch Panel' },
      { action: 'Target Points Right', keyOrGesture: 'Right Arrow Key or Right Touch Panel' },
    ],
    sessionStructure: '60-second continuous reaction sprint with randomized flanker configurations',
    difficultyProgression: {
      stagesOrLevels: 'Balanced mix of congruent (match) and incongruent (conflict) trials',
      adaptationTrigger: 'Faster response latencies increase presentation frequency, testing peak attentional throughput.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Hits * 100) + Speed Bonus (up to +50 per hit) - (Errors * 50)',
      penalties: '-50 points per incorrect direction choice.',
      benchmarkTiers: [
        {
          tierName: 'Baseline Focus',
          scoreThreshold: '< 3,000 points',
          description: 'Solid accuracy with noticeable flanker interference delay (> 80ms).',
        },
        {
          tierName: 'Sharp Operator',
          scoreThreshold: '3,000 – 4,800 points',
          description: 'High selective attention with minimal distraction from conflicting flankers.',
        },
        {
          tierName: 'Elite Vigilance',
          scoreThreshold: '> 4,800 points',
          description: 'Sub-350ms response times with near-zero flanker interference cost.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Selective Visual Attention',
        description: 'Concentrating visual processing resources strictly on a narrow spatial locus.',
      },
      {
        skillName: 'Distractor Inhibition',
        description: 'Suppressing automatic motor triggers initiated by peripheral visual cues.',
      },
      {
        skillName: 'Sensorimotor Reaction Speed',
        description: 'Translating visual target perception into precise motor keypresses within fractions of a second.',
      },
    ],
    educationalBackground:
      'Developed by Barbara and Charles Eriksen in 1974, the Eriksen Flanker Task is a cornerstone paradigm in cognitive psychology for studying selective attention and response competition. The difference in response time between incongruent and congruent arrays reflects the Flanker Interference Effect.',
    gameplayTips: [
      {
        tipTitle: 'Anchor Your Eyes on the Center',
        explanation: 'Do not look at the outer arrows. Narrow your visual focus solely on the middle character.',
      },
      {
        tipTitle: 'Keep Fingers on the Keys',
        explanation: 'Rest your left and right index fingers directly on the Left and Right arrow keys for instant response.',
      },
      {
        tipTitle: 'Maintain a Steady Cadence',
        explanation: 'Avoid rushing into misclicks; error penalties cost more points than a 30ms verification pause.',
      },
    ],
    performanceInterpretation:
      'The difference between your incongruent and congruent reaction times quantifies your Flanker Interference Cost. Lower interference signifies superior distractor suppression.',
    faqs: [
      {
        question: 'Why do incongruent arrows take longer to answer?',
        directAnswer:
          'Your visual system processes all 5 arrows in parallel before selective attention filters them. When flanking arrows point the opposite way, they prime the wrong motor response, requiring conscious inhibition.',
      },
      {
        question: 'Is this game a diagnostic test for ADHD?',
        directAnswer:
          'No. While flanker tasks are used in neuropsychological research, this web game is purely for cognitive warmup and self-benchmarking; it does not diagnose medical conditions.',
      },
      {
        question: 'Are my millisecond response times recorded on a server?',
        directAnswer:
          'No. All timestamp measurements execute strictly in your browser memory and are discarded upon page reload.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical diagnostic medical assessment.',
      'Keyboard switch actuation mechanisms and display refresh rates can subtly affect measured latencies.',
    ],
    relatedEntityIds: ['stroop-challenge', 'sustained-attention', 'task-switch'],
    lastUpdated: 'November 2026',
  },
];

