import { BaseEntityContent } from './base.ts';

export interface GameMechanicRule {
  phase: string; // e.g. "Stimulus Display", "Decision Window", "Feedback & Scoring"
  description: string;
  scoringImpact: string;
}

export interface GameControlMapping {
  action: string;
  keyOrGesture: string;
}

export interface SkillExercised {
  skillName: string; // e.g. "Inhibitory Control", "Mental Arithmetic", "Spatial Transformation"
  description: string; // Factual description of the task requirements
}

export interface GameBenchmarkTier {
  tierName: string; // e.g. "Novice", "Proficient", "Advanced"
  scoreThreshold: string;
  description: string;
}

export interface ScoringMethodology {
  formulaDescription: string;
  penalties: string;
  benchmarkTiers?: GameBenchmarkTier[];
}

export interface DifficultyProgression {
  stagesOrLevels: string;
  adaptationTrigger: string;
}

export interface GameplayTip {
  tipTitle: string;
  explanation: string;
}

export interface CognitiveGameContent extends BaseEntityContent {
  entityKind: 'game';
  contentType: 'cognitive_game';
  /** Primary objective of the game */
  gameObjective: string;
  /** Concrete interactive mechanics and trial lifecycle */
  mechanics: GameMechanicRule[];
  /** Supported input controls (keyboard keys, buttons, touches) */
  controls: GameControlMapping[];
  /** Session duration or rounds configuration */
  sessionStructure: string; // e.g. "60-second timed sprint" or "20 progressive trials"
  /** How difficulty scales during gameplay */
  difficultyProgression: DifficultyProgression;
  /** Scoring rules, points per correct action, and error penalties */
  scoringMethodology: ScoringMethodology;
  /** Defensible cognitive skills exercised by the task */
  skillsExercised: SkillExercised[];
  /** Factual historical or scientific background of the task paradigm */
  educationalBackground: string;
  /** Practical gameplay strategy tips */
  gameplayTips: GameplayTip[];
  /** Honest performance interpretation */
  performanceInterpretation?: string;
}
