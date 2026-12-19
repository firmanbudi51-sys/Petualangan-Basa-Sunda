import React, {useEffect, useState} from 'react';
import {Volume2, VolumeX, ArrowRight, BookOpen, Music, Award} from 'lucide-react';
import {GAME_ASSETS} from '../data/assets';
import {AUTHOR_NAME, computeOverallScores} from '../utils/storage';
import {SundaneseBrandMark} from './SundaneseBrandMark';
import type {PlayerProgress} from '../types/game';

interface TitleScreenProps {
  progress: PlayerProgress;
  onStart: () => void;
  onContinueLevel: (level: number) => void;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onOpenReference: () => void;
  onOpenAssessment: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  onStart,
  onContinueLevel,
  onToggleMute,
  onToggleMusic,
  onOpenReference,
  onOpenAssessment,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const {totalScore, averageScore, completedLevels, rankTitle} = computeOverallScores(
    progress.levelStats,
  );
  const hasProgress = completedLevels > 0 || totalScore > 0;
  const nextLevel = Math.min(5, progress.unlockedLevel);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'INPUT') return;
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onStart]);

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#0F2E20] text-[#F7F5F0]">
      {!imgFailed ? (
        <img
          src={GAME_ASSETS.heroBackdrop}
          alt="Pemandangan perbukitan Priangan dengan sawah terasering dan saung bambu"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 h-full w-full object-cover object-center"
        />
      ) : (
        <div
          className="absolute inset-0 bg-gradient-to-br from-[#0F2E20] via-[#1B4A34] to-[#2C472F]"
          aria-hidden="true"
        />
      )}

      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0B2218]/92 via-[#0E291D]/74 to-[#0B2218]/22"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#0B2218]/82 to-transparent"
        aria-hidden="true"
      />

      {/* Top Controls */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-6 pt-6 sm:px-10">
        <div className="flex items-center gap-2 text-xs font-medium text-[#E5DEC9]/90">
          <span className="font-sundanese text-base text-[#E7C266]" aria-hidden="true">
            ᮞᮥᮔ᮪ᮓ
          </span>
          <span aria-hidden="true">·</span>
          <span>5 Level · Update Soal 3 Hari Sekali</span>
        </div>

        <div className="flex items-center gap-2">
          {progress.session && (
            <button
              type="button"
              onClick={onOpenAssessment}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#0F2E20]/70 px-3.5 py-1.5 text-sm font-medium text-[#F7F5F0] border border-[#E7C266]/30 transition-colors hover:bg-[#174530] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Award className="h-4 w-4 text-[#E7C266]" />
              <span className="hidden sm:inline">Asesmen & Sertifikat</span>
              <span className="sm:hidden">Sertifikat</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenReference}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg bg-[#0F2E20]/70 px-3.5 py-1.5 text-sm font-medium text-[#F7F5F0] border border-[#E7C266]/30 transition-colors hover:bg-[#174530] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpen className="h-4 w-4 text-[#E7C266]" />
            <span>Kamus</span>
          </button>

          <button
            type="button"
            onClick={onToggleMusic}
            title={
              progress.musicEnabled
                ? 'Matikan musik kecapi suling'
                : 'Putar musik kecapi suling'
            }
            aria-label={
              progress.musicEnabled
                ? 'Matikan musik kecapi suling'
                : 'Putar musik kecapi suling'
            }
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              progress.musicEnabled && !progress.muted
                ? 'border-[#E7C266]/65 bg-[#1B4A34]/85 text-[#F5E6BF]'
                : 'border-[#E7C266]/25 bg-[#0F2E20]/65 text-[#C9C3B0]'
            }`}
          >
            <Music className="h-4 w-4" />
            <span className="hidden sm:inline">
              {progress.musicEnabled && !progress.muted ? 'Kecapi On' : 'Kecapi Off'}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={progress.muted ? 'Nyalakan suara' : 'Bisukan suara'}
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg bg-[#0F2E20]/70 border border-[#E7C266]/30 text-[#F7F5F0] transition-colors hover:bg-[#174530] cursor-pointer"
          >
            {progress.muted ? (
              <VolumeX className="h-4 w-4 text-[#E5DEC9]/80" />
            ) : (
              <Volume2 className="h-4 w-4 text-[#E7C266]" />
            )}
          </button>
        </div>
      </div>

      {/* Main Hero Lockup */}
      <main className="relative z-10 flex min-h-[calc(100vh-146px)] max-w-6xl flex-col justify-center px-6 py-12 sm:px-10 lg:px-16">
        <div className="max-w-xl animate-fade-up">
          <div className="mb-5 flex items-center gap-4">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-[#FBF9F2]/95 p-1.5 shadow-lg sm:h-24 sm:w-24">
              <SundaneseBrandMark className="h-full w-full" />
            </div>
            <div className="space-y-0.5">
              <div className="text-sm font-semibold text-[#E7C266]">
                {progress.session
                  ? `Sampurasun, ${progress.session.fullName}!`
                  : 'Sampurasun! · YU DIAJAR'}
              </div>
              <div className="text-xs text-[#DFD8C4]/90">
                Game Edukasi Basa Sunda Pemula
              </div>
            </div>
          </div>

          <h1
            className="font-display text-5xl font-bold leading-[1.06] tracking-tight text-[#FBF9F2] sm:text-6xl lg:text-[4.25rem]"
            style={{textWrap: 'balance'}}
          >
            Petualangan Basa Sunda
          </h1>

          <p className="mt-5 max-w-md text-base leading-relaxed text-[#E7E1D2] sm:text-lg">
            Jelajahi 5 panggung belajar dengan iringan kecapi suling, tantangan 30 detik per soal,
            sistem asesmen 100 poin per level, papan peringkat, dan sertifikat resmi.
          </p>

          {hasProgress && (
            <div className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-[#E7C266] tabular-nums">
              <span>Nilai Akhir: {averageScore}/100</span>
              <span aria-hidden="true">·</span>
              <span>Total: {totalScore}/500</span>
              <span aria-hidden="true">·</span>
              <span>{rankTitle}</span>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onStart}
              className="inline-flex min-h-[50px] items-center justify-center gap-2.5 rounded-lg bg-[#D4A024] px-7 py-3 text-base font-semibold text-[#10251A] shadow-lg transition-all duration-150 hover:bg-[#E0AF35] active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {progress.session ? 'Buka Peta Level' : 'Masuk & Mulai Petualangan'}
              </span>
              <ArrowRight className="h-5 w-5" />
            </button>

            {progress.session && hasProgress && (
              <button
                type="button"
                onClick={() => onContinueLevel(nextLevel)}
                className="inline-flex min-h-[50px] items-center justify-center gap-2 rounded-lg border border-[#F5E6BF]/45 bg-[#123324]/75 px-5 py-3 text-sm font-semibold text-[#FBF9F2] transition-colors duration-150 hover:bg-[#1B4A34] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Lanjut Level {nextLevel}</span>
              </button>
            )}
          </div>
        </div>
      </main>

      {/* Bottom hint + Author credit */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 px-6 pb-6 text-xs text-[#DFD8C4]/85 sm:px-10 lg:px-16">
        <span>Enter Mulai · 1–4 Pilih · H Petunjuk (3/paket) · M Suara</span>
        <span className="font-medium text-[#E7C266]">Author: {AUTHOR_NAME}</span>
      </div>
    </div>
  );
};
