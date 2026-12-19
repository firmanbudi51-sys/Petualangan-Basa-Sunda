import React from 'react';
import {
  Star,
  ArrowRight,
  RotateCcw,
  Map,
  CheckCircle2,
  AlertCircle,
  Award,
  Clock,
} from 'lucide-react';
import {AUTHOR_NAME} from '../utils/storage';
import type {LevelData, SessionSummary} from '../types/game';

interface LevelSummaryProps {
  levelData: LevelData;
  summary: SessionSummary;
  rankTitle: string;
  hasNextLevel: boolean;
  onNextLevel: () => void;
  onRetry: () => void;
  onBackToMap: () => void;
  onOpenCertificate: () => void;
}

export const LevelSummary: React.FC<LevelSummaryProps> = ({
  levelData,
  summary,
  rankTitle,
  hasNextLevel,
  onNextLevel,
  onRetry,
  onBackToMap,
  onOpenCertificate,
}) => {
  const {
    passed,
    score100,
    correctCount,
    totalCount,
    stars,
    bestStreak,
    hintsUsed,
    timedOutCount,
    missedItems,
    newlyUnlockedNext,
  } = summary;

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F7F5F0] px-4 py-10 text-[#16241D]">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#DED8CB] bg-[#FFFFFF] shadow-lg animate-pop">
        {/* Top outcome band */}
        <div
          className={`px-6 py-8 text-center sm:px-10 ${
            passed ? 'bg-[#143D2B] text-[#FBF9F2]' : 'bg-[#EFEAE0] text-[#16241D]'
          }`}
        >
          <div className="mb-3 inline-flex items-center gap-2 text-sm font-medium">
            {passed ? (
              <>
                <CheckCircle2 className="h-5 w-5 text-[#E7C266]" />
                <span className="text-[#E7C266]">
                  Level {levelData.level} Lulus · Syarat 80 Poin Tercapai
                </span>
              </>
            ) : (
              <>
                <AlertCircle className="h-5 w-5 text-[#B45309]" />
                <span className="text-[#92400E]">
                  Belum Mencapai 80 Poin · Coba Lagi Yuk!
                </span>
              </>
            )}
          </div>

          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            {passed
              ? newlyUnlockedNext && hasNextLevel
                ? `Saé pisan! Level ${levelData.level + 1} Terbuka`
                : `Wilujeng! ${levelData.title} Selesai`
              : `Hampir Berhasil di ${levelData.title}`}
          </h2>

          <div
            className="mt-5 flex items-center justify-center gap-2.5"
            aria-label={`${stars} dari 3 bintang`}
          >
            {[1, 2, 3].map((idx) => (
              <Star
                key={idx}
                className={`h-9 w-9 ${
                  idx <= stars
                    ? 'fill-[#E7C266] text-[#E7C266]'
                    : passed
                      ? 'text-[#F5E6BF]/30'
                      : 'text-[#C5BDAE]'
                }`}
              />
            ))}
          </div>
        </div>

        {/* 100-point metrics row */}
        <div className="grid grid-cols-2 divide-x divide-y divide-[#DED8CB] border-b border-[#DED8CB] bg-[#FAF8F4] text-center sm:grid-cols-4 sm:divide-y-0">
          <div className="px-3 py-4">
            <div className="text-xs text-[#5B6B62]">Poin Level</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#143D2B] tabular-nums">
              {score100}/100
            </div>
            <div className="text-xs text-[#5B6B62] tabular-nums">
              {correctCount}/{totalCount} benar
            </div>
          </div>
          <div className="px-3 py-4">
            <div className="text-xs text-[#5B6B62]">Rank Saat Ini</div>
            <div className="mt-1 font-display text-base font-bold leading-tight text-[#B8841E]">
              {rankTitle}
            </div>
            <div className="text-xs text-[#5B6B62]">semua level</div>
          </div>
          <div className="px-3 py-4">
            <div className="text-xs text-[#5B6B62]">Streak Terbaik</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#143D2B] tabular-nums">
              {bestStreak}
            </div>
            <div className="text-xs text-[#5B6B62]">beruntun</div>
          </div>
          <div className="px-3 py-4">
            <div className="text-xs text-[#5B6B62]">Hint / Timeout</div>
            <div className="mt-1 font-display text-2xl font-bold text-[#143D2B] tabular-nums">
              {hintsUsed}/3 · {timedOutCount}
            </div>
            <div className="text-xs text-[#5B6B62]">dipakai · habis</div>
          </div>
        </div>

        {/* Missed review */}
        <div className="px-6 py-6 sm:px-8">
          {missedItems.length > 0 ? (
            <div className="mb-6">
              <h3 className="text-sm font-semibold text-[#143D2B]">
                Catatan Belajar ({missedItems.length} soal perlu ditinjau)
              </h3>
              <ul className="mt-3 divide-y divide-[#ECE7DC] rounded-lg border border-[#DED8CB] bg-[#FAF8F4]">
                {missedItems.map((item, i) => (
                  <li key={i} className="p-3.5 text-sm">
                    <div className="flex flex-wrap items-center gap-2 font-medium text-[#16241D]">
                      <span>{item.question}</span>
                      {item.timedOut && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#B91C1C]">
                          <Clock className="h-3 w-3" />
                          Waktu habis
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-xs font-semibold text-[#15803D]">
                      Jawaban tepat: {item.correctAnswer}
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-[#4B5C53]">
                      {item.explanation}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            <div className="mb-6 rounded-lg border border-[#C6E0CF] bg-[#EEF6F0] px-4 py-3 text-sm text-[#14532D]">
              Sempurna — <strong>100/100 poin!</strong> Semua soal dijawab tepat waktu dan benar.
              Hatur nuhun geus sumanget diajar!
            </div>
          )}

          {/* Actions */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onBackToMap}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#DED8CB] bg-[#FFFFFF] px-4 py-2 text-sm font-semibold text-[#16241D] hover:bg-[#EFEAE0] whitespace-nowrap cursor-pointer"
              >
                <Map className="h-4 w-4" />
                <span>Peta Level</span>
              </button>

              <button
                type="button"
                onClick={onOpenCertificate}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#D4A024]/70 bg-[#F5E6BF]/45 px-4 py-2 text-sm font-semibold text-[#143D2B] hover:bg-[#F5E6BF] whitespace-nowrap cursor-pointer"
              >
                <Award className="h-4 w-4 text-[#B8841E]" />
                <span>Asesmen & Sertifikat</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={onRetry}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#174530]/25 bg-[#F7F5F0] px-4 py-2 text-sm font-semibold text-[#174530] hover:bg-[#E7E2D6] whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Ulangi</span>
              </button>

              {passed && hasNextLevel && (
                <button
                  type="button"
                  onClick={onNextLevel}
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#D4A024] px-5 py-2 text-sm font-semibold text-[#10251A] shadow-sm hover:bg-[#E0AF35] whitespace-nowrap cursor-pointer"
                >
                  <span>Level {levelData.level + 1}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>

          <div className="mt-5 border-t border-[#ECE7DC] pt-3 text-center text-[11px] text-[#6B7A72]">
            Author: {AUTHOR_NAME}
          </div>
        </div>
      </div>
    </div>
  );
};
