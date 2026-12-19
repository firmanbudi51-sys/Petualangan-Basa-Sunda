import React, {useEffect, useState} from 'react';
import {KeyRound, User, X, ArrowRight, AlertCircle} from 'lucide-react';
import {AUTHOR_NAME, REQUIRED_TOKEN} from '../utils/storage';
import {SundaneseBrandMark} from './SundaneseBrandMark';

interface TokenGateModalProps {
  open: boolean;
  defaultName?: string;
  onVerified: (fullName: string) => void;
  onClose: () => void;
}

export const TokenGateModal: React.FC<TokenGateModalProps> = ({
  open,
  defaultName = '',
  onVerified,
  onClose,
}) => {
  const [fullName, setFullName] = useState(defaultName);
  const [token, setToken] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setFullName(defaultName);
      setToken('');
      setError(null);
    }
  }, [open, defaultName]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = fullName.trim();
    const cleanedToken = token.trim();

    if (cleanedName.length < 2) {
      setError('Mohon masukkan nama lengkap Anda (minimal 2 huruf).');
      return;
    }

    if (cleanedToken !== REQUIRED_TOKEN) {
      setError('Token tidak sesuai. Silakan periksa kembali huruf besar dan kecilnya.');
      return;
    }

    setError(null);
    onVerified(cleanedName);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0B1E15]/75 p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Masuk dengan Nama Lengkap dan Token"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md overflow-hidden rounded-2xl border border-[#DED8CB] bg-[#FFFFFF] text-[#16241D] shadow-2xl animate-pop">
        <div className="flex items-start justify-between gap-4 border-b border-[#DED8CB] bg-[#143D2B] px-6 py-5 text-[#FBF9F2]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FBF9F2] p-1 shadow-sm">
              <SundaneseBrandMark className="h-full w-full" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold leading-tight">
                Akses Peserta
              </h2>
              <p className="text-xs text-[#E7C266]">
                Isi nama lengkap & token sebelum memulai
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup jendela akses"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#FBF9F2]/80 hover:bg-[#1E523A] hover:text-white cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div>
            <label
              htmlFor="player-fullname"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#143D2B]"
            >
              <User className="h-4 w-4 text-[#B8841E]" />
              <span>Nama Lengkap</span>
            </label>
            <input
              id="player-fullname"
              type="text"
              autoFocus
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Contoh: Siti Rahmawati"
              className="min-h-[46px] w-full rounded-lg border border-[#C9C1B0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm text-[#16241D] outline-none transition-colors focus:border-[#174530] focus:bg-[#FFFFFF]"
            />
          </div>

          <div>
            <label
              htmlFor="player-token"
              className="mb-1.5 flex items-center gap-1.5 text-sm font-semibold text-[#143D2B]"
            >
              <KeyRound className="h-4 w-4 text-[#B8841E]" />
              <span>Token Akses Game</span>
            </label>
            <input
              id="player-token"
              type="text"
              value={token}
              onChange={(e) => {
                setToken(e.target.value);
                if (error) setError(null);
              }}
              placeholder="Masukkan token kelas"
              className="min-h-[46px] w-full rounded-lg border border-[#C9C1B0] bg-[#FAF8F4] px-3.5 py-2.5 text-sm font-medium text-[#16241D] outline-none transition-colors focus:border-[#174530] focus:bg-[#FFFFFF]"
            />
            <p className="mt-1.5 text-xs text-[#5B6B62]">
              Nama lengkap akan dicetak pada papan peringkat dan sertifikat kelulusan.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-lg border border-[#EBC4C4] bg-[#FDF2F2] px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="pt-2">
            <button
              type="submit"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#D4A024] px-6 py-2.5 text-sm font-semibold text-[#10251A] shadow-sm transition-colors hover:bg-[#E0AF35] active:scale-[0.98] cursor-pointer"
            >
              <span>Verifikasi & Mulai Belajar</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="border-t border-[#ECE7DC] pt-3 text-center text-[11px] text-[#6B7A72]">
            Author: {AUTHOR_NAME}
          </div>
        </form>
      </div>
    </div>
  );
};
