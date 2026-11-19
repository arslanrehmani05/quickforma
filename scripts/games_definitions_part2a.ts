import { CognitiveGameContent } from '../src/types/content/game.ts';

export const gamesPart2a: CognitiveGameContent[] = [
  // 14. MATRIX REASONING
  {
    id: 'matrix-reasoning',
    name: 'Matrix Reasoning',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_matrix-reasoning',
    recordKey: 'content/games/cognitive_game/matrix-reasoning.json',
    category: 'mind-suite',
    subcategory: 'mind:logic',
    pillar: 'mind-suite',
    primaryTopic: 'Non-Verbal Inductive Reasoning & Progressive Matrices',
    searchIntent: 'informational',
    relevantTerminology: [
      'Raven\'s Progressive Matrices',
      'Fluid Intelligence (Gf)',
      'Matrix Reasoning',
      'Dual-Axis Rule Induction',
      'Abstract Visual Logic',
      'Relational Integration',
    ],
    summaryDirectAnswer:
      'The Matrix Reasoning challenge tests non-verbal abstract problem solving based on the classic Raven\'s Progressive Matrices paradigm. Players examine 3×3 visual grids of geometric figures changing along horizontal rows and vertical columns to deduce the missing 9th figure.',
    seo: {
      title: 'Matrix Reasoning Game - Non-Verbal Fluid Logic & Matrix Test',
      description:
        'Free progressive matrix reasoning game. Test fluid intelligence, abstract pattern induction, and relational visual logic in timed 60-second rounds.',
      keywords: [
        'matrix reasoning game',
        'progressive matrices online',
        'fluid intelligence test',
        'abstract logic matrix game',
        'non verbal reasoning test',
      ],
      targetQueries: [
        'matrix reasoning test online',
        'raven progressive matrices game',
        'abstract 3x3 matrix logic puzzle',
      ],
    },
    atAGlance: {
      categoryLabel: 'Non-Verbal Logic & Fluid Intelligence',
      bestFor: 'Engineers, researchers, analysts, and students preparing for cognitive assessments',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: '3×3 Abstract Geometric Matrix' },
        { label: 'Relational Rules', value: 'Row-wise & Column-wise Dual Transformations' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents a 3×3 matrix where 8 cells contain abstract geometric figures and the bottom-right cell is empty. The player must discover the rules governing both rows and columns to select the correct 9th tile from 6 candidate options.',
      whoShouldUseIt:
        'Software architects, researchers, and professionals wanting to exercise relational integration and inductive logic without linguistic cues.',
      whenToUseIt:
        'Play before strategic planning, complex system modeling, or as a mental focus activator.',
      whyItIsUseful:
        'Progressive matrix tasks are widely considered the gold standard measure of Spearman\'s "g" and fluid intelligence, activating the rostrolateral prefrontal cortex for complex relational reasoning.',
    },
    keyFeatures: [
      {
        title: 'Dual-Axis Transformation Rules',
        description: 'Features compound rules including visual addition/XOR, progressive shading, and rotational symmetry.',
      },
      {
        title: 'Calibrated Distractor Options',
        description: 'Includes plausible answer options that satisfy row rules but violate column rules to test deep integration.',
      },
      {
        title: 'Progressive Difficulty Ladder',
        description: 'Starts with 1-rule matrices and scales up to 3-rule intersecting transformations.',
      },
      {
        title: '100% Client-Side Execution',
        description: 'Generates and validates all geometric matrices locally in browser memory with zero tracking.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Matrix Trial',
          instruction: 'Click "Start Matrix Reasoning" to reveal the first 3×3 grid puzzle.',
        },
        {
          stepNumber: 2,
          title: 'Analyze Horizontal Rows',
          instruction: 'Identify how shapes, counts, and orientations change across Row 1 and Row 2.',
        },
        {
          stepNumber: 3,
          title: 'Verify Vertical Columns',
          instruction: 'Check that your hypothesized rule also explains the changes from Top to Bottom in Columns 1 and 2.',
        },
        {
          stepNumber: 4,
          title: 'Select Missing 9th Tile',
          instruction: 'Click the candidate card that satisfies both row and column transformations simultaneously.',
        },
      ],
    },
    gameObjective:
      'Deduce the intersecting row and column rules to select the correct missing tile for as many 3×3 matrices as possible within 60 seconds.',
    mechanics: [
      {
        phase: 'Matrix Display',
        description: 'Renders an 8-panel grid with an empty target slot in the bottom-right.',
        scoringImpact: 'Establishes relational reasoning problem.',
      },
      {
        phase: 'Candidate Selection',
        description: 'Player selects from 6 candidate options below the matrix.',
        scoringImpact: 'Correct: +140 points. Incorrect: -45 points.',
      },
      {
        phase: 'Procedural Advance',
        description: 'Loads the next randomized relational matrix configuration.',
        scoringImpact: 'Maintains rapid problem-solving tempo.',
      },
    ],
    controls: [
      { action: 'Choose Option', keyOrGesture: 'Click Option Tile (1-6) or Number Keys 1-6' },
      { action: 'Skip', keyOrGesture: 'Click Skip Button' },
    ],
    sessionStructure: '60-second timed sprint with progressive relational matrix puzzles',
    difficultyProgression: {
      stagesOrLevels: 'Levels scale from single-rule visual shifts to compound 3-attribute Boolean operations',
      adaptationTrigger: 'Two consecutive correct answers introduce XOR overlay and rotational transformation rules.',
    },
    scoringMethodology: {
      formulaDescription: 'Net Score = (Correct Matches * 140) + Speed Bonus - (Errors * 45)',
      penalties: '-45 points per incorrect tile selection.',
      benchmarkTiers: [
        {
          tierName: 'Pattern Solver',
          scoreThreshold: '< 1,100 points',
          description: 'Solves single-rule progressive shapes; occasional confusion on multi-rule overlays.',
        },
        {
          tierName: 'Relational Analyst',
          scoreThreshold: '1,100 – 2,200 points',
          description: 'Consistently integrates horizontal and vertical rules simultaneously.',
        },
        {
          tierName: 'Fluid Architect',
          scoreThreshold: '> 2,200 points',
          description: 'Rapidly deciphers compound Boolean matrices in under 3 seconds per grid.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Relational Integration',
        description: 'Coordinating multiple independent relations across rows and columns into a unified solution.',
      },
      {
        skillName: 'Fluid Problem Solving',
        description: 'Solving novel abstract problems without relying on prior factual or verbal knowledge.',
      },
      {
        skillName: 'Systematic Feature Verification',
        description: 'Checking shape, line count, fill pattern, and rotation sequentially to eliminate candidate errors.',
      },
    ],
    educationalBackground:
      'Created by John C. Raven in 1936, progressive matrices were developed to assess Spearman\'s "eductive" ability—the capacity to forge new insights and discern meaning from confusion. Neuroimaging confirms that matrix solving recruits the frontoparietal control network.',
    gameplayTips: [
      {
        tipTitle: 'Test Rows First, Then Columns',
        explanation: 'Find the rule along the top row (left to right). Then verify that the exact same logic works going down the left column.',
      },
      {
        tipTitle: 'Look for Feature Conservation',
        explanation: 'Many matrices use conservation rules where each row must have exactly one circle, one square, and one triangle.',
      },
      {
        tipTitle: 'Watch for Visual Arithmetic',
        explanation: 'Sometimes Shape 1 + Shape 2 = Shape 3, where overlapping lines either combine or cancel each other out (XOR logic).',
      },
    ],
    performanceInterpretation:
      'Matrix reasoning speed and accuracy reflect non-verbal abstract cognitive capacity and relational integration efficiency.',
    faqs: [
      {
        question: 'Is this game an official Raven\'s Progressive Matrices test?',
        directAnswer:
          'No. It is a recreational cognitive game built on the open scientific principles of progressive matrices; it is not an official Raven\'s test and does not produce clinical IQ scores.',
      },
      {
        question: 'Why are there multiple candidate options that look almost right?',
        directAnswer:
          'The distractor options are intentionally designed to satisfy only ONE rule (e.g. correct shape, but wrong rotation) to test whether you fully integrated both axes.',
      },
      {
        question: 'Are my scores saved to a profile?',
        directAnswer:
          'No. All game states and score calculations execute purely in client-side browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a formal psychometric or clinical IQ assessment.',
      'Screen size and display contrast can influence perception of subtle grid fill line styles.',
    ],
    relatedEntityIds: ['pattern-challenge', 'rule-discovery', 'logic-grid'],
    lastUpdated: 'November 2026',
  },

  // 15. RULE DISCOVERY
  {
    id: 'rule-discovery',
    name: 'Rule Discovery',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_rule-discovery',
    recordKey: 'content/games/cognitive_game/rule-discovery.json',
    category: 'mind-suite',
    subcategory: 'mind:flexibility',
    pillar: 'mind-suite',
    primaryTopic: 'Hypothesis Testing & Wisconsin Card Sort Paradigm',
    searchIntent: 'informational',
    relevantTerminology: [
      'Wisconsin Card Sorting Test (WCST)',
      'Rule Discovery',
      'Perseverative Errors',
      'Hypothesis Testing',
      'Cognitive Shifting',
      'Feedback-Driven Learning',
    ],
    summaryDirectAnswer:
      'The Rule Discovery game tests inductive hypothesis formation and cognitive flexibility based on the Wisconsin Card Sorting Test (WCST). Players match multi-attribute cards to reference decks, discovering the hidden sorting rule (Color, Shape, or Number) solely through trial-and-error feedback, and adapting when the rule unpredictably shifts.',
    seo: {
      title: 'Rule Discovery Game - Wisconsin Card Sort & Cognitive Shifting Test',
      description:
        'Free online Wisconsin card sort game. Test hypothesis testing, cognitive flexibility, and rule discovery with unannounced rule shifts.',
      keywords: [
        'rule discovery game',
        'wisconsin card sorting test online',
        'cognitive shifting game',
        'hypothesis testing puzzle',
        'perseverative error test',
      ],
      targetQueries: [
        'wisconsin card sort test game online',
        'rule discovery cognitive flexibility',
        'test ability to adapt to shifting rules',
      ],
    },
    atAGlance: {
      categoryLabel: 'Cognitive Flexibility & Inductive Learning',
      bestFor: 'Strategists, scientists, executives, and students of cognitive psychology',
      privacy: '100% Client-Side RAM',
      timeRequired: '60–90 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Berg\'s Wisconsin Card Sorting Test (WCST)' },
        { label: 'Sorting Dimensions', value: 'Color (4), Shape (4), Number (1–4)' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents a target card that can be matched to 4 reference cards along 3 dimensions: Color, Shape, or Quantity. The player is not told the active rule—only "Correct" or "Incorrect" feedback is given. Once 5 consecutive correct matches occur, the rule silently shifts, testing mental flexibility.',
      whoShouldUseIt:
        'Researchers, leaders operating in uncertain environments, software debuggers, and anyone looking to overcome stubborn cognitive rigidity.',
      whenToUseIt:
        'Play before strategic meetings or when transitioning from a well-trodden plan to a fluid, evolving project.',
      whyItIsUseful:
        'Human nature tends to cling to previous successes (perseveration). Rule discovery trains the brain to abandon obsolete assumptions immediately when feedback turns negative.',
    },
    keyFeatures: [
      {
        title: 'Authentic 3-Dimension Card Attributes',
        description: 'Features 4 colors (Red, Green, Blue, Yellow), 4 shapes (Circles, Crosses, Triangles, Stars), and 1–4 items.',
      },
      {
        title: 'Unannounced Rule Shifts',
        description: 'Changes the governing sorting dimension after streaks of 5 correct matches to test perseverative resistance.',
      },
      {
        title: 'Perseverative Error Tracking',
        description: 'Measures how many trials a player continues using an old rule after receiving negative feedback.',
      },
      {
        title: 'Zero Latency Client-Side Mechanics',
        description: 'Executes card matching logic and feedback rendering entirely in local browser memory.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Game',
          instruction: 'Click "Start Rule Discovery" to reveal the 4 key cards and your first target card.',
        },
        {
          stepNumber: 2,
          title: 'Formulate an Initial Hypothesis',
          instruction: 'Choose whether to match by Color, Shape, or Count and click the corresponding key card.',
        },
        {
          stepNumber: 3,
          title: 'Learn from Feedback',
          instruction: 'If "Correct", stick with that rule. If "Incorrect", switch immediately to one of the other two dimensions.',
        },
        {
          stepNumber: 4,
          title: 'Detect Rule Shifts',
          instruction: 'When a previously working rule suddenly returns "Incorrect", adapt your hypothesis without delay.',
        },
      ],
    },
    gameObjective:
      'Discover the hidden sorting rule, maintain accurate streaks, and adapt immediately when the rule shifts to maximize total categories completed.',
    mechanics: [
      {
        phase: 'Card Presentation',
        description: 'Displays 4 reference cards at top and a dynamic target card at bottom.',
        scoringImpact: 'Establishes multi-dimensional matching problem.',
      },
      {
        phase: 'Feedback Evaluation',
        description: 'Player selects a reference card; system provides instant binary feedback.',
        scoringImpact: 'Correct: +100 points. Incorrect: -30 points. Consecutive shifts reward +150 bonus.',
      },
      {
        phase: 'Unannounced Rule Shift',
        description: 'After 5 consecutive correct matches, the active dimension rotates to a new attribute.',
        scoringImpact: 'Tests cognitive flexibility and perseveration.',
      },
    ],
    controls: [
      { action: 'Match to Card 1', keyOrGesture: 'Click Card 1 or Press "1"' },
      { action: 'Match to Card 2', keyOrGesture: 'Click Card 2 or Press "2"' },
      { action: 'Match to Card 3', keyOrGesture: 'Click Card 3 or Press "3"' },
      { action: 'Match to Card 4', keyOrGesture: 'Click Card 4 or Press "4"' },
    ],
    sessionStructure: '60-second timed sprint to complete as many sorting rule categories as possible',
    difficultyProgression: {
      stagesOrLevels: 'Rule shift threshold tightens from 6 matches down to 4 matches',
      adaptationTrigger: 'Achieving 3 category completions introduces compound ambiguous cards that match along multiple axes.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Hits * 100) + (Categories Completed * 250) - (Perseverative Errors * 40)',
      penalties: '-40 points per perseverative error (repeating a previously failed rule).',
      benchmarkTiers: [
        {
          tierName: 'Structured Sorter',
          scoreThreshold: '< 1,200 points',
          description: 'Discovers initial rules; exhibits 2–3 perseverative errors following unannounced shifts.',
        },
        {
          tierName: 'Adaptive Thinker',
          scoreThreshold: '1,200 – 2,400 points',
          description: 'Rapid hypothesis shifting; discovers new rules within 1–2 trials of negative feedback.',
        },
        {
          tierName: 'Executive Strategist',
          scoreThreshold: '> 2,400 points',
          description: 'Near-zero perseveration; completes 4+ full rule shifts with maximum accuracy.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Inductive Hypothesis Generation',
        description: 'Formulating potential operational rules based solely on trial-and-error outcome feedback.',
      },
      {
        skillName: 'Cognitive Set Shifting',
        description: 'Rapidly abandoning a previously validated mental model when environmental contingencies change.',
      },
      {
        skillName: 'Perseverative Error Suppression',
        description: 'Inhibiting the cognitive impulse to repeat actions that were historically rewarded but are now ineffective.',
      },
    ],
    educationalBackground:
      'Developed by David A. Grant and Esta A. Berg in 1948, the Wisconsin Card Sorting Test is the classic neuropsychological measure of executive function, cognitive flexibility, and frontal lobe integrity. It demonstrates how humans balance exploitation of known rules with exploration of new ones.',
    gameplayTips: [
      {
        tipTitle: 'Never Repeat a Failed Dimension',
        explanation: 'If sorting by Color produced an "Incorrect" signal, your very next card MUST be sorted by Shape or Number.',
      },
      {
        tipTitle: 'Track the 3 Dimensions Mentally',
        explanation: 'Keep a mental checklist: [Color, Shape, Number]. Eliminate the failed ones systematically.',
      },
      {
        tipTitle: 'Expect the Shift After 5 Hits',
        explanation: 'Do not be surprised when your working rule fails after 5 successes; that is the signal that the shift occurred.',
      },
    ],
    performanceInterpretation:
      'The number of trials required to shift rules (and the absence of perseverative errors) reflects executive function agility in the prefrontal cortex.',
    faqs: [
      {
        question: 'Why doesn\'t the game tell me the rules upfront?',
        directAnswer:
          'That is the entire purpose of the task! In real life and research, the rules of complex systems are rarely handed to you. You must deduce them through observation and feedback.',
      },
      {
        question: 'What is a perseverative error?',
        directAnswer:
          'A perseverative error occurs when the rule has shifted and you receive an "Incorrect" warning, but you persist in applying the old rule on the next trial anyway.',
      },
      {
        question: 'Is this game a clinical medical assessment?',
        directAnswer:
          'No. While modeled on the WCST, this game is intended for educational insights and mental agility training, not clinical diagnosis.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical neurological diagnosis.',
      'A small percentage of target cards match reference cards along multiple dimensions simultaneously, requiring careful tracking.',
    ],
    relatedEntityIds: ['task-switch', 'matrix-reasoning', 'logic-grid'],
    lastUpdated: 'November 2026',
  },

  // 16. LOGIC GRID
  {
    id: 'logic-grid',
    name: 'Deductive Logic Grid',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_logic-grid',
    recordKey: 'content/games/cognitive_game/logic-grid.json',
    category: 'mind-suite',
    subcategory: 'mind:logic',
    pillar: 'mind-suite',
    primaryTopic: 'Constraint Satisfaction & Elimination Matrix Deduction',
    searchIntent: 'informational',
    relevantTerminology: [
      'Logic Grid Puzzle',
      'Constraint Satisfaction Problem (CSP)',
      'Elimination Matrix',
      'Cross-Referencing Deduction',
      'Zebra Puzzle / Einstein\'s Puzzle',
      'Deductive Proof',
    ],
    summaryDirectAnswer:
      'The Deductive Logic Grid game exercises constraint satisfaction and relational elimination. Players use a visual matrix to cross-reference positive and negative clues (such as "The person with the green hat lives in House 2"), deducing exact 1-to-1 relationships across multiple categories.',
    seo: {
      title: 'Logic Grid Puzzle Game - Deductive Elimination & Matrix Reasoning',
      description:
        'Free logic grid puzzle game. Solve constraint satisfaction puzzles, cross-reference clues, and deduce 1-to-1 relationships on interactive elimination grids.',
      keywords: [
        'logic grid game',
        'deductive logic puzzle online',
        'constraint satisfaction game',
        'einstein zebra puzzle',
        'elimination grid puzzle',
      ],
      targetQueries: [
        'logic grid puzzle game online',
        'deductive elimination grid challenge',
        'solve constraint satisfaction logic grids',
      ],
    },
    atAGlance: {
      categoryLabel: 'Deductive Logic & Constraint Satisfaction',
      bestFor: 'Puzzle solvers, mystery fans, developers, and logic game enthusiasts',
      privacy: '100% Client-Side RAM',
      timeRequired: '2–3 Minutes',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Grid Format', value: '3×3 and 4×4 Relational Elimination Matrices' },
        { label: 'Clue Archetypes', value: 'Direct Links, Mutual Exclusions, Relative Ordering' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents a classic logic puzzle scenario with clues about people, attributes, and locations. Players mark checkmarks (positive matches) and X marks (negative eliminations) on an interactive grid to reveal the unique true configuration.',
      whoShouldUseIt:
        'Database architects managing relational joins, software engineers modeling business constraints, and puzzle enthusiasts.',
      whenToUseIt:
        'Play to stimulate systematic structured thinking before debugging relational architectures or legal contracts.',
      whyItIsUseful:
        'Logic grids train systematic elimination. When you prove that 3 options are impossible, the remaining option must be the truth, developing rigorous proof habits.',
    },
    keyFeatures: [
      {
        title: 'Interactive Elimination Grid',
        description: 'Click cells to toggle between Empty, Eliminate (X), and Match (Checkmark) with automated row/column exclusion.',
      },
      {
        title: 'Multi-Category Relational Tracking',
        description: 'Cross-references 3 distinct categories (e.g. Name, Profession, City) simultaneously.',
      },
      {
        title: 'Dynamic Clue Interpretation',
        description: 'Includes direct clues ("Alice is the doctor"), negative clues ("Bob does not live in Paris"), and relational clues.',
      },
      {
        title: '100% Client-Side Verification',
        description: 'Evaluates puzzle solvability and tracks progress locally in browser RAM with zero server logging.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Read the Clues',
          instruction: 'Examine the list of clues carefully, identifying direct matches and direct exclusions.',
        },
        {
          stepNumber: 2,
          title: 'Mark Grid Coordinates',
          instruction: 'Click once to mark an "X" for impossible pairings; click twice to mark a "✓" for confirmed matches.',
        },
        {
          stepNumber: 3,
          title: 'Cross-Reference Indirect Links',
          instruction: 'If Alice is the Doctor and the Doctor lives in Paris, deduce that Alice lives in Paris.',
        },
        {
          stepNumber: 4,
          title: 'Complete the Grid',
          instruction: 'Fill every cell until every entity has exactly one match across all categories.',
        },
      ],
    },
    gameObjective:
      'Deduce all correct 1-to-1 relational pairings across all categories using the minimum number of hint checks in the fastest time.',
    mechanics: [
      {
        phase: 'Clue Reading',
        description: 'Displays scenario backstory and 4 to 6 relational constraint clues.',
        scoringImpact: 'Establishes constraint satisfaction problem.',
      },
      {
        phase: 'Grid Manipulation',
        description: 'Player marks cells. Setting a Checkmark automatically fills the rest of that row/column with X marks.',
        scoringImpact: 'Correct confirmation: +50 points. Incorrect claim: -30 points.',
      },
      {
        phase: 'Final Deduction Validation',
        description: 'Verifies complete grid consistency against the unique puzzle solution.',
        scoringImpact: 'Completing puzzle: +300 bonus points + time multiplier.',
      },
    ],
    controls: [
      { action: 'Toggle Cell State', keyOrGesture: 'Click / Tap cell (Cycle: Empty -> X -> ✓ -> Empty)' },
      { action: 'Reset Grid', keyOrGesture: 'Click Reset Grid Button' },
    ],
    sessionStructure: 'Procedural logic puzzle with untimed or timed challenge options',
    difficultyProgression: {
      stagesOrLevels: 'Puzzles scale from 3×3 grids with direct clues to 4×4 grids with relational ordering clues',
      adaptationTrigger: 'Completing a puzzle without errors unlocks larger multi-tier attribute matrices.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = 500 Base + (Remaining Time * 5) - (Errors * 30)',
      penalties: '-30 points per incorrect cell marked as a confirmed match.',
      benchmarkTiers: [
        {
          tierName: 'Deductive Student',
          scoreThreshold: '< 400 points',
          description: 'Relies on direct clues; struggles with multi-hop transitive deductions.',
        },
        {
          tierName: 'Systematic Investigator',
          scoreThreshold: '400 – 750 points',
          description: 'Effortlessly cross-references indirect clues to eliminate possibilities cleanly.',
        },
        {
          tierName: 'Master Sleuth',
          scoreThreshold: '> 750 points',
          description: 'Solves complex 4×4 constraint matrices in under 90 seconds with zero errors.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Constraint Satisfaction',
        description: 'Finding states that satisfy a comprehensive set of simultaneous logical constraints.',
      },
      {
        skillName: 'Transitive Relational Deduction',
        description: 'Inferring unstated relationships through intermediate linked entities (If A=B and B=C, then A=C).',
      },
      {
        skillName: 'Exclusion-Based Reasoning',
        description: 'Proving an outcome by systematically ruling out every possible alternative.',
      },
    ],
    educationalBackground:
      'Logic grid puzzles were popularized by puzzle magazines and logic textbooks in the 20th century, culminating in famous brainteasers like the Zebra Puzzle (often attributed to Lewis Carroll or Albert Einstein). In computer science, constraint satisfaction forms the core of logic programming languages like Prolog.',
    gameplayTips: [
      {
        tipTitle: 'Cross-Reference Instantly',
        explanation: 'Whenever you place a checkmark (e.g. Alice = Doctor), look at all clues mentioning the Doctor and apply them directly to Alice.',
      },
      {
        tipTitle: 'Fill Negative Rows Automatically',
        explanation: 'Once you confirm an entity in a column, put an X in all other cells in that same row and column.',
      },
      {
        tipTitle: 'Look for the Last Remaining Cell',
        explanation: 'If a 3-cell row has two X marks, the third cell MUST be a checkmark by law of the excluded middle.',
      },
    ],
    performanceInterpretation:
      'Deductive speed and grid accuracy reflect the rigor of your systematic thinking and ability to avoid jumping to unproven conclusions.',
    faqs: [
      {
        question: 'Does every puzzle have a unique solution?',
        directAnswer:
          'Yes. All procedural logic grid puzzles are algorithmically pre-solved to guarantee exactly one mathematically unique solution without requiring guessing.',
      },
      {
        question: 'What does a red cell indicate?',
        directAnswer:
          'If you mark a cell with a checkmark that contradicts one of the stated clues, the system alerts you to prevent building deductions on a false premise.',
      },
      {
        question: 'Is my puzzle progress saved online?',
        directAnswer:
          'No. All puzzle states, cell marks, and timer values exist solely in local browser memory with complete privacy.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a formal psychometric test.',
      'Larger 4×4 grids are best viewed on desktop screens or tablets for optimal cell readability.',
    ],
    relatedEntityIds: ['logic-challenge', 'codebreaker', 'matrix-reasoning'],
    lastUpdated: 'November 2026',
  },

  // 17. CODEBREAKER
  {
    id: 'codebreaker',
    name: 'Codebreaker',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_codebreaker',
    recordKey: 'content/games/cognitive_game/codebreaker.json',
    category: 'mind-suite',
    subcategory: 'mind:logic',
    pillar: 'mind-suite',
    primaryTopic: 'Bulls and Cows / Mastermind Information Theory & Deduction',
    searchIntent: 'informational',
    relevantTerminology: [
      'Mastermind Game',
      'Bulls and Cows',
      'Information Theory',
      'Feedback Minimization',
      'Combinatorial Deduction',
      'Entropy Reduction',
    ],
    summaryDirectAnswer:
      'The Codebreaker game tests combinatorial deduction and information-theory optimization based on the classic Mastermind and Bulls and Cows paradigms. Players guess a hidden 4-element code, using feedback on exact position matches and wrong-position matches to crack the code in minimum turns.',
    seo: {
      title: 'Codebreaker Game - Mastermind & Bulls and Cows Logic Puzzle',
      description:
        'Free online Mastermind codebreaker game. Crack the secret 4-color code using deductive feedback in minimum turns against the clock.',
      keywords: [
        'codebreaker game',
        'mastermind game online',
        'bulls and cows puzzle',
        'deductive code cracking',
        'information theory logic puzzle',
      ],
      targetQueries: [
        'play mastermind codebreaker online',
        'bulls and cows code cracking game',
        'deductive code guessing puzzle',
      ],
    },
    atAGlance: {
      categoryLabel: 'Combinatorial Deduction & Information Theory',
      bestFor: 'Programmers, cybersecurity enthusiasts, cryptographers, and puzzle fans',
      privacy: '100% Client-Side RAM',
      timeRequired: '1–2 Minutes',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Code Length', value: '4 Discrete Color/Number Pegs' },
        { label: 'Permutation Space', value: '6^4 = 1,296 Possible Secret Codes' },
      ],
    },
    overview: {
      whatItDoes:
        'Generates a secret 4-peg code from 6 distinct colors. On each turn, the player proposes a 4-peg guess. The game returns feedback: exact matches (correct color in correct position) and partial matches (correct color in wrong position).',
      whoShouldUseIt:
        'Software engineers, cybersecurity analysts, math students, and anyone wanting to practice hypothesis pruning under uncertainty.',
      whenToUseIt:
        'Play to stimulate analytical problem-solving before tackling complex debugging or cryptographic investigations.',
      whyItIsUseful:
        'Mastermind exemplifies Shannon entropy reduction. Choosing guesses that maximize information gain regardless of whether they "hit" is the key to algorithmic optimization.',
    },
    keyFeatures: [
      {
        title: 'Authentic Peg Feedback System',
        description: 'Displays green/black pegs for exact hits and yellow/white pegs for misplaced hits.',
      },
      {
        title: 'Turn History Ledger',
        description: 'Chronicles all prior guesses and their corresponding feedback to enable rigorous backward deduction.',
      },
      {
        title: 'Move Count & Timer Scoring',
        description: 'Rewards cracking the code in fewer turns (Knuth\'s 5-guess benchmark) with high score bonuses.',
      },
      {
        title: '100% Client-Side RNG',
        description: 'Secret codes are generated locally via browser random generators with zero server transmission.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Select 4 Pegs',
          instruction: 'Click colors from the palette to place 4 pegs on your active guess row.',
        },
        {
          stepNumber: 2,
          title: 'Submit Guess',
          instruction: 'Click "Check Guess" to submit your sequence and receive feedback pegs.',
        },
        {
          stepNumber: 3,
          title: 'Analyze Feedback',
          instruction: 'Count exact position hits and misplaced color hits, cross-referencing with earlier guesses.',
        },
        {
          stepNumber: 4,
          title: 'Crack the Code',
          instruction: 'Refine your hypothesis until you achieve 4 exact hits and unlock the secret combination.',
        },
      ],
    },
    gameObjective:
      'Deduce the secret 4-element code in the fewest possible turns before running out of attempts.',
    mechanics: [
      {
        phase: 'Code Creation',
        description: 'Procedurally selects 4 pegs from 6 colors (duplicates allowed or disallowed by difficulty).',
        scoringImpact: 'Establishes the hidden state.',
      },
      {
        phase: 'Guess Evaluation',
        description: 'Calculates exact hits (Bulls) and misplaced hits (Cows).',
        scoringImpact: 'Each turn costs score; cracking code awards +500 completion bonus.',
      },
      {
        phase: 'Victory / Failure',
        description: 'Reveals the secret code upon successful solve or after 8 failed guesses.',
        scoringImpact: 'Calculates final efficiency rating based on turns taken.',
      },
    ],
    controls: [
      { action: 'Place Color Peg', keyOrGesture: 'Click Color Palette Swatch or Keys 1-6' },
      { action: 'Submit Guess', keyOrGesture: 'Click "Check Guess" or Press Enter' },
      { action: 'Clear Current Row', keyOrGesture: 'Click Clear or Backspace' },
    ],
    sessionStructure: 'Multi-turn puzzle with up to 8 guess attempts per secret code',
    difficultyProgression: {
      stagesOrLevels: 'Starts with no-duplicate 4-peg codes; hard mode permits duplicate colors',
      adaptationTrigger: 'Solving a code in under 5 turns advances difficulty to allow repeated color pegs.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = 1,000 Base - (Turns Taken * 80) + Time Bonus (up to +200)',
      penalties: '-80 points per guess turn consumed; 0 points if code is uncracked after 8 turns.',
      benchmarkTiers: [
        {
          tierName: 'Intuitive Guesser',
          scoreThreshold: '< 500 points',
          description: 'Requires 7 to 8 turns to crack codes; occasionally repeats ruled-out colors.',
        },
        {
          tierName: 'Deductive Cryptanalyst',
          scoreThreshold: '500 – 750 points',
          description: 'Consistently cracks codes in 5 to 6 turns using structured elimination.',
        },
        {
          tierName: 'Master Codebreaker',
          scoreThreshold: '> 750 points',
          description: 'Optimizes information gain (Knuth-level efficiency), solving in 4 or fewer turns.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Combinatorial Information Theory',
        description: 'Choosing queries that partition the remaining candidate space as evenly as possible.',
      },
      {
        skillName: 'Hypothesis Elimination',
        description: 'Using negative feedback to prune large subsets of the 1,296 possible code permutations.',
      },
      {
        skillName: 'Constraint Consistency Checking',
        description: 'Ensuring that new candidate guesses satisfy the feedback received from ALL prior turns.',
      },
    ],
    educationalBackground:
      'Invented by Mordecai Meirowitz in 1970, Mastermind is an adaptation of the century-old pencil-and-paper game Bulls and Cows. In 1977, computer scientist Donald Knuth published a five-guess algorithm proving that any code can be solved in at most five turns using a minimax information-theoretic strategy.',
    gameplayTips: [
      {
        tipTitle: 'Start with Two Pairs',
        explanation: 'A strong opening guess is two of one color and two of another (e.g. Red-Red-Blue-Blue), testing two colors efficiently.',
      },
      {
        tipTitle: 'Never Guess a Color Ruled Out',
        explanation: 'If a turn returned 0 exact and 0 misplaced hits, those 4 colors are dead. Never include them in future guesses.',
      },
      {
        tipTitle: 'Test Swapped Positions',
        explanation: 'If you have misplaced hits, keep the same colors on the next turn but rotate their positions to pinpoint the right slots.',
      },
    ],
    performanceInterpretation:
      'Turns-to-solve directly measures information-theoretic reasoning and disciplined hypothesis testing.',
    faqs: [
      {
        question: 'Can colors be repeated in the secret code?',
        directAnswer:
          'In Standard Mode, all 4 pegs are distinct colors. In Advanced Mode, duplicate colors (e.g. two Reds) can appear in the code, expanding complexity.',
      },
      {
        question: 'What is Donald Knuth\'s five-guess rule?',
        directAnswer:
          'In 1977, Donald Knuth proved mathematically that any Mastermind code can be cracked in 5 guesses or fewer by selecting guesses that minimize the maximum remaining possible codes in the worst-case scenario.',
      },
      {
        question: 'Is the secret code generated online?',
        directAnswer:
          'No. The secret code is generated locally in your browser memory using client-side randomization; zero data is sent to a remote server.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a professional cryptanalysis tool.',
      'Color-blind accessible indicators (numbers 1-6) are provided alongside color swatches for visual accessibility.',
    ],
    relatedEntityIds: ['logic-grid', 'rule-discovery', 'pattern-challenge'],
    lastUpdated: 'November 2026',
  },

  // 18. SEQUENCE ORDERING
  {
    id: 'sequence-ordering',
    name: 'Sequence Ordering',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_sequence-ordering',
    recordKey: 'content/games/cognitive_game/sequence-ordering.json',
    category: 'mind-suite',
    subcategory: 'mind:memory',
    pillar: 'mind-suite',
    primaryTopic: 'Working Memory Manipulation & Numerical/Alphabetical Re-Ordering',
    searchIntent: 'informational',
    relevantTerminology: [
      'Working Memory Manipulation',
      'Letter-Number Sequencing',
      'Central Executive',
      'Mental Re-Ordering',
      'Cognitive Sorting',
      'Serial Position',
    ],
    summaryDirectAnswer:
      'The Sequence Ordering game tests working memory manipulation based on clinical Letter-Number Sequencing tests. Players receive a scrambled list of numbers and letters, mentally re-ordering them (e.g. numbers in ascending order, then letters alphabetically) before submission.',
    seo: {
      title: 'Sequence Ordering Game - Working Memory Manipulation & Sorting',
      description:
        'Free sequence ordering memory game. Train active working memory manipulation, mental sorting, and executive control in timed rounds.',
      keywords: [
        'sequence ordering game',
        'letter number sequencing test',
        'working memory manipulation',
        'mental sorting exercise',
        'cognitive ordering game',
      ],
      targetQueries: [
        'letter number sequencing game online',
        'working memory mental sorting test',
        'practice sequence ordering cognitive exercise',
      ],
    },
    atAGlance: {
      categoryLabel: 'Working Memory Manipulation & Executive Control',
      bestFor: 'Students, researchers, editors, programmers, and speech therapists',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Wechsler Letter-Number Sequencing (LNS)' },
        { label: 'Sequence Length', value: '4 to 8 Mixed Alphanumeric Elements' },
      ],
    },
    overview: {
      whatItDoes:
        'Flashes a mixed, scrambled series of digits and letters (e.g. "7 - C - 2 - K - 4"). The player must mentally sort them into numbers first in ascending order, then letters alphabetically ("2 - 4 - 7 - C - K"), testing active mental manipulation.',
      whoShouldUseIt:
        'Anyone seeking to strengthen the Central Executive component of working memory, not just passive rote recall.',
      whenToUseIt:
        'Play as an intense 60-second mental activator to challenge active working memory capacity.',
      whyItIsUseful:
        'Passive recall (remembering in order) tests memory storage. Sequence ordering tests active manipulation—the true hallmark of high-level cognitive working memory.',
    },
    keyFeatures: [
      {
        title: 'Mixed Alphanumeric Stimuli',
        description: 'Combines integers (1-9) and uppercase letters (A-Z) in randomized scrambled sequences.',
      },
      {
        title: 'Dual-Sorting Rule Execution',
        description: 'Requires sorting numbers ascendingly first, followed by letters alphabetically.',
      },
      {
        title: 'Timed Presentation Rate',
        description: 'Presents items at 900ms intervals to prevent premature external sorting before the full list appears.',
      },
      {
        title: 'Zero Latency Browser Execution',
        description: 'Runs entirely in local browser RAM with zero server communication or telemetry.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Round',
          instruction: 'Click "Start Sequence Ordering" to launch the timed session.',
        },
        {
          stepNumber: 2,
          title: 'Observe Mixed Sequence',
          instruction: 'Watch the scrambled sequence of numbers and letters appear on screen.',
        },
        {
          stepNumber: 3,
          title: 'Mentally Re-Order',
          instruction: 'Sort the numbers from lowest to highest, then sort the letters alphabetically.',
        },
        {
          stepNumber: 4,
          title: 'Submit Sorted Sequence',
          instruction: 'Type or click the items in their correctly sorted order and press Submit.',
        },
      ],
    },
    gameObjective:
      'Mentally re-order scrambled alphanumeric sequences into ascending numbers followed by alphabetical letters and submit accurately within the time limit.',
    mechanics: [
      {
        phase: 'Presentation Phase',
        description: 'Shows scrambled elements (e.g. 5, M, 2, B) sequentially.',
        scoringImpact: 'Encodes mixed working memory buffer.',
      },
      {
        phase: 'Mental Sorting & Input',
        description: 'Player submits re-ordered answer (2, 5, B, M).',
        scoringImpact: 'Correct: +130 points + speed bonus. Incorrect: -40 points.',
      },
      {
        phase: 'Span Increment',
        description: 'Successful trials increase the sequence length by +1 element.',
        scoringImpact: 'Scales mental manipulation difficulty.',
      },
    ],
    controls: [
      { action: 'Input Character', keyOrGesture: 'Keyboard letter/number keys or on-screen buttons' },
      { action: 'Submit Answer', keyOrGesture: 'Enter Key or "Submit" Button' },
      { action: 'Backspace / Undo', keyOrGesture: 'Backspace Key' },
    ],
    sessionStructure: '60-second timed sprint with progressive sequence lengths',
    difficultyProgression: {
      stagesOrLevels: 'Sequence spans scale from 4 items up to 8 mixed alphanumeric characters',
      adaptationTrigger: 'Two consecutive correct submissions add +1 item to the next sequence.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Submissions * 130) + (Span Length * 20) - (Errors * 40)',
      penalties: '-40 points per incorrect sequence ordering submission.',
      benchmarkTiers: [
        {
          tierName: 'Linear Recaller',
          scoreThreshold: '< 1,000 points',
          description: 'Handles 4-item sequences; working memory drops items during 5+ item mental sorting.',
        },
        {
          tierName: 'Mental Organizer',
          scoreThreshold: '1,000 – 2,200 points',
          description: 'Flawlessly sorts 5 and 6-item mixed alphanumeric sequences with steady speed.',
        },
        {
          tierName: 'Executive Arranger',
          scoreThreshold: '> 2,200 points',
          description: 'Masterfully manipulates 7 to 8-item scrambled sequences in under 3 seconds.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Working Memory Manipulation',
        description: 'Actively transforming and re-ordering information held in the temporary cognitive buffer.',
      },
      {
        skillName: 'Dual-Track Categorization',
        description: 'Separating numerical items from alphabetical items while retaining all items in memory.',
      },
      {
        skillName: 'Sequential Output Planning',
        description: 'Inhibiting the impulse to output items in their presentation order in favor of the target sorted order.',
      },
    ],
    educationalBackground:
      'Letter-Number Sequencing was introduced by David Wechsler into the WAIS-III (Wechsler Adult Intelligence Scale, 1997) to specifically evaluate the Working Memory Index (WMI). Unlike simple digit span, it requires active mental manipulation governed by the central executive in the dorsolateral prefrontal cortex.',
    gameplayTips: [
      {
        tipTitle: 'Create Two Mental Bins',
        explanation: 'As items appear, mentally assign numbers to your "left bin" and letters to your "right bin".',
      },
      {
        tipTitle: 'Sort Numbers as They Arrive',
        explanation: 'If you see 7 then 3, store them immediately as "3, 7" in memory so you don\'t have to sort at the end.',
      },
      {
        tipTitle: 'Whisper the Letter Alphabet',
        explanation: 'For letters, quickly run through the alphabet sequence (A, B, C...) to find their relative order.',
      },
    ],
    performanceInterpretation:
      'Sequence ordering ability reflects executive manipulation bandwidth, which strongly correlates with complex reading comprehension and programming competence.',
    faqs: [
      {
        question: 'Why is this harder than regular sequence recall?',
        directAnswer:
          'Regular recall only requires passive playback in the order you saw it. Sequence ordering forces you to hold the items while simultaneously running a mental sorting algorithm.',
      },
      {
        question: 'Is this game an official WAIS-IV test?',
        directAnswer:
          'No. It is an educational cognitive game inspired by clinical letter-number sequencing tasks; it does not provide an official psychological evaluation.',
      },
      {
        question: 'Are my scores or answers recorded on a server?',
        directAnswer:
          'No. All trials, inputs, and score calculations execute 100% locally in browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical neuropsychological assessment.',
      'Keyboard typing speed and device layout can slightly affect final sprint completion times.',
    ],
    relatedEntityIds: ['sequence-recall', 'dual-n-back', 'math-sprint'],
    lastUpdated: 'November 2026',
  },

  // 19. PEG SOLITAIRE
  {
    id: 'peg-solitaire',
    name: 'Peg Solitaire',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_peg-solitaire',
    recordKey: 'content/games/cognitive_game/peg-solitaire.json',
    category: 'mind-suite',
    subcategory: 'mind:planning',
    pillar: 'mind-suite',
    primaryTopic: 'Combinatorial Optimization & Forward Jump Elimination',
    searchIntent: 'informational',
    relevantTerminology: [
      'Peg Solitaire',
      'English 33-Hole Cross Board',
      'Forward Planning & Search',
      'Dead-State Avoidance',
      'Jump Elimination Mechanics',
      'Combinatorial Invariants',
    ],
    summaryDirectAnswer:
      'Peg Solitaire is a classical combinatorial planning board puzzle. Starting on a traditional 33-hole cross-shaped board filled with pegs except for the center hole, players jump pegs over adjacent pegs into vacant holes to remove them, aiming to leave exactly one peg in the center.',
    seo: {
      title: 'Peg Solitaire Game - Classical English Board Puzzle Online',
      description:
        'Free online Peg Solitaire board puzzle. Test forward planning, tree search, and jump elimination on the traditional 33-hole cross board.',
      keywords: [
        'peg solitaire online',
        'english board peg puzzle',
        'hi-q puzzle game',
        'peg jumping strategy game',
        'forward planning board game',
      ],
      targetQueries: [
        'play peg solitaire online free',
        'english 33 hole peg puzzle game',
        'peg solitaire strategy and solver',
      ],
    },
    atAGlance: {
      categoryLabel: 'Combinatorial Planning & Forward Tree Search',
      bestFor: 'Board gamers, mathematicians, strategists, and puzzle enthusiasts',
      privacy: '100% Client-Side RAM',
      timeRequired: '2–3 Minutes',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Board Style', value: 'English 33-Hole Cross-Shaped Board' },
        { label: 'Starting Pegs', value: '32 Pegs with Center Hole Empty' },
      ],
    },
    overview: {
      whatItDoes:
        'Simulates the classic 33-hole English cross board. Valid moves consist of jumping one peg horizontally or vertically over an adjacent peg into an empty hole, removing the jumped peg. The game tracks move counts, undo history, and remaining peg counts.',
      whoShouldUseIt:
        'Engineers, chess players, strategists, and anyone training multi-step lookahead and irreversible decision planning.',
      whenToUseIt:
        'Play as a meditative strategic puzzle during breaks to exercise non-verbal spatial forward planning.',
      whyItIsUseful:
        'Peg solitaire is governed by Klein four-group mathematical invariants. Because early jumps can inadvertently isolate pegs into unsolvable dead states, every move requires deep forward tree search.',
    },
    keyFeatures: [
      {
        title: 'Authentic 33-Hole English Cross Layout',
        description: 'Standard 33-hole grid layout with 32 starting pegs and centered empty position.',
      },
      {
        title: 'Interactive Jump Highlighting',
        description: 'Clicking a peg highlights all valid orthogonal jump destination holes.',
      },
      {
        title: 'Multi-Step Move History & Undo',
        description: 'Supports full move history and step-by-step undo to facilitate exploration of alternate branches.',
      },
      {
        title: 'Zero Latency Client-Side Mechanics',
        description: 'Executes board state updates locally in browser RAM with zero server latency or score logging.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Select a Peg',
          instruction: 'Click on any peg that has an adjacent peg with an empty hole immediately beyond it.',
        },
        {
          stepNumber: 2,
          title: 'Execute the Jump',
          instruction: 'Click the highlighted destination hole to jump over and eliminate the intervening peg.',
        },
        {
          stepNumber: 3,
          title: 'Plan Ahead to Avoid Isolation',
          instruction: 'Work systematically inward toward the center, ensuring pegs are not left stranded in outer arms.',
        },
        {
          stepNumber: 4,
          title: 'Clear the Board',
          instruction: 'Continue jumping until only one peg remains, ideally in the exact center hole.',
        },
      ],
    },
    gameObjective:
      'Eliminate 31 pegs through sequential orthogonal jumps, leaving exactly one final peg in the center hole of the board.',
    mechanics: [
      {
        phase: 'Board Initialization',
        description: 'Sets up 32 pegs on the 33-hole cross board with coordinate (3,3) vacant.',
        scoringImpact: 'Establishes initial state space.',
      },
      {
        phase: 'Jump Execution',
        description: 'Validates jump legality (distance = 2, middle = peg, landing = empty).',
        scoringImpact: 'Each successful jump removes 1 peg and awards points.',
      },
      {
        phase: 'Game Over Verification',
        description: 'Detects victory (1 peg remaining) or stalemate (no valid jumps remaining).',
        scoringImpact: 'Final score calculated based on remaining pegs and time.',
      },
    ],
    controls: [
      { action: 'Select / Move Peg', keyOrGesture: 'Click Peg, then Click Target Hole' },
      { action: 'Undo Last Move', keyOrGesture: 'Click "Undo" Button' },
      { action: 'Reset Board', keyOrGesture: 'Click "Reset" Button' },
    ],
    sessionStructure: 'Single-session strategy puzzle with move counter and timer',
    difficultyProgression: {
      stagesOrLevels: 'Full 33-hole English board with mini-puzzle presets (e.g. cross, plus, arrow mini-boards)',
      adaptationTrigger: 'Completing smaller board configurations unlocks the full 32-peg challenge.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = 1,000 Base - (Remaining Pegs * 80) + Time Bonus',
      penalties: '-80 points per peg remaining on the board at stalemate.',
      benchmarkTiers: [
        {
          tierName: 'Casual Jumper',
          scoreThreshold: '< 400 points',
          description: 'Leaves 5 to 8 isolated pegs stranded in corner pockets.',
        },
        {
          tierName: 'Strategic Pruner',
          scoreThreshold: '400 – 800 points',
          description: 'Cleans up outer arms, leaving only 2 to 3 pegs near the center.',
        },
        {
          tierName: 'Solitaire Master',
          scoreThreshold: '> 800 points',
          description: 'Achieves the perfect 1-peg center solution with zero isolated dead-ends.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Forward Tree Search',
        description: 'Visualizing branching sequences of jumps several plies ahead before executing moves.',
      },
      {
        skillName: 'Invariance Reasoning',
        description: 'Maintaining balanced parity across the board\'s quadrants to prevent un-jumpable isolated pegs.',
      },
      {
        skillName: 'Dead-State Recognition',
        description: 'Recognizing positions from which a complete clearance is mathematically impossible.',
      },
    ],
    educationalBackground:
      'Peg Solitaire dates back to the court of Louis XIV in 1697. In 1961, mathematician John Conway analyzed the game using the Klein four-group, proving that certain board states are mathematically impossible to solve due to parity invariants.',
    gameplayTips: [
      {
        tipTitle: 'Clear Outer Arms First',
        explanation: 'The 3-peg outer branches (top, bottom, left, right) easily become isolated. Clean them out early.',
      },
      {
        tipTitle: 'Keep Pegs Clustered',
        explanation: 'A peg cannot jump without a partner. Never leave single isolated pegs alone in corner holes.',
      },
      {
        tipTitle: 'Work in Symmetrical Pairs',
        explanation: 'Maintaining rotational or reflective symmetry across the board often preserves legal jumping paths.',
      },
    ],
    performanceInterpretation:
      'The number of remaining pegs at stalemate reflects planning horizon depth and spatial lookahead discipline.',
    faqs: [
      {
        question: 'Is it always possible to leave the final peg in the center?',
        directAnswer:
          'Yes. There are numerous mathematically proven solution paths (such as the standard 31-move solution) that culminate with the last peg in the center.',
      },
      {
        question: 'Can pegs jump diagonally?',
        directAnswer:
          'No. In traditional English peg solitaire, jumps must be strictly horizontal or vertical.',
      },
      {
        question: 'Is my puzzle progress saved to a database?',
        directAnswer:
          'No. All board states and move histories execute purely in local browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical assessment.',
      'Touchscreen dragging versus two-click selection behavior can vary based on device browser support.',
    ],
    relatedEntityIds: ['pathfinding', 'tactical-planner', 'tower-of-hanoi'],
    lastUpdated: 'November 2026',
  },
];

