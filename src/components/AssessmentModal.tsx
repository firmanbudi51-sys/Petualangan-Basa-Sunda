import React, {useEffect, useState} from 'react';
import {
  X,
  Award,
  Download,
  Trophy,
  ClipboardCheck,
  Lock,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import {
  AUTHOR_NAME,
  CERTIFICATE_MIN_SCORE,
  computeOverallScores,
} from '../utils/storage';
import {downloadCertificatePng} from '../utils/certificate';
import {sfxCertificate, sfxClick} from '../audio/sundaneseAudio';
import {SundaneseBrandMark} from './SundaneseBrandMark';
import type {LevelData, PlayerProgress} from '../types/game';

interface AssessmentModalProps {
  open: boolean;
  initialTab?: 'asesmen' | 'peringkat' | 'sertifikat';
  levels: LevelData[];
  progress: PlayerProgress;
  editionName: string;
  nextUpdateLabel: string;
  onClose: () => void;
  onCheckFreshQuestions: () => void;
}

export const AssessmentModal: React.FC<AssessmentModalProps> = ({
  open,
  initialTab = 'asesmen',
  levels,
  progress,
  editionName,
  nextUpdateLabel,
  onClose,
  onCheckFreshQuestions,
}) => {
  const [tab, setTab] = useState<'asesmen' | 'peringkat' | 'sertifikat'>(initialTab);
  const [downloadedToast, setDownloadedToast] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setDownloadedToast(false);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const {totalScore, averageScore, completedLevels, rankTitle} = computeOverallScores(
    progress.levelStats,
  );
  const playerName = progress.session?.fullName ?? 'Peserta';
  const canDownloadCertificate = averageScore > CERTIFICATE_MIN_SCORE;
  const pointsNeeded = Math.max(0, CERTIFICATE_MIN_SCORE + 1 - averageScore);

  const issuedDate = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  const handleDownloadCertificate = async () => {
    if (!canDownloadCertificate) return;
    sfxCertificate();
    await downloadCertificatePng({
      fullName: playerName,
      averageScore,
      totalScore,
      rankTitle,
      completedLevels,
      editionName,
      issuedDate,
    });
    setDownloadedToast(true);
    window.setTimeout(() => setDownloadedToast(false), 3500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E15]/68 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Asesmen, Peringkat, dan Sertifikat"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DED8CB] bg-[#F7F5F0] text-[#16241D] shadow-2xl animate-pop">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#DED8CB] bg-[#FFFFFF] px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#143D2B]">
              Asesmen, Rank & Sertifikat
            </h2>
            <p className="text-xs text-[#4B5C53]">
              Peserta: <strong className="text-[#143D2B]">{playerName}</strong> · Predikat:{' '}
              <strong className="text-[#8A6112]">{rankTitle}</strong>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup menu asesmen"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED8CB] text-[#16241D] hover:bg-[#EFEAE0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#DED8CB] bg-[#EFEAE0]/60 px-6 py-2.5">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#E4DDD0] p-1">
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setTab('asesmen');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'asesmen'
                  ? 'bg-[#FFFFFF] text-[#143D2B] shadow-sm'
                  : 'text-[#4B5C53] hover:text-[#16241D]'
              }`}
            >
              <ClipboardCheck className="h-4 w-4" />
              <span>Laporan Asesmen</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setTab('peringkat');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'peringkat'
                  ? 'bg-[#FFFFFF] text-[#143D2B] shadow-sm'
                  : 'text-[#4B5C53] hover:text-[#16241D]'
              }`}
            >
              <Trophy className="h-4 w-4" />
              <span>Peringkat (Rank)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setTab('sertifikat');
              }}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'sertifikat'
                  ? 'bg-[#FFFFFF] text-[#143D2B] shadow-sm'
                  : 'text-[#4B5C53] hover:text-[#16241D]'
              }`}
            >
              <Award className="h-4 w-4" />
              <span>Sertifikat</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              sfxClick();
              onCheckFreshQuestions();
            }}
            className="inline-flex min-h-[36px] items-center gap-1.5 text-xs font-semibold text-[#174530] hover:underline cursor-pointer"
          >
            <RefreshCw className="h-3.5 w-3.5 text-[#B8841E]" />
            <span>{editionName} · update {nextUpdateLabel}</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'asesmen' && (
            <div className="space-y-5">
              {/* Summary Strip */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-4">
                  <div className="text-xs text-[#54645B]">Nilai Akhir (Maks 100)</div>
                  <div className="mt-1 font-display text-3xl font-bold text-[#143D2B] tabular-nums">
                    {averageScore}
                  </div>
                </div>
                <div className="rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-4">
                  <div className="text-xs text-[#54645B]">Total Poin (Maks 500)</div>
                  <div className="mt-1 font-display text-3xl font-bold text-[#B8841E] tabular-nums">
                    {totalScore}
                  </div>
                </div>
                <div className="rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-4">
                  <div className="text-xs text-[#54645B]">Level Lulus</div>
                  <div className="mt-1 font-display text-3xl font-bold text-[#143D2B] tabular-nums">
                    {completedLevels}/5
                  </div>
                </div>
                <div className="rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-4">
                  <div className="text-xs text-[#54645B]">Status Sertifikat</div>
                  <div
                    className={`mt-1 text-sm font-bold ${
                      canDownloadCertificate ? 'text-[#15803D]' : 'text-[#92400E]'
                    }`}
                  >
                    {canDownloadCertificate ? 'Siap Diunduh (>60)' : `Perlu +${pointsNeeded} poin`}
                  </div>
                </div>
              </div>

              {/* Per-level Table */}
              <div className="overflow-x-auto rounded-xl border border-[#DED8CB] bg-[#FFFFFF]">
                <table className="w-full min-w-[540px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DED8CB] bg-[#EFEAE0]/70 text-xs font-semibold text-[#3B4C43]">
                      <th className="px-4 py-3">Level</th>
                      <th className="px-4 py-3">Materi</th>
                      <th className="px-4 py-3 text-right">Poin (Maks 100)</th>
                      <th className="px-4 py-3 text-right">Percobaan</th>
                      <th className="px-4 py-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE7DC]">
                    {levels.map((lvl) => {
                      const stat = progress.levelStats[lvl.level];
                      const unlocked = lvl.level <= progress.unlockedLevel;
                      const score = stat?.bestScorePercent ?? 0;
                      return (
                        <tr key={lvl.level} className="hover:bg-[#FAF8F4]">
                          <td className="px-4 py-3 font-semibold text-[#143D2B]">
                            Level {lvl.level} · {lvl.title}
                          </td>
                          <td className="px-4 py-3 text-[#4B5C53]">{lvl.subtitle}</td>
                          <td className="px-4 py-3 text-right font-bold tabular-nums text-[#143D2B]">
                            {stat ? `${score}/100` : '0/100'}
                          </td>
                          <td className="px-4 py-3 text-right tabular-nums text-[#54645B]">
                            {stat?.attempts ?? 0}x
                          </td>
                          <td className="px-4 py-3 text-xs font-semibold">
                            {stat?.completed ? (
                              <span className="inline-flex items-center gap-1 text-[#15803D]">
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                Lulus
                              </span>
                            ) : unlocked ? (
                              <span className="text-[#8A6112]">Sedang Dikerjakan</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[#6B756D]">
                                <Lock className="h-3.5 w-3.5" />
                                Terkunci
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div className="rounded-lg border border-[#DFD8C8] bg-[#FAF7F0] px-4 py-3 text-xs leading-relaxed text-[#4B5C53]">
                Setiap level bernilai maksimal <strong>100 poin</strong> bila seluruh soal dijawab
                benar. Sertifikat resmi terbuka jika <strong>Nilai Akhir &gt; 60</strong> (total
                poin lebih dari 300 dari 500).
              </div>
            </div>
          )}

          {tab === 'peringkat' && (
            <div className="space-y-4">
              <p className="text-sm text-[#4B5C53]">
                Peringkat peserta yang telah mengerjakan semua level dan tercatat pada perangkat
                ini, diurutkan dari total poin tertinggi (maks 500).
              </p>

              {progress.rankings.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#CFC7B5] bg-[#FFFFFF] px-6 py-10 text-center text-sm text-[#54645B]">
                  Belum ada riwayat peringkat yang tercatat. Selesaikan minimal 1 level untuk
                  masuk ke daftar peringkat!
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-[#DED8CB] bg-[#FFFFFF]">
                  <table className="w-full min-w-[540px] text-left text-sm">
                    <thead>
                      <tr className="border-b border-[#DED8CB] bg-[#EFEAE0]/70 text-xs font-semibold text-[#3B4C43]">
                        <th className="px-4 py-3">Rank</th>
                        <th className="px-4 py-3">Nama Lengkap</th>
                        <th className="px-4 py-3 text-right">Total Poin</th>
                        <th className="px-4 py-3 text-right">Rata-rata</th>
                        <th className="px-4 py-3">Level</th>
                        <th className="px-4 py-3">Predikat</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#ECE7DC]">
                      {progress.rankings.map((entry, idx) => {
                        const isCurrent =
                          entry.id === (progress.session?.fullName ?? '').trim().toLowerCase();
                        return (
                          <tr
                            key={entry.id}
                            className={isCurrent ? 'bg-[#F5E6BF]/35' : 'hover:bg-[#FAF8F4]'}
                          >
                            <td className="px-4 py-3 font-display text-lg font-bold tabular-nums text-[#143D2B]">
                              #{idx + 1}
                            </td>
                            <td className="px-4 py-3 font-semibold text-[#16241D]">
                              {entry.fullName}
                              {isCurrent && (
                                <span className="ml-2 text-xs font-normal text-[#8A6112]">
                                  (Anda)
                                </span>
                              )}
                            </td>
                            <td className="px-4 py-3 text-right font-bold tabular-nums text-[#B8841E]">
                              {entry.totalScore}/500
                            </td>
                            <td className="px-4 py-3 text-right tabular-nums text-[#143D2B]">
                              {entry.averageScore}/100
                            </td>
                            <td className="px-4 py-3 tabular-nums text-[#4B5C53]">
                              {entry.completedLevels}/5
                            </td>
                            <td className="px-4 py-3 text-xs font-semibold text-[#174530]">
                              {entry.rankTitle}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === 'sertifikat' && (
            <div className="space-y-5">
              {/* Visual Certificate Preview */}
              <div className="relative overflow-hidden rounded-xl border-[6px] border-[#143D2B] bg-gradient-to-br from-[#FCFBF6] via-[#F6F1E4] to-[#EFE8D4] p-6 text-center shadow-md sm:p-8">
                <div className="rounded-lg border border-[#C49222] px-4 py-7 sm:px-8">
                  <div className="mx-auto flex h-16 w-16 items-center justify-center">
                    <SundaneseBrandMark className="h-16 w-16" />
                  </div>
                  <div className="mt-2 text-[11px] font-semibold tracking-wider text-[#8A6112]">
                    PIAGAM PENGHARGAAN BELAJAR
                  </div>
                  <h3 className="mt-1 font-display text-3xl font-bold text-[#143D2B] sm:text-4xl">
                    Sertifikat Kelulusan
                  </h3>
                  <p className="mt-3 text-xs text-[#4B5C53]">Diberikan kepada:</p>
                  <div className="mt-1 inline-block border-b-2 border-[#C49222] px-6 pb-1 font-display text-2xl font-bold text-[#10251A] sm:text-3xl">
                    {playerName}
                  </div>
                  <p className="mx-auto mt-3 max-w-md text-xs leading-relaxed text-[#3E4F46]">
                    Atas pencapaian dalam menyelesaikan pembelajaran interaktif{' '}
                    <strong>Petualangan Basa Sunda</strong> ({editionName}).
                  </p>

                  <div className="mx-auto mt-5 grid max-w-lg grid-cols-3 divide-x divide-[#D4A024]/40 rounded-lg bg-[#143D2B] px-3 py-3 text-[#FBF9F2]">
                    <div>
                      <div className="text-[10px] text-[#E7C266]">NILAI AKHIR</div>
                      <div className="font-display text-xl font-bold tabular-nums">
                        {averageScore}/100
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#E7C266]">TOTAL POIN</div>
                      <div className="font-display text-xl font-bold tabular-nums">
                        {totalScore}/500
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#E7C266]">PREDIKAT</div>
                      <div className="font-display text-sm font-bold leading-tight sm:text-base">
                        {rankTitle}
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-end justify-between gap-4 px-2 text-xs text-[#4B5C53]">
                    <div className="text-left">
                      <div>Level lulus: {completedLevels}/5</div>
                      <div>Tanggal: {issuedDate}</div>
                    </div>
                    <div className="text-right">
                      <div>Penyusun / Author</div>
                      <div className="font-display text-lg font-bold text-[#143D2B]">
                        {AUTHOR_NAME}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Download Gate Action */}
              <div className="flex flex-col items-center justify-between gap-3 rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-4 sm:flex-row">
                <div className="text-sm text-[#3E4F46]">
                  {canDownloadCertificate ? (
                    <span className="font-medium text-[#15803D]">
                      Selamat! Skor Anda {averageScore}/100 (lebih dari 60). Sertifikat siap diunduh.
                    </span>
                  ) : (
                    <span>
                      Sertifikat hanya dapat diunduh jika Nilai Akhir <strong>lebih dari 60</strong>{' '}
                      (saat ini: <strong>{averageScore}/100</strong>, perlu tambahan{' '}
                      <strong>{pointsNeeded} poin rata-rata</strong>).
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  disabled={!canDownloadCertificate}
                  onClick={handleDownloadCertificate}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#D4A024] px-6 py-2.5 text-sm font-semibold text-[#10251A] transition-colors hover:bg-[#E0AF35] disabled:bg-[#E4DFD4] disabled:text-[#7E857F] whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
                >
                  {canDownloadCertificate ? (
                    <Download className="h-4 w-4" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                  <span>Download Sertifikat (PNG)</span>
                </button>
              </div>

              {downloadedToast && (
                <div className="rounded-lg border border-[#B8DEC5] bg-[#EEF6F0] px-4 py-2.5 text-center text-xs font-semibold text-[#14532D]">
                  Sertifikat berhasil dibuat dan diunduh ke perangkat Anda!
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[#DED8CB] bg-[#FFFFFF] px-6 py-3 text-xs text-[#54645B]">
          <span>Author: {AUTHOR_NAME}</span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[38px] rounded-lg bg-[#174530] px-5 py-1.5 text-sm font-semibold text-[#F7F5F0] hover:bg-[#0F2E20] cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  );
};
