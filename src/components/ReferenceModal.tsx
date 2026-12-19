import React, {useEffect, useState} from 'react';
import {X, Volume2, RotateCcw} from 'lucide-react';
import {
  AKSARA_NGALAGENA,
  SUNDANESE_VOWELS,
  UNDAK_USUK_TABLE,
} from '../data/questionBank';
import {playVowelDemo, speakSundanese, sfxClick} from '../audio/sundaneseAudio';
import type {SpeechSpeed} from '../types/game';

interface ReferenceModalProps {
  open: boolean;
  initialTab?: 'vokal' | 'ragam' | 'aksara';
  speechSpeed: SpeechSpeed;
  onClose: () => void;
  onResetProgress: () => void;
}

export const ReferenceModal: React.FC<ReferenceModalProps> = ({
  open,
  initialTab = 'vokal',
  speechSpeed,
  onClose,
  onResetProgress,
}) => {
  const [tab, setTab] = useState<'vokal' | 'ragam' | 'aksara'>(initialTab);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (open) {
      setTab(initialTab);
      setConfirmReset(false);
    }
  }, [open, initialTab]);

  if (!open) return null;

  const handlePlayWord = (word: string) => {
    sfxClick();
    speakSundanese(word, {speed: speechSpeed});
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E15]/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Kamus dan Panduan Basa Sunda"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          setConfirmReset(false);
          onClose();
        }
      }}
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-[#DED8CB] bg-[#F7F5F0] text-[#16241D] shadow-2xl animate-pop">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#DED8CB] bg-[#FFFFFF] px-6 py-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#143D2B]">
              Kamus & Panduan Ringkas
            </h2>
            <p className="text-xs text-[#4B5C53]">
              Klik tombol suara untuk mendengar cara pengucapan kapan saja.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            aria-label="Tutup kamus"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#DED8CB] text-[#16241D] transition-colors hover:bg-[#EFEAE0] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Segmented tabs */}
        <div className="border-b border-[#DED8CB] bg-[#EFEAE0]/60 px-6 py-2.5">
          <div className="inline-flex items-center gap-1 rounded-lg bg-[#E4DDD0] p-1">
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setTab('vokal');
              }}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'vokal'
                  ? 'bg-[#FFFFFF] text-[#143D2B] shadow-sm'
                  : 'text-[#4B5C53] hover:text-[#16241D]'
              }`}
            >
              7 Vokal Sunda
            </button>
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setTab('ragam');
              }}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'ragam'
                  ? 'bg-[#FFFFFF] text-[#143D2B] shadow-sm'
                  : 'text-[#4B5C53] hover:text-[#16241D]'
              }`}
            >
              Undak Usuk Basa
            </button>
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setTab('aksara');
              }}
              className={`min-h-[38px] rounded-md px-3.5 py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                tab === 'aksara'
                  ? 'bg-[#FFFFFF] text-[#143D2B] shadow-sm'
                  : 'text-[#4B5C53] hover:text-[#16241D]'
              }`}
            >
              18 Aksara Ngalagena
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {tab === 'vokal' && (
            <div className="space-y-4">
              <p className="text-sm text-[#4B5C53]">
                Kunci utama pemula ada pada pembedaan tiga bunyi: <strong>é</strong> (terbuka),{' '}
                <strong>e</strong> (pepet/ringan), dan <strong>eu</strong> (tengah rileks).
              </p>

              <div className="divide-y divide-[#DED8CB] rounded-lg border border-[#DED8CB] bg-[#FFFFFF]">
                {SUNDANESE_VOWELS.map((v) => (
                  <div
                    key={v.key}
                    className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="space-y-1">
                      <div className="flex items-baseline gap-2">
                        <span className="font-display text-xl font-bold text-[#143D2B]">
                          {v.name}
                        </span>
                        <span className="text-xs text-[#6B7A72]">{v.ipa}</span>
                      </div>
                      <p className="text-sm leading-relaxed text-[#3E4F46]">{v.tip}</p>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 text-xs">
                        {v.examples.map((ex) => (
                          <button
                            key={ex.word}
                            type="button"
                            onClick={() => handlePlayWord(ex.word)}
                            className="inline-flex items-center gap-1 font-medium text-[#174530] underline decoration-[#D4A024]/70 underline-offset-4 hover:text-[#0F2E20] cursor-pointer"
                          >
                            <Volume2 className="h-3.5 w-3.5 text-[#B8841E]" />
                            <span>{ex.word}</span>
                            <span className="font-normal text-[#5E6E65]">({ex.meaning})</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {v.demoKey && (
                      <button
                        type="button"
                        onClick={() => {
                          sfxClick();
                          playVowelDemo(v.demoKey!);
                        }}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-[#D4A024]/60 bg-[#F5E6BF]/45 px-3.5 py-1.5 text-xs font-semibold text-[#143D2B] transition-colors hover:bg-[#F5E6BF] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Volume2 className="h-3.5 w-3.5" />
                        <span>Nada {v.key}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {tab === 'ragam' && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#4B5C53]">
                Gunakan <strong>Ragam Loma</strong> untuk teman akrab/sebaya,{' '}
                <strong>Lemes keur Sorangan</strong> saat merendah untuk diri sendiri, dan{' '}
                <strong>Lemes keur ka Batur</strong> untuk menghormati orang tua, guru, atau tamu.
              </p>

              <div className="overflow-x-auto rounded-lg border border-[#DED8CB] bg-[#FFFFFF]">
                <table className="w-full min-w-[520px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#DED8CB] bg-[#EFEAE0]/70 text-xs font-semibold text-[#3B4C43]">
                      <th className="px-4 py-3">Arti</th>
                      <th className="px-4 py-3">Loma (Akrab)</th>
                      <th className="px-4 py-3">Lemes Sorangan (Diri)</th>
                      <th className="px-4 py-3">Lemes Ka Batur (Orang Lain)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#ECE7DC]">
                    {UNDAK_USUK_TABLE.map((row) => (
                      <tr key={row.arti} className="hover:bg-[#F7F5F0]/70">
                        <td className="px-4 py-3 font-medium text-[#16241D]">{row.arti}</td>
                        <td className="px-4 py-3 text-[#3E4F46]">{row.loma}</td>
                        <td className="px-4 py-3 font-medium text-[#174530]">
                          {row.sorangan !== '—' ? (
                            <button
                              type="button"
                              onClick={() => handlePlayWord(row.sorangan.split(' / ')[0])}
                              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                            >
                              <span>{row.sorangan}</span>
                              <Volume2 className="h-3 w-3 text-[#B8841E]" />
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                        <td className="px-4 py-3 font-medium text-[#7A5610]">
                          {row.batur !== '—' ? (
                            <button
                              type="button"
                              onClick={() => handlePlayWord(row.batur.split(' / ')[0])}
                              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
                            >
                              <span>{row.batur}</span>
                              <Volume2 className="h-3 w-3 text-[#B8841E]" />
                            </button>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'aksara' && (
            <div className="space-y-4">
              <p className="text-sm leading-relaxed text-[#4B5C53]">
                18 huruf konsonan dasar (<strong>ngalagena</strong>) memiliki bunyi bawaan vokal{' '}
                <strong>/a/</strong>. Klik kartu aksara untuk mendengar bacaannya.
              </p>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {AKSARA_NGALAGENA.map((item) => (
                  <button
                    key={item.latin}
                    type="button"
                    onClick={() => handlePlayWord(item.latin)}
                    className="flex min-h-[82px] flex-col items-center justify-center rounded-lg border border-[#DED8CB] bg-[#FFFFFF] p-3 transition-all duration-150 hover:border-[#B8841E] hover:bg-[#F5E6BF]/25 active:scale-95 cursor-pointer"
                  >
                    <span className="font-sundanese text-3xl text-[#143D2B]">{item.glyph}</span>
                    <span className="mt-1 text-xs font-semibold text-[#4B5C53]">{item.latin}</span>
                  </button>
                ))}
              </div>

              <div className="rounded-lg border border-[#DED8CB] bg-[#FFFFFF] p-4 text-sm text-[#3E4F46]">
                <strong className="text-[#143D2B]">Rarangkén Pamaéh (᮪):</strong> Menghilangkan bunyi
                vokal /a/ pada aksara ngalagena. Contoh:{' '}
                <span className="font-sundanese text-lg text-[#143D2B]">ᮊ</span> (ka) ditambah
                pamaéh menjadi{' '}
                <span className="font-sundanese text-lg text-[#143D2B]">ᮊ᮪</span> (k).
              </div>
            </div>
          )}
        </div>

        {/* Footer with safe inline reset confirmation */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DED8CB] bg-[#FFFFFF] px-6 py-3.5 text-xs">
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex min-h-[36px] items-center gap-1.5 text-[#7A3535] hover:underline cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Ulangi semua progres</span>
            </button>
          ) : (
            <div className="flex items-center gap-2">
              <span className="font-medium text-[#7A3535]">Hapus skor & kunci ulang Level 2–5?</span>
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                  onClose();
                }}
                className="min-h-[32px] rounded-md bg-[#B91C1C] px-3 py-1 font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
              >
                Ya, Reset
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="min-h-[32px] rounded-md border border-[#DED8CB] px-3 py-1 font-medium text-[#16241D] hover:bg-[#EFEAE0] cursor-pointer"
              >
                Batal
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onClose();
            }}
            className="min-h-[40px] rounded-lg bg-[#174530] px-5 py-2 text-sm font-semibold text-[#F7F5F0] hover:bg-[#0F2E20] cursor-pointer"
          >
            Selesai
          </button>
        </div>
      </div>
    </div>
  );
};
