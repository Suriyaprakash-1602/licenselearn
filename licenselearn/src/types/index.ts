export type ViewId =
  | 'dashboard'
  | 'level1'
  | 'level2'
  | 'level3'
  | 'level4'
  | 'progress'
  | 'achievements'
  | 'settings'
  | 'howto';

export type SignCategory = 'mandatory' | 'cautionary' | 'informatory';

export type QuestionCategory =
  | 'Traffic Signs'
  | 'Traffic Rules'
  | 'Road Markings'
  | 'Vehicle Safety'
  | 'Driving Responsibilities'
  | 'Legal Requirements'
  | 'Emergency Situations'
  | 'Practical Road Scenarios';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Advanced';

export type KnowledgeScope = 'General Road Safety' | 'MV Act / IRC:67' | 'State-Configurable';

export interface TrafficSign {
  id: string;
  name: string;
  category: SignCategory;
  shortDesc: string;
  meaning: string;
  ircCode?: string;
  actionTip: string;
}

export interface Question {
  id: string;
  text: string;
  signId?: string;
  options: string[];
  correctAnswer: number; // index into options
  explanation: string;
  difficulty: Difficulty;
  category: QuestionCategory;
  level: 1 | 2 | 3 | 4;
  type: 'mcq' | 'truefalse';
  topic?: string;
  scope: KnowledgeScope;
}

export interface RuleMatchPair {
  id: string;
  situation: string;
  rule: string;
  explanation: string;
}

export interface RuleMatchSet {
  id: string;
  title: string;
  pairs: RuleMatchPair[];
}

export interface MistakeHotspot {
  id: string;
  label: string;
  x: number; // percentage 0..100 in 600x340 viewBox
  y: number;
  width: number;
  height: number;
  isMistake: boolean;
  explanation: string;
}

export interface MistakeScene {
  id: string;
  title: string;
  prompt: string;
  sceneType:
    | 'wrong-side-overtake'
    | 'no-helmet-phone'
    | 'zebra-blocking'
    | 'red-light-jump'
    | 'school-zone-speed'
    | 'curve-no-horn-wrong-park'
    | 'ambulance-blocked'
    | 'railway-bypass';
  correctHotspotId: string;
  hotspots: MistakeHotspot[];
  ruleSummary: string;
  scope: KnowledgeScope;
}

export interface ScenarioDecision {
  id: string;
  label: string;
  description: string;
  isSafe: boolean;
  pointsDelta: number; // +50 safe, -15 unsafe (or partial 0/+20)
  animation: 'stop' | 'yield' | 'proceed' | 'pullover' | 'slow' | 'overtake-safe' | 'overtake-crash' | 'dip-beam' | 'park-safe' | 'park-bad' | 'hazard-wait' | 'jump-signal';
  feedbackTitle: string;
  feedbackText: string;
}

export interface CanvasObjectInfo {
  id: string;
  label: string;
  info: string;
  x: number; // logical canvas coords (800 x 440)
  y: number;
  r: number;
}

export interface SimulationScenario {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  type:
    | 'traffic-signal'
    | 'pedestrian-crossing'
    | 'emergency-vehicle'
    | 'overtaking'
    | 'railway-crossing'
    | 'school-zone'
    | 'rainy-road'
    | 'intersection'
    | 'night-driving'
    | 'parking';
  prompt: string;
  tip: string;
  signId?: string;
  inspectables: CanvasObjectInfo[];
  decisions: ScenarioDecision[];
  scope: KnowledgeScope;
}

export interface StatePreset {
  id: string;
  name: string;
  shortName: string;
  examQuestionsDefault: number;
  examDurationMinDefault: number;
  passPercentDefault: number;
  minAgeGearless: number;
  minAgeLMV: number;
  note: string;
}

export interface ExamConfig {
  numQuestions: number;
  durationMinutes: number;
  passPercent: number;
  stateId: string;
}

export interface ExamResultRecord {
  id: string;
  date: string;
  stateName: string;
  total: number;
  correct: number;
  incorrect: number;
  unanswered: number;
  percentage: number;
  passPercent: number;
  passed: boolean;
  timeConsumedSec: number;
  certificateId?: string;
}

export interface LevelProgress {
  completed: boolean;
  bestScore: number; // percentage 0..100
  attempts: number;
  bestXP: number;
  lastPlayed?: string;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: 'sign' | 'book' | 'shield' | 'star' | 'award' | 'trophy';
  color: string;
  criteriaText: string;
}

export interface SoundSettings {
  muted: boolean;
  volume: number; // 0..1
}

export type VehiclePreference = 'two-wheeler' | 'four-wheeler' | 'both';

export interface PlayerProgress {
  playerName: string;
  vehiclePreference: VehiclePreference;
  stateId: string;
  totalXP: number;
  totalPoints: number;
  questionsAttempted: number;
  correctAnswers: number;
  categoryStats: Record<string, { attempted: number; correct: number }>;
  levels: {
    1: LevelProgress;
    2: LevelProgress;
    3: LevelProgress;
    4: LevelProgress;
  };
  examHistory: ExamResultRecord[];
  bestExamScore: number;
  achievements: string[];
  perfectPracticeAchieved: boolean;
  sound: SoundSettings;
  examConfig: ExamConfig;
  unlockAllPreview: boolean;
  currentStreak: number;
  bestStreak: number;
}
