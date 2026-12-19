import React, {useState} from 'react';
import {
  Lock,
  Star,
  Volume2,
  VolumeX,
  BookOpen,
  ArrowLeft,
  Play,
  Check,
  Music,
  RotateCcw,
  Award,
  RefreshCw,
} from 'lucide-react';
import {GAME_ASSETS} from '../data/assets';
import {AUTHOR_NAME, computeOverallScores} from '../utils/storage';
import {SundaneseBrandMark} from './SundaneseBrandMark';
import {sfxClick} from '../audio/sundaneseAudio';
import type {LevelData, PlayerProgress} from '../types/game';

interface LevelMapProps {
  levels: LevelData[];
  progress: PlayerProgress;
  editionName: string;
  nextUpdateLabel: string;
  selectedLevel: number;
  onSelectLevel: (level: number) => void;
  onPlayLevel: (level: number) => void;
  onBackTitle: () => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenReference: () => void;
  onOpenAssessment: (tab?: 'asesmen' | 'peringkat' | 'sertifikat') => void;
  onResetScores: () => void;
  onChangePlayer: () => void;
  onCheckFreshQuestions: () => void;
}

export const LevelMap: React.FC<LevelMapProps> = ({
  levels,
  progress,
  editionName,
  nextUpdateLabel,
  selectedLevel,
  onSelectLevel,
  onPlayLevel,
  onBackTitle,
  onToggleMute,
  onToggleMusic,
  onOpenReference,
  onOpenAssessment,
  onResetScores,
  onChangePlayer,
  onCheckFreshQuestions,
}) => {
  const [mapImgFailed, setMapImgFailed] = useState(false);
  const [resetMenuOpen, setResetMenuOpen] = useState(false);

  const {totalScore, averageScore, completedLevels, rankTitle} = computeOverallScores(
    progress.levelStats,
  );

  const activeLevelData = levels.find((l) => l.level === selectedLevel) ?? levels[0];
  const activeStat = progress.levelStats[activeLevelData.level];
  const isActiveUnlocked = activeLevelData.level <= progress.unlockedLevel;

  const buildSegmentPath = (from: {x: number; y: number}, to: {x: number; y: number}) => {
    const midX = (from.x + to.x) / 2;
    const midY = (from.y + to.y) / 2 - 4;
    return `M ${from.x} ${from.y} Q ${midX} ${midY} ${to.x} ${to.y}`;
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#16241D]">
      {/* Compact Top HUD bar with Reset at top-right */}
      <header className="sticky top-0 z-30 border-b border-[#DED8CB] bg-[#FFFFFF]/95 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => {
                sfxClick();
                onBackTitle();
              }}
              aria-label="Kembali ke layar judul"
              className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-[#DED8CB] bg-[#F7F5F0] text-[#16241D] hover:bg-[#EFEAE0] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <SundaneseBrandMark className="hidden h-8 w-8 shrink-0 sm:block" />
            <div className="min-w-0">
              <div className="font-display text-base font-bold leading-tight text-[#143D2B] truncate sm:text-lg">
                {progress.session?.fullName ?? 'Peta Petualangan'}
              </div>
              <div className="text-[11px] font-medium text-[#54645B] truncate tabular-nums">
                {rankTitle} · {averageScore}/100 ({totalScore}/500 poin)
              </div>
            </div>
          </div>

          <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                sfxClick();
                onOpenAssessment('asesmen');
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#D4A024]/60 bg-[#F5E6BF]/45 px-2.5 py-1.5 text-xs font-semibold text-[#143D2B] hover:bg-[#F5E6BF] whitespace-nowrap shrink-0 cursor-pointer sm:px-3"
            >
              <Award className="h-4 w-4 text-[#B8841E]" />
              <span className="hidden md:inline">Asesmen & Sertifikat</span>
              <span className="md:hidden">Asesmen</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sfxClick();
                onOpenReference();
              }}
              aria-label="Buka kamus dan panduan"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DED8CB] bg-[#F7F5F0] px-2.5 py-1.5 text-xs font-semibold text-[#143D2B] hover:bg-[#EFEAE0] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpen className="h-4 w-4 text-[#B8841E]" />
              <span className="hidden lg:inline">Kamus</span>
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              title={
                progress.musicEnabled ? 'Matikan musik kecapi suling' : 'Putar musik kecapi suling'
              }
              aria-label={
                progress.musicEnabled ? 'Matikan musik kecapi suling' : 'Putar musik kecapi suling'
              }
              className={`inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                progress.musicEnabled && !progress.muted
                  ? 'border-[#174530] bg-[#174530] text-[#F5E6BF]'
                  : 'border-[#DED8CB] bg-[#F7F5F0] text-[#6B7A72]'
              }`}
            >
              <Music className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={progress.muted ? 'Nyalakan suara' : 'Bisukan suara'}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#DED8CB] bg-[#F7F5F0] text-[#16241D] hover:bg-[#EFEAE0] cursor-pointer"
            >
              {progress.muted ? (
                <VolumeX className="h-4 w-4 text-[#6B7A72]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#174530]" />
              )}
            </button>

            {/* Explicit Reset Button at Top-Right */}
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setResetMenuOpen((prev) => !prev);
              }}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-[#DFC2C2] bg-[#FDF2F2] px-2.5 py-1.5 text-xs font-semibold text-[#991B1B] hover:bg-[#FAE2E2] whitespace-nowrap shrink-0 cursor-pointer sm:px-3"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>

            {resetMenuOpen && (
              <div className="absolute right-0 top-12 z-40 w-64 rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-4 shadow-xl animate-pop">
                <div className="text-sm font-bold text-[#143D2B]">Atur Ulang Permainan</div>
                <p className="mt-1 text-xs leading-relaxed text-[#54645B]">
                  Pilih reset skor level atau ganti nama peserta & token.
                </p>
                <div className="mt-3 flex flex-col gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setResetMenuOpen(false);
                      onResetScores();
                    }}
                    className="min-h-[38px] w-full rounded-lg bg-[#B91C1C] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
                  >
                    Reset Skor & Progres Level
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setResetMenuOpen(false);
                      onChangePlayer();
                    }}
                    className="min-h-[38px] w-full rounded-lg border border-[#DED8CB] bg-[#F7F5F0] px-3 py-1.5 text-xs font-semibold text-[#143D2B] hover:bg-[#EFEAE0] cursor-pointer"
                  >
                    Ganti Peserta / Input Token
                  </button>
                  <button
                    type="button"
                    onClick={() => setResetMenuOpen(false)}
                    className="min-h-[34px] w-full rounded-lg text-xs font-medium text-[#54645B] hover:bg-[#F7F5F0] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-5 px-4 py-5 sm:px-6">
        {/* 3-Day Automatic Question Edition Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E3DDD0] pb-3 text-xs text-[#4B5C53]">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-semibold text-[#174530]">Bank Soal Aktif: {editionName}</span>
            <span aria-hidden="true">·</span>
            <span>Update otomatis setiap 3 hari ({nextUpdateLabel})</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">Lulus {completedLevels}/5 level</span>
          </div>

          <button
            type="button"
            onClick={() => {
              sfxClick();
              onCheckFreshQuestions();
            }}
            className="inline-flex items-center gap-1 font-semibold text-[#8A6112] hover:underline cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Cek Soal Baru</span>
          </button>
        </div>

        {/* Desktop Interactive Illustrated Map */}
        <section
          className="relative hidden aspect-[16/9] w-full overflow-hidden rounded-2xl border border-[#D4CCB8] bg-[#E3DEC9] shadow-md md:block"
          aria-label="Peta 5 level Petualangan Basa Sunda"
        >
          {!mapImgFailed ? (
            <img
              src={GAME_ASSETS.levelMap}
              alt="Ilustrasi peta lembah pegunungan Priangan dengan jalan setapak"
              referrerPolicy="no-referrer"
              onError={() => setMapImgFailed(true)}
              className="absolute inset-0 h-full w-full object-cover"
            />
          ) : (
            <div
              className="absolute inset-0 bg-gradient-to-b from-[#DCE6D6] via-[#E8E2C8] to-[#D2DEC8]"
              aria-hidden="true"
            />
          )}

          <div
            className="pointer-events-none absolute inset-0 bg-[#143D2B]/[0.06]"
            aria-hidden="true"
          />

          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 h-full w-full"
            aria-hidden="true"
          >
            {levels.slice(0, -1).map((lvl, idx) => {
              const next = levels[idx + 1];
              const unlockedEdge = next.level <= progress.unlockedLevel;
              const d = buildSegmentPath(lvl.mapPosition, next.mapPosition);
              return (
                <path
                  key={`${lvl.level}-${next.level}`}
                  d={d}
                  fill="none"
                  stroke={unlockedEdge ? '#B8841E' : '#536257'}
                  strokeWidth={unlockedEdge ? 0.9 : 0.65}
                  strokeDasharray={unlockedEdge ? 'none' : '1.6 1.6'}
                  strokeLinecap="round"
                  strokeOpacity={unlockedEdge ? 0.95 : 0.55}
                />
              );
            })}
          </svg>

          {levels.map((lvl) => {
            const stat = progress.levelStats[lvl.level];
            const isUnlocked = lvl.level <= progress.unlockedLevel;
            const isSelected = lvl.level === selectedLevel;
            const isCurrentNext =
              isUnlocked && !stat?.completed && lvl.level === progress.unlockedLevel;

            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  sfxClick();
                  onSelectLevel(lvl.level);
                }}
                style={{
                  left: `${lvl.mapPosition.x}%`,
                  top: `${lvl.mapPosition.y}%`,
                }}
                aria-label={`Level ${lvl.level}: ${lvl.title}`}
                className="group absolute -translate-x-1/2 -translate-y-1/2 focus:outline-none cursor-pointer"
              >
                {isCurrentNext && (
                  <span
                    className="pointer-events-none absolute inset-0 m-auto h-16 w-16 rounded-full bg-[#D4A024] animate-halo"
                    aria-hidden="true"
                  />
                )}

                <div className="relative flex flex-col items-center">
                  <div
                    className={`flex h-14 w-14 items-center justify-center rounded-full border-[3px] shadow-md transition-transform duration-150 group-hover:scale-105 ${
                      !isUnlocked
                        ? 'border-[#8D968E] bg-[#ECE8DD] text-[#5B655D]'
                        : stat?.completed
                          ? isSelected
                            ? 'border-[#FBF9F2] bg-[#174530] text-[#E7C266] scale-110'
                            : 'border-[#E7C266] bg-[#174530] text-[#FBF9F2]'
                          : isSelected
                            ? 'border-[#143D2B] bg-[#D4A024] text-[#10251A] scale-110'
                            : 'border-[#FBF9F2] bg-[#D4A024] text-[#10251A]'
                    }`}
                  >
                    {!isUnlocked ? (
                      <Lock className="h-5 w-5" />
                    ) : stat?.completed ? (
                      <Check className="h-6 w-6 stroke-[2.75]" />
                    ) : (
                      <span className="font-display text-xl font-bold tabular-nums">
                        {lvl.level}
                      </span>
                    )}
                  </div>

                  <div
                    className={`mt-2 rounded-lg border px-2.5 py-1 text-center shadow-sm transition-colors ${
                      isSelected
                        ? 'border-[#143D2B] bg-[#143D2B] text-[#FBF9F2]'
                        : 'border-[#D4CCB8] bg-[#FFFFFF]/95 text-[#16241D]'
                    }`}
                  >
                    <div className="text-xs font-bold whitespace-nowrap">{lvl.title}</div>
                    {isUnlocked ? (
                      <div className="mt-0.5 flex items-center justify-center gap-1 text-[10px] tabular-nums">
                        <span
                          className={
                            isSelected ? 'text-[#E7C266] font-semibold' : 'text-[#54645B] font-semibold'
                          }
                        >
                          {stat ? `${stat.bestScorePercent}/100` : '0/100'}
                        </span>
                        <Star
                          className={`h-2.5 w-2.5 ${
                            stat && stat.stars > 0
                              ? 'fill-[#E7C266] text-[#E7C266]'
                              : 'text-[#C8C0B2]'
                          }`}
                        />
                      </div>
                    ) : (
                      <div className="text-[10px] text-[#6B756D]">Terkunci</div>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Mobile Stacked Level List */}
        <section className="grid grid-cols-1 gap-3 md:hidden" aria-label="Daftar 5 level">
          {levels.map((lvl) => {
            const stat = progress.levelStats[lvl.level];
            const isUnlocked = lvl.level <= progress.unlockedLevel;
            const isSelected = lvl.level === selectedLevel;

            return (
              <button
                key={lvl.level}
                type="button"
                onClick={() => {
                  sfxClick();
                  onSelectLevel(lvl.level);
                }}
                className={`flex min-h-[72px] w-full items-center gap-4 rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                  isSelected
                    ? 'border-[#143D2B] bg-[#143D2B] text-[#FBF9F2]'
                    : isUnlocked
                      ? 'border-[#DED8CB] bg-[#FFFFFF] text-[#16241D]'
                      : 'border-[#E2DDD3] bg-[#EFECE5] text-[#626C65]'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 font-display text-lg font-bold ${
                    !isUnlocked
                      ? 'border-[#B4B0A5] bg-[#E2DDD3] text-[#626C65]'
                      : stat?.completed
                        ? 'border-[#E7C266] bg-[#174530] text-[#E7C266]'
                        : 'border-[#143D2B] bg-[#D4A024] text-[#10251A]'
                  }`}
                >
                  {!isUnlocked ? <Lock className="h-4 w-4" /> : lvl.level}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-lg font-bold truncate">{lvl.title}</span>
                    {isUnlocked && (
                      <span
                        className={`text-xs font-bold tabular-nums shrink-0 ${
                          isSelected ? 'text-[#E7C266]' : 'text-[#174530]'
                        }`}
                      >
                        {stat ? `${stat.bestScorePercent}/100` : '0/100'}
                      </span>
                    )}
                  </div>
                  <div
                    className={`mt-0.5 text-xs truncate ${
                      isSelected ? 'text-[#E3DDCD]' : 'text-[#54645B]'
                    }`}
                  >
                    {isUnlocked
                      ? `${lvl.subtitle} · ${lvl.questions.length} soal · 30 detik/soal`
                      : `Lulus Level ${lvl.level - 1} (≥80) untuk membuka`}
                  </div>
                </div>
              </button>
            );
          })}
        </section>

        {/* Active Level Launch Bar */}
        <section className="flex flex-col justify-between gap-5 rounded-2xl border border-[#DED8CB] bg-[#FFFFFF] p-6 shadow-sm sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#54645B]">
              <span className="font-semibold text-[#174530]">Level {activeLevelData.level}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{activeLevelData.questions.length} misi</span>
              <span aria-hidden="true">·</span>
              <span>30 detik/soal</span>
              <span aria-hidden="true">·</span>
              <span>3 Petunjuk</span>
              {activeStat && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#15803D] tabular-nums">
                    Terbaik: {activeStat.bestScorePercent}/100 poin
                  </span>
                </>
              )}
            </div>

            <h2 className="font-display text-2xl font-bold text-[#143D2B] sm:text-3xl">
              {activeLevelData.title}
            </h2>

            <p className="max-w-2xl text-sm leading-relaxed text-[#3E4F46]">
              {activeLevelData.description}
            </p>
          </div>

          <div className="flex shrink-0 items-center sm:pl-4">
            {isActiveUnlocked ? (
              <button
                type="button"
                onClick={() => {
                  sfxClick();
                  onPlayLevel(activeLevelData.level);
                }}
                className="inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4A024] px-7 py-3 text-base font-semibold text-[#10251A] shadow-sm transition-all duration-150 hover:bg-[#E0AF35] active:scale-[0.98] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="h-4 w-4 fill-current" />
                <span>
                  {activeStat?.completed
                    ? `Ulangi Level ${activeLevelData.level}`
                    : `Mulai Level ${activeLevelData.level}`}
                </span>
              </button>
            ) : (
              <div className="inline-flex min-h-[50px] items-center gap-2 rounded-lg border border-[#DED8CB] bg-[#EFEAE0] px-5 py-3 text-sm font-medium text-[#5B655D]">
                <Lock className="h-4 w-4" />
                <span>Lulus Level {activeLevelData.level - 1} (≥80) dulu</span>
              </div>
            )}
          </div>
        </section>

        {/* Quiet Author & Rules Footer */}
        <footer className="flex flex-wrap items-center justify-between gap-2 pb-2 text-xs text-[#6B7A72]">
          <span>
            Skor maks 100/level · Sertifikat terbuka jika nilai akhir &gt; 60
          </span>
          <span className="font-semibold text-[#4B5C53]">Author: {AUTHOR_NAME}</span>
        </footer>
      </main>
    </div>
  );
};
