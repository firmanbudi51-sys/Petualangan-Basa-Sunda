import type {LevelStat, PlayerProgress, RankEntry} from '../types/game';

const STORAGE_KEY = 'petualangan_basa_sunda_v2';
export const REQUIRED_TOKEN = 'YuDiajarSunda';
export const AUTHOR_NAME = 'Firman_Setya';
export const CERTIFICATE_MIN_SCORE = 60; // Strict: score > 60 required to download certificate

export const DEFAULT_PROGRESS: PlayerProgress = {
  unlockedLevel: 1,
  totalXp: 0,
  levelStats: {},
  muted: false,
  musicEnabled: true,
  speechSpeed: 'normal',
  session: null,
  rankings: [],
  lastQuestionCycle: 0,
};

export function getRankTitle(averageScore: number): string {
  if (averageScore >= 95) return 'Maestro Basa Sunda';
  if (averageScore >= 80) return 'Panjaga Basa';
  if (averageScore > 60) return 'Wanoja/Jajaka Basa';
  if (averageScore >= 40) return 'Diajar Sunda';
  return 'Pamula';
}

export function computeOverallScores(levelStats: Record<number, LevelStat>) {
  const levels = [1, 2, 3, 4, 5];
  const totalScore = levels.reduce((sum, lvl) => sum + (levelStats[lvl]?.bestScorePercent ?? 0), 0);
  const averageScore = Math.round(totalScore / 5);
  const completedLevels = levels.filter((lvl) => Boolean(levelStats[lvl]?.completed)).length;
  const attemptedLevels = levels.filter((lvl) => (levelStats[lvl]?.attempts ?? 0) > 0).length;
  const rankTitle = getRankTitle(averageScore);
  return {totalScore, averageScore, completedLevels, attemptedLevels, rankTitle};
}

export function upsertRanking(
  rankings: RankEntry[],
  fullName: string,
  levelStats: Record<number, LevelStat>,
): RankEntry[] {
  const cleanName = fullName.trim();
  if (!cleanName) return rankings;

  const {totalScore, averageScore, completedLevels, rankTitle} = computeOverallScores(levelStats);
  const now = Date.now();
  const idKey = cleanName.toLowerCase();

  const existingIdx = rankings.findIndex((r) => r.id === idKey);
  const updatedEntry: RankEntry = {
    id: idKey,
    fullName: cleanName,
    totalScore:
      existingIdx >= 0 ? Math.max(rankings[existingIdx].totalScore, totalScore) : totalScore,
    averageScore:
      existingIdx >= 0 ? Math.max(rankings[existingIdx].averageScore, averageScore) : averageScore,
    completedLevels:
      existingIdx >= 0
        ? Math.max(rankings[existingIdx].completedLevels, completedLevels)
        : completedLevels,
    rankTitle,
    updatedAt: now,
  };

  updatedEntry.rankTitle = getRankTitle(updatedEntry.averageScore);

  const next =
    existingIdx >= 0
      ? rankings.map((r, idx) => (idx === existingIdx ? updatedEntry : r))
      : [...rankings, updatedEntry];

  return next.sort((a, b) => {
    if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
    if (b.completedLevels !== a.completedLevels) return b.completedLevels - a.completedLevels;
    return b.updatedAt - a.updatedAt;
  });
}

export function loadProgress(): PlayerProgress {
  if (typeof window === 'undefined') return {...DEFAULT_PROGRESS};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {...DEFAULT_PROGRESS};
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      unlockedLevel:
        typeof parsed.unlockedLevel === 'number' && parsed.unlockedLevel >= 1
          ? Math.min(5, Math.floor(parsed.unlockedLevel))
          : 1,
      totalXp: typeof parsed.totalXp === 'number' && parsed.totalXp >= 0 ? parsed.totalXp : 0,
      levelStats:
        parsed.levelStats && typeof parsed.levelStats === 'object' ? parsed.levelStats : {},
      muted: Boolean(parsed.muted),
      musicEnabled: parsed.musicEnabled !== undefined ? Boolean(parsed.musicEnabled) : true,
      speechSpeed: parsed.speechSpeed === 'slow' ? 'slow' : 'normal',
      session:
        parsed.session &&
        typeof parsed.session.fullName === 'string' &&
        parsed.session.tokenVerified
          ? parsed.session
          : null,
      rankings: Array.isArray(parsed.rankings) ? parsed.rankings : [],
      lastQuestionCycle:
        typeof parsed.lastQuestionCycle === 'number' ? parsed.lastQuestionCycle : 0,
    };
  } catch {
    return {...DEFAULT_PROGRESS};
  }
}

export function saveProgress(progress: PlayerProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Abaikan error penyimpanan
  }
}

export function resetProgressKeepRankings(existingRankings: RankEntry[]): PlayerProgress {
  const fresh: PlayerProgress = {
    ...DEFAULT_PROGRESS,
    rankings: existingRankings,
  };
  saveProgress(fresh);
  return fresh;
}

export function resetAllData(): PlayerProgress {
  const fresh: PlayerProgress = {...DEFAULT_PROGRESS};
  saveProgress(fresh);
  return fresh;
}
