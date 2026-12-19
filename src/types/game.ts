export type GameScreen = 'TITLE_MENU' | 'LEVEL_MAP' | 'PLAYING' | 'LEVEL_SUMMARY';

export type QuestionType =
  | 'multiple_choice'
  | 'dialog_npc'
  | 'sentence_builder'
  | 'reading'
  | 'pair_match';

export type SpeechSpeed = 'normal' | 'slow';

export type VowelKey = 'é' | 'e' | 'eu';

export interface MatchPair {
  id: string;
  left: string;
  right: string;
  leftAudio?: string;
  rightAudio?: string;
  isLeftSundaneseScript?: boolean;
  helper?: string;
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  category?: string;
  npc?: string;
  passage?: string;
  question: string;
  options?: string[];
  tokens?: string[];
  answer?: string;
  explanation: string;
  pairs?: MatchPair[];
  isFreshUpdate?: boolean;
}

export interface QuestionEnrichment {
  audioText?: string;
  audioLabel?: string;
  phoneticGuide?: string;
  hint: string;
  vowelCompare?: VowelKey[];
  npcKey?: 'guru' | 'teman' | 'warung' | 'tetangga' | 'toko';
  npcRegister?: string;
  sentenceSlots?: string[];
  passageAudio?: string;
  answerAudio?: string;
  accentScript?: string;
}

export interface LevelData {
  level: number;
  title: string;
  subtitle: string;
  description: string;
  focusLabel: string;
  passRuleText: string;
  mapPosition: {x: number; y: number};
  questions: QuizQuestion[];
}

export interface QuestionBankData {
  gameTitle: string;
  passingScorePercent: number;
  levels: LevelData[];
}

export interface LevelStat {
  bestScorePercent: number; // 0-100 (also serves as level points out of 100)
  bestCorrect: number;
  totalQuestions: number;
  stars: number;
  completed: boolean;
  attempts: number;
  bestStreak: number;
  lastPlayedAt?: number;
}

export interface PlayerSession {
  fullName: string;
  tokenVerified: boolean;
  verifiedAt: number;
}

export interface RankEntry {
  id: string;
  fullName: string;
  totalScore: number; // sum of best level scores (0-500)
  averageScore: number; // 0-100
  completedLevels: number;
  rankTitle: string;
  updatedAt: number;
}

export interface PlayerProgress {
  unlockedLevel: number;
  totalXp: number;
  levelStats: Record<number, LevelStat>;
  muted: boolean;
  musicEnabled: boolean;
  speechSpeed: SpeechSpeed;
  session: PlayerSession | null;
  rankings: RankEntry[];
  lastQuestionCycle: number;
}

export interface SessionSummary {
  level: number;
  correctCount: number;
  totalCount: number;
  score100: number; // 0-100, exactly 100 if all answers correct
  accuracyPercent: number;
  passed: boolean;
  stars: number;
  xpEarned: number;
  bestStreak: number;
  hintsUsed: number;
  timedOutCount: number;
  newlyUnlockedNext: boolean;
  remainingHearts: number;
  missedItems: Array<{
    question: string;
    correctAnswer: string;
    explanation: string;
    timedOut?: boolean;
  }>;
}
