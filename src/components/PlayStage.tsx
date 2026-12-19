import React, {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Flame,
  HelpCircle,
  Music,
  RotateCcw,
  User,
  Volume2,
  VolumeX,
  XCircle,
} from 'lucide-react';
import {GAME_ASSETS} from '../data/assets';
import {QUESTION_ENRICHMENTS} from '../data/questionBank';
import {
  playVowelDemo,
  sfxClick,
  sfxCorrect,
  sfxHint,
  sfxMatchPair,
  sfxStreak,
  sfxTimeout,
  sfxTimerTick,
  sfxWrong,
  speakSundanese,
  stopSpeech,
} from '../audio/sundaneseAudio';
import type {
  LevelData,
  MatchPair,
  QuestionEnrichment,
  QuizQuestion,
  SessionSummary,
  SpeechSpeed,
  VowelKey,
} from '../types/game';

const QUESTION_DURATION_SEC = 30;
const MAX_HINTS_PER_PACK = 3;
const AUTO_ADVANCE_ON_TIMEOUT_MS = 2400;

interface PlayStageProps {
  levelData: LevelData;
  extraEnrichments: Record<string, QuestionEnrichment>;
  muted: boolean;
  musicEnabled: boolean;
  speechSpeed: SpeechSpeed;
  onToggleMute: () => void;
  onToggleMusic: () => void;
  onToggleSpeed: () => void;
  onOpenReference: (tab?: 'vokal' | 'ragam' | 'aksara') => void;
  onBackToMap: () => void;
  onRestartLevel: () => void;
  onFinishLevel: (summary: SessionSummary) => void;
}

function getNpcAvatar(npcKey?: 'guru' | 'teman' | 'warung' | 'tetangga' | 'toko'): string {
  switch (npcKey) {
    case 'guru':
      return GAME_ASSETS.npcGuru;
    case 'teman':
      return GAME_ASSETS.npcTeman;
    case 'warung':
    case 'toko':
      return GAME_ASSETS.npcWarung;
    case 'tetangga':
      return GAME_ASSETS.npcTetangga;
    default:
      return GAME_ASSETS.npcGuru;
  }
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const VOWEL_DEMO_LABELS: Record<VowelKey, {label: string; example: string}> = {
  'é': {label: 'é (taling)', example: 'béas'},
  e: {label: 'e (pepet)', example: 'entong'},
  eu: {label: 'eu (khas Sunda)', example: 'peuyeum'},
};

export const PlayStage: React.FC<PlayStageProps> = ({
  levelData,
  extraEnrichments,
  muted,
  musicEnabled,
  speechSpeed,
  onToggleMute,
  onToggleMusic,
  onToggleSpeed,
  onOpenReference,
  onBackToMap,
  onRestartLevel,
  onFinishLevel,
}) => {
  const totalQuestions = levelData.questions.length;
  const [currentIndex, setCurrentIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_DURATION_SEC);
  const [hintsRemaining, setHintsRemaining] = useState(MAX_HINTS_PER_PACK);
  const [hintUsedOnCurrent, setHintUsedOnCurrent] = useState(false);
  const [showHint, setShowHint] = useState(false);

  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [timedOutCount, setTimedOutCount] = useState(0);
  const [missedItems, setMissedItems] = useState<SessionSummary['missedItems']>([]);

  const [isSpeaking, setIsSpeaking] = useState(false);
  const [npcImgError, setNpcImgError] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [answeredState, setAnsweredState] = useState<'idle' | 'correct' | 'wrong' | 'timeout'>('idle');

  const [chosenTokenIndices, setChosenTokenIndices] = useState<number[]>([]);

  const [selectedLeftId, setSelectedLeftId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [pairMistakes, setPairMistakes] = useState(0);
  const [mismatchFlashId, setMismatchFlashId] = useState<string | null>(null);

  const autoAdvanceRef = useRef<number | null>(null);

  const question: QuizQuestion = levelData.questions[currentIndex];
  const enrichment: QuestionEnrichment = extraEnrichments[question.id] ??
    QUESTION_ENRICHMENTS[question.id] ?? {hint: 'Baca pertanyaan dengan cermat.'};

  const shuffledRightPairs = useMemo<MatchPair[]>(() => {
    if (question.type !== 'pair_match' || !question.pairs) return [];
    return shuffleArray(question.pairs);
  }, [question.id, question.type, question.pairs]);

  const clearAutoAdvance = () => {
    if (autoAdvanceRef.current !== null) {
      window.clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = null;
    }
  };

  useEffect(() => {
    clearAutoAdvance();
    setTimeLeft(QUESTION_DURATION_SEC);
    setSelectedOption(null);
    setAnsweredState('idle');
    setShowHint(false);
    setHintUsedOnCurrent(false);
    setChosenTokenIndices([]);
    setSelectedLeftId(null);
    setMatchedIds([]);
    setPairMistakes(0);
    setMismatchFlashId(null);
    setNpcImgError(false);
    stopSpeech();
    setIsSpeaking(false);
  }, [currentIndex, question.id]);

  useEffect(() => {
    return () => {
      clearAutoAdvance();
      stopSpeech();
    };
  }, []);

  const handleAdvance = useCallback(() => {
    clearAutoAdvance();
    stopSpeech();
    if (currentIndex + 1 < totalQuestions) {
      sfxClick();
      setCurrentIndex((i) => i + 1);
    } else {
      // Skala poin total tepat 100 bila seluruh jawaban benar
      const score100 = Math.round((correctCount / totalQuestions) * 100);
      const passed = score100 >= 80;
      const stars = score100 === 100 ? 3 : score100 >= 90 ? 2 : passed ? 1 : 0;
      const hintsUsed = MAX_HINTS_PER_PACK - hintsRemaining;
      const xpEarned = score100 + bestStreak * 10 + (passed ? 40 : 10);

      onFinishLevel({
        level: levelData.level,
        correctCount,
        totalCount: totalQuestions,
        score100,
        accuracyPercent: score100,
        passed,
        stars,
        xpEarned,
        bestStreak,
        hintsUsed,
        timedOutCount,
        newlyUnlockedNext: false,
        remainingHearts: 4,
        missedItems,
      });
    }
  }, [
    currentIndex,
    totalQuestions,
    correctCount,
    hintsRemaining,
    bestStreak,
    timedOutCount,
    missedItems,
    levelData.level,
    onFinishLevel,
  ]);

  const registerOutcome = useCallback(
    (isCorrect: boolean, correctAnswerLabel: string, wasTimeout = false) => {
      if (isCorrect) {
        const nextStreak = streak + 1;
        setCorrectCount((c) => c + 1);
        setStreak(nextStreak);
        setBestStreak((b) => Math.max(b, nextStreak));
        setAnsweredState('correct');
        if (nextStreak >= 3) {
          sfxStreak();
        } else {
          sfxCorrect();
        }
      } else {
        setStreak(0);
        if (wasTimeout) {
          setTimedOutCount((t) => t + 1);
          setAnsweredState('timeout');
          sfxTimeout();
        } else {
          setAnsweredState('wrong');
          sfxWrong();
        }
        setMissedItems((prev) => [
          ...prev,
          {
            question: question.question,
            correctAnswer: correctAnswerLabel,
            explanation: question.explanation,
            timedOut: wasTimeout,
          },
        ]);
      }
    },
    [streak, question.question, question.explanation],
  );

  // 30-second countdown timer per question
  useEffect(() => {
    if (answeredState !== 'idle') return;

    const timerId = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timerId);
          return 0;
        }
        const next = prev - 1;
        if (next <= 5 && next > 0) {
          sfxTimerTick();
        }
        return next;
      });
    }, 1000);

    return () => window.clearInterval(timerId);
  }, [answeredState, currentIndex, question.id]);

  const latestAdvanceRef = useRef(handleAdvance);
  useEffect(() => {
    latestAdvanceRef.current = handleAdvance;
  }, [handleAdvance]);

  // Handle timeout lock & auto-advance to next question
  useEffect(() => {
    if (timeLeft === 0 && answeredState === 'idle') {
      const correctLabel =
        question.type === 'pair_match'
          ? 'Semua pasangan cocok'
          : question.answer ?? '-';
      registerOutcome(false, correctLabel, true);
      autoAdvanceRef.current = window.setTimeout(() => {
        latestAdvanceRef.current();
      }, AUTO_ADVANCE_ON_TIMEOUT_MS);
    }
  }, [timeLeft, answeredState, question.type, question.answer, registerOutcome]);

  const handleToggleHint = useCallback(() => {
    if (hintUsedOnCurrent) {
      sfxClick();
      setShowHint((prev) => !prev);
      return;
    }
    if (hintsRemaining <= 0 || answeredState !== 'idle') return;
    sfxHint();
    setHintsRemaining((h) => Math.max(0, h - 1));
    setHintUsedOnCurrent(true);
    setShowHint(true);
  }, [hintUsedOnCurrent, hintsRemaining, answeredState]);

  const handleSpeak = useCallback(
    (text: string, vowelFallback?: VowelKey) => {
      if (muted) return;
      speakSundanese(text, {
        speed: speechSpeed,
        vowelFallback,
        onStart: () => setIsSpeaking(true),
        onEnd: () => setIsSpeaking(false),
      });
    },
    [muted, speechSpeed],
  );

  const handleSelectOption = useCallback(
    (option: string) => {
      if (answeredState !== 'idle') return;
      setSelectedOption(option);
      registerOutcome(option === question.answer, question.answer ?? '');
    },
    [answeredState, question.answer, registerOutcome],
  );

  const handleCheckSentence = useCallback(() => {
    if (answeredState !== 'idle' || !question.tokens || !question.answer) return;
    if (chosenTokenIndices.length !== question.tokens.length) return;
    const built = chosenTokenIndices
      .map((i) => question.tokens![i])
      .join(' ')
      .trim()
      .toLowerCase();
    const expected = question.answer.trim().toLowerCase();
    registerOutcome(built === expected, question.answer);
  }, [answeredState, chosenTokenIndices, question.tokens, question.answer, registerOutcome]);

  const handlePairRightClick = (rightItem: MatchPair) => {
    if (answeredState !== 'idle' || matchedIds.includes(rightItem.id)) return;
    if (!selectedLeftId) {
      sfxClick();
      return;
    }

    if (selectedLeftId === rightItem.id) {
      sfxMatchPair();
      const nextMatched = [...matchedIds, rightItem.id];
      setMatchedIds(nextMatched);
      setSelectedLeftId(null);
      if (rightItem.rightAudio && !muted) {
        speakSundanese(rightItem.rightAudio, {speed: speechSpeed});
      }
      if (question.pairs && nextMatched.length === question.pairs.length) {
        registerOutcome(pairMistakes <= 1, 'Semua pasangan cocok');
      }
    } else {
      sfxWrong();
      setPairMistakes((m) => m + 1);
      setMismatchFlashId(rightItem.id);
      window.setTimeout(() => setMismatchFlashId(null), 360);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'h') {
        handleToggleHint();
        return;
      }

      if (answeredState !== 'idle' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        handleAdvance();
        return;
      }

      if (
        answeredState === 'idle' &&
        (question.type === 'multiple_choice' ||
          question.type === 'dialog_npc' ||
          question.type === 'reading') &&
        question.options
      ) {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < question.options.length && ['1', '2', '3', '4'].includes(e.key)) {
          e.preventDefault();
          handleSelectOption(question.options[idx]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [answeredState, question.type, question.options, handleAdvance, handleSelectOption, handleToggleHint]);

  const progressPct = Math.round(
    ((currentIndex + (answeredState !== 'idle' ? 1 : 0)) / totalQuestions) * 100,
  );
  const currentLivePoints = Math.round((correctCount / totalQuestions) * 100);
  const timerUrgent = timeLeft <= 5;
  const timerWarn = timeLeft <= 10 && timeLeft > 5;
  const referenceTabForLevel: 'vokal' | 'ragam' | 'aksara' =
    levelData.level === 1 ? 'vokal' : levelData.level === 5 ? 'aksara' : 'ragam';

  return (
    <div className="flex min-h-screen flex-col bg-[#F7F5F0] text-[#16241D]">
      {/* Top HUD with Timer, Score 0-100, Music, Mute, and Top-Right Reset */}
      <header className="sticky top-0 z-20 border-b border-[#DED8CB] bg-[#FFFFFF]/95 px-4 py-3 sm:px-6">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                clearAutoAdvance();
                stopSpeech();
                sfxClick();
                onBackToMap();
              }}
              aria-label="Kembali ke peta level"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#DED8CB] bg-[#F7F5F0] text-[#16241D] hover:bg-[#EFEAE0] shrink-0 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs text-[#54645B] truncate">
                <span className="font-semibold text-[#174530]">Lv.{levelData.level}</span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{levelData.title}</span>
                <span aria-hidden="true" className="hidden sm:inline">
                  ·
                </span>
                <span className="hidden font-semibold text-[#8A6112] tabular-nums sm:inline">
                  {currentLivePoints}/100 poin
                </span>
              </div>
              <div className="mt-1 flex items-center gap-2">
                <div className="h-2 w-24 overflow-hidden rounded-full bg-[#E5E0D5] sm:w-36">
                  <div
                    className="h-full rounded-full bg-[#174530] transition-transform duration-200 origin-left"
                    style={{transform: `scaleX(${Math.max(0.06, progressPct / 100)})`}}
                  />
                </div>
                <span className="text-xs font-semibold text-[#3E4F46] tabular-nums whitespace-nowrap">
                  {currentIndex + 1}/{totalQuestions}
                </span>
              </div>
            </div>
          </div>

          <div className="relative flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* 30s Countdown Readout */}
            <div
              aria-label={`Sisa waktu ${timeLeft} detik`}
              className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold tabular-nums whitespace-nowrap ${
                answeredState !== 'idle'
                  ? 'border-[#DED8CB] bg-[#F7F5F0] text-[#54645B]'
                  : timerUrgent
                    ? 'border-[#B91C1C] bg-[#FDF2F2] text-[#991B1B]'
                    : timerWarn
                      ? 'border-[#D97706] bg-[#FEF3C7] text-[#92400E]'
                      : 'border-[#C7D8CD] bg-[#EEF6F0] text-[#14532D]'
              }`}
            >
              <Clock className="h-3.5 w-3.5" />
              <span>{timeLeft}d</span>
            </div>

            <div
              className={`hidden items-center gap-1 text-xs font-semibold tabular-nums md:flex ${
                streak >= 3 ? 'text-[#B8841E]' : 'text-[#54645B]'
              }`}
              aria-label={`Streak ${streak}`}
            >
              <Flame className="h-4 w-4" />
              <span>{streak}</span>
            </div>

            <button
              type="button"
              onClick={() => {
                sfxClick();
                onToggleSpeed();
              }}
              title="Ubah kecepatan audio pengucapan"
              className="hidden min-h-[38px] items-center rounded-lg border border-[#DED8CB] bg-[#F7F5F0] px-2.5 py-1 text-xs font-semibold text-[#174530] hover:bg-[#EFEAE0] whitespace-nowrap sm:inline-flex cursor-pointer"
            >
              {speechSpeed === 'slow' ? '0.65x' : '1x'}
            </button>

            <button
              type="button"
              onClick={() => {
                sfxClick();
                onOpenReference(referenceTabForLevel);
              }}
              aria-label="Buka kamus dan panduan"
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#DED8CB] bg-[#F7F5F0] text-[#174530] hover:bg-[#EFEAE0] cursor-pointer"
            >
              <BookOpen className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMusic}
              title={musicEnabled ? 'Matikan musik kecapi suling' : 'Putar musik kecapi suling'}
              aria-label={musicEnabled ? 'Matikan musik kecapi suling' : 'Putar musik kecapi suling'}
              className={`hidden min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border transition-colors sm:inline-flex cursor-pointer ${
                musicEnabled && !muted
                  ? 'border-[#174530] bg-[#174530] text-[#F5E6BF]'
                  : 'border-[#DED8CB] bg-[#F7F5F0] text-[#6B7A72]'
              }`}
            >
              <Music className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={onToggleMute}
              aria-label={muted ? 'Nyalakan suara' : 'Bisukan suara'}
              className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg border border-[#DED8CB] bg-[#F7F5F0] text-[#16241D] hover:bg-[#EFEAE0] cursor-pointer"
            >
              {muted ? (
                <VolumeX className="h-4 w-4 text-[#6B7A72]" />
              ) : (
                <Volume2 className="h-4 w-4 text-[#174530]" />
              )}
            </button>

            {/* Top-Right Reset Button */}
            <button
              type="button"
              onClick={() => {
                sfxClick();
                setConfirmResetOpen((prev) => !prev);
              }}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-lg border border-[#DFC2C2] bg-[#FDF2F2] px-2.5 py-1 text-xs font-semibold text-[#991B1B] hover:bg-[#FAE2E2] whitespace-nowrap cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reset</span>
            </button>

            {confirmResetOpen && (
              <div className="absolute right-0 top-12 z-40 w-56 rounded-xl border border-[#DED8CB] bg-[#FFFFFF] p-3.5 shadow-xl animate-pop">
                <div className="text-xs font-bold text-[#143D2B]">Ulangi Level {levelData.level}?</div>
                <p className="mt-1 text-[11px] text-[#54645B]">
                  Waktu & paket 3 hint akan direset ke awal.
                </p>
                <div className="mt-2.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmResetOpen(false);
                      onRestartLevel();
                    }}
                    className="flex-1 rounded-md bg-[#B91C1C] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#991B1B] cursor-pointer"
                  >
                    Ya, Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmResetOpen(false)}
                    className="rounded-md border border-[#DED8CB] px-2.5 py-1.5 text-xs font-medium text-[#16241D] hover:bg-[#EFEAE0] cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Thin 30-second countdown progress strip */}
        <div className="mx-auto mt-2 h-1.5 max-w-4xl overflow-hidden rounded-full bg-[#ECE7DC]">
          <div
            className={`h-full origin-left rounded-full transition-all duration-300 ${
              timerUrgent
                ? 'bg-[#B91C1C]'
                : timerWarn
                  ? 'bg-[#D97706]'
                  : 'bg-[#174530]'
            }`}
            style={{width: `${Math.max(0, (timeLeft / QUESTION_DURATION_SEC) * 100)}%`}}
          />
        </div>
      </header>

      {/* Main Playfield */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 sm:py-8">
        <div
          key={question.id}
          className={`rounded-2xl border border-[#DED8CB] bg-[#FFFFFF] p-6 shadow-sm sm:p-8 animate-fade-up ${
            answeredState === 'wrong' || answeredState === 'timeout' ? 'animate-shake' : ''
          }`}
        >
          {/* Metadata kicker + 3-hint packet button */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#5B6B62]">
            <div className="flex flex-wrap items-center gap-2">
              <span>
                {question.category ??
                  (question.type === 'dialog_npc'
                    ? 'Dialog NPC'
                    : question.type === 'reading'
                      ? 'Bacaan Pendek'
                      : 'Latihan')}
              </span>
              {question.isFreshUpdate && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="font-semibold text-[#15803D]">Edisi Baru (3 Hari)</span>
                </>
              )}
              {enrichment.npcRegister && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#174530]">{enrichment.npcRegister}</span>
                </>
              )}
            </div>

            <button
              type="button"
              disabled={!hintUsedOnCurrent && (hintsRemaining <= 0 || answeredState !== 'idle')}
              onClick={handleToggleHint}
              className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#E7D4A3] bg-[#FCF7E8] px-3 py-1 text-xs font-semibold text-[#8A6112] transition-colors hover:bg-[#F5E6BF] disabled:border-[#E5E0D5] disabled:bg-[#F5F3EF] disabled:text-[#8E968F] cursor-pointer disabled:cursor-not-allowed"
            >
              <HelpCircle className="h-3.5 w-3.5" />
              <span className="tabular-nums">
                {hintUsedOnCurrent
                  ? showHint
                    ? `Tutup Hint (${hintsRemaining}/${MAX_HINTS_PER_PACK})`
                    : `Lihat Hint (${hintsRemaining}/${MAX_HINTS_PER_PACK})`
                  : hintsRemaining > 0
                    ? `Petunjuk (${hintsRemaining}/${MAX_HINTS_PER_PACK})`
                    : 'Petunjuk Habis (0/3)'}
              </span>
            </button>
          </div>

          {/* Reading Passage Card */}
          {question.type === 'reading' && question.passage && (
            <div className="mb-5 rounded-xl border border-[#DFD8C8] bg-[#FAF7F0] p-4 sm:p-5">
              <div className="mb-2 flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#174530]">Bacaan Pendek</span>
                {enrichment.passageAudio && (
                  <button
                    type="button"
                    onClick={() => handleSpeak(enrichment.passageAudio!)}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#D4A024]/50 bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#143D2B] hover:bg-[#F5E6BF]/40 cursor-pointer"
                  >
                    <Volume2 className={`h-3.5 w-3.5 text-[#B8841E] ${isSpeaking ? 'animate-pulse' : ''}`} />
                    <span>Dengarkan Bacaan</span>
                  </button>
                )}
              </div>
              <p className="font-display text-lg leading-relaxed text-[#16241D]">
                “{question.passage}”
              </p>
            </div>
          )}

          {/* NPC Profile Card */}
          {question.type === 'dialog_npc' && question.npc && (
            <div className="mb-5 flex items-center gap-4 rounded-xl border border-[#DFD8C8] bg-[#FAF7F0] p-4">
              {!npcImgError ? (
                <img
                  src={getNpcAvatar(enrichment.npcKey)}
                  alt={`Ilustrasi ${question.npc}`}
                  referrerPolicy="no-referrer"
                  onError={() => setNpcImgError(true)}
                  className="h-16 w-16 shrink-0 rounded-full border-2 border-[#D4A024]/60 object-cover bg-[#F5F1E8]"
                />
              ) : (
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border-2 border-[#D4A024]/60 bg-[#E8E2D4] text-[#174530]">
                  <User className="h-7 w-7" />
                </div>
              )}

              <div className="min-w-0 flex-1">
                <div className="font-display text-lg font-bold text-[#143D2B]">{question.npc}</div>
                {enrichment.audioText && (
                  <button
                    type="button"
                    onClick={() => handleSpeak(enrichment.audioText!)}
                    className="mt-1.5 inline-flex min-h-[34px] items-center gap-1.5 rounded-lg border border-[#DED8CB] bg-[#FFFFFF] px-3 py-1 text-xs font-semibold text-[#174530] hover:bg-[#EFEAE0] cursor-pointer"
                  >
                    <Volume2 className={`h-3.5 w-3.5 text-[#B8841E] ${isSpeaking ? 'animate-pulse' : ''}`} />
                    <span>{enrichment.audioLabel ?? 'Dengarkan'}</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Aksara Showcase */}
          {enrichment.accentScript && (
            <div className="mb-5 flex flex-col items-center justify-center rounded-xl border border-[#DFD8C8] bg-[#FAF7F0] py-6">
              <span className="font-sundanese text-6xl leading-none text-[#143D2B] sm:text-7xl">
                {enrichment.accentScript}
              </span>
            </div>
          )}

          {/* Question Headline */}
          <h2 className="font-display text-2xl font-bold leading-snug text-[#143D2B] sm:text-[1.68rem]">
            {question.question}
          </h2>

          {/* Standalone Audio Pronunciation Controls */}
          {question.type !== 'dialog_npc' &&
            !enrichment.accentScript &&
            enrichment.audioText && (
              <div className="mt-4 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => handleSpeak(enrichment.audioText!)}
                  className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[#D4A024]/70 bg-[#F5E6BF]/45 px-4 py-2 text-sm font-semibold text-[#143D2B] hover:bg-[#F5E6BF]/80 cursor-pointer"
                >
                  <Volume2 className={`h-4 w-4 text-[#B8841E] ${isSpeaking ? 'animate-pulse' : ''}`} />
                  <span>{enrichment.audioLabel ?? 'Dengarkan Pengucapan'}</span>
                </button>
                {enrichment.phoneticGuide && (
                  <span className="text-xs text-[#54645B]">{enrichment.phoneticGuide}</span>
                )}
              </div>
            )}

          {/* Vowel Listening Demo Bar */}
          {enrichment.vowelCompare && enrichment.vowelCompare.length > 0 && (
            <div className="mt-4 flex flex-wrap items-center gap-2 rounded-lg border border-[#ECE7DC] bg-[#FAF8F4] p-3">
              <span className="mr-1 text-xs font-medium text-[#54645B]">Bandingkan bunyi:</span>
              {enrichment.vowelCompare.map((vKey) => {
                const info = VOWEL_DEMO_LABELS[vKey];
                return (
                  <button
                    key={vKey}
                    type="button"
                    onClick={() => {
                      playVowelDemo(vKey);
                      window.setTimeout(() => {
                        if (!muted) speakSundanese(info.example, {speed: speechSpeed});
                      }, 460);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1.5 rounded-md border border-[#DED8CB] bg-[#FFFFFF] px-2.5 py-1 text-xs font-medium text-[#143D2B] hover:border-[#B8841E] hover:bg-[#F5E6BF]/30 cursor-pointer"
                  >
                    <Volume2 className="h-3 w-3 text-[#B8841E]" />
                    <span className="font-semibold">{info.label}</span>
                    <span className="text-[#6B7A72]">· {info.example}</span>
                  </button>
                );
              })}
            </div>
          )}

          {/* Hint Box */}
          {showHint && (
            <div className="mt-4 rounded-lg border border-[#E7D4A3] bg-[#FCF7E8] px-4 py-3 text-sm leading-relaxed text-[#5C4312] animate-fade-up">
              <strong className="font-semibold">Petunjuk:</strong> {enrichment.hint}
            </div>
          )}

          {/* Interaction Area */}
          <div className="mt-6">
            {(question.type === 'multiple_choice' ||
              question.type === 'dialog_npc' ||
              question.type === 'reading') &&
              question.options && (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {question.options.map((opt, idx) => {
                    const isSelected = selectedOption === opt;
                    const isRightAnswer = opt === question.answer;
                    const isSundaneseGlyph = /^[ᮀ-ᮿ]+$/.test(opt.trim());

                    let btnStyle =
                      'border-[#DED8CB] bg-[#FFFFFF] text-[#16241D] hover:border-[#174530] hover:bg-[#F7F5F0]';
                    if (answeredState !== 'idle') {
                      if (isRightAnswer) {
                        btnStyle = 'border-[#15803D] bg-[#EEF6F0] text-[#14532D]';
                      } else if (isSelected && !isRightAnswer) {
                        btnStyle = 'border-[#B91C1C] bg-[#FDF2F2] text-[#7F1D1D]';
                      } else {
                        btnStyle = 'border-[#ECE7DC] bg-[#FAF9F6] text-[#7A847E] opacity-75';
                      }
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={answeredState !== 'idle'}
                        onClick={() => handleSelectOption(opt)}
                        className={`flex min-h-[56px] w-full items-center gap-3 rounded-xl border-[1.5px] px-4 py-3 text-left transition-all duration-150 ${
                          answeredState === 'idle' ? 'active:scale-[0.98] cursor-pointer' : 'cursor-not-allowed'
                        } ${btnStyle}`}
                      >
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border text-xs font-bold tabular-nums ${
                            answeredState !== 'idle' && isRightAnswer
                              ? 'border-[#15803D] bg-[#15803D] text-white'
                              : answeredState !== 'idle' && isSelected && !isRightAnswer
                                ? 'border-[#B91C1C] bg-[#B91C1C] text-white'
                                : 'border-[#D4CCB8] bg-[#F7F5F0] text-[#4B5C53]'
                          }`}
                        >
                          {idx + 1}
                        </span>

                        <span
                          className={
                            isSundaneseGlyph
                              ? 'font-sundanese text-3xl leading-none'
                              : 'text-sm font-semibold leading-snug sm:text-[0.95rem]'
                          }
                        >
                          {opt}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

            {/* Sentence Builder */}
            {question.type === 'sentence_builder' && question.tokens && (
              <div className="space-y-5">
                <div className="min-h-[82px] rounded-xl border border-dashed border-[#B8B09E] bg-[#FAF8F4] p-4">
                  <div className="mb-2 flex items-center justify-between text-xs text-[#54645B]">
                    <span>Susunan kalimatmu (klik kata untuk melepas):</span>
                    {showHint && enrichment.sentenceSlots && (
                      <span className="font-medium text-[#8A6112]">
                        {enrichment.sentenceSlots.join(' → ')}
                      </span>
                    )}
                  </div>

                  {chosenTokenIndices.length === 0 ? (
                    <div className="py-2 text-sm text-[#7D8781]">
                      Pilih blok kata di bawah sesuai urutan pola K–S–P–O–K...
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {chosenTokenIndices.map((tokIdx, pos) => (
                        <button
                          key={`${tokIdx}-${pos}`}
                          type="button"
                          disabled={answeredState !== 'idle'}
                          onClick={() => {
                            sfxClick();
                            setChosenTokenIndices((prev) => prev.filter((_, p) => p !== pos));
                          }}
                          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[#174530] bg-[#174530] px-4 py-2 text-sm font-semibold text-[#FBF9F2] cursor-pointer disabled:cursor-not-allowed"
                        >
                          <span className="text-[11px] text-[#E7C266] tabular-nums">{pos + 1}</span>
                          <span>{question.tokens![tokIdx]}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-2.5">
                  {question.tokens.map((tok, idx) => {
                    const isUsed = chosenTokenIndices.includes(idx);
                    return (
                      <button
                        key={`${tok}-${idx}`}
                        type="button"
                        disabled={isUsed || answeredState !== 'idle'}
                        onClick={() => {
                          sfxClick();
                          setChosenTokenIndices((prev) => [...prev, idx]);
                          if (!muted) speakSundanese(tok, {speed: speechSpeed});
                        }}
                        className={`min-h-[46px] rounded-lg border px-4 py-2 text-sm font-semibold transition-all duration-150 ${
                          isUsed || answeredState !== 'idle'
                            ? 'border-[#E6E1D6] bg-[#F1EEE8] text-[#9EA6A0] cursor-not-allowed'
                            : 'border-[#CFC7B5] bg-[#FFFFFF] text-[#143D2B] shadow-xs hover:border-[#B8841E] hover:bg-[#F5E6BF]/25 cursor-pointer'
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>

                {answeredState === 'idle' && (
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      disabled={chosenTokenIndices.length !== question.tokens.length}
                      onClick={handleCheckSentence}
                      className="inline-flex min-h-[46px] items-center justify-center rounded-lg bg-[#D4A024] px-6 py-2.5 text-sm font-semibold text-[#10251A] hover:bg-[#E0AF35] disabled:bg-[#E4DFD4] disabled:text-[#7E857F] cursor-pointer disabled:cursor-not-allowed"
                    >
                      Periksa Susunan
                    </button>

                    <button
                      type="button"
                      disabled={chosenTokenIndices.length === 0}
                      onClick={() => {
                        sfxClick();
                        setChosenTokenIndices([]);
                      }}
                      className="inline-flex min-h-[46px] items-center gap-1.5 rounded-lg border border-[#DED8CB] px-4 py-2.5 text-sm font-medium text-[#4B5C53] hover:bg-[#EFEAE0] disabled:opacity-50 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <RotateCcw className="h-4 w-4" />
                      <span>Ulangi</span>
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Pair Match */}
            {question.type === 'pair_match' && question.pairs && (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-[#54645B]">
                  <span>1. Klik item di kiri, lalu 2. klik pasangannya di kanan.</span>
                  <span className="tabular-nums font-medium">
                    Cocok: {matchedIds.length}/{question.pairs.length}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 sm:gap-5">
                  <div className="space-y-2.5">
                    {question.pairs.map((pair) => {
                      const isMatched = matchedIds.includes(pair.id);
                      const isActive = selectedLeftId === pair.id;
                      return (
                        <button
                          key={`l-${pair.id}`}
                          type="button"
                          disabled={isMatched || answeredState !== 'idle'}
                          onClick={() => {
                            sfxClick();
                            setSelectedLeftId(pair.id);
                            if (pair.leftAudio && !muted) {
                              speakSundanese(pair.leftAudio, {speed: speechSpeed});
                            }
                          }}
                          className={`flex min-h-[58px] w-full items-center justify-between gap-2 rounded-xl border-[1.5px] px-4 py-3 text-left transition-all duration-150 ${
                            isMatched
                              ? 'border-[#15803D] bg-[#EEF6F0] text-[#14532D]'
                              : isActive
                                ? 'border-[#D4A024] bg-[#F5E6BF]/50 text-[#143D2B] shadow-sm scale-[1.01]'
                                : answeredState !== 'idle'
                                  ? 'border-[#E6E1D6] bg-[#F4F1EB] text-[#8E9690] cursor-not-allowed'
                                  : 'border-[#DED8CB] bg-[#FFFFFF] text-[#143D2B] hover:border-[#174530] cursor-pointer'
                          }`}
                        >
                          <span
                            className={
                              pair.isLeftSundaneseScript
                                ? 'font-sundanese text-3xl leading-none mx-auto'
                                : 'text-sm font-semibold'
                            }
                          >
                            {pair.left}
                          </span>
                          {!pair.isLeftSundaneseScript && pair.leftAudio && (
                            <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#B8841E]" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5">
                    {shuffledRightPairs.map((pair) => {
                      const isMatched = matchedIds.includes(pair.id);
                      const isFlashingWrong = mismatchFlashId === pair.id;
                      return (
                        <button
                          key={`r-${pair.id}`}
                          type="button"
                          disabled={isMatched || answeredState !== 'idle'}
                          onClick={() => handlePairRightClick(pair)}
                          className={`flex min-h-[58px] w-full items-center justify-center rounded-xl border-[1.5px] px-4 py-3 text-center text-sm font-semibold transition-all duration-150 ${
                            isMatched
                              ? 'border-[#15803D] bg-[#EEF6F0] text-[#14532D]'
                              : isFlashingWrong
                                ? 'border-[#B91C1C] bg-[#FDF2F2] text-[#7F1D1D] animate-shake'
                                : answeredState !== 'idle'
                                  ? 'border-[#E6E1D6] bg-[#F4F1EB] text-[#8E9690] cursor-not-allowed'
                                  : selectedLeftId
                                    ? 'border-[#C7BFA9] bg-[#FFFFFF] text-[#16241D] hover:border-[#D4A024] hover:bg-[#FAF5E4] cursor-pointer'
                                    : 'border-[#DED8CB] bg-[#FAF9F6] text-[#4B5C53] cursor-pointer'
                          }`}
                        >
                          {pair.right}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Feedback Area */}
          {answeredState !== 'idle' && (
            <div
              className={`mt-6 rounded-xl border p-4 sm:p-5 animate-pop ${
                answeredState === 'correct'
                  ? 'border-[#B8DEC5] bg-[#EEF6F0] text-[#14532D]'
                  : 'border-[#EBC4C4] bg-[#FDF2F2] text-[#7F1D1D]'
              }`}
            >
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 font-bold">
                    {answeredState === 'correct' ? (
                      <>
                        <CheckCircle2 className="h-5 w-5 shrink-0 text-[#15803D]" />
                        <span>
                          Benar! ({Math.round((correctCount / totalQuestions) * 100)}/100 poin)
                          {streak >= 3 ? ` · Streak ${streak}!` : ''}
                        </span>
                      </>
                    ) : answeredState === 'timeout' ? (
                      <>
                        <Clock className="h-5 w-5 shrink-0 text-[#B91C1C]" />
                        <span>
                          Waktu habis & terkunci (salah) · Jawaban: {question.answer ?? 'Cocokkan semua pasangan'}
                        </span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-5 w-5 shrink-0 text-[#B91C1C]" />
                        <span>
                          {question.type === 'pair_match'
                            ? 'Selesai (perlu latihan lagi — lebih dari 1 salah pasang)'
                            : `Belum tepat · Jawaban: ${question.answer}`}
                        </span>
                      </>
                    )}
                  </div>

                  <p className="text-sm leading-relaxed text-[#24342B]">{question.explanation}</p>

                  {answeredState === 'timeout' && (
                    <div className="text-xs font-medium text-[#991B1B]">
                      Otomatis lanjut ke soal berikutnya...
                    </div>
                  )}

                  {enrichment.answerAudio && (
                    <button
                      type="button"
                      onClick={() => handleSpeak(enrichment.answerAudio!)}
                      className="mt-1 inline-flex min-h-[32px] items-center gap-1.5 text-xs font-semibold text-[#174530] underline decoration-[#D4A024] underline-offset-4 cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5 text-[#B8841E]" />
                      <span>Dengar jawaban: {enrichment.answerAudio}</span>
                    </button>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleAdvance}
                  className="inline-flex min-h-[46px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#143D2B] px-6 py-2.5 text-sm font-semibold text-[#FBF9F2] hover:bg-[#0F2E20] whitespace-nowrap cursor-pointer"
                >
                  <span>
                    {currentIndex + 1 < totalQuestions ? 'Lanjut Sekarang' : 'Lihat Hasil Level'}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
