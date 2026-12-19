import {useCallback, useEffect, useMemo, useState} from 'react';
import {getActiveQuestionBank} from './data/questionPacks';
import {TitleScreen} from './components/TitleScreen';
import {LevelMap} from './components/LevelMap';
import {PlayStage} from './components/PlayStage';
import {LevelSummary} from './components/LevelSummary';
import {ReferenceModal} from './components/ReferenceModal';
import {TokenGateModal} from './components/TokenGateModal';
import {AssessmentModal} from './components/AssessmentModal';
import {
  setAudioMuted,
  setMusicEnabled,
  sfxClick,
  sfxLevelPass,
  startKecapiSuling,
  stopKecapiSuling,
} from './audio/sundaneseAudio';
import {
  computeOverallScores,
  loadProgress,
  resetAllData,
  resetProgressKeepRankings,
  saveProgress,
  upsertRanking,
} from './utils/storage';
import type {GameScreen, PlayerProgress, SessionSummary} from './types/game';

export default function App() {
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [selectedLevel, setSelectedLevel] = useState<number>(() =>
    Math.min(5, loadProgress().unlockedLevel),
  );
  const [activeLevel, setActiveLevel] = useState<number>(1);
  const [playSessionKey, setPlaySessionKey] = useState(0);
  const [lastSummary, setLastSummary] = useState<SessionSummary | null>(null);

  const [referenceOpen, setReferenceOpen] = useState(false);
  const [referenceTab, setReferenceTab] = useState<'vokal' | 'ragam' | 'aksara'>('vokal');

  const [tokenGateOpen, setTokenGateOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState<{type: 'map' | 'level'; level?: number} | null>(
    null,
  );

  const [assessmentOpen, setAssessmentOpen] = useState(false);
  const [assessmentTab, setAssessmentTab] = useState<'asesmen' | 'peringkat' | 'sertifikat'>(
    'asesmen',
  );
  const [cycleCheckTick, setCycleCheckTick] = useState(0);
  const [updateNotice, setUpdateNotice] = useState<string | null>(null);

  // Automatic 3-day rotating question bank
  const activeBank = useMemo(() => {
    void cycleCheckTick;
    return getActiveQuestionBank(Date.now());
  }, [cycleCheckTick]);

  // Notify when a new 3-day cycle is detected
  useEffect(() => {
    if (progress.lastQuestionCycle !== 0 && progress.lastQuestionCycle !== activeBank.cycle) {
      setUpdateNotice(`Soal baru tersedia! Memuat ${activeBank.packName}.`);
      const id = window.setTimeout(() => setUpdateNotice(null), 5000);
      setProgress((prev) => ({...prev, lastQuestionCycle: activeBank.cycle}));
      return () => window.clearTimeout(id);
    }
    if (progress.lastQuestionCycle === 0) {
      setProgress((prev) => ({...prev, lastQuestionCycle: activeBank.cycle}));
    }
  }, [activeBank.cycle, activeBank.packName, progress.lastQuestionCycle]);

  // Sync audio mute/music & persist progress
  useEffect(() => {
    setAudioMuted(progress.muted);
    setMusicEnabled(progress.musicEnabled);
    saveProgress(progress);
  }, [progress]);

  // Clean up background Kecapi Suling on unmount
  useEffect(() => {
    return () => {
      stopKecapiSuling();
    };
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (referenceOpen) setReferenceOpen(false);
        if (assessmentOpen) setAssessmentOpen(false);
        if (tokenGateOpen) setTokenGateOpen(false);
        return;
      }
      if (e.key.toLowerCase() === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        setProgress((prev) => ({...prev, muted: !prev.muted}));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [referenceOpen, assessmentOpen, tokenGateOpen]);

  const ensureMusicStarted = useCallback(() => {
    if (!progress.muted && progress.musicEnabled) {
      startKecapiSuling();
    }
  }, [progress.muted, progress.musicEnabled]);

  const handleToggleMute = useCallback(() => {
    setProgress((prev) => ({...prev, muted: !prev.muted}));
  }, []);

  const handleToggleMusic = useCallback(() => {
    setProgress((prev) => {
      const nextEnabled = !prev.musicEnabled;
      if (nextEnabled && !prev.muted) {
        startKecapiSuling();
      } else {
        stopKecapiSuling();
      }
      return {...prev, musicEnabled: nextEnabled};
    });
  }, []);

  const handleToggleSpeed = useCallback(() => {
    setProgress((prev) => ({
      ...prev,
      speechSpeed: prev.speechSpeed === 'normal' ? 'slow' : 'normal',
    }));
  }, []);

  const handleOpenReference = useCallback((tab: 'vokal' | 'ragam' | 'aksara' = 'vokal') => {
    setReferenceTab(tab);
    setReferenceOpen(true);
  }, []);

  const handleOpenAssessment = useCallback(
    (tab: 'asesmen' | 'peringkat' | 'sertifikat' = 'asesmen') => {
      setAssessmentTab(tab);
      setAssessmentOpen(true);
    },
    [],
  );

  const handleStartFromTitle = useCallback(() => {
    sfxClick();
    ensureMusicStarted();
    if (!progress.session?.tokenVerified) {
      setPendingAction({type: 'map'});
      setTokenGateOpen(true);
      return;
    }
    setSelectedLevel(Math.min(5, progress.unlockedLevel));
    setScreen('LEVEL_MAP');
  }, [ensureMusicStarted, progress.session?.tokenVerified, progress.unlockedLevel]);

  const handlePlayLevel = useCallback(
    (level: number) => {
      ensureMusicStarted();
      if (!progress.session?.tokenVerified) {
        setPendingAction({type: 'level', level});
        setTokenGateOpen(true);
        return;
      }
      setActiveLevel(level);
      setPlaySessionKey((k) => k + 1);
      setScreen('PLAYING');
    },
    [ensureMusicStarted, progress.session?.tokenVerified],
  );

  const handleTokenVerified = useCallback(
    (fullName: string) => {
      ensureMusicStarted();
      sfxLevelPass();
      setProgress((prev) => ({
        ...prev,
        session: {
          fullName,
          tokenVerified: true,
          verifiedAt: Date.now(),
        },
      }));
      setTokenGateOpen(false);
      if (pendingAction?.type === 'level' && pendingAction.level) {
        setActiveLevel(pendingAction.level);
        setPlaySessionKey((k) => k + 1);
        setScreen('PLAYING');
      } else {
        setSelectedLevel(Math.min(5, progress.unlockedLevel));
        setScreen('LEVEL_MAP');
      }
      setPendingAction(null);
    },
    [ensureMusicStarted, pendingAction, progress.unlockedLevel],
  );

  const handleFinishLevel = useCallback((summary: SessionSummary) => {
    let newlyUnlocked = false;
    setProgress((prev) => {
      const prevStat = prev.levelStats[summary.level];
      const shouldUnlockNext =
        summary.passed && summary.level < 5 && prev.unlockedLevel < summary.level + 1;
      newlyUnlocked = shouldUnlockNext;

      const updatedLevelStats = {
        ...prev.levelStats,
        [summary.level]: {
          bestScorePercent: Math.max(prevStat?.bestScorePercent ?? 0, summary.score100),
          bestCorrect: Math.max(prevStat?.bestCorrect ?? 0, summary.correctCount),
          totalQuestions: summary.totalCount,
          stars: Math.max(prevStat?.stars ?? 0, summary.stars),
          completed: Boolean(prevStat?.completed || summary.passed),
          attempts: (prevStat?.attempts ?? 0) + 1,
          bestStreak: Math.max(prevStat?.bestStreak ?? 0, summary.bestStreak),
          lastPlayedAt: Date.now(),
        },
      };

      const updatedRankings = prev.session?.fullName
        ? upsertRanking(prev.rankings, prev.session.fullName, updatedLevelStats)
        : prev.rankings;

      return {
        ...prev,
        unlockedLevel: shouldUnlockNext ? summary.level + 1 : prev.unlockedLevel,
        totalXp: prev.totalXp + summary.xpEarned,
        levelStats: updatedLevelStats,
        rankings: updatedRankings,
      };
    });

    if (summary.passed) {
      sfxLevelPass();
    }

    setLastSummary({...summary, newlyUnlockedNext: newlyUnlocked});
    setScreen('LEVEL_SUMMARY');
  }, []);

  const handleResetScores = useCallback(() => {
    setProgress((prev) => ({
      ...resetProgressKeepRankings(prev.rankings),
      session: prev.session,
      muted: prev.muted,
      musicEnabled: prev.musicEnabled,
      speechSpeed: prev.speechSpeed,
      lastQuestionCycle: activeBank.cycle,
    }));
    setSelectedLevel(1);
    setActiveLevel(1);
    setLastSummary(null);
    setScreen('LEVEL_MAP');
  }, [activeBank.cycle]);

  const handleResetAllAndChangePlayer = useCallback(() => {
    const fresh = resetProgressKeepRankings(progress.rankings);
    setProgress({
      ...fresh,
      muted: progress.muted,
      musicEnabled: progress.musicEnabled,
      speechSpeed: progress.speechSpeed,
      lastQuestionCycle: activeBank.cycle,
    });
    setSelectedLevel(1);
    setActiveLevel(1);
    setLastSummary(null);
    setPendingAction({type: 'map'});
    setTokenGateOpen(true);
    setScreen('TITLE_MENU');
  }, [activeBank.cycle, progress.muted, progress.musicEnabled, progress.rankings, progress.speechSpeed]);

  const handleResetEverythingFromKamus = useCallback(() => {
    const fresh = resetAllData();
    setProgress({...fresh, lastQuestionCycle: activeBank.cycle});
    setSelectedLevel(1);
    setActiveLevel(1);
    setLastSummary(null);
    setScreen('TITLE_MENU');
  }, [activeBank.cycle]);

  const handleCheckFreshQuestions = useCallback(() => {
    setCycleCheckTick((t) => t + 1);
    setUpdateNotice(
      `Bank soal sudah mutakhir (${activeBank.packName}). Pembaruan otomatis berikutnya: ${activeBank.nextUpdateLabel}.`,
    );
    window.setTimeout(() => setUpdateNotice(null), 4000);
  }, [activeBank.nextUpdateLabel, activeBank.packName]);

  const activeLevelData =
    activeBank.levels.find((l) => l.level === activeLevel) ?? activeBank.levels[0];
  const {rankTitle} = computeOverallScores(progress.levelStats);

  return (
    <>
      {updateNotice && (
        <div
          role="status"
          className="fixed bottom-4 right-4 z-[60] max-w-sm rounded-xl border border-[#D4A024] bg-[#143D2B] px-4 py-3 text-xs font-medium text-[#FBF9F2] shadow-xl animate-pop"
        >
          {updateNotice}
        </div>
      )}

      {screen === 'TITLE_MENU' && (
        <TitleScreen
          progress={progress}
          onStart={handleStartFromTitle}
          onContinueLevel={handlePlayLevel}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onOpenReference={() => handleOpenReference('vokal')}
          onOpenAssessment={() => handleOpenAssessment('asesmen')}
        />
      )}

      {screen === 'LEVEL_MAP' && (
        <LevelMap
          levels={activeBank.levels}
          progress={progress}
          editionName={activeBank.packName}
          nextUpdateLabel={activeBank.nextUpdateLabel}
          selectedLevel={selectedLevel}
          onSelectLevel={setSelectedLevel}
          onPlayLevel={handlePlayLevel}
          onBackTitle={() => setScreen('TITLE_MENU')}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onOpenReference={() => handleOpenReference('vokal')}
          onOpenAssessment={handleOpenAssessment}
          onResetScores={handleResetScores}
          onChangePlayer={handleResetAllAndChangePlayer}
          onCheckFreshQuestions={handleCheckFreshQuestions}
        />
      )}

      {screen === 'PLAYING' && (
        <PlayStage
          key={`${activeLevel}-${playSessionKey}`}
          levelData={activeLevelData}
          extraEnrichments={activeBank.extraEnrichments}
          muted={progress.muted}
          musicEnabled={progress.musicEnabled}
          speechSpeed={progress.speechSpeed}
          onToggleMute={handleToggleMute}
          onToggleMusic={handleToggleMusic}
          onToggleSpeed={handleToggleSpeed}
          onOpenReference={handleOpenReference}
          onBackToMap={() => {
            setSelectedLevel(activeLevel);
            setScreen('LEVEL_MAP');
          }}
          onRestartLevel={() => {
            setPlaySessionKey((k) => k + 1);
          }}
          onFinishLevel={handleFinishLevel}
        />
      )}

      {screen === 'LEVEL_SUMMARY' && lastSummary && (
        <LevelSummary
          levelData={activeLevelData}
          summary={lastSummary}
          rankTitle={rankTitle}
          hasNextLevel={activeLevel < activeBank.levels.length}
          onNextLevel={() => {
            const next = Math.min(activeBank.levels.length, activeLevel + 1);
            setSelectedLevel(next);
            handlePlayLevel(next);
          }}
          onRetry={() => handlePlayLevel(activeLevel)}
          onBackToMap={() => {
            setSelectedLevel(
              lastSummary.passed && activeLevel < 5 ? activeLevel + 1 : activeLevel,
            );
            setScreen('LEVEL_MAP');
          }}
          onOpenCertificate={() => handleOpenAssessment('sertifikat')}
        />
      )}

      <TokenGateModal
        open={tokenGateOpen}
        defaultName={progress.session?.fullName ?? ''}
        onVerified={handleTokenVerified}
        onClose={() => {
          setTokenGateOpen(false);
          setPendingAction(null);
        }}
      />

      <AssessmentModal
        open={assessmentOpen}
        initialTab={assessmentTab}
        levels={activeBank.levels}
        progress={progress}
        editionName={activeBank.packName}
        nextUpdateLabel={activeBank.nextUpdateLabel}
        onClose={() => setAssessmentOpen(false)}
        onCheckFreshQuestions={handleCheckFreshQuestions}
      />

      <ReferenceModal
        open={referenceOpen}
        initialTab={referenceTab}
        speechSpeed={progress.speechSpeed}
        onClose={() => setReferenceOpen(false)}
        onResetProgress={handleResetEverythingFromKamus}
      />
    </>
  );
}
