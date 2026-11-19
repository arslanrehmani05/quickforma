import { CognitiveGameContent } from '../src/types/content/game.ts';

export const gamesPart2b: CognitiveGameContent[] = [
  // 20. TACTICAL PLANNER
  {
    id: 'tactical-planner',
    name: 'Tactical Planner',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_tactical-planner',
    recordKey: 'content/games/cognitive_game/tactical-planner.json',
    category: 'mind-suite',
    subcategory: 'mind:planning',
    pillar: 'mind-suite',
    primaryTopic: 'Multi-Step Goal Planning & Resource Movement Optimization',
    searchIntent: 'informational',
    relevantTerminology: [
      'Tower of London / Shallice Planning',
      'Tactical Planning',
      'Subgoal Sequencing',
      'Lookahead Horizon',
      'Step-Bounded Optimization',
      'Working Memory State Buffer',
    ],
    summaryDirectAnswer:
      'The Tactical Planner challenge tests multi-step forward planning and goal-directed resource movement based on the Tower of London paradigm. Players configure tokens or resources to match a target goal state within the minimum allowable move threshold.',
    seo: {
      title: 'Tactical Planner Game - Multi-Step Executive Planning Challenge',
      description:
        'Free executive planning game. Practice multi-step lookahead, subgoal generation, and resource movement optimization in timed rounds.',
      keywords: [
        'tactical planner game',
        'tower of london task online',
        'executive planning puzzle',
        'subgoal sequencing game',
        'step bounded problem solving',
      ],
      targetQueries: [
        'tactical planning cognitive game online',
        'tower of london planning puzzle',
        'test multi step forward planning',
      ],
    },
    atAGlance: {
      categoryLabel: 'Executive Planning & Subgoal Generation',
      bestFor: 'Managers, logistics coordinators, chess players, and software architects',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Paradigm', value: 'Shallice Tower of London (TOL)' },
        { label: 'Minimum Moves', value: '3 to 6 Optimal Plies per Problem' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents an initial configuration of colored pegs or resource tokens on pegs of unequal capacity alongside a target goal image. The player must plan and execute the exact sequence of moves to replicate the target in the fewest moves possible.',
      whoShouldUseIt:
        'Project managers, engineers, developers, and strategists seeking to build disciplined mental lookahead and intermediate subgoal structuring.',
      whenToUseIt:
        'Play before complex sprint planning, architectural design, or strategic logistics evaluations.',
      whyItIsUseful:
        'Complex real-world tasks require decomposing big goals into sequential subgoals. Forward planning tasks isolate the prefrontal executive control network responsible for lookahead.',
    },
    keyFeatures: [
      {
        title: 'Unequal Peg Capacity Constraints',
        description: 'Features 3 pegs that hold a maximum of 3, 2, and 1 token respectively, enforcing strict move routing.',
      },
      {
        title: 'Optimal Move Benchmarking',
        description: 'Compares user move counts against the mathematically proven minimum move solution.',
      },
      {
        title: 'Undo & Branch Exploration',
        description: 'Allows non-destructive undoing of moves to facilitate exploring alternate branches of the state space.',
      },
      {
        title: 'Zero Latency Browser Architecture',
        description: 'Runs entirely in local browser memory with zero network delay or remote score transmission.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Inspect Target State',
          instruction: 'Examine the target goal diagram on the right, noting which colored balls belong on which pegs.',
        },
        {
          stepNumber: 2,
          title: 'Identify Intermediate Blockers',
          instruction: 'Determine which tokens must be temporarily relocated to free up target peg slots.',
        },
        {
          stepNumber: 3,
          title: 'Execute Move Sequence',
          instruction: 'Click a peg to pick up its top ball, then click the destination peg to drop it.',
        },
        {
          stepNumber: 4,
          title: 'Match Target in Minimum Moves',
          instruction: 'Achieve the goal state within the target move limit to earn the maximum efficiency multiplier.',
        },
      ],
    },
    gameObjective:
      'Transform the initial token configuration into the target goal state in the minimum possible number of moves within the 60-second timer.',
    mechanics: [
      {
        phase: 'Problem Setup',
        description: 'Shows start arrangement (left) and target goal (right) with peg capacity limits (3, 2, 1).',
        scoringImpact: 'Establishes state space and optimal move baseline.',
      },
      {
        phase: 'Move Execution',
        description: 'Player moves top balls between legal pegs. Exceeding minimum moves incurs minor score decay.',
        scoringImpact: 'Optimal solve: +200 points. Extra moves reduce bonus.',
      },
      {
        phase: 'Progressive Escalation',
        description: 'Each completed puzzle loads a configuration requiring 1 additional move in its optimal path.',
        scoringImpact: 'Scales planning horizon from 3 plies to 6 plies.',
      },
    ],
    controls: [
      { action: 'Select Source Peg', keyOrGesture: 'Click Peg 1, 2, or 3' },
      { action: 'Select Destination Peg', keyOrGesture: 'Click Target Peg 1, 2, or 3' },
      { action: 'Undo Move', keyOrGesture: 'Click "Undo" Button' },
    ],
    sessionStructure: '60-second timed sprint to solve sequential tactical planning puzzles',
    difficultyProgression: {
      stagesOrLevels: 'Puzzles scale from 3-move introductory setups to deep 6-move branching problems',
      adaptationTrigger: 'Solving a problem in the minimum move count unlocks the next complexity tier.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (200 Base + Max(0, 100 - (Actual Moves - Min Moves) * 25))',
      penalties: '-25 points per move taken beyond the theoretical minimum.',
      benchmarkTiers: [
        {
          tierName: 'Reactive Mover',
          scoreThreshold: '< 600 points',
          description: 'Solves 3-move puzzles; struggles with counter-intuitive intermediate moves on 5-move problems.',
        },
        {
          tierName: 'Tactical Planner',
          scoreThreshold: '600 – 1,200 points',
          description: 'Consistently identifies optimal move paths up to 5 plies ahead.',
        },
        {
          tierName: 'Master Grandmaster',
          scoreThreshold: '> 1,200 points',
          description: 'Flawlessly executes 6-move optimal sequences in under 8 seconds per puzzle.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Forward Lookahead Horizon',
        description: 'Mentally maintaining and evaluating future board states several moves ahead of action.',
      },
      {
        skillName: 'Subgoal Decomposition',
        description: 'Identifying necessary intermediate steps that temporarily look further from the final goal.',
      },
      {
        skillName: 'Working Memory Buffer',
        description: 'Holding constraints and intermediate states active while planning subsequent moves.',
      },
    ],
    educationalBackground:
      'Developed by neuropsychologist Tim Shallice in 1982, the Tower of London test is a widely recognized cognitive paradigm for assessing executive function and frontal lobe planning ability. Patients with dorsolateral prefrontal lesions show significant deficits in generating subgoals.',
    gameplayTips: [
      {
        tipTitle: 'Don\'t Move Immediately',
        explanation: 'Spend the first 3 seconds thinking through the entire sequence before clicking any pegs.',
      },
      {
        tipTitle: 'Look at the Tallest Peg First',
        explanation: 'Peg 1 can hold 3 balls. The ball at the bottom of Peg 1 must be placed first before stacking others on top.',
      },
      {
        tipTitle: 'Embrace Counter-Intuitive Moves',
        explanation: 'Sometimes you must move a ball AWAY from its target destination to clear space for another ball.',
      },
    ],
    performanceInterpretation:
      'The ratio of actual moves to minimum moves and planning time before the first move indicate executive planning efficiency.',
    faqs: [
      {
        question: 'How is this different from the Tower of Hanoi?',
        directAnswer:
          'In Tower of Hanoi, disks have different sizes and all 3 pegs have equal capacity. In Tower of London (Tactical Planner), balls are the same size but pegs have different capacities (3, 2, 1), requiring distinct routing strategies.',
      },
      {
        question: 'What is a counter-intuitive intermediate move?',
        directAnswer:
          'A counter-intuitive move is a step where you place a token into a non-target spot temporarily. People who plan reactively resist these moves, leading to deadlocks.',
      },
      {
        question: 'Are my move paths stored on a server?',
        directAnswer:
          'No. All state calculations and move validations execute purely in client-side browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical neurological diagnostic assessment.',
      'Touch interaction latency may vary slightly based on mobile device hardware.',
    ],
    relatedEntityIds: ['peg-solitaire', 'tower-of-hanoi', 'pathfinding'],
    lastUpdated: 'November 2026',
  },

  // 21. NONOGRAM LOGIC
  {
    id: 'nonogram-logic',
    name: 'Nonogram Logic',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_nonogram-logic',
    recordKey: 'content/games/cognitive_game/nonogram-logic.json',
    category: 'mind-suite',
    subcategory: 'mind:logic',
    pillar: 'mind-suite',
    primaryTopic: 'Discrete Grid Deduction & Nonogram Clue Overlap',
    searchIntent: 'informational',
    relevantTerminology: [
      'Nonogram / Picross',
      'Japanese Crossword',
      'Clue Overlap Principle',
      'Discrete Binary Grid Deduction',
      'Row and Column Invariants',
      'Pixel Art Decoding',
    ],
    summaryDirectAnswer:
      'The Nonogram Logic game tests deterministic discrete deduction based on Japanese picture logic puzzles (Picross). Players use numerical clues along grid axes (e.g. "3 1") to deduce which cells are shaded and which are empty, revealing hidden pixel artwork.',
    seo: {
      title: 'Nonogram Logic Game - Picross & Japanese Picture Puzzle Online',
      description:
        'Free nonogram logic puzzle game. Solve Japanese Picross grids, deduce cell shading using numerical clues, and reveal hidden pixel art.',
      keywords: [
        'nonogram logic game',
        'picross online free',
        'japanese picture puzzle',
        'grid deduction puzzle',
        'paint by numbers puzzle',
      ],
      targetQueries: [
        'play nonograms online free',
        'picross logic puzzle game',
        'japanese grid deduction puzzle',
      ],
    },
    atAGlance: {
      categoryLabel: 'Discrete Logic & Grid Deduction',
      bestFor: 'Puzzle enthusiasts, programmers, Sudoku fans, and visual logic lovers',
      privacy: '100% Client-Side RAM',
      timeRequired: '2–3 Minutes',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Grid Sizes', value: '5×5 (Quick) and 10×10 (Standard) Grids' },
        { label: 'Clue Types', value: 'Multi-Block Runs with Mandatory Single Spacers' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents a blank grid with numbers outside each row and column representing consecutive blocks of colored cells. The player applies mathematical overlap rules to shade guaranteed cells and mark guaranteed empty cells with X.',
      whoShouldUseIt:
        'Programmers, Sudoku players, math enthusiasts, and anyone seeking meditative, 100% deterministic deductive reasoning.',
      whenToUseIt:
        'Play during breaks to exercise working memory, systematic scanning, and spatial logic.',
      whyItIsUseful:
        'Nonograms never require guessing. Every move is mathematically provable via clue overlap and boundary intersection, cultivating disciplined analytical deduction.',
    },
    keyFeatures: [
      {
        title: 'Mathematically Unique Solutions',
        description: 'Every puzzle is verified to have exactly one valid solution reachable through pure logical deduction.',
      },
      {
        title: 'Dual Cell State Toggle',
        description: 'Effortlessly toggle between Shaded (filled), Cross (confirmed empty), and Blank cell states.',
      },
      {
        title: 'Automated Clue Cross-Out',
        description: 'Completed row and column numbers dim or cross out automatically as you satisfy their run requirements.',
      },
      {
        title: '100% Client-Side Execution',
        description: 'Generates puzzles and verifies solutions locally in browser memory with zero server telemetry.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Examine Axis Clues',
          instruction: 'Read the numbers at the top and left of the grid. "3 1" means a run of 3 shaded cells, then at least one empty space, then 1 shaded cell.',
        },
        {
          stepNumber: 2,
          title: 'Apply Overlap Principle',
          instruction: 'If a 5-cell row has a clue of "4", the middle 3 cells MUST be shaded regardless of whether the run starts left or right.',
        },
        {
          stepNumber: 3,
          title: 'Mark Confirmed Empty Cells',
          instruction: 'Place an "X" in cells that cannot possibly be shaded to constrain remaining possibilities.',
        },
        {
          stepNumber: 4,
          title: 'Reveal the Hidden Picture',
          instruction: 'Continue alternating between rows and columns until the entire pixel image is uncovered.',
        },
      ],
    },
    gameObjective:
      'Correctly deduce and shade all target cells on the grid based on numerical clues without making errors.',
    mechanics: [
      {
        phase: 'Grid Clue Rendering',
        description: 'Displays numerical runs outside the grid boundaries.',
        scoringImpact: 'Establishes discrete logical constraints.',
      },
      {
        phase: 'Cell State Marking',
        description: 'Player shades or marks crosses. Shading a cell that should be empty incurs a strike.',
        scoringImpact: 'Correct cell: +20 points. Mistake: -30 points.',
      },
      {
        phase: 'Picture Completion',
        description: 'Validates 100% parity with hidden pixel art template.',
        scoringImpact: 'Completing puzzle: +500 points + time bonus.',
      },
    ],
    controls: [
      { action: 'Shade Cell', keyOrGesture: 'Left Click or Tap Cell' },
      { action: 'Mark Cross (X)', keyOrGesture: 'Right Click / Toggle Mode / Hold Key' },
      { action: 'Reset Grid', keyOrGesture: 'Click Reset Button' },
    ],
    sessionStructure: 'Untimed or timed puzzle solving with move error tracking',
    difficultyProgression: {
      stagesOrLevels: 'Starts with 5×5 introductory grids; advances to 10×10 multi-block pixel artworks',
      adaptationTrigger: 'Completing a 5×5 puzzle with zero mistakes unlocks the 10×10 grid challenge.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = 800 Base + Time Bonus (up to +300) - (Mistakes * 30)',
      penalties: '-30 points per incorrect cell shading action.',
      benchmarkTiers: [
        {
          tierName: 'Novice Picrosser',
          scoreThreshold: '< 600 points',
          description: 'Solves 5×5 grids; occasionally resorts to guessing on complex intersections.',
        },
        {
          tierName: 'Logical Deductor',
          scoreThreshold: '600 – 950 points',
          description: 'Systematically applies line overlap rules; solves 10×10 grids cleanly.',
        },
        {
          tierName: 'Nonogram Master',
          scoreThreshold: '> 950 points',
          description: 'Flawlessly completes 10×10 puzzles in under 90 seconds with zero mistakes.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Line Overlap Deduction',
        description: 'Calculating the guaranteed intersection between left-justified and right-justified clue placements.',
      },
      {
        skillName: 'Bidirectional Constraint Propagation',
        description: 'Using row discoveries to immediately constrain intersecting column deductions.',
      },
      {
        skillName: 'Systematic Elimination',
        description: 'Marking negative evidence (X marks) to narrow the problem space.',
      },
    ],
    educationalBackground:
      'Nonograms were invented independently in 1987 by Japanese graphics editor Non Ishida and puzzle inventor Tetsuya Nishio. In 1995, Nintendo popularized them globally under the "Picross" brand. Computer science research shows that solving generalized nonograms is NP-complete, though standard recreational puzzles are designed to be strictly polynomial-time solvable via line-by-line logic.',
    gameplayTips: [
      {
        tipTitle: 'Look for Full Rows First',
        explanation: 'In a 5-cell grid, a clue of "5" means every single cell in that line is shaded immediately.',
      },
      {
        tipTitle: 'Calculate the Overlap',
        explanation: 'For a clue of N in a line of length L, the number of overlapping guaranteed cells is 2N - L.',
      },
      {
        tipTitle: 'Mark Xs Generously',
        explanation: 'Marking cells that CANNOT be shaded is just as important as shading cells; it shrinks the remaining line.',
      },
    ],
    performanceInterpretation:
      'Completion time and zero-error rate indicate mastery of deterministic deductive heuristics without trial-and-error guessing.',
    faqs: [
      {
        question: 'Do nonograms ever require guessing?',
        directAnswer:
          'No! Well-designed nonograms NEVER require guessing. If you feel stuck, there is always at least one row or column where the overlap rule or edge clue yields a definite move.',
      },
      {
        question: 'What does a clue of "2 2" in a 5-cell grid mean?',
        directAnswer:
          'A "2 2" clue requires 2 shaded cells, at least 1 empty space, and 2 shaded cells (2 + 1 + 2 = 5). This accounts for all 5 cells: Shaded-Shaded-Empty-Shaded-Shaded!',
      },
      {
        question: 'Is my puzzle data saved on a server?',
        directAnswer:
          'No. All grid states, cell toggles, and timers run 100% locally in your browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical assessment.',
      'On mobile touchscreens, use the dedicated mode toggle switch to alternate between shading and marking X.',
    ],
    relatedEntityIds: ['logic-grid', 'pattern-challenge', 'codebreaker'],
    lastUpdated: 'November 2026',
  },

  // 22. PLANNING CONSTRAINTS
  {
    id: 'planning-constraints',
    name: 'Planning Under Constraints',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_planning-constraints',
    recordKey: 'content/games/cognitive_game/planning-constraints.json',
    category: 'mind-suite',
    subcategory: 'mind:planning',
    pillar: 'mind-suite',
    primaryTopic: 'Resource-Bounded Scheduling & Constraint Optimization',
    searchIntent: 'informational',
    relevantTerminology: [
      'Constrained Scheduling',
      'Knapsack Optimization',
      'Critical Path Planning',
      'Time-Budget Tradeoff',
      'Resource Allocation',
      'Combinatorial Feasibility',
    ],
    summaryDirectAnswer:
      'Planning Under Constraints tests multi-variable scheduling and resource optimization. Players schedule activities, allocate budgets, and sequence project tasks while satisfying intersecting deadlines, dependencies, and capacity limits.',
    seo: {
      title: 'Planning Under Constraints Game - Resource Scheduling Challenge',
      description:
        'Free resource planning and scheduling game. Optimize project tasks, manage intersecting budgets and time constraints in competitive rounds.',
      keywords: [
        'planning under constraints game',
        'resource scheduling puzzle',
        'knapsack optimization game',
        'critical path planning challenge',
        'project planning logic game',
      ],
      targetQueries: [
        'planning under constraints cognitive game',
        'resource scheduling logic puzzle online',
        'multi-constraint project management game',
      ],
    },
    atAGlance: {
      categoryLabel: 'Operations Planning & Resource Optimization',
      bestFor: 'Project managers, operations directors, supply chain analysts, and planners',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Constraint Types', value: 'Time Windows, Budget Caps, Prerequisite Chains' },
        { label: 'Optimization Metric', value: 'Total Value Yield / Resource Ratio' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents candidate tasks with associated costs, durations, dependencies, and point values. The player must assemble a valid schedule that maximizes total value without violating budget ceilings or sequential prerequisites.',
      whoShouldUseIt:
        'Operations coordinators, sprint planners, logistical planners, and anyone training multi-factor tradeoff evaluation.',
      whenToUseIt:
        'Play before quarterly capacity planning, sprint grooming, or complex logistical scheduling.',
      whyItIsUseful:
        'Real-world business planning is rarely unconstrained. Success requires finding the Pareto-optimal frontier where budget, time, and quality intersect.',
    },
    keyFeatures: [
      {
        title: 'Multi-Resource Constraint Tracking',
        description: 'Simultaneously enforces time limits (hours), budget caps ($), and prerequisite dependency links.',
      },
      {
        title: 'Knapsack Value Optimization',
        description: 'Challenges players to prioritize high-yield items while fitting snugly within finite capacity boundaries.',
      },
      {
        title: 'Instant Constraint Violation Alerts',
        description: 'Real-time color-coded meters warn if a proposed schedule breaches maximum resource limits.',
      },
      {
        title: '100% Client-Side Computation',
        description: 'Calculates combinatorial permutations locally in browser memory with complete privacy.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Review Project Parameters',
          instruction: 'Note your total available budget, time window, and the list of available candidate activities.',
        },
        {
          stepNumber: 2,
          title: 'Check Prerequisites',
          instruction: 'Ensure foundational prerequisite tasks are scheduled before selecting advanced dependent tasks.',
        },
        {
          stepNumber: 3,
          title: 'Assign Tasks to Schedule',
          instruction: 'Click or drag tasks into your project plan, watching your resource meters stay under 100%.',
        },
        {
          stepNumber: 4,
          title: 'Submit Optimal Schedule',
          instruction: 'Lock in your schedule to score points based on total value created minus wasted idle capacity.',
        },
      ],
    },
    gameObjective:
      'Construct a valid activity schedule that maximizes total output value without violating budget, time, or dependency constraints.',
    mechanics: [
      {
        phase: 'Scenario Presentation',
        description: 'Displays 5 to 8 candidate tasks with point values, time costs, budget costs, and dependencies.',
        scoringImpact: 'Establishes constraint optimization problem.',
      },
      {
        phase: 'Schedule Assembly',
        description: 'Player selects tasks. Exceeding budget or violating dependencies flags invalid status.',
        scoringImpact: 'Valid schedule: +150 points + efficiency bonus. Invalid submission: -50 penalty.',
      },
      {
        phase: 'Round Progression',
        description: 'Introduces tighter resource margins and deeper dependency chains in subsequent rounds.',
        scoringImpact: 'Scales optimization complexity.',
      },
    ],
    controls: [
      { action: 'Toggle Task Selection', keyOrGesture: 'Click or Tap Task Card' },
      { action: 'Submit Schedule', keyOrGesture: 'Click "Submit Schedule" Button' },
      { action: 'Clear Schedule', keyOrGesture: 'Click "Clear" Button' },
    ],
    sessionStructure: '60-second timed sprint to complete as many optimal schedules as possible',
    difficultyProgression: {
      stagesOrLevels: 'Progresses from simple 1-resource knapsack problems to multi-stage 3-resource dependency networks',
      adaptationTrigger: 'Achieving >90% optimal value advances difficulty to tighter resource bounds.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (Achieved Value Points + Efficiency Bonus - Constraint Penalty)',
      penalties: '-50 points for submitting an invalid schedule that breaches constraints.',
      benchmarkTiers: [
        {
          tierName: 'Linear Scheduler',
          scoreThreshold: '< 800 points',
          description: 'Builds valid schedules; leaves significant unused budget or selects lower-value tasks.',
        },
        {
          tierName: 'Operations Optimizer',
          scoreThreshold: '800 – 1,800 points',
          description: 'Consistently finds solutions near the theoretical mathematical maximum.',
        },
        {
          tierName: 'Master Resource Planner',
          scoreThreshold: '> 1,800 points',
          description: 'Rapidly deciphers multi-dependency knapsack frontiers in under 8 seconds per scenario.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Multi-Objective Optimization',
        description: 'Balancing competing resource constraints to maximize aggregate yield.',
      },
      {
        skillName: 'Dependency Sequencing',
        description: 'Ensuring sequential workflows satisfy prerequisite prerequisites in chronological order.',
      },
      {
        skillName: 'Tradeoff Evaluation',
        description: 'Quickly calculating value-per-cost ratios to identify high-leverage activities.',
      },
    ],
    educationalBackground:
      'Planning under constraints bridges cognitive executive function with industrial engineering operations research (OR). The underlying mathematical model is related to the 0/1 Knapsack Problem and Project Evaluation and Review Techniques (PERT), foundational concepts in computer science and project management.',
    gameplayTips: [
      {
        tipTitle: 'Calculate Value per Cost',
        explanation: 'Quickly divide each task\'s point value by its cost. Always pick the highest value-density tasks first.',
      },
      {
        tipTitle: 'Lock Prerequisites Early',
        explanation: 'If a massive 100-point task requires Task A, add Task A to your plan immediately.',
      },
      {
        tipTitle: 'Fill Remaining Slacks with Small Tasks',
        explanation: 'Use small 1-hour or $5 tasks to absorb leftover capacity so zero resources go to waste.',
      },
    ],
    performanceInterpretation:
      'Schedule yield percentage measures how closely your intuitive solutions approach the theoretical linear programming optimum.',
    faqs: [
      {
        question: 'What happens if I exceed my budget by $1?',
        directAnswer:
          'In constraint optimization, constraints are hard boundaries. A schedule that exceeds budget by even $1 is invalid and cannot be scored.',
      },
      {
        question: 'Is this game an accredited PMP or project management exam?',
        directAnswer:
          'No. It is an educational cognitive game designed to exercise multi-factor tradeoff evaluation, not a professional certification.',
      },
      {
        question: 'Are my scheduling solutions sent to a cloud server?',
        directAnswer:
          'No. All scenarios and calculations execute 100% locally in your browser memory with complete privacy.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a formal project management software suite.',
      'Task parameters are discretized into integer units for rapid mental calculation.',
    ],
    relatedEntityIds: ['tactical-planner', 'pathfinding', 'logic-grid'],
    lastUpdated: 'November 2026',
  },

  // 23. NUMBER COMPARISON
  {
    id: 'number-comparison',
    name: 'Number Comparison & Estimation',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_number-comparison',
    recordKey: 'content/games/cognitive_game/number-comparison.json',
    category: 'mind-suite',
    subcategory: 'mind:arithmetic',
    pillar: 'mind-suite',
    primaryTopic: 'Numerical Magnitude Comparison across Fractions, Decimals & Scientific Notation',
    searchIntent: 'informational',
    relevantTerminology: [
      'Numerical Distance Effect',
      'Fraction Magnitude Comparison',
      'Mental Number Line',
      'Scientific Notation Scaling',
      'Ratio Estimation',
      'Mathematical Fluency',
    ],
    summaryDirectAnswer:
      'The Number Comparison & Estimation challenge exercises symbolic numerical cognition. Players compare fractions, decimals, percentages, and scientific powers under rapid time limits, evaluating which numerical value is greater.',
    seo: {
      title: 'Number Comparison Game - Fraction, Decimal & Magnitude Test',
      description:
        'Free math magnitude comparison game. Practice fast fraction comparison, decimal estimation, and scientific notation ordering in timed rounds.',
      keywords: [
        'number comparison game',
        'fraction comparison practice',
        'decimal magnitude test',
        'mental number line exercise',
        'math speed comparison online',
      ],
      targetQueries: [
        'number comparison math game online',
        'compare fractions and decimals speed drill',
        'magnitude estimation cognitive game',
      ],
    },
    atAGlance: {
      categoryLabel: 'Symbolic Math Cognition & Magnitude Ordering',
      bestFor: 'Finance professionals, STEM students, traders, and educators',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Number Formats', value: 'Fractions (3/7 vs 4/9), Decimals, Percentages' },
        { label: 'Cognitive Effect', value: 'Numerical Distance & Size Congruity Effects' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents two numerical expressions in different formats (e.g. "5/8" vs "0.65" or "72%" vs "7/10"). Players must decide within fractions of a second which expression represents the larger quantity.',
      whoShouldUseIt:
        'Traders glancing at market bond spreads, STEM students, and professionals working with mixed numerical formats.',
      whenToUseIt:
        'Play before quantitative data analysis or financial modeling to calibrate mental number line representations.',
      whyItIsUseful:
        'Fractions and decimals are represented differently in the brain than natural integers. Comparing them requires mentally mapping diverse symbolic formats onto a unified mental number line.',
    },
    keyFeatures: [
      {
        title: 'Cross-Format Numerical Pairs',
        description: 'Seamlessly blends vulgar fractions, repeating decimals, percentages, and scientific exponents.',
      },
      {
        title: 'Close Distance Discrimination',
        description: 'Features subtle value differences (e.g. 0.74 vs 3/4) that test fine-grained magnitude resolution.',
      },
      {
        title: 'Adaptive Speed Pacing',
        description: 'Sub-second presentation intervals enforce reliance on rapid approximation rather than long division.',
      },
      {
        title: 'Zero Latency Client-Side Computation',
        description: 'All values and accuracy evaluations calculate locally in browser memory with zero server lag.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Start Sprint',
          instruction: 'Click "Start Comparison Sprint" to begin the 60-second trial.',
        },
        {
          stepNumber: 2,
          title: 'Observe Pair',
          instruction: 'Compare the Left value against the Right value on screen.',
        },
        {
          stepNumber: 3,
          title: 'Select Greater Quantity',
          instruction: 'Press Left Arrow if Left is larger; press Right Arrow if Right is larger (or click the corresponding side).',
        },
        {
          stepNumber: 4,
          title: 'Review Accuracy',
          instruction: 'Examine your final correct hits, speed bonus, and accuracy across fraction vs decimal trials.',
        },
      ],
    },
    gameObjective:
      'Accurately identify the larger numerical quantity between mixed-format expressions as quickly as possible within 60 seconds.',
    mechanics: [
      {
        phase: 'Expression Display',
        description: 'Shows two competing numerical expressions against neutral cards.',
        scoringImpact: 'Establishes magnitude comparison trial.',
      },
      {
        phase: 'Directional Decision',
        description: 'Player selects Left or Right.',
        scoringImpact: 'Correct: +100 points + speed bonus. Error: -35 points.',
      },
      {
        phase: 'Adaptive Delta Scaling',
        description: 'Tightens the percentage difference between competing numbers on consecutive correct streaks.',
        scoringImpact: 'Tighter deltas reward higher score multipliers.',
      },
    ],
    controls: [
      { action: 'Left Expression is Greater', keyOrGesture: 'Left Arrow Key or Click Left Box' },
      { action: 'Right Expression is Greater', keyOrGesture: 'Right Arrow Key or Click Right Box' },
    ],
    sessionStructure: '60-second timed sprint with rapid continuous numerical pairs',
    difficultyProgression: {
      stagesOrLevels: 'Scales from wide decimal gaps (0.2 vs 0.8) to close fraction spreads (7/11 vs 5/8)',
      adaptationTrigger: 'Three consecutive correct answers tighten the numerical distance delta.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Hits * 100) + Latency Bonus - (Errors * 35)',
      penalties: '-35 points per incorrect magnitude choice.',
      benchmarkTiers: [
        {
          tierName: 'Integer Thinker',
          scoreThreshold: '< 1,200 points',
          description: 'Quick on decimals; slower conversion on non-standard fractions.',
        },
        {
          tierName: 'Quantitative Analyst',
          scoreThreshold: '1,200 – 2,400 points',
          description: 'Rapidly cross-converts fractions and percentages with high accuracy.',
        },
        {
          tierName: 'Numerical Virtuoso',
          scoreThreshold: '> 2,400 points',
          description: 'Near-instantaneous magnitude resolution on subtle <2% deltas.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Mental Number Line Alignment',
        description: 'Mapping disparate symbolic representations (fractions, decimals) onto a single internal magnitude continuum.',
      },
      {
        skillName: 'Fraction Cross-Multiplication',
        description: 'Using rapid mental cross-products (a*d vs b*c) to compare fractions without long division.',
      },
      {
        skillName: 'Distance Effect Resolution',
        description: 'Discriminating between numbers that are separated by narrow mathematical distances.',
      },
    ],
    educationalBackground:
      'The Numerical Distance Effect was first documented by Moyer and Landauer (1967), showing that the time required to compare two numbers increases as the distance between them decreases. Stanislas Dehaene\'s research in cognitive neuroscience demonstrates that symbolic numbers are mapped onto analog magnitude representations in the intraparietal sulcus.',
    gameplayTips: [
      {
        tipTitle: 'Use the Cross-Multiply Trick',
        explanation: 'To compare a/b and c/d, simply compare (a * d) against (b * c). E.g., for 3/7 vs 4/9: 3*9=27 vs 7*4=28. Since 28 > 27, 4/9 is greater!',
      },
      {
        tipTitle: 'Convert to Benchmark Percentages',
        explanation: 'Anchor to known benchmarks: 1/4 = 25%, 1/3 = 33.3%, 1/2 = 50%, 2/3 = 66.7%, 3/4 = 75%.',
      },
      {
        tipTitle: 'Don\'t Calculate Exact Values',
        explanation: 'You only need to know which is LARGER, not the exact decimal difference. Approximation is faster than exact calculation.',
      },
    ],
    performanceInterpretation:
      'Comparison speed across narrow deltas reflects the spatial resolution of your internal mental number line.',
    faqs: [
      {
        question: 'Why is comparing 7/9 and 8/10 harder than comparing 2 and 9?',
        directAnswer:
          'Due to the Numerical Distance Effect. The closer two numbers are in value, the more their internal neural activation curves overlap, requiring more cognitive effort to separate them.',
      },
      {
        question: 'Does this game require scratch paper?',
        directAnswer:
          'No! The game is designed to build mental approximation and rapid intuition. Relying on paper slows down the sprint.',
      },
      {
        question: 'Are my scores recorded to an account?',
        directAnswer:
          'No. All game states and score calculations execute purely in client-side browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a formal educational evaluation.',
      'Keyboard typing speed and device touchscreen responsiveness can influence overall sprint scores.',
    ],
    relatedEntityIds: ['math-sprint', 'number-sense', 'probability-challenge'],
    lastUpdated: 'November 2026',
  },

  // 24. PROBABILITY LAB
  {
    id: 'probability-lab',
    name: 'Probability Lab',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_probability-lab',
    recordKey: 'content/games/cognitive_game/probability-lab.json',
    category: 'mind-suite',
    subcategory: 'mind:probability',
    pillar: 'mind-suite',
    primaryTopic: 'Law of Large Numbers, Monte Carlo Simulation & Empirical Distributions',
    searchIntent: 'informational',
    relevantTerminology: [
      'Law of Large Numbers (LLN)',
      'Monte Carlo Simulation',
      'Central Limit Theorem',
      'Empirical vs Theoretical Probability',
      'Random Walk',
      'Binomial Distribution',
    ],
    summaryDirectAnswer:
      'The Probability Lab is an interactive statistical simulation and intuition game. Players explore the Law of Large Numbers, binomial random walks, and Monte Carlo trials to observe how small sample noise smooths into predictable theoretical distributions.',
    seo: {
      title: 'Probability Lab - Monte Carlo Simulation & Statistics Game',
      description:
        'Free interactive probability lab. Simulate random walks, Law of Large Numbers, coin tosses, and dice distributions in real time.',
      keywords: [
        'probability lab game',
        'monte carlo simulation online',
        'law of large numbers interactive',
        'statistics simulation game',
        'binomial distribution visualizer',
      ],
      targetQueries: [
        'interactive probability simulation game',
        'law of large numbers visualizer online',
        'monte carlo coin toss simulation',
      ],
    },
    atAGlance: {
      categoryLabel: 'Empirical Statistics & Simulation Modeling',
      bestFor: 'Data scientists, finance professionals, educators, and curious thinkers',
      privacy: '100% Client-Side RAM',
      timeRequired: '1–2 Minutes',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Simulation Engines', value: 'Coin Toss, Galton Board / Binomial, Random Walk' },
        { label: 'Trial Capacity', value: '1 to 10,000 Client-Side Monte Carlo Runs' },
      ],
    },
    overview: {
      whatItDoes:
        'Allows players to run real-time Monte Carlo simulations of random processes, testing their predictions against empirical convergence curves and discovering the emergence of the Gaussian bell curve.',
      whoShouldUseIt:
        'Traders seeking an intuitive grasp of volatility clustering, statistics students, and programmers learning simulation algorithms.',
      whenToUseIt:
        'Use when explaining probability distributions, evaluating sample size reliability, or exploring statistical convergence.',
      whyItIsUseful:
        'Small samples deceive human intuition with streaks and clusters. Watching 10,000 simulated iterations demonstrates why large sample sizes are indispensable for truth.',
    },
    keyFeatures: [
      {
        title: 'Real-Time Monte Carlo Engine',
        description: 'Runs thousands of iterations per second directly inside browser JavaScript using Web Workers.',
      },
      {
        title: 'Dynamic Convergence Graphing',
        description: 'Plots empirical frequencies against theoretical mathematical lines as sample sizes grow from N=10 to N=10,000.',
      },
      {
        title: 'Prediction Challenge Mode',
        description: 'Gamified forecasting challenges players to predict convergence intervals and variance bounds.',
      },
      {
        title: 'Zero Latency Client-Side Rendering',
        description: 'All graphs render via local HTML5 Canvas with zero server bandwidth or tracking cookies.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Select Simulation Paradigm',
          instruction: 'Choose between Coin Toss (Binomial), Multi-Dice Sums (Central Limit Theorem), or 1D Random Walk.',
        },
        {
          stepNumber: 2,
          title: 'Adjust Sample Size',
          instruction: 'Set the trial count slider from 10 to 10,000 iterations.',
        },
        {
          stepNumber: 3,
          title: 'Make a Convergence Prediction',
          instruction: 'Forecast whether empirical results will fall within 1%, 2%, or 5% of the theoretical expectation.',
        },
        {
          stepNumber: 4,
          title: 'Run Simulation & Observe',
          instruction: 'Click "Simulate" to watch the real-time distribution form and evaluate your forecast accuracy.',
        },
      ],
    },
    gameObjective:
      'Accurately predict sample variance, convergence bounds, and distribution parameters across simulated random experiments.',
    mechanics: [
      {
        phase: 'Scenario Configuration',
        description: 'User selects parameters (sample size N, probability P, number of trials).',
        scoringImpact: 'Establishes statistical environment.',
      },
      {
        phase: 'Forecast Submission',
        description: 'Player predicts empirical deviation range.',
        scoringImpact: 'Correct bounds prediction awards points based on precision tier.',
      },
      {
        phase: 'Monte Carlo Execution',
        description: 'Canvas plots empirical distribution against theoretical Gaussian curve.',
        scoringImpact: 'Reveals statistical convergence and scores forecast.',
      },
    ],
    controls: [
      { action: 'Adjust Sample Slider', keyOrGesture: 'Slider Drag or Arrow Keys' },
      { action: 'Run Simulation', keyOrGesture: 'Click "Run Simulation" Button' },
      { action: 'Reset Canvas', keyOrGesture: 'Click "Reset" Button' },
    ],
    sessionStructure: 'Interactive lab with prediction challenge milestones',
    difficultyProgression: {
      stagesOrLevels: 'Challenges scale from simple binary coin tosses to skewed asymmetric distribution forecasts',
      adaptationTrigger: 'Accurate variance predictions unlock fat-tailed and multi-variable random walk simulations.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Accurate Forecasts * 150) + Precision Bonus - (Variance Outliers * 30)',
      penalties: '-30 points for forecasts that underestimate small-sample volatility.',
      benchmarkTiers: [
        {
          tierName: 'Sample Observer',
          scoreThreshold: '< 600 points',
          description: 'Grasps general trends; surprised by small-sample clustering and streaks.',
        },
        {
          tierName: 'Empirical Modeler',
          scoreThreshold: '600 – 1,200 points',
          description: 'Accurately anticipates 1/sqrt(N) error decay across sample sizes.',
        },
        {
          tierName: 'Monte Carlo Specialist',
          scoreThreshold: '> 1,200 points',
          description: 'Flawless statistical intuition on variance bounds and confidence intervals.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Law of Large Numbers Intuition',
        description: 'Understanding how sample means converge on expected values as N approaches infinity.',
      },
      {
        skillName: 'Variance & Sample Size Scaling',
        description: 'Recognizing that estimation error shrinks proportionally to 1/sqrt(N).',
      },
      {
        skillName: 'Central Limit Theorem Recognition',
        description: 'Observing how independent sums naturally shape into normal Gaussian distributions.',
      },
    ],
    educationalBackground:
      'The Law of Large Numbers was proven by Jacob Bernoulli in Ars Conjectandi (1713). Monte Carlo methods were developed in the 1940s by Stanislaw Ulam, John von Neumann, and Nicholas Metropolis during the Manhattan Project to solve deterministic problems using repeated random sampling.',
    gameplayTips: [
      {
        tipTitle: 'Expect Wild Swings at Low N',
        explanation: 'At N = 10, a coin can easily land on 80% heads without defying probability. Small samples are noisy.',
      },
      {
        tipTitle: 'Remember the Square Root Rule',
        explanation: 'To cut your estimation error in half, you must quadruple (4x) your sample size, not double it.',
      },
      {
        tipTitle: 'Distinguish Variance from Expectation',
        explanation: 'The proportion of heads converges to 50%, but the absolute difference between heads and tails grows over time!',
      },
    ],
    performanceInterpretation:
      'Predictive accuracy across sample sizes reflects mature statistical intuition free from the law of small numbers bias.',
    faqs: [
      {
        question: 'What is the Law of Large Numbers?',
        directAnswer:
          'The Law of Large Numbers states that as the number of trials in a random experiment increases, the empirical average outcome will get closer and closer to the expected theoretical value.',
      },
      {
        question: 'Why does the bell curve appear when rolling multiple dice?',
        directAnswer:
          'Because of the Central Limit Theorem. When you add multiple independent random variables together, their sum tends toward a normal (bell-shaped) distribution regardless of the underlying variable\'s shape.',
      },
      {
        question: 'Are the simulated coin flips genuinely random?',
        directAnswer:
          'The simulation uses the Web Crypto API\'s cryptographically secure pseudo-random number generator (CSPRNG), providing uniform entropy for mathematical simulation.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a formal financial risk modeling suite.',
      'High sample sizes (>50,000) may throttle display frame rates on older mobile devices.',
    ],
    relatedEntityIds: ['probability-challenge', 'evidence-update', 'number-sense'],
    lastUpdated: 'November 2026',
  },

  // 25. EVIDENCE UPDATE
  {
    id: 'evidence-update',
    name: 'Evidence Update',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_evidence-update',
    recordKey: 'content/games/cognitive_game/evidence-update.json',
    category: 'mind-suite',
    subcategory: 'mind:probability',
    pillar: 'mind-suite',
    primaryTopic: 'Bayesian Probability Revision & Likelihood Ratio Updating',
    searchIntent: 'informational',
    relevantTerminology: [
      'Bayes\' Theorem',
      'Prior Probability',
      'Likelihood Ratio',
      'Posterior Probability',
      'Base Rate Fallacy',
      'False Positive Paradox',
    ],
    summaryDirectAnswer:
      'The Evidence Update game trains Bayesian thinking and posterior probability revision. Players adjust their confidence in hypotheses as new diagnostic evidence arrives, calculating the true posterior probability and overcoming the universal Base Rate Fallacy.',
    seo: {
      title: 'Evidence Update Game - Bayesian Probability & Base Rate Test',
      description:
        'Free Bayesian reasoning game. Practice updating beliefs with Bayes\' Theorem, avoid the base rate fallacy, and calculate posterior odds.',
      keywords: [
        'evidence update game',
        'bayesian reasoning game',
        'bayes theorem test online',
        'base rate fallacy puzzle',
        'posterior probability calculator game',
      ],
      targetQueries: [
        'bayesian thinking game online',
        'test bayesian reasoning and base rate',
        'interactive bayes theorem puzzle',
      ],
    },
    atAGlance: {
      categoryLabel: 'Bayesian Reasoning & Belief Revision',
      bestFor: 'Doctors, diagnosticians, forecasters, investors, and scientists',
      privacy: '100% Client-Side RAM',
      timeRequired: '60–90 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Equation', value: 'P(H|E) = [P(E|H) * P(H)] / P(E)' },
        { label: 'Scenarios', value: 'Medical Screening, Fraud Detection, Signal Alerts' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents scenarios with a rare base rate (e.g. 1 in 1,000 condition) and a test with a 95% accuracy rate. When a test comes back positive, the player must estimate the true probability that the hypothesis is true, avoiding the instinct to guess "95%".',
      whoShouldUseIt:
        'Physicians, intelligence analysts, risk managers, AI researchers, and students who need to evaluate diagnostic test results rationally.',
      whenToUseIt:
        'Play before reviewing medical screening tests, spam filter parameters, or security incident logs.',
      whyItIsUseful:
        'When base rates are low, false positives vastly outnumber true positives. Most untrained professionals over-estimate probability by 500% to 1,000% due to base rate neglect.',
    },
    keyFeatures: [
      {
        title: 'Classic Diagnostic Paradox Scenarios',
        description: 'Features medical screenings, factory defect inspections, and fraud alert case studies.',
      },
      {
        title: 'Visual Frequency Tree Layouts',
        description: 'Translates confusing percentage probabilities into intuitive natural frequency trees (e.g. "out of 10,000 people").',
      },
      {
        title: 'Step-by-Step Bayesian Updating',
        description: 'Allows successive updating as multiple independent pieces of evidence arrive over time.',
      },
      {
        title: '100% Local Browser Computation',
        description: 'All calculations execute in browser memory with zero tracking or remote logging.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Note the Base Rate (Prior)',
          instruction: 'Read the background prevalence of the condition in the general population.',
        },
        {
          stepNumber: 2,
          title: 'Examine Test Sensitivity & False Alarms',
          instruction: 'Identify the true positive rate (sensitivity) and the false positive rate (1 - specificity).',
        },
        {
          stepNumber: 3,
          title: 'Estimate Posterior Probability',
          instruction: 'Input your estimated probability that the condition is present given the positive result.',
        },
        {
          stepNumber: 4,
          title: 'Review Bayesian Natural Frequencies',
          instruction: 'Compare your estimate against the exact mathematical answer and examine the visual population matrix.',
        },
      ],
    },
    gameObjective:
      'Accurately calculate and estimate posterior probabilities using Bayesian principles across varied evidence scenarios within the time limit.',
    mechanics: [
      {
        phase: 'Scenario Presentation',
        description: 'Provides prior base rate P(H), sensitivity P(E|H), and false positive rate P(E|~H).',
        scoringImpact: 'Establishes Bayesian inquiry.',
      },
      {
        phase: 'Probability Estimation',
        description: 'Player selects or inputs estimated posterior percentage.',
        scoringImpact: 'Within 5% of true posterior: +150 points. Within 15%: +75 points. Falling for base rate trap: -40 points.',
      },
      {
        phase: 'Visual Frequency Breakdown',
        description: 'Renders 100-person or 1,000-person grid showing exact count of true positives vs false positives.',
        scoringImpact: 'Reinforces intuitive frequency tree cognition.',
      },
    ],
    controls: [
      { action: 'Select Probability Option', keyOrGesture: 'Click Option (A, B, C, D) or Slider' },
      { action: 'Submit Estimate', keyOrGesture: 'Click "Submit Estimate" Button' },
    ],
    sessionStructure: 'Multi-round challenge with timed scenario evaluations',
    difficultyProgression: {
      stagesOrLevels: 'Progresses from simple single-test binary updates to sequential dual-test evidence updating',
      adaptationTrigger: 'High accuracy introduces counter-intuitive evidence that updates beliefs in the opposite direction.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = Sum of (Accuracy Points [75-150] - Base Rate Trap Penalties)',
      penalties: '-40 points for guessing the raw test accuracy (the classic Base Rate Fallacy).',
      benchmarkTiers: [
        {
          tierName: 'Heuristic Thinker',
          scoreThreshold: '< 500 points',
          description: 'Repeatedly confuses test accuracy with posterior probability (Base Rate Fallacy).',
        },
        {
          tierName: 'Bayesian Apprentice',
          scoreThreshold: '500 – 1,000 points',
          description: 'Recognizes the diluting power of rare base rates; estimates within realistic bounds.',
        },
        {
          tierName: 'Master Rationalist',
          scoreThreshold: '> 1,000 points',
          description: 'Rapidly converts percentages to natural frequencies, calculating exact posteriors mentally.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Bayesian Updating',
        description: 'Formally revising the probability of a hypothesis as new evidence or test results appear.',
      },
      {
        skillName: 'Base Rate Integration',
        description: 'Anchoring diagnostic evidence against background population prevalence.',
      },
      {
        skillName: 'Natural Frequency Conversion',
        description: 'Translating confusing conditional probabilities into intuitive counts of people or objects.',
      },
    ],
    educationalBackground:
      'Formulated by Reverend Thomas Bayes and published posthumously in 1763 by Richard Price, Bayes\' Theorem is the foundation of modern statistical inference, machine learning, and rational decision science. Gerd Gigerenzer\'s cognitive research proved that presenting Bayesian problems in natural frequencies eliminates cognitive errors in physicians and judges.',
    gameplayTips: [
      {
        tipTitle: 'Think in Groups of 1,000',
        explanation: 'If a disease is 1 in 1,000: out of 1,000 people, 1 has it (tests positive). Out of the 999 healthy people, a 5% false alarm rate produces ~50 false positives! Total positives = 51. The true positive is only 1 out of 51 (~2%)!',
      },
      {
        tipTitle: 'Never Guess the Test\'s Accuracy',
        explanation: 'If a test is 99% accurate on a rare disease, the answer is almost NEVER 99%. Don\'t fall for the trap.',
      },
      {
        tipTitle: 'Watch for High Base Rates',
        explanation: 'When the base rate is high (e.g. 50%), then the test result IS close to the test\'s accuracy.',
      },
    ],
    performanceInterpretation:
      'Estimating posteriors within 10% of true Bayesian values demonstrates immunity to the single most common statistical fallacy in professional life.',
    faqs: [
      {
        question: 'Why is the chance of having the disease so low despite a positive test?',
        directAnswer:
          'Because healthy people vastly outnumber sick people. Even a small 5% false alarm rate among a massive healthy population creates far more false positive alarms than the handful of real sick people testing positive.',
      },
      {
        question: 'What is the natural frequency method?',
        directAnswer:
          'Instead of calculating with decimals, imagine 10,000 people. Calculate how many are sick and test positive (e.g. 10), and how many are healthy and test positive (e.g. 99). The probability is simply 10 / (10 + 99) = ~9.1%.',
      },
      {
        question: 'Is my statistical score saved online?',
        directAnswer:
          'No. All calculations and estimations execute purely in your local browser memory with zero server telemetry.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical medical diagnostic assessment.',
      'Scenarios use simplified discrete probabilities for educational clarity.',
    ],
    relatedEntityIds: ['probability-challenge', 'probability-lab', 'number-sense'],
    lastUpdated: 'November 2026',
  },

  // 26. MENTAL ARITHMETIC STRATEGIES
  {
    id: 'mental-arithmetic-strategies',
    name: 'Mental Arithmetic Strategies',
    entityKind: 'game',
    contentType: 'cognitive_game',
    schemaVersion: '1.0.0',
    generationStatus: 'generated',
    generationId: 'gen_game_cognitive_game_mental-arithmetic-strategies',
    recordKey: 'content/games/cognitive_game/mental-arithmetic-strategies.json',
    category: 'mind-suite',
    subcategory: 'mind:arithmetic',
    pillar: 'mind-suite',
    primaryTopic: 'Algorithmic Mental Calculation Shortcuts & Decomposition',
    searchIntent: 'informational',
    relevantTerminology: [
      'Compensation Strategy',
      'Factoring & Decomposition',
      'Near-Doubles Method',
      'Algebraic Shortcut (a² - b²)',
      'Vedic Math Principles',
      'Modular Arithmetic',
    ],
    summaryDirectAnswer:
      'The Mental Arithmetic Strategies game trains rapid algorithmic mental calculation shortcuts. Rather than tedious column arithmetic, players apply mathematical heuristics—such as compensation, factoring, near-doubles, and difference of squares—to solve complex multiplications and additions in seconds.',
    seo: {
      title: 'Mental Arithmetic Strategies Game - Math Shortcuts & Tricks',
      description:
        'Free mental math strategies game. Master compensation, factoring, near-doubles, and algebraic shortcuts to calculate complex arithmetic in your head.',
      keywords: [
        'mental arithmetic strategies',
        'mental math shortcuts game',
        'vedic math tricks practice',
        'speed calculation strategies',
        'math decomposition game',
      ],
      targetQueries: [
        'mental math calculation strategies game',
        'practice mental arithmetic shortcuts online',
        'speed math decomposition training',
      ],
    },
    atAGlance: {
      categoryLabel: 'Numerical Strategy & Mental Heuristics',
      bestFor: 'STEM students, competitive math participants, traders, and engineers',
      privacy: '100% Client-Side RAM',
      timeRequired: '60 Seconds',
      cost: 'Free Forever',
      lastUpdated: 'November 2026',
      customMetrics: [
        { label: 'Strategy Toolkit', value: 'Compensation, Factoring, Difference of Squares' },
        { label: 'Problem Scope', value: 'Double-Digit Multiplication & Multi-Term Addition' },
      ],
    },
    overview: {
      whatItDoes:
        'Presents challenging arithmetic problems paired with guided strategic prompts (e.g. solving 48 × 52 by recognizing (50 - 2)(50 + 2) = 2500 - 4 = 2496). Players select and execute the optimal strategic shortcut to calculate solutions rapidly.',
      whoShouldUseIt:
        'Students preparing for quantitative tests, programmers, and professionals looking to replace mechanical brute-force calculation with elegant number theory.',
      whenToUseIt:
        'Play to stimulate creative numerical problem solving before tackling complex quantitative analysis.',
      whyItIsUseful:
        'Standard pencil-and-paper algorithms are optimized for physical paper, not human working memory. Mental math heuristics dramatically reduce working memory load by leveraging round numbers.',
    },
    keyFeatures: [
      {
        title: 'Strategy Categorization Modules',
        description: 'Dedicated drills for Compensation, Factoring (Doubling and Halving), and Near-Doubles.',
      },
      {
        title: 'Interactive Shortcut Explanations',
        description: 'Displays the step-by-step algebraic simplification alongside every problem to build transferable mastery.',
      },
      {
        title: 'Speed & Elegance Scoring',
        description: 'Rewards applying the most efficient decomposition strategy over slow brute-force iteration.',
      },
      {
        title: '100% Local Execution',
        description: 'Generates arithmetic problems locally in browser RAM with zero server communication.',
      },
    ],
    howToUse: {
      steps: [
        {
          stepNumber: 1,
          title: 'Examine Equation Structure',
          instruction: 'Look at the numbers to identify structural shortcuts (e.g. numbers near round tens, or numbers centered around an average).',
        },
        {
          stepNumber: 2,
          title: 'Apply the Shortcut Heuristic',
          instruction: 'Use the indicated strategy (such as (x - y)(x + y) or doubling and halving) to simplify the calculation.',
        },
        {
          stepNumber: 3,
          title: 'Submit the Solution',
          instruction: 'Type your final numerical answer or choose the correct option from the candidate cards.',
        },
        {
          stepNumber: 4,
          title: 'Review the Elegant Decomposition',
          instruction: 'Read the breakdown explanation to cement the mathematical principle in memory.',
        },
      ],
    },
    gameObjective:
      'Solve multi-digit arithmetic problems rapidly by applying algebraic decomposition shortcuts within the 60-second sprint.',
    mechanics: [
      {
        phase: 'Problem Display',
        description: 'Presents equation with subtle cue tags (e.g. "Difference of Squares").',
        scoringImpact: 'Establishes the shortcut opportunity.',
      },
      {
        phase: 'Calculation & Answer',
        description: 'Player inputs numerical solution.',
        scoringImpact: 'Correct shortcut solution: +130 points. Brute force / slow answer: reduced bonus. Error: -35 points.',
      },
      {
        phase: 'Strategic Feedback',
        description: 'Displays full algebraic breakdown (e.g. 35 × 16 = 70 × 8 = 560).',
        scoringImpact: 'Reinforces procedural knowledge.',
      },
    ],
    controls: [
      { action: 'Type Answer', keyOrGesture: 'Numeric keys (0-9) or on-screen keypad' },
      { action: 'Submit', keyOrGesture: 'Enter Key or "Submit" Button' },
      { action: 'Clear', keyOrGesture: 'Backspace Key' },
    ],
    sessionStructure: '60-second timed sprint with progressive shortcut problem archetypes',
    difficultyProgression: {
      stagesOrLevels: 'Scales from compensation addition (99 + 47) to double-digit difference of squares (63 × 57)',
      adaptationTrigger: 'Three consecutive fast answers advance to multi-step factoring problems.',
    },
    scoringMethodology: {
      formulaDescription: 'Score = (Correct Shortcuts * 130) + Speed Bonus - (Errors * 35)',
      penalties: '-35 points per incorrect arithmetic answer.',
      benchmarkTiers: [
        {
          tierName: 'Arithmetic Beginner',
          scoreThreshold: '< 1,000 points',
          description: 'Uses standard column carry methods; beginning to adopt basic compensation.',
        },
        {
          tierName: 'Strategic Calculator',
          scoreThreshold: '1,000 – 2,200 points',
          description: 'Routinely applies doubling/halving and round-number compensations in under 3 seconds.',
        },
        {
          tierName: 'Mental Math Master',
          scoreThreshold: '> 2,200 points',
          description: 'Effortlessly executes algebraic shortcuts on complex double-digit multiplications.',
        },
      ],
    },
    skillsExercised: [
      {
        skillName: 'Mathematical Decomposition',
        description: 'Breaking difficult numbers into friendly components (tens, fives, factors) that require zero carry tracking.',
      },
      {
        skillName: 'Algebraic Shortcut Application',
        description: 'Applying identities like (a+b)(a-b) = a² - b² and a(b+c) = ab + ac to mental numbers.',
      },
      {
        skillName: 'Working Memory Load Minimization',
        description: 'Restructuring problems to minimize the number of intermediate digits that must be actively held.',
      },
    ],
    educationalBackground:
      'Mental arithmetic strategies were formalized by Swiss engineer Jakow Trachtenberg in Nazi concentration camps and by Bharati Krishna Tirthaji in Vedic Mathematics. Research in mathematical cognition (Siegler & Shrager, 1984) shows that elite mathematical performers possess a flexible repertoire of adaptive strategies rather than relying on a single rote algorithm.',
    gameplayTips: [
      {
        tipTitle: 'Doubling and Halving',
        explanation: 'When multiplying by an even number, double one side and halve the other: 35 × 14 = 70 × 7 = 490!',
      },
      {
        tipTitle: 'Use Difference of Squares',
        explanation: 'When multiplying two numbers centered around a round number (like 39 × 41), calculate 40² - 1² = 1600 - 1 = 1599!',
      },
      {
        tipTitle: 'Multiply by 5 by Halving and Adding a Zero',
        explanation: 'Never multiply by 5 directly. Take half the number and multiply by 10: 64 × 5 = 32 × 10 = 320.',
      },
    ],
    performanceInterpretation:
      'Calculation speed on shortcut-amenable problems reflects cognitive strategy flexibility and number sense depth.',
    faqs: [
      {
        question: 'Why is standard school math slower for mental calculation?',
        directAnswer:
          'School algorithms (like right-to-left carrying) were designed 500 years ago for pencil and paper. In your head, carrying digits from right to left overflows working memory. Mental strategies work left-to-right using friendly round numbers.',
      },
      {
        question: 'Can anyone learn these mental math shortcuts?',
        directAnswer:
          'Yes! Mental calculation is not a genetic gift; it is a collection of 5 to 6 simple algebraic patterns that anyone can learn and practice.',
      },
      {
        question: 'Are my scores or calculations uploaded to an external server?',
        directAnswer:
          'No. All problems and calculations execute 100% locally in your browser memory with zero tracking.',
      },
    ],
    limitationsAndDisclaimers: [
      'Designed for recreational cognitive exercise and educational insight; not a clinical diagnostic assessment.',
      'Keyboard typing speed and device layout can slightly affect final sprint completion times.',
    ],
    relatedEntityIds: ['math-sprint', 'number-sense', 'number-comparison'],
    lastUpdated: 'November 2026',
  },
];

