import { shuffle } from './shuffle';
import { MindDifficulty, MathSprintQuestion } from '../types/mind';
import { generateLogic } from './mind/logicGenerator';
import { generateProbability } from './mind/probabilityGenerator';
import { generateNumberSense, generatePattern } from './mind/numberGenerators';

/**
 * Procedural Question Generator for Mental Math Sprint
 * Randomized non-predictably per invocation with programmatic validation assertions before return.
 */
export function generateMathSprintQuestion(
  difficulty: MindDifficulty,
  _qIndex: number
): MathSprintQuestion {
  let attempt = 0;
  while (attempt < 50) {
    attempt++;
    const q = createCandidateQuestion(difficulty);
    if (isValidQuestion(q)) {
      return q;
    }
  }

  // Fallback safe default if loop hits 50 attempts
  return {
    text: '12 + 15',
    answer: 27,
  };
}

function isValidQuestion(q: MathSprintQuestion): boolean {
  if (isNaN(q.answer) || !isFinite(q.answer)) return false;
  if (!Number.isInteger(q.answer)) return false;
  return true;
}

function createCandidateQuestion(difficulty: MindDifficulty): MathSprintQuestion {
  switch (difficulty) {
    case 'easy': {
      // Single-operation arithmetic with small values (N <= 20)
      const ops = ['+', '-', '×'];
      const op = ops[Math.floor(Math.random() * ops.length)];

      if (op === '+') {
        const n1 = Math.floor(Math.random() * 15) + 3;
        const n2 = Math.floor(Math.random() * 15) + 3;
        return { text: `${n1} + ${n2}`, answer: n1 + n2, explanation: `Addition: ${n1} + ${n2} = ${n1 + n2}` };
      } else if (op === '-') {
        const n1 = Math.floor(Math.random() * 20) + 5;
        const n2 = Math.floor(Math.random() * (n1 - 1)) + 1;
        return { text: `${n1} - ${n2}`, answer: n1 - n2, explanation: `Subtraction: ${n1} - ${n2} = ${n1 - n2}` };
      } else {
        const n1 = Math.floor(Math.random() * 8) + 2;
        const n2 = Math.floor(Math.random() * 8) + 2;
        return { text: `${n1} × ${n2}`, answer: n1 * n2, explanation: `Multiplication: ${n1} × ${n2} = ${n1 * n2}` };
      }
    }

    case 'medium': {
      // Larger single-operation arithmetic + clean division + double-digit multiplication (N <= 90)
      const ops = ['+', '-', '×', '÷'];
      const op = ops[Math.floor(Math.random() * ops.length)];

      if (op === '+') {
        const n1 = Math.floor(Math.random() * 60) + 15;
        const n2 = Math.floor(Math.random() * 60) + 15;
        return { text: `${n1} + ${n2}`, answer: n1 + n2, explanation: `Addition: ${n1} + ${n2} = ${n1 + n2}` };
      } else if (op === '-') {
        const n1 = Math.floor(Math.random() * 90) + 20;
        const n2 = Math.floor(Math.random() * (n1 - 10)) + 5;
        return { text: `${n1} - ${n2}`, answer: n1 - n2, explanation: `Subtraction: ${n1} - ${n2} = ${n1 - n2}` };
      } else if (op === '×') {
        const n1 = Math.floor(Math.random() * 14) + 3;
        const n2 = Math.floor(Math.random() * 11) + 3;
        return { text: `${n1} × ${n2}`, answer: n1 * n2, explanation: `Multiplication: ${n1} × ${n2} = ${n1 * n2}` };
      } else {
        // Clean integer division
        const divisor = Math.floor(Math.random() * 11) + 2;
        const quotient = Math.floor(Math.random() * 12) + 2;
        const dividend = divisor * quotient;
        return { text: `${dividend} ÷ ${divisor}`, answer: quotient, explanation: `Clean division: ${dividend} ÷ ${divisor} = ${quotient}` };
      }
    }

    case 'hard': {
      // Multi-operation expressions requiring mental sequencing (A * B + C, A + B - C)
      const patterns = ['mult_add', 'mult_sub', 'add_sub_three', 'div_add'];
      const pat = patterns[Math.floor(Math.random() * patterns.length)];

      if (pat === 'mult_add') {
        const a = Math.floor(Math.random() * 12) + 3;
        const b = Math.floor(Math.random() * 9) + 2;
        const c = Math.floor(Math.random() * 30) + 5;
        return { text: `${a} × ${b} + ${c}`, answer: a * b + c, explanation: `Sequencing: (${a} × ${b}) + ${c} = ${a * b} + ${c} = ${a * b + c}` };
      } else if (pat === 'mult_sub') {
        const a = Math.floor(Math.random() * 12) + 3;
        const b = Math.floor(Math.random() * 9) + 2;
        const prod = a * b;
        const c = Math.floor(Math.random() * (prod - 2)) + 1;
        return { text: `${a} × ${b} - ${c}`, answer: prod - c, explanation: `Sequencing: (${a} × ${b}) - ${c} = ${prod} - ${c} = ${prod - c}` };
      } else if (pat === 'add_sub_three') {
        const a = Math.floor(Math.random() * 80) + 20;
        const b = Math.floor(Math.random() * 50) + 10;
        const c = Math.floor(Math.random() * Math.min(35, a + b - 6)) + 5; // keep the answer positive (a + b is at least 30)
        return { text: `${a} + ${b} - ${c}`, answer: a + b - c, explanation: `Sequencing: (${a} + ${b}) - ${c} = ${a + b} - ${c} = ${a + b - c}` };
      } else {
        const divisor = Math.floor(Math.random() * 10) + 2;
        const quotient = Math.floor(Math.random() * 15) + 3;
        const dividend = divisor * quotient;
        const addVal = Math.floor(Math.random() * 25) + 5;
        return { text: `${dividend} ÷ ${divisor} + ${addVal}`, answer: quotient + addVal, explanation: `Sequencing: (${dividend} ÷ ${divisor}) + ${addVal} = ${quotient} + ${addVal} = ${quotient + addVal}` };
      }
    }

    case 'expert': {
      // 100% Mathematical Fluency & Mental Calculation Shortcut Families
      const families = ['shortcut_11', 'shortcut_25', 'square_5', 'diff_squares', 'multiply_99', 'pct_shortcut', 'shortcut_5', 'shortcut_50', 'shortcut_9'];
      const fam = families[Math.floor(Math.random() * families.length)];

      if (fam === 'shortcut_11') {
        const n = Math.floor(Math.random() * 75) + 14; // e.g. 34 * 11 = 374
        return { text: `${n} × 11`, answer: n * 11, isShortcut: true, explanation: `Shortcut (N × 11): ${n} × 10 + ${n} = ${n * 10} + ${n} = ${n * 11}` };
      } else if (fam === 'shortcut_25') {
        const factor = Math.floor(Math.random() * 14) + 3;
        const n = factor * 4; // e.g. 16 * 25 = 400
        return { text: `${n} × 25`, answer: n * 25, isShortcut: true, explanation: `Shortcut (N × 25): (${n} ÷ 4) × 100 = ${factor} × 100 = ${n * 25}` };
      } else if (fam === 'square_5') {
        const base = (Math.floor(Math.random() * 19) + 1) * 10 + 5; // 15 to 195
        const tens = Math.floor(base / 10);
        return { text: `${base}²`, answer: base * base, isShortcut: true, explanation: `Shortcut (N² ending in 5): (${tens} × ${tens + 1})_25 = ${tens * (tens + 1)}25 = ${base * base}` };
      } else if (fam === 'diff_squares') {
        const mid = (Math.floor(Math.random() * 18) + 2) * 5; // 10 to 95
        const d = Math.floor(Math.random() * 4) + 1;
        const n1 = mid - d;
        const n2 = mid + d;
        return { text: `${n1} × ${n2}`, answer: mid * mid - d * d, isShortcut: true, explanation: `Difference of squares: (${mid} − ${d}) × (${mid} + ${d}) = ${mid}² − ${d}² = ${mid * mid} − ${d * d} = ${mid * mid - d * d}` };
      } else if (fam === 'multiply_99') {
        const n = Math.floor(Math.random() * 40) + 12; // e.g. 24 * 99 = 2400 - 24 = 2376
        return { text: `${n} × 99`, answer: n * 99, isShortcut: true, explanation: `Shortcut (N × 99): ${n} × 100 - ${n} = ${n * 100} - ${n} = ${n * 99}` };
      } else if (fam === 'shortcut_5') {
        const n = Math.floor(Math.random() * 180) + 14;
        return { text: `${n} × 5`, answer: n * 5, isShortcut: true, explanation: `Shortcut (N × 5): half of ${n} × 10 = ${n * 10} ÷ 2 = ${n * 5}` };
      } else if (fam === 'shortcut_50') {
        const n = (Math.floor(Math.random() * 60) + 7) * 2;
        return { text: `${n} × 50`, answer: n * 50, isShortcut: true, explanation: `Shortcut (N × 50): half of ${n} × 100 = ${n / 2} × 100 = ${n * 50}` };
      } else if (fam === 'shortcut_9') {
        const n = Math.floor(Math.random() * 85) + 13;
        return { text: `${n} × 9`, answer: n * 9, isShortcut: true, explanation: `Shortcut (N × 9): ${n} × 10 − ${n} = ${n * 10} − ${n} = ${n * 9}` };
      } else {
        const pct = [5, 15, 25, 75, 125][Math.floor(Math.random() * 5)];
        const step = pct === 5 ? 20 : pct === 15 ? 20 : 4;
        const base = (Math.floor(Math.random() * 40) + 2) * step;
        const ans = (pct / 100) * base;
        return { text: `${pct}% of ${base}`, answer: ans, isShortcut: true, explanation: `Percentage Benchmark: ${pct}% of ${base} = (${pct}/100) × ${base} = ${ans}` };
      }
    }
  }
}

import { NumberSenseQuestion } from '../types/mind';

/**
 * Procedural Question Generator for Number Sense
 * Solvable efficiently through estimation, comparison, proportional reasoning, magnitude recognition, or numerical structure.
 * Multi-step paper arithmetic is BANNED.
 */
export function generateNumberSenseQuestion(difficulty: MindDifficulty, _qIndex: number): NumberSenseQuestion {
  // Randomized judgment questions: see utils/mind/numberGenerators.ts
  return generateNumberSense(difficulty);
}

import { PatternQuestion } from '../types/mind';

/**
 * Rule-First Procedural Question Generator for Pattern Challenge
 * Rule Family -> Parameters -> Deterministic Sequence -> Target Answer -> Plausible Distractors -> Validate -> Render
 */
export function generatePatternQuestion(difficulty: MindDifficulty, _qIndex: number): PatternQuestion {
  // Randomized sequence rules: see utils/mind/numberGenerators.ts
  return generatePattern(difficulty);
}

import { LogicQuestion } from '../types/mind';

/**
 * Procedural Question Generator for Logic Challenge
 * Formally valid inference templates with truth models. Banned fallacies (affirming consequent, converse fallacies).
 */
export function generateLogicQuestion(difficulty: MindDifficulty, _qIndex: number): LogicQuestion {
  // Model-checked generator: see utils/mind/logicGenerator.ts
  return generateLogic(difficulty);
}

import { ProbabilityQuestion } from '../types/mind';

/**
 * Procedural Question Generator for Probability Challenge
 * Mathematical evaluation pipeline: EV risk comparisons, exact Bayes base-rate derivation, complement rule.
 */
export function generateProbabilityQuestion(difficulty: MindDifficulty, _qIndex: number): ProbabilityQuestion {
  // Randomized, exactly computed questions: see utils/mind/probabilityGenerator.ts
  return generateProbability(difficulty);
}

import { FocusQuestion } from '../types/mind';

const COLOR_PALETTE = [
  { name: 'RED', hex: '#EF4444' },
  { name: 'BLUE', hex: '#3B82F6' },
  { name: 'GREEN', hex: '#10B981' },
  { name: 'YELLOW', hex: '#F59E0B' },
  { name: 'PURPLE', hex: '#8B5CF6' },
];

const SHAPES: ('circle' | 'square' | 'triangle')[] = ['circle', 'square', 'triangle'];

type PaletteColor = { name: string; hex: string };

/**
 * Four answer options: the correct color, the color that would be the tempting wrong answer (the one the instruction
 * tells the player to ignore), and random others. Without this the tempting color was missing from about a quarter of
 * the trials, so those trials had no Stroop interference at all.
 */
function colorOptions(target: PaletteColor, tempting: PaletteColor): { text: string; hex: string }[] {
  const others = COLOR_PALETTE.filter((c) => c.name !== target.name && c.name !== tempting.name);
  const filler = shuffle(others).slice(0, 2);
  return shuffle([target, tempting, ...filler].map((c) => ({ text: c.name, hex: c.hex })));
}

/**
 * Procedural Question Generator for Focus Challenge
 * Attention control, reaction speed, Stroop interference, and dynamic 3-way rule switching.
 */
export function generateFocusQuestion(
  difficulty: MindDifficulty,
  _qIndex: number
): FocusQuestion {
  let attempt = 0;
  while (attempt < 50) {
    attempt++;
    const q = createCandidateFocusQuestion(difficulty);
    if (isValidFocusQuestion(q)) {
      return q;
    }
  }

  // Fallback safe default
  return {
    instructionText: 'TAP THE GREEN BUTTON',
    wordText: 'GREEN',
    colorHex: '#10B981',
    options: [
      { text: 'RED', hex: '#EF4444' },
      { text: 'BLUE', hex: '#3B82F6' },
      { text: 'GREEN', hex: '#10B981' },
      { text: 'YELLOW', hex: '#F59E0B' },
    ],
    correctIndex: 2,
    family: 'target_id_easy',
  };
}

function isValidFocusQuestion(q: FocusQuestion): boolean {
  if (!q.instructionText || !q.wordText || !q.options || q.options.length !== 4) return false;
  if (q.correctIndex < 0 || q.correctIndex >= 4) return false;
  return true;
}

function createCandidateFocusQuestion(difficulty: MindDifficulty): FocusQuestion {
  switch (difficulty) {
    case 'easy': {
      // Easy: Target Identification + Reaction (No conflict, matching text & color)
      const targetColor = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
      const instructionText = `TAP THE ${targetColor.name} BUTTON`;
      const wordText = targetColor.name;
      const colorHex = targetColor.hex;

      const otherColors = COLOR_PALETTE.filter((c) => c.name !== targetColor.name).slice(0, 3);
      const options = shuffle([
        { text: targetColor.name, hex: targetColor.hex },
        ...otherColors.map((c) => ({ text: c.name, hex: c.hex })),
      ]);

      const correctIndex = options.findIndex((o) => o.text === targetColor.name);

      return {
        instructionText,
        wordText,
        colorHex,
        options,
        correctIndex,
        family: 'target_id_easy',
        explanation: `Target Identification: Instruction specifies "${instructionText}" → select ${wordText}.`,
      };
    }

    case 'medium': {
      // Medium: Classical Stroop Test (Instruction: TAP INK COLOR)
      const wordObj = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
      const inkObj = COLOR_PALETTE.filter((c) => c.name !== wordObj.name)[Math.floor(Math.random() * 4)];

      const instructionText = 'TAP THE INK COLOR (IGNORE WORD)';
      const wordText = wordObj.name;
      const colorHex = inkObj.hex;

      const options = colorOptions(inkObj, wordObj);

      const correctIndex = options.findIndex((o) => o.text === inkObj.name);

      return {
        instructionText,
        wordText,
        colorHex,
        options,
        correctIndex,
        family: 'stroop_medium',
        explanation: `Classical Stroop Test: Instruction requires selecting INK COLOR (${inkObj.name}), ignoring printed text ("${wordObj.name}").`,
      };
    }

    case 'hard': {
      // Hard: Reverse Stroop / Alternating Instruction (TAP INK COLOR vs TAP WORD MEANING)
      const isInkRule = Math.random() > 0.5;
      const wordObj = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
      const inkObj = COLOR_PALETTE.filter((c) => c.name !== wordObj.name)[Math.floor(Math.random() * 4)];

      const instructionText = isInkRule ? 'TAP THE INK COLOR' : 'TAP THE WORD MEANING';
      const targetName = isInkRule ? inkObj.name : wordObj.name;

      const options = isInkRule ? colorOptions(inkObj, wordObj) : colorOptions(wordObj, inkObj);

      const correctIndex = options.findIndex((o) => o.text === targetName);

      return {
        instructionText,
        wordText: wordObj.name,
        colorHex: inkObj.hex,
        options,
        correctIndex,
        family: 'rule_inversion_hard',
        explanation: `Reverse Stroop / Rule Switching: Active rule is "${instructionText}" → select ${targetName}.`,
      };
    }

    case 'expert': {
      // Expert: 3-Way Rule Switching (WORD vs INK vs SHAPE)
      const ruleType = ['WORD', 'INK', 'SHAPE'][Math.floor(Math.random() * 3)] as 'WORD' | 'INK' | 'SHAPE';
      const wordObj = COLOR_PALETTE[Math.floor(Math.random() * COLOR_PALETTE.length)];
      const inkObj = COLOR_PALETTE.filter((c) => c.name !== wordObj.name)[Math.floor(Math.random() * 4)];
      const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];

      let instructionText = 'TAP THE WORD MEANING';
      let targetText = wordObj.name;
      let targetHex = wordObj.hex;

      if (ruleType === 'INK') {
        instructionText = 'TAP THE INK COLOR';
        targetText = inkObj.name;
        targetHex = inkObj.hex;
      } else if (ruleType === 'SHAPE') {
        instructionText = `TAP THE SHAPE (${shape.toUpperCase()})`;
        targetText = shape.toUpperCase();
        targetHex = '#6366F1';
      }

      // Colors as answers for the WORD and INK rules (the tempting wrong answer is always among them); for the SHAPE rule
      // the three shapes plus the word's color as the tempting extra. (A literal 'COLOR-3' placeholder used to appear as
      // an option whenever the target shape was one of the fixed three.)
      const SHAPE_HEX: Record<string, string> = { CIRCLE: '#3B82F6', SQUARE: '#10B981', TRIANGLE: '#EF4444' };
      const options =
        ruleType === 'WORD'
          ? colorOptions(wordObj, inkObj)
          : ruleType === 'INK'
          ? colorOptions(inkObj, wordObj)
          : shuffle([
              ...SHAPES.map((sh) => ({ text: sh.toUpperCase(), hex: SHAPE_HEX[sh.toUpperCase()] })),
              { text: wordObj.name, hex: wordObj.hex },
            ]);
      const correctIndex = options.findIndex((o) => o.text === targetText);

      return {
        instructionText,
        wordText: wordObj.name,
        colorHex: inkObj.hex,
        shape,
        options,
        correctIndex,
        family: '3way_switching_expert',
        explanation: `Dynamic 3-Way Rule Switching: Active rule is "${instructionText}" → select ${targetText}.`,
      };
    }
  }
}
