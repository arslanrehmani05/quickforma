import { CognitiveGameContent } from '../src/types/content/game.ts';

export const gamesPart1b: CognitiveGameContent[] = [
  // 7. SEQUENCE RECALL
  {
    id: 'sequence-recall',
    name: 'Sequence Recall',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_sequence-recall',
    recordKey: 'content/games/cognitive_game/sequence-recall.json',
    category: 'mind-suite',
    subcategory: 'mind:memory',
    pillar: 'mind-suite',
    primaryTopic: 'Sequential Working Memory & Serial Order Retention',
    searchIntent: 'informational',
    relevantTerminology: [
      'Working Memory Span',
      'Serial Order Recall',
      'Phonological Loop',
      'Chunking Strategy',
      'Forward vs Backward Digit Span',
      'Memory Retention',
    ],
    summaryDirectAnswer:
      'Sequence Recall tests serial working memory and short-term recall. Players observe a progressively lengthening sequence of numbers, symbols, or flashed positions and reproduce the exact order from memory, measuring working memory span.',
    seo: {
      title: 'Sequence Recall Game - Working Memory & Serial Span Training',
      description:
        'Free sequence recall memory game. Train short-term memory, serial order retention, and working memory chunking with progressive difficulty.',
      keywords: [
        'sequence recall game',
        'working memory span test',
        'serial memory training',
        'digit sequence memory',
        'short term memory game online',
      ],
      targetQueries: [
        'test my sequence memory online',
        'working memory sequence recall game',
        'serial order memory training',
      ],
    },
    atAGlance: {
      categoryLabel: 'Working Memory & Serial Order Retention',
      bestFor: 'Students, programmers, language learners, and professionals',
      privacy: '100% Client-Side RAM',
      timeRequired: '2–3 Minutes',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Span Range', value: '4 items up to 12 items' },
        { label: 'Presentation Rate', value: '800ms per element' },
      ],
    },
    overview: {
      whatItDoes:
        'Flashes sequential items on screen one at a time. Once the presentation finishes, the player must click or type the exact sequence in identical serial order to advance to longer spans.',
      whoShouldUseIt:
        'Software developers tracking complex call stacks, students studying dense concepts, and anyone seeking to expand active working memory capacity.',
      whenToUseIt:
        'Play before intense study blocks or as a focused afternoon mental exercise.',
      whyItIsUseful:
        'Working memory capacity is one of the strongest cognitive predictors of fluid problem-solving ability. Serial recall challenges train the phonological loop and mental chunking.',
    },
    keyFeatures: [
      {
        title: 'Progressive Span Scaling',
        description: 'Begins with accessible 4-item sequences and scales by 1 item after each successful trial.',
      },
      {
        title: 'Error Tolerance & Strikes',
        description: 'Features a 3-strike tolerance system allowing players to reach their true maximum memory ceiling.',
      },
      {
        title: 'Controlled Flash Cadence',
        description: 'Fixed 800ms stimulus timing prevents verbal rehearsal advantages and standardizes benchmark testing.',
      },
      {
        title: 'Zero Cloud Storage',
        description: 'All recall trials execute strictly in local browser memory with zero tracking.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Test',
          instruction: 'Click "Start Sequence Recall" to begin the introductory 4-item trial.',
        },
        {
          stepNumber: 2,
          title: 'Memorize Sequence',
          instruction: 'Watch the sequence flash on screen element by element, encoding the serial order in mind.',
        },
        {
          stepNumber: 3,
          title: 'Reproduce Sequence',
          instruction: 'Click the response buttons in the exact order the items appeared.',
        },
        {
          stepNumber: 4,
          title: 'Review Memory Span',
          instruction: 'Examine your final maximum span capacity and compare against peer benchmark percentiles.',
        },
      ],
    },
    gameObjective:
      'Accurately reproduce progressively longer sequences from memory to reach the highest possible working memory span.',
    mechanics: [
      {
        phase: 'Presentation Phase',
        description: 'Sequential elements flash sequentially at 800ms intervals with 200ms blank gaps.',
        scoringImpact: 'Encodes visual/verbal working memory trace.',
      },
      {
        phase: 'Recall Phase',
        description: 'Response buttons unlock; player inputs the sequence in exact serial order.',
        scoringImpact: 'Correct: +100 points per item in span. Incorrect: records a strike.',
      },
      {
        phase: 'Span Escalation',
        description: 'Successful recall adds +1 element to the next round; 3 strikes concludes the game.',
        scoringImpact: 'Establishes peak span limit.',
      },
    ],
    controls: [
      { action: 'Input Sequence Item', keyOrGesture: 'Click or Tap On-Screen Button or Press Number Key' },
      { action: 'Clear Input', keyOrGesture: 'Click Reset / Clear Button' },
    ],
    sessionStructure: 'Progressive round-based trial until 3 cumulative errors are made',
    difficultyProgression: {
      stagesOrLevels: 'Span increases from 4 to 12 items sequentially',
      adaptationTrigger: 'Each successful sequence recall increases sequence length by 1 item.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (Span Length * 150) for all completed rounds',
      penalties: 'Strike recorded per incorrect sequence reproduction; 3 strikes ends the session.',
      benchmarkTiers: [
        {
          tierName: 'Standard Span',
          scoreThreshold: '< 1,500 points',
          description: 'Recalls 5 to 6 items reliably (Miller\'s typical 7 ± 2 baseline).',
        },
        {
          tierName: 'Expanded Working Memory',
          scoreThreshold: '1,500 – 3,000 points',
          description: 'Maintains serial accuracy up to 8 to 9 items using chunking strategies.',
        },
        {
          tierName: 'Exceptional Serial Capacity',
          scoreThreshold: '> 3,000 points',
          description: 'Sustains 10+ items in active working memory with flawless order recall.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Serial Working Memory',
        description: 'Retaining both the identity of elements and their strict temporal order.',
      },
      {
        skillName: 'Mental Chunking',
        description: 'Grouping individual items into higher-order clusters (e.g. 7-1-9 -> 719) to bypass span limits.',
      },
      {
        skillName: 'Phonological Rehearsal',
        description: 'Subvocal repetition of item names in working memory during presentation delays.',
      },
    ],
    educationalBackground:
      'Serial recall is one of the classic paradigms in experimental psychology, originating with Hermann Ebbinghaus (1885) and formalized by George Miller (1956) in his landmark paper on "The Magical Number Seven, Plus or Minus Two." Alan Baddeley\'s working memory model establishes the phonological loop as the core buffer supporting this task.',
    gameplayTips: [
      {
        tipTitle: 'Chunk Into Groups of Three',
        explanation: 'Group digits into triplets (e.g. 3-8-4, 9-1-2) rather than trying to memorize a single 6-digit chain.',
      },
      {
        tipTitle: 'Subvocalize the Rhythm',
        explanation: 'Silently repeat the sequence in your head with a consistent rhythmic cadence.',
      },
      {
        tipTitle: 'Anchor the Ends First',
        explanation: 'Human memory exhibits primacy and recency effects. Secure the first and last elements firmly.',
      },
    ],
    performanceInterpretation:
      'Maximum span length indicates active working memory buffer capacity under standardized serial presentation constraints.',
    faqs: [
      {
        question: 'What is the average human working memory span?',
        directAnswer:
          'Most healthy adults have a working memory span of 5 to 8 items for digits. Using chunking strategies can expand functional recall substantially.',
      },
      {
        question: 'Does this game test long-term memory?',
        directAnswer:
          'No. It specifically measures working memory—the temporary workspace used to hold and manipulate information over seconds.',
      },
      {
        question: 'Are sequence trials saved to a remote database?',
        directAnswer:
          'No. All trials, responses, and scores exist purely in your browser session memory and disappear when you navigate away.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and memory benchmarking; not a clinical neuropsychological memory assessment.',
      'Auditory vs visual presentation modes yield slightly different span measurements in laboratory settings.',
    ],
    relatedEntityIds: ['sequence-ordering', 'dual-n-back', 'digit-span'],
    lastUpdated: 'November 2026',
  },

  // 8. CHANGE DETECTION
  {
    id: 'change-detection',
    name: 'Change Detection',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_change-detection',
    recordKey: 'content/games/cognitive_game/change-detection.json',
    category: 'mind-suite',
    subcategory: 'mind:attention',
    pillar: 'mind-suite',
    primaryTopic: 'Visual Change Blindness & Flicker Paradigm',
    searchIntent: 'informational',
    relevantTerminology: [
      'Change Blindness',
      'Flicker Paradigm',
      'Visual Search',
      'Saccadic Suppression',
      'Attentional Spotlight',
      'Visual Representation',
    ],
    summaryDirectAnswer:
      'The Change Detection game exercises visual attention and perceptual scanning using the classic Rensink Flicker Paradigm. Players spot subtle alterations between two alternating images separated by brief gray flicker masks, overcoming natural change blindness.',
    seo: {
      title: 'Change Detection Game - Visual Change Blindness & Flicker Test',
      description:
        'Free online change detection game. Test visual attention, overcome change blindness, and spot subtle image differences using the flicker paradigm.',
      keywords: [
        'change detection game',
        'change blindness test',
        'flicker paradigm online',
        'visual attention exercise',
        'spot the difference game',
      ],
      targetQueries: [
        'change blindness test game',
        'flicker paradigm change detection online',
        'test visual attention spot differences',
      ],
    },
    atAGlance: {
      categoryLabel: 'Visual Attention & Perceptual Scanning',
      bestFor: 'Designers, quality control inspectors, pilots, and visual artists',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Rensink Flicker Paradigm' },
        { label: 'Flicker Interval', value: '240ms Image / 80ms Blank' },
      ],
    },
    overview: {
      whatItDoes:
        'Alternates between an original and modified image with an intervening brief gray flicker mask. Players must visually scan the scene to locate the specific color, shape, or position change.',
      whoShouldUseIt:
        'Inspectors, radiologist trainees, UI/UX designers, and anyone looking to enhance visual attentional stamina.',
      whenToUseIt:
        'Use before proofreading visual graphics, conducting code reviews, or inspecting design layouts.',
      whyItIsUseful:
        'The human visual system does not form complete internal photographs of scenes; we only encode elements attended directly. Practicing change detection trains systematic visual scanning strategies.',
    },
    keyFeatures: [
      {
        title: 'Authentic Flicker Paradigm',
        description: 'Uses standardized 80ms blank masks to disrupt motion transients that would otherwise give away the change.',
      },
      {
        title: 'Diverse Scene Modifications',
        description: 'Features color shifts, item disappearances, and geometric rotations across varied visual complexity.',
      },
      {
        title: 'Precision Click Coordinate Tracking',
        description: 'Accurately verifies whether user click coordinates fall within the bounding box of the altered element.',
      },
      {
        title: 'Zero Latency Client-Side Rendering',
        description: 'Renders all image frames and masks in local browser memory with zero server latency.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Round',
          instruction: 'Click "Start Detection Challenge" to begin the alternating flicker sequence.',
        },
        {
          stepNumber: 2,
          title: 'Scan the Scene',
          instruction: 'Systematically scan the image quadrants to spot which element is altering between flickers.',
        },
        {
          stepNumber: 3,
          title: 'Click the Altered Region',
          instruction: 'Click or tap directly on the changing element as soon as you identify it.',
        },
        {
          stepNumber: 4,
          title: 'Review Latency',
          instruction: 'Analyze how many seconds were required to detect the change on each visual trial.',
        },
      ],
    },
    gameObjective:
      'Locate and click the changing visual element in each scene as quickly as possible despite the disruptive flicker mask.',
    mechanics: [
      {
        phase: 'Flicker Loop',
        description: 'Alternates Image A (240ms) -> Blank (80ms) -> Image B (240ms) -> Blank (80ms).',
        scoringImpact: 'Masks the global luminance transient.',
      },
      {
        phase: 'Target Acquisition',
        description: 'Player clicks target coordinates.',
        scoringImpact: 'Correct: +150 points with speed bonus. Incorrect click: -30 points.',
      },
      {
        phase: 'Next Scene Loading',
        description: 'Advances immediately to a new visual composition.',
        scoringImpact: 'Measures detection latency across trials.',
      },
    ],
    controls: [
      { action: 'Identify Change', keyOrGesture: 'Click or Tap on Changing Element' },
      { action: 'Skip Scene', keyOrGesture: 'Click Skip Button' },
    ],
    sessionStructure: '60-second timed sprint with sequential change detection trials',
    difficultyProgression: {
      stagesOrLevels: 'Scenes scale from high-salience color changes to subtle peripheral position shifts',
      adaptationTrigger: 'Faster correct detections introduce scenes with higher visual clutter density.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (150 Base Points + Max(0, 100 - Elapsed Seconds * 10)) - (Misclicks * 30)',
      penalties: '-30 points per incorrect click outside the target area.',
      benchmarkTiers: [
        {
          tierName: 'Casual Observer',
          scoreThreshold: '< 600 points',
          description: 'Requires 8+ seconds per change; prone to central fixation bias.',
        },
        {
          tierName: 'Vigilant Inspector',
          scoreThreshold: '600 – 1,200 points',
          description: 'Systematic quadrant scanning discovering changes within 3 to 5 seconds.',
        },
        {
          tierName: 'Eagle Eye',
          scoreThreshold: '> 1,200 points',
          description: 'Rapid perceptual detection locating subtle modifications in under 2 seconds.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Visual Attentional Scanning',
        description: 'Moving the attentional spotlight systematically across visual scenes rather than wandering randomly.',
      },
      {
        skillName: 'Change Blindness Mitigation',
        description: 'Encoding detailed visual feature representations to compare against sequential memory.',
      },
      {
        skillName: 'Saccadic Coordination',
        description: 'Coordinating rapid eye movements with perceptual comparison cycles.',
      },
    ],
    educationalBackground:
      'Pioneered by Ronald Rensink and colleagues in 1997, the flicker paradigm demonstrated that visual change is almost impossible to notice if the motion transient is disrupted by a brief blank mask or saccade. This proves that visual awareness requires focused spatial attention.',
    gameplayTips: [
      {
        tipTitle: 'Scan by Quadrants',
        explanation: 'Divide the screen mentally into 4 boxes and inspect each box completely before moving to the next.',
      },
      {
        tipTitle: 'Look Beyond the Center',
        explanation: 'Changes often occur in background textures, foliage, or peripheral objects rather than the main subject.',
      },
      {
        tipTitle: 'Do Not Click Randomly',
        explanation: 'Misclicks carry a -30 point penalty. Confirm the change occurs before clicking.',
      },
    ],
    performanceInterpretation:
      'Detection speed reflects the efficiency of your visual search strategy and working memory comparison speed.',
    faqs: [
      {
        question: 'Why does the screen flash gray between images?',
        directAnswer:
          'In natural vision, changes create a motion transient that draws your eyes automatically. The gray flicker creates a global screen-wide transient that masks the local change, revealing how much visual information you actually retain.',
      },
      {
        question: 'Does this test 20/20 visual acuity?',
        directAnswer:
          'No. Change detection measures attentional allocation and cognitive visual encoding, not optical sharpness or prescription acuity.',
      },
      {
        question: 'Are my scores or click locations sent anywhere?',
        directAnswer:
          'No. All image displays and click coordinates execute 100% locally in browser RAM with zero server transmission.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical vision or neurological assessment.',
      'Monitor color calibration and viewing angles can influence the visibility of subtle color shifts.',
    ],
    relatedEntityIds: ['focus-challenge', 'sustained-attention', 'visual-search'],
    lastUpdated: 'November 2026',
  },

  // 9. SUSTAINED ATTENTION
  {
    id: 'sustained-attention',
    name: 'Sustained Attention',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_sustained-attention',
    recordKey: 'content/games/cognitive_game/sustained-attention.json',
    category: 'mind-suite',
    subcategory: 'mind:attention',
    pillar: 'mind-suite',
    primaryTopic: 'Continuous Performance Task (CPT) & Vigilance Stamina',
    searchIntent: 'informational',
    relevantTerminology: [
      'Continuous Performance Task (CPT)',
      'Vigilance Decrement',
      'Sustained Attention',
      'Commission Errors',
      'Omission Errors',
      'Signal Detection Theory',
    ],
    summaryDirectAnswer:
      'The Sustained Attention challenge measures attentional endurance and vigilance based on the clinical Continuous Performance Task (CPT). Players monitor rapid stimulus sequences over continuous rounds, responding to rare targets while suppressing responses to frequent non-targets.',
    seo: {
      title: 'Sustained Attention Game - Continuous Performance & Vigilance Test',
      description:
        'Free sustained attention game. Measure your vigilance stamina, reaction consistency, and error inhibition with a continuous performance challenge.',
      keywords: [
        'sustained attention game',
        'continuous performance task cpt',
        'vigilance test online',
        'attention stamina training',
        'focus endurance challenge',
      ],
      targetQueries: [
        'continuous performance task game online',
        'test sustained attention stamina',
        'vigilance decrement focus test',
      ],
    },
    atAGlance: {
      categoryLabel: 'Attention Endurance & Vigilance Stamina',
      bestFor: 'Knowledge workers, air traffic controllers, drivers, and students',
      privacy: '100% Client-Side RAM',
      timeRequired: '90 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Conners Continuous Performance Task (CPT)' },
        { label: 'Target Frequency', value: '15% Rare Targets vs 85% Non-Targets' },
      ],
    },
    overview: {
      whatItDoes:
        'Streams rapid visual letters or shapes every few hundred milliseconds. Players must press spacebar only when a specific rare target appears (e.g. letter "X" immediately following "A"), withholding responses for all other stimuli.',
      whoShouldUseIt:
        'Professionals monitoring critical control panels, students tracking focus stamina, and anyone working on long deep-work tasks.',
      whenToUseIt:
        'Play in the afternoon to gauge mental fatigue or before long study blocks to prime attentional vigilance.',
      whyItIsUseful:
        'Maintaining attention over repetitive streams is biologically taxing. Tracking omission errors (misses) and commission errors (false alarms) reveals vigilance endurance over time.',
    },
    keyFeatures: [
      {
        title: 'Rare Target Distribution',
        description: 'Features an authentic 15/85 target-to-non-target ratio to simulate real-world surveillance tasks.',
      },
      {
        title: 'Variable Inter-Stimulus Intervals',
        description: 'Jitters timing between 800ms and 1500ms to prevent rhythmic guessing and test true vigilance.',
      },
      {
        title: 'Signal Detection Theory Metrics',
        description: 'Calculates d-prime sensitivity and response bias (beta) to separate perceptual acuity from trigger-happy guessing.',
      },
      {
        title: 'Completely Local Execution',
        description: 'Zero score uploads or cloud monitoring; all latencies calculate locally in browser memory.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Vigilance Session',
          instruction: 'Click "Start Vigilance Task" to begin the continuous stimulus stream.',
        },
        {
          stepNumber: 2,
          title: 'Monitor Continuous Stream',
          instruction: 'Keep your eyes on the screen as letters appear sequentially at variable intervals.',
        },
        {
          stepNumber: 3,
          title: 'Trigger on Target',
          instruction: 'Press Spacebar immediately when the target stimulus appears; do not press for any other stimulus.',
        },
        {
          stepNumber: 4,
          title: 'Review Vigilance Report',
          instruction: 'Examine your hit rate, false alarm rate, and reaction time stability across the 90-second duration.',
        },
      ],
    },
    gameObjective:
      'Maximize target detection accuracy while avoiding false alarm presses during a continuous 90-second stimulus stream.',
    mechanics: [
      {
        phase: 'Stimulus Presentation',
        description: 'Letters appear for 250ms with jittered 800ms–1500ms blank intervals.',
        scoringImpact: 'Establishes continuous vigilance requirement.',
      },
      {
        phase: 'Response Decision',
        description: 'Press Spacebar for target. Omission (missed target): -40 points. Commission (pressed non-target): -50 points.',
        scoringImpact: 'Correct hit: +120 points + speed bonus.',
      },
      {
        phase: 'Session Breakdown',
        description: 'Calculates performance decay across first half vs second half of the session.',
        scoringImpact: 'Identifies vigilance decrement slope.',
      },
    ],
    controls: [
      { action: 'Target Detection Hit', keyOrGesture: 'Spacebar or Tap On-Screen Button' },
    ],
    sessionStructure: '90-second continuous vigilance stream with randomized inter-stimulus intervals',
    difficultyProgression: {
      stagesOrLevels: 'Target ratios and stimulus speeds adjust based on false alarm rates',
      adaptationTrigger: 'High accuracy speeds up stimulus presentation rate to test peak attentional throughput.',
    },
    scoringMethodology: {
      formulaDescription: 'Net Score = (Hits * 120) + Speed Bonus - (Misses * 40) - (False Alarms * 50)',
      penalties: '-40 points per missed target; -50 points per false alarm press on non-targets.',
      benchmarkTiers: [
        {
          tierName: 'Variable Vigilance',
          scoreThreshold: '< 1,200 points',
          description: 'Notable false alarm rate or missed targets during vigilance dips.',
        },
        {
          tierName: 'Consistent Monitor',
          scoreThreshold: '1,200 – 2,200 points',
          description: 'High target detection (>90%) with disciplined inhibition on non-targets.',
        },
        {
          tierName: 'Unwavering Focus',
          scoreThreshold: '> 2,200 points',
          description: 'Near-zero false alarms with rapid sub-300ms hit latencies throughout 90 seconds.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Sustained Vigilance',
        description: 'Maintaining conscious alertness over repetitive, low-salience stimulus streams.',
      },
      {
        skillName: 'Impulse Inhibition',
        description: 'Suppressing automatic motor triggers when frequent non-target letters appear.',
      },
      {
        skillName: 'Reaction Consistency',
        description: 'Minimizing reaction time standard deviation across extended monitoring periods.',
      },
    ],
    educationalBackground:
      'Continuous Performance Tasks were created by H.E. Rosvold in 1956 to evaluate sustained attention and brain dysfunction. Vigilance decrement—the natural decay in perceptual detection over time—was famously documented by N.H. Mackworth (1948) when studying World War II radar operators.',
    gameplayTips: [
      {
        tipTitle: 'Maintain Relaxed Posture',
        explanation: 'Do not tense your shoulders. Tense muscles lead to impulsive trigger-happy misclicks.',
      },
      {
        tipTitle: 'Keep Eyes Centered',
        explanation: 'Fixate on the center point so your peripheral vision catches the stimulus immediately.',
      },
      {
        tipTitle: 'Prioritize Accuracy Over Wild Pushes',
        explanation: 'A false alarm carries a heavy -50 point penalty. Confirm target identity before pressing.',
      },
    ],
    performanceInterpretation:
      'Reaction time standard deviation (intra-individual variability) is often more revealing than mean reaction time in sustained attention tasks.',
    faqs: [
      {
        question: 'Why are non-targets shown so much more often than targets?',
        directAnswer:
          'Frequent non-targets create a strong prepotent habit to remain passive (or respond impulsively). Rare targets require active sustained alertness to detect.',
      },
      {
        question: 'Is this game a clinical ADHD assessment?',
        directAnswer:
          'No. While clinical CPT tests share similar mechanics, this web game is intended strictly for educational focus practice and cognitive self-benchmarking; it is not a medical diagnostic.',
      },
      {
        question: 'Are my vigilance metrics shared with any third party?',
        directAnswer:
          'No. All calculations exist purely in local browser memory and are deleted immediately upon closing the page.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical diagnostic medical assessment.',
      'Sleep deprivation, caffeine, and environmental distractions can significantly impact vigilance endurance scores.',
    ],
    relatedEntityIds: ['focus-challenge', 'go-no-go', 'task-switch'],
    lastUpdated: 'November 2026',
  },

  // 10. TASK SWITCH
  {
    id: 'task-switch',
    name: 'Task Switch',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_task-switch',
    recordKey: 'content/games/cognitive_game/task-switch.json',
    category: 'mind-suite',
    subcategory: 'mind:flexibility',
    pillar: 'mind-suite',
    primaryTopic: 'Cognitive Flexibility & Switch Cost Latency',
    searchIntent: 'informational',
    relevantTerminology: [
      'Cognitive Flexibility',
      'Task Switching',
      'Switch Cost Latency',
      'Rule Alternation',
      'Executive Function',
      'Mental Set Shifting',
    ],
    summaryDirectAnswer:
      'The Task Switch game measures cognitive flexibility and executive shifting. Players alternate between two distinct categorization rules (such as Number Parity vs Number Magnitude) based on color or position cues, quantifying the cognitive switch cost in milliseconds.',
    seo: {
      title: 'Task Switch Game - Cognitive Flexibility & Switch Cost Test',
      description:
        'Free cognitive flexibility game. Train mental set shifting, rule alternation, and minimize switch cost latency in timed 60-second rounds.',
      keywords: [
        'task switch game',
        'cognitive flexibility test',
        'switch cost latency game',
        'mental set shifting exercise',
        'executive function training',
      ],
      targetQueries: [
        'task switching cognitive game online',
        'test mental flexibility switch cost',
        'rule alternation cognitive exercise',
      ],
    },
    atAGlance: {
      categoryLabel: 'Cognitive Flexibility & Mental Shifting',
      bestFor: 'Multitaskers, executives, software engineers, and project managers',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Rogers & Monsell Alternating Runs' },
        { label: 'Rule Sets', value: 'Even/Odd vs Greater/Less Than 5' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents numbers inside colored or positioned boxes. When in the top box (or blue frame), classify the number as Even or Odd. When in the bottom box (or yellow frame), classify it as Greater or Less than 5. Measures the reaction time difference between repeat trials and switch trials.',
      whoShouldUseIt:
        'Anyone managing rapid context shifts throughout their workday, including managers, developers, and writers.',
      whenToUseIt:
        'Play before shifting between disparate project contexts to stimulate cognitive flexibility networks.',
      whyItIsUseful:
        'Switching mental sets requires reconfiguring neural task representations. Calculating your switch cost shows how much speed is lost during rapid context changes.',
    },
    keyFeatures: [
      {
        title: 'Alternating Runs Paradigm',
        description: 'Standardized 2-repeat / 2-switch sequence allows clean comparison between repeat trials and switch trials.',
      },
      {
        title: 'Switch Cost Calculation',
        description: 'Measures exact millisecond difference between repeat latency and switch latency.',
      },
      {
        title: 'Multi-Rule Congruency',
        description: 'Features both congruent stimuli (same key for both rules) and incongruent stimuli (competing keys).',
      },
      {
        title: 'Zero Latency Client-Side Execution',
        description: 'Measures keypresses locally in browser memory with zero network delay or server telemetry.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Sprint',
          instruction: 'Click "Start 60s Task Switch" to launch the session.',
        },
        {
          stepNumber: 2,
          title: 'Observe Cue & Location',
          instruction: 'Check whether the number is displayed in the Top (Parity) or Bottom (Magnitude) zone.',
        },
        {
          stepNumber: 3,
          title: 'Apply Active Rule',
          instruction: 'Top Zone: Press Left for Even, Right for Odd. Bottom Zone: Press Left for < 5, Right for > 5.',
        },
        {
          stepNumber: 4,
          title: 'Analyze Switch Cost',
          instruction: 'Review your average switch delay and overall accuracy across rule shifts.',
        },
      ],
    },
    gameObjective:
      'Categorize numbers accurately as the governing classification rule rapidly alternates, minimizing switch latency penalties.',
    mechanics: [
      {
        phase: 'Rule Cueing',
        description: 'Visual position (top/bottom) cues which classification rule is currently active.',
        scoringImpact: 'Establishes task set.',
      },
      {
        phase: 'Categorization Response',
        description: 'Player responds with Left or Right key.',
        scoringImpact: 'Correct: +110 points. Incorrect: -45 points.',
      },
      {
        phase: 'Latency Tagging',
        description: 'Tags trial as "Repeat" (same rule as prior) or "Switch" (new rule).',
        scoringImpact: 'Quantifies millisecond switch cost.',
      },
    ],
    controls: [
      { action: 'Left Category (Even / < 5)', keyOrGesture: 'Left Arrow Key or Left Button' },
      { action: 'Right Category (Odd / > 5)', keyOrGesture: 'Right Arrow Key or Right Button' },
    ],
    sessionStructure: '60-second timed sprint with alternating classification rules',
    difficultyProgression: {
      stagesOrLevels: 'Predictable alternating runs transition to randomized rule switches',
      adaptationTrigger: 'High accuracy introduces unpredictable color cues requiring instant reorientation.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Hits * 110) + Latency Bonus - (Errors * 45)',
      penalties: '-45 points per incorrect category assignment.',
      benchmarkTiers: [
        {
          tierName: 'Structured Shifter',
          scoreThreshold: '< 1,200 points',
          description: 'High accuracy on repeat trials with noticeable switch cost (> 250ms).',
        },
        {
          tierName: 'Flexible Operator',
          scoreThreshold: '1,200 – 2,300 points',
          description: 'Smooth rule shifting with switch costs under 150ms.',
        },
        {
          tierName: 'Cognitive Polymath',
          scoreThreshold: '> 2,300 points',
          description: 'Near-instantaneous task re-configuration with sub-80ms switch delay.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Cognitive Flexibility',
        description: 'Disengaging from a previously active mental task set and activating an alternate set.',
      },
      {
        skillName: 'Rule Representation in Working Memory',
        description: 'Maintaining two competing rule sets simultaneously and referencing environmental cues to select the active one.',
      },
      {
        skillName: 'Inhibition of Prior Response Mapping',
        description: 'Suppressing the motor response associated with the recently completed trial.',
      },
    ],
    educationalBackground:
      'Formalized by Rogers and Monsell (1995), task switching paradigms demonstrate that switching between tasks takes significantly longer than repeating the same task. This "switch cost" persists even when players know in advance which task is coming, demonstrating the physical time required for executive neural reconfiguration in the prefrontal cortex.',
    gameplayTips: [
      {
        tipTitle: 'Say the Active Rule Silently',
        explanation: 'Briefly subvocalizing "Even/Odd" or "High/Low" as the box moves helps prime the correct neural map.',
      },
      {
        tipTitle: 'Rest Fingers on Both Keys',
        explanation: 'Keep your index fingers steady on the Left and Right keys to avoid hand repositioning latency.',
      },
      {
        tipTitle: 'Do Not Guess on Switch Trials',
        explanation: 'A 50ms pause to ensure you are using the correct rule is far better than losing 45 points on a mistake.',
      },
    ],
    performanceInterpretation:
      'Switch cost latency reveals the overhead of mental reorientation. Lower switch costs correlate with easier task transitions during workday multitasking.',
    faqs: [
      {
        question: 'Why do switch trials feel noticeably slower?',
        directAnswer:
          'Your brain must suppress the previous rule\'s stimulus-response mapping and load the new rule into working memory. This neural reconfiguration takes between 100ms and 300ms even in young, healthy adults.',
      },
      {
        question: 'Is multitasking actually beneficial?',
        directAnswer:
          'Cognitive psychology shows that multitasking is actually rapid task-switching. Every switch incurs a latency and error cost, which is why batching similar tasks is generally more productive.',
      },
      {
        question: 'Are my reaction times tracked on an external server?',
        directAnswer:
          'No. All millisecond timings and switch cost computations exist solely in local browser memory and are never transmitted externally.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical diagnostic assessment.',
      'Keyboard latency and finger motor habits can contribute slightly to recorded reaction times.',
    ],
    relatedEntityIds: ['stroop-challenge', 'focus-challenge', 'sustained-attention'],
    lastUpdated: 'November 2026',
  },

  // 11. MENTAL ROTATION
  {
    id: 'mental-rotation',
    name: 'Mental Rotation',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_mental-rotation',
    recordKey: 'content/games/cognitive_game/mental-rotation.json',
    category: 'mind-suite',
    subcategory: 'mind:spatial',
    pillar: 'mind-suite',
    primaryTopic: '3D/2D Mental Spatial Rotation & Spatial Working Memory',
    searchIntent: 'informational',
    relevantTerminology: [
      'Shepard-Metzler Paradigm',
      'Mental Rotation',
      'Spatial Working Memory',
      'Angular Disparity',
      'Visuospatial Sketchpad',
      'Isometric 3D Blocks',
    ],
    summaryDirectAnswer:
      'The Mental Rotation game measures spatial visualization and manipulation based on the Shepard-Metzler paradigm. Players examine paired 2D and 3D shapes rotated at varied angular disparities to determine whether they are identical rotated objects or mirrored enantiomers.',
    seo: {
      title: 'Mental Rotation Game - 3D Spatial Visualization & Rotation Test',
      description:
        'Free mental rotation test game. Train 3D spatial visualization, mental rotation speed, and angular disparity matching in 60-second rounds.',
      keywords: [
        'mental rotation game',
        'shepard metzler test online',
        '3d spatial visualization game',
        'spatial reasoning exercise',
        'mental rotation speed test',
      ],
      targetQueries: [
        'mental rotation test online',
        '3d mental rotation game 60 seconds',
        'shepard and metzler spatial challenge',
      ],
    },
    atAGlance: {
      categoryLabel: 'Spatial Visualization & 3D Manipulation',
      bestFor: 'Architects, mechanical engineers, surgeons, pilots, and 3D animators',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Shepard & Metzler 3D Block Pairs' },
        { label: 'Angular Disparity', value: '45°, 90°, 135°, 180°' },
      ],
    },
    overview: {
      whatItDoes:
        'Displays two 3D multi-cube objects side by side. One object is rotated in 3D space by an angle between 45° and 180°. The player must mentally rotate the shape to verify whether it matches the target or is a mirrored distractor.',
      whoShouldUseIt:
        'Engineers, surgeons, CAD modelers, pilots, and students preparing for dental/medical spatial perception tests.',
      whenToUseIt:
        'Play before 3D CAD modeling, architectural drawing, or studying organic chemistry stereochemistry.',
      whyItIsUseful:
        'Mental rotation speed is one of the purest measures of the visuospatial sketchpad. Reaction time increases linearly with angular disparity, reflecting genuine mental simulation.',
    },
    keyFeatures: [
      {
        title: 'Isometric 3D Block Renderings',
        description: 'Features complex 10-cube branched shapes rendered with consistent isometric lighting.',
      },
      {
        title: 'Calibrated Angular Disparities',
        description: 'Tests rotation angles across 45°, 90°, 135°, and 180° to measure rotation rate in degrees per second.',
      },
      {
        title: 'Challenging Mirrored Enantiomers',
        description: 'Includes non-superimposable mirror reflections that cannot match through physical rotation.',
      },
      {
        title: '100% Client-Side Canvas Operations',
        description: 'Generates shapes locally in browser state with zero server roundtrips or score logging.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Challenge',
          instruction: 'Click "Start Mental Rotation" to begin the 60-second trial.',
        },
        {
          stepNumber: 2,
          title: 'Compare the Two Shapes',
          instruction: 'Inspect the reference shape on the left and the rotated candidate on the right.',
        },
        {
          stepNumber: 3,
          title: 'Mentally Rotate to Align',
          instruction: 'Visualize rotating the right object in your mind until its main limb matches the left shape.',
        },
        {
          stepNumber: 4,
          title: 'Confirm Match or Mirror',
          instruction: 'Select "Same (Rotated)" if they match, or "Different (Mirrored)" if they do not.',
        },
      ],
    },
    gameObjective:
      'Accurately identify whether paired 3D block figures are identical rotated objects or mirrored distractors within 60 seconds.',
    mechanics: [
      {
        phase: 'Shape Presentation',
        description: 'Displays reference and comparison 3D block objects at a defined angular disparity.',
        scoringImpact: 'Establishes spatial problem.',
      },
      {
        phase: 'Rotation Decision',
        description: 'Player selects "Same" or "Different".',
        scoringImpact: 'Correct: +125 points + latency bonus. Incorrect: -40 points.',
      },
      {
        phase: 'Disparity Analysis',
        description: 'Logs rotation latency across 45° vs 180° trials to compute rotation speed.',
        scoringImpact: 'Calculates degrees-per-second mental velocity.',
      },
    ],
    controls: [
      { action: 'Shapes are Same', keyOrGesture: 'Left Arrow Key or "Same" Button' },
      { action: 'Shapes are Different', keyOrGesture: 'Right Arrow Key or "Different" Button' },
    ],
    sessionStructure: '60-second timed sprint with randomized angular disparity block pairs',
    difficultyProgression: {
      stagesOrLevels: 'Progresses from simple 45° planar rotations to compound 180° dual-axis 3D rotations',
      adaptationTrigger: 'High accuracy introduces complex asymmetric block branches with higher cube counts.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Matches * 125) + Latency Bonus - (Errors * 40)',
      penalties: '-40 points per incorrect spatial judgment.',
      benchmarkTiers: [
        {
          tierName: 'Planar Thinker',
          scoreThreshold: '< 1,100 points',
          description: 'Reliable on 2D rotations; slower mental simulation on deep 3D axis shifts.',
        },
        {
          tierName: 'Spatial Navigator',
          scoreThreshold: '1,100 – 2,200 points',
          description: 'Fast, accurate mental rotation across 90° and 135° 3D angles.',
        },
        {
          tierName: 'Master Topologist',
          scoreThreshold: '> 2,200 points',
          description: 'Exceptional 3D visualization rotating complex figures at over 60 degrees per second.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: '3D Spatial Visualization',
        description: 'Forming and retaining a coherent 3D mental model of multi-component geometric objects.',
      },
      {
        skillName: 'Continuous Mental Rotation',
        description: 'Simulating smooth rotational trajectory transformations within the visuospatial sketchpad.',
      },
      {
        skillName: 'Enantiomer Discrimination',
        description: 'Distinguishing between rotational invariance and chiral mirror inversion.',
      },
    ],
    educationalBackground:
      'Roger Shepard and Jacqueline Metzler (1971) published the seminal mental rotation study in Science, showing that reaction time is a strictly linear function of the angle of rotation between shapes. This provided the first definitive empirical proof that mental images are analog representations subjected to physical-like mental physics.',
    gameplayTips: [
      {
        tipTitle: 'Pick One Distinct Feature',
        explanation: 'Do not try to rotate the whole object at once. Focus on one distinct elbow bend or protruding arm.',
      },
      {
        tipTitle: 'Track the Hand Rule',
        explanation: 'Notice whether a branch bends to the "right" or "left" relative to the main trunk.',
      },
      {
        tipTitle: 'Verify with a Second Landmark',
        explanation: 'Once one branch aligns, quickly glance at the opposite end to ensure it wasn\'t mirrored.',
      },
    ],
    performanceInterpretation:
      'Mental rotation speed is typically expressed in degrees rotated per second. Professional 3D artists and surgeons often achieve rates above 50°/s.',
    faqs: [
      {
        question: 'Why does a 180-degree rotation take longer than a 45-degree rotation?',
        directAnswer:
          'Your brain physically simulates the trajectory of rotation step-by-step. A 180° rotation requires traversing twice as much angular distance through working memory as a 90° rotation, directly increasing response time.',
      },
      {
        question: 'Can mental rotation ability be trained?',
        directAnswer:
          'Yes. Extensive cognitive research demonstrates that spatial visualization and mental rotation speed show marked improvement with regular practice and feedback.',
      },
      {
        question: 'Are my scores or rotation rates uploaded anywhere?',
        directAnswer:
          'No. All 3D rendering and timing measurements occur 100% locally in browser memory with complete privacy.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a formal dental or medical spatial aptitude score.',
      'Perspective rendering on 2D flat screens requires visual depth cues; high ambient glare may reduce contrast.',
    ],
    relatedEntityIds: ['paper-folding', 'pathfinding', 'pattern-challenge'],
    lastUpdated: 'November 2026',
  },

  // 12. PAPER FOLDING
  {
    id: 'paper-folding',
    name: 'Paper Folding',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_paper-folding',
    recordKey: 'content/games/cognitive_game/paper-folding.json',
    category: 'mind-suite',
    subcategory: 'mind:spatial',
    pillar: 'mind-suite',
    primaryTopic: 'Spatial Visualization, Mental Unfolding & Hole-Punch Projection',
    searchIntent: 'informational',
    relevantTerminology: [
      'Paper Folding Test (PFT)',
      'Spatial Folding & Unfolding',
      'Hole-Punch Problem',
      'Symmetry Axis Reflection',
      'Coordinate Projection',
      'Visuospatial Reasoning',
    ],
    summaryDirectAnswer:
      'The Paper Folding game tests spatial visualization and multi-step mental transformation. Players visualize a square sheet of paper being folded in sequence, punched with a hole, and mentally unfolded to identify the correct hole pattern on the unfolded sheet.',
    seo: {
      title: 'Paper Folding Game - Spatial Reasoning & Hole Punch Test',
      description:
        'Free paper folding spatial test game. Practice mental folding, reflection symmetry, and hole-punch coordinate projection in timed rounds.',
      keywords: [
        'paper folding test game',
        'hole punch spatial test',
        'mental folding exercise',
        'spatial reasoning test online',
        'visual unfolding challenge',
      ],
      targetQueries: [
        'paper folding test online practice',
        'hole punch spatial reasoning game',
        'mental paper unfolding test',
      ],
    },
    atAGlance: {
      categoryLabel: 'Spatial Visualization & Coordinate Projection',
      bestFor: 'Aviation candidates, origami enthusiasts, mechanical engineers, and students',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Test Standard', value: 'ETS Paper Folding Test (PFT) Paradigm' },
        { label: 'Fold Counts', value: '1 to 3 Successive Folds (Horizontal, Vertical, Diagonal)' },
      ],
    },
    overview: {
      whatItDoes:
        'Shows step-by-step diagrams of a square paper folded along dashed lines, followed by a hole punch. The player mentally traces the reverse unfolding process to determine which candidate unfolded sheet displays the correct hole positions.',
      whoShouldUseIt:
        'Engineering students, aviation flight applicants, dental school PAT candidates, and anyone sharpening spatial working memory.',
      whenToUseIt:
        'Play before studying geometry, sheet metal fabrication, architectural drafting, or technical drawing.',
      whyItIsUseful:
        'Multi-step folding requires maintaining successive axis-reflection operations in working memory without losing track of paper layer thicknesses.',
    },
    keyFeatures: [
      {
        title: 'Multi-Axis Fold Configurations',
        description: 'Features horizontal, vertical, and diagonal folds with 1, 2, or 3 progressive steps.',
      },
      {
        title: 'Rigorous Reflection Logic',
        description: 'Accurately mirrors hole coordinates across each fold crease during the unfolding sequence.',
      },
      {
        title: 'Plausible Symmetry Distractors',
        description: 'Includes multiple-choice options with common reflection errors (such as missing fold layers or inverted axes).',
      },
      {
        title: 'Completely Air-Gapped Local Code',
        description: 'Zero external network dependencies; all diagrams render dynamically on local HTML5 Canvas.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Test',
          instruction: 'Click "Start Paper Folding" to begin the 60-second spatial challenge.',
        },
        {
          stepNumber: 2,
          title: 'Trace Folds in Order',
          instruction: 'Examine the fold arrows from Step 1 to Step 3, visualizing how the layers stack.',
        },
        {
          stepNumber: 3,
          title: 'Mentally Unfold Across Creases',
          instruction: 'Work backwards from the hole punch, reflecting the hole across each crease line in reverse order.',
        },
        {
          stepNumber: 4,
          title: 'Select Unfolded Pattern',
          instruction: 'Click the unfolded sheet (A, B, C, or D) that correctly matches the final hole coordinates.',
        },
      ],
    },
    gameObjective:
      'Determine the exact location of all punched holes on an unfolded paper sheet after mental reverse-reflection across all fold creases.',
    mechanics: [
      {
        phase: 'Fold Sequence Display',
        description: 'Shows 2 to 3 folding steps with direction arrows followed by a hole punch icon.',
        scoringImpact: 'Establishes the spatial transformation problem.',
      },
      {
        phase: 'Candidate Selection',
        description: 'Player selects from 4 unfolded candidate patterns.',
        scoringImpact: 'Correct: +130 points. Incorrect: -40 points.',
      },
      {
        phase: 'Feedback & Advance',
        description: 'Reveals true fold lines and crease reflections on error before advancing.',
        scoringImpact: 'Reinforces multi-axis reflection mechanics.',
      },
    ],
    controls: [
      { action: 'Choose Unfolded Pattern', keyOrGesture: 'Click Option (A, B, C, D) or Keys 1-4' },
      { action: 'Skip', keyOrGesture: 'Click Skip Button' },
    ],
    sessionStructure: '60-second timed sprint with progressive folding complexity',
    difficultyProgression: {
      stagesOrLevels: 'Progresses from single horizontal folds to 3-fold compound diagonal sequences',
      adaptationTrigger: 'Two consecutive correct answers introduce diagonal 45° crease folds.',
    },
    scoringMethodology: {
      formulaDescription: 'Total Score = (Correct Matches * 130) + Speed Bonus - (Errors * 40)',
      penalties: '-40 points per incorrect pattern choice.',
      benchmarkTiers: [
        {
          tierName: 'Single-Crease Visualizer',
          scoreThreshold: '< 1,100 points',
          description: 'Reliable on 1-fold and 2-fold orthogonal reflections; challenged by diagonal folds.',
        },
        {
          tierName: 'Spatial Engineer',
          scoreThreshold: '1,100 – 2,300 points',
          description: 'Accurately tracks 2-fold and 3-fold reflections with high consistency.',
        },
        {
          tierName: 'Origami Master',
          scoreThreshold: '> 2,300 points',
          description: 'Flawless mental unfolding across multi-layer diagonal creases in under 3 seconds.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Axis Reflection Symmetry',
        description: 'Projecting spatial coordinates across orthogonal and diagonal lines of symmetry.',
      },
      {
        skillName: 'Spatial Working Memory Stack',
        description: 'Holding multi-step sequential transformations in mind and unwinding them in reverse chronological order.',
      },
      {
        skillName: 'Layer Depth Tracking',
        description: 'Determining which paper layers receive the hole punch based on fold overlap boundaries.',
      },
    ],
    educationalBackground:
      'The Paper Folding Test was standardized by the Educational Testing Service (ETS, Ekstrom et al., 1976) as part of the Kit of Factor-Referenced Cognitive Tests, isolating the "VZ" (Spatial Visualization) factor from perceptual speed.',
    gameplayTips: [
      {
        tipTitle: 'Work Backwards from Last Fold',
        explanation: 'Always reverse the very last fold first. Reflect the hole across that crease line, then reverse the second-to-last fold.',
      },
      {
        tipTitle: 'Count the Number of Holes',
        explanation: 'Each orthogonal fold doubles the number of layers. A 2-fold sheet often has 4 holes. Eliminate options with wrong hole counts immediately.',
      },
      {
        tipTitle: 'Watch for Folds that Miss the Hole',
        explanation: 'If a fold covers only half the paper, make sure the hole was punched through that specific section before multiplying holes.',
      },
    ],
    performanceInterpretation:
      'Spatial visualization accuracy demonstrates the capacity to manipulate internal mental models without external tactile aids.',
    faqs: [
      {
        question: 'Why do diagonal folds seem so much harder than straight folds?',
        directAnswer:
          'Straight horizontal and vertical folds preserve grid coordinates (x stays x, or y stays y). Diagonal folds invert both x and y coordinates simultaneously (x becomes y), requiring higher cognitive control.',
      },
      {
        question: 'Does this skill help with standardized entrance tests?',
        directAnswer:
          'Yes. Paper folding and hole punch tests appear extensively on the Dental Admission Test (DAT Perceptual Ability Test) and military aviation officer qualifying tests.',
      },
      {
        question: 'Is any session data sent to an outside server?',
        directAnswer:
          'No. All tests, answers, and score evaluations execute 100% client-side in browser RAM with complete privacy.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not an accredited psychometric exam certification.',
      'Paper thickness physics (e.g. crease displacement) is simplified to idealized zero-thickness 2D plane geometry.',
    ],
    relatedEntityIds: ['mental-rotation', 'pathfinding', 'pattern-challenge'],
    lastUpdated: 'November 2026',
  },

  // 13. PATHFINDING
  {
    id: 'pathfinding',
    name: 'Pathfinding',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_pathfinding',
    recordKey: 'content/games/cognitive_game/pathfinding.json',
    category: 'mind-suite',
    subcategory: 'mind:planning',
    pillar: 'mind-suite',
    primaryTopic: 'Maze Traversal, Spatial Planning & Shortest Path Heuristics',
    searchIntent: 'informational',
    relevantTerminology: [
      'Spatial Pathfinding',
      'Maze Traversal',
      'Shortest Path Heuristic',
      'Dead-End Pruning',
      'Mental Forward Search',
      'Graph Search Algorithms (A* / Dijkstra)',
    ],
    summaryDirectAnswer:
      'The Pathfinding game tests forward spatial planning, maze navigation, and heuristic search. Players analyze complex grid labyrinths to find the shortest viable route between start and goal nodes while avoiding dead ends and calculating optimal move counts.',
    seo: {
      title: 'Pathfinding Game - Maze Traversal & Spatial Planning Puzzle',
      description:
        'Free spatial pathfinding puzzle game. Practice mental maze traversal, forward planning, and shortest path search against the clock.',
      keywords: [
        'pathfinding game',
        'maze traversal puzzle',
        'spatial planning game',
        'shortest path puzzle online',
        'forward search cognitive game',
      ],
      targetQueries: [
        'pathfinding puzzle game online',
        'maze navigation spatial planning',
        'shortest path logic puzzle 60 seconds',
      ],
    },
    atAGlance: {
      categoryLabel: 'Spatial Planning & Heuristic Search',
      bestFor: 'Gamers, robotics engineers, programmers, logistics planners, and chess players',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Grid Sizes', value: '10×10 up to 20×20 Procedural Mazes' },
        { label: 'Algorithm', value: 'Kruskal / Prim Maze Generation with A* Validation' },
      ],
    },
    overview: {
      whatItDoes:
        'Renders procedural 2D labyrinths with walls, obstacles, start nodes, and target exit points. Players trace and select the shortest viable route or navigate a token to the exit within a time limit.',
      whoShouldUseIt:
        'Developers learning pathfinding algorithms, logistics coordinators, drone pilots, and strategy game players.',
      whenToUseIt:
        'Play before strategic planning sessions or as a mental exercise in tree pruning and lookahead.',
      whyItIsUseful:
        'Spatial navigation engages place cells and grid cells in the hippocampus and entorhinal cortex. Practicing lookahead improves forward tree-search abilities.',
    },
    keyFeatures: [
      {
        title: 'Procedurally Generated Mazes',
        description: 'Creates unique labyrinths with guaranteed solvability and calibrated dead-end branch depths.',
      },
      {
        title: 'Shortest Path Distance Benchmarking',
        description: 'Computes true Manhattan and Dijkstra optimal move counts to compare against player path efficiency.',
      },
      {
        title: 'Smooth Arrow / Touch Navigation',
        description: 'Responsive directional controls allow rapid mental navigation without cursor lag.',
      },
      {
        title: 'Zero Server Telemetry',
        description: 'Generates and solves all mazes locally inside your browser memory with zero network delay.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Maze',
          instruction: 'Click "Start Pathfinding" to load the initial procedural labyrinth and start the timer.',
        },
        {
          stepNumber: 2,
          title: 'Trace Route Mentally',
          instruction: 'Scan ahead from the green Start node toward the red Exit node, pruning dead-end branches.',
        },
        {
          stepNumber: 3,
          title: 'Navigate to Exit',
          instruction: 'Use Arrow Keys or Swipe gestures to move the runner token through the corridors.',
        },
        {
          stepNumber: 4,
          title: 'Review Efficiency',
          instruction: 'Check your completion time and path efficiency ratio compared to the mathematical optimal path.',
        },
      ],
    },
    gameObjective:
      'Navigate the runner token from start to finish along the most direct path in the minimum possible time without getting trapped in dead ends.',
    mechanics: [
      {
        phase: 'Maze Construction',
        description: 'Procedurally renders grid walls with single or multi-solution corridors.',
        scoringImpact: 'Establishes spatial environment.',
      },
      {
        phase: 'Active Traversal',
        description: 'Player moves token through corridors. Backtracking incurs time cost.',
        scoringImpact: 'Reaching exit: +150 points + efficiency bonus.',
      },
      {
        phase: 'Round Progression',
        description: 'Expands maze grid dimensions (10x10 -> 14x14 -> 18x18) upon successful completion.',
        scoringImpact: 'Scales difficulty and reward multipliers.',
      },
    ],
    controls: [
      { action: 'Move Up', keyOrGesture: 'Up Arrow / "W" Key / Swipe Up' },
      { action: 'Move Down', keyOrGesture: 'Down Arrow / "S" Key / Swipe Down' },
      { action: 'Move Left', keyOrGesture: 'Left Arrow / "A" Key / Swipe Left' },
      { action: 'Move Right', keyOrGesture: 'Right Arrow / "D" Key / Swipe Right' },
    ],
    sessionStructure: '60-second timed sprint to complete as many progressive mazes as possible',
    difficultyProgression: {
      stagesOrLevels: 'Grid size expands from 10×10 to 18×18 with deeper dead-end branch complexity',
      adaptationTrigger: 'Completing a maze with >85% path efficiency advances to a larger grid.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (Maze Clear Points [150-300] + Path Efficiency Bonus - Time Penalties)',
      penalties: '-20 points per dead-end entry requiring full reversal.',
      benchmarkTiers: [
        {
          tierName: 'Corridor Walker',
          scoreThreshold: '< 1,000 points',
          description: 'Solves small mazes with frequent backtrack reversals.',
        },
        {
          tierName: 'Route Navigator',
          scoreThreshold: '1,000 – 2,200 points',
          description: 'Effective forward scanning pruning obvious dead ends before entering.',
        },
        {
          tierName: 'Topological Pathfinder',
          scoreThreshold: '> 2,200 points',
          description: 'Fluid continuous lookahead clearing complex 18×18 mazes on optimal paths.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Spatial Forward Planning',
        description: 'Simulating sequential route branches ahead of physical execution.',
      },
      {
        skillName: 'Dead-End Pruning',
        description: 'Visually eliminating blind corridors without having to physically walk them.',
      },
      {
        skillName: 'Spatial Working Memory',
        description: 'Remembering previously explored junctions and maintaining orientation within the maze.',
      },
    ],
    educationalBackground:
      'Maze solving is a foundational problem in artificial intelligence and cognitive science. Porteus (1965) established the Porteus Maze Test to measure planning and impulsivity. In neuroscience, O\'Keefe and Nadel (1978) discovered that hippocampal place cells create an internal cognitive map supporting spatial pathfinding.',
    gameplayTips: [
      {
        tipTitle: 'Trace Backwards from the Goal',
        explanation: 'Mazes often have many decoy branches from the start, but fewer branches leading into the exit. Tracing from exit to start can reveal the path faster.',
      },
      {
        tipTitle: 'Identify Corridor Bottlenecks',
        explanation: 'Look for the single corridor that bridges the left and right halves of the maze; your path must pass through it.',
      },
      {
        tipTitle: 'Keep Moving Smoothly',
        explanation: 'Do not stop at every junction. Scan 3 steps ahead so your fingers move continuously.',
      },
    ],
    performanceInterpretation:
      'Path efficiency (actual steps divided by optimal steps) measures spatial planning discipline versus impulsive trial-and-error wandering.',
    faqs: [
      {
        question: 'Does the game always guarantee a valid path exists?',
        directAnswer:
          'Yes. Every generated maze is mathematically validated using the A* pathfinding algorithm before being displayed to ensure at least one valid path exists.',
      },
      {
        question: 'What is path efficiency?',
        directAnswer:
          'Path efficiency is the ratio of the shortest possible path length to the number of moves you actually took. An efficiency of 100% means you never took a single wrong turn.',
      },
      {
        question: 'Are my maze routes saved or monitored?',
        directAnswer:
          'No. All mazes are generated, played, and discarded purely within local browser RAM with zero telemetry.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical neurological diagnostic test.',
      'Keyboard and touch input response latency can affect rapid navigation speed.',
    ],
    relatedEntityIds: ['tactical-planner', 'peg-solitaire', 'mental-rotation'],
    lastUpdated: 'November 2026',
  },
];

