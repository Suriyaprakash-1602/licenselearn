import React, { useCallback, useEffect, useState } from 'react';
import { Award } from 'lucide-react';
import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { ExamConfig, ExamResultRecord, PlayerProgress, ViewId } from './types';
import { ACHIEVEMENTS, LEVEL_PASS_THRESHOLDS, XP_REWARDS } from './data/config';
import { audio } from './utils/audio';
import { createDefaultProgress, evaluateAchievements, isLevelUnlocked, loadProgress, saveProgress } from './utils/storage';
import { Navbar } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { ProgressView } from './components/ProgressView';
import { AchievementsView } from './components/AchievementsView';
import { SettingsView } from './components/SettingsView';
import { HowToPlayView } from './components/HowToPlayView';
import { Level1Signs } from './components/levels/Level1Signs';
import { Level2Rules } from './components/levels/Level2Rules';
import { Level3Simulator } from './components/levels/Level3Simulator';
import { Level4Exam } from './components/levels/Level4Exam';

interface ToastItem {
  id: string;
  title: string;
  subtitle: string;
}

export const App: React.FC = () => {
  const [progress, setProgress] = useState<PlayerProgress>(() => loadProgress());
  const [view, setView] = useState<ViewId>('dashboard');
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    saveProgress(progress);
    audio.setSettings(progress.sound);
  }, [progress]);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let removeListener: (() => void) | undefined;
    CapApp.addListener('backButton', () => {
      setView((current) => {
        if (current !== 'dashboard') {
          return 'dashboard';
        }
        CapApp.exitApp();
        return current;
      });
    }).then((handle) => {
      removeListener = () => handle.remove();
    });
    return () => {
      removeListener?.();
    };
  }, []);

  const pushToast = useCallback((title: string, subtitle: string) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, subtitle }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const applyAchievementsCheck = useCallback(
    (next: PlayerProgress): PlayerProgress => {
      const prevSet = new Set(next.achievements);
      const updated = evaluateAchievements(next);
      const newlyEarned = updated.filter((id) => !prevSet.has(id));
      if (newlyEarned.length > 0) {
        audio.achievementUnlock();
        newlyEarned.forEach((id) => {
          const def = ACHIEVEMENTS.find((a) => a.id === id);
          if (def) {
            pushToast(`Achievement Unlocked: ${def.title}`, def.description);
          }
        });
      }
      return { ...next, achievements: updated };
    },
    [pushToast]
  );

  const handleRecordAnswer = useCallback(
    (category: string, isCorrect: boolean, xp: number, points = 0) => {
      setProgress((prev) => {
        const curCat = prev.categoryStats[category] ?? { attempted: 0, correct: 0 };
        const nextStreak = isCorrect ? prev.currentStreak + 1 : 0;
        return {
          ...prev,
          totalXP: Math.max(0, prev.totalXP + xp),
          totalPoints: Math.max(0, prev.totalPoints + points),
          questionsAttempted: prev.questionsAttempted + 1,
          correctAnswers: prev.correctAnswers + (isCorrect ? 1 : 0),
          currentStreak: nextStreak,
          bestStreak: Math.max(prev.bestStreak, nextStreak),
          categoryStats: {
            ...prev.categoryStats,
            [category]: {
              attempted: curCat.attempted + 1,
              correct: curCat.correct + (isCorrect ? 1 : 0),
            },
          },
        };
      });
    },
    []
  );

  const handleCompleteLevel = useCallback(
    (level: 1 | 2 | 3, percentage: number, earnedXP: number, isPerfect: boolean) => {
      setProgress((prev) => {
        const cur = prev.levels[level];
        const passed = percentage >= LEVEL_PASS_THRESHOLDS[level];
        const bonusXP =
          (passed && !cur.completed ? XP_REWARDS.LEVEL_COMPLETE : 0) +
          (isPerfect ? XP_REWARDS.PERFECT_LEVEL_BONUS : 0);

        const next: PlayerProgress = {
          ...prev,
          totalXP: prev.totalXP + bonusXP,
          totalPoints: prev.totalPoints + bonusXP,
          perfectPracticeAchieved: prev.perfectPracticeAchieved || isPerfect,
          levels: {
            ...prev.levels,
            [level]: {
              completed: cur.completed || passed,
              bestScore: Math.max(cur.bestScore, percentage),
              attempts: cur.attempts + 1,
              bestXP: Math.max(cur.bestXP, earnedXP + bonusXP),
              lastPlayed: new Date().toISOString(),
            },
          },
        };
        return applyAchievementsCheck(next);
      });
    },
    [applyAchievementsCheck]
  );

  const handleRecordExam = useCallback(
    (
      record: ExamResultRecord,
      categoryDeltas: Record<string, { attempted: number; correct: number }>,
      earnedXP: number
    ) => {
      setProgress((prev) => {
        const nextCats = { ...prev.categoryStats };
        let addAtt = 0;
        let addCor = 0;
        Object.entries(categoryDeltas).forEach(([cat, delta]) => {
          const existing = nextCats[cat] ?? { attempted: 0, correct: 0 };
          nextCats[cat] = {
            attempted: existing.attempted + delta.attempted,
            correct: existing.correct + delta.correct,
          };
          addAtt += delta.attempted;
          addCor += delta.correct;
        });

        const curL4 = prev.levels[4];
        const next: PlayerProgress = {
          ...prev,
          totalXP: prev.totalXP + earnedXP,
          totalPoints: prev.totalPoints + earnedXP,
          questionsAttempted: prev.questionsAttempted + addAtt,
          correctAnswers: prev.correctAnswers + addCor,
          categoryStats: nextCats,
          examHistory: [...prev.examHistory, record],
          bestExamScore: Math.max(prev.bestExamScore, record.percentage),
          perfectPracticeAchieved: prev.perfectPracticeAchieved || record.percentage === 100,
          levels: {
            ...prev.levels,
            4: {
              completed: curL4.completed || record.passed,
              bestScore: Math.max(curL4.bestScore, record.percentage),
              attempts: curL4.attempts + 1,
              bestXP: Math.max(curL4.bestXP, earnedXP),
              lastPlayed: record.date,
            },
          },
        };
        return applyAchievementsCheck(next);
      });
    },
    [applyAchievementsCheck]
  );

  const handleNavigate = (target: ViewId) => {
    if (target === 'level2' && !isLevelUnlocked(progress, 2)) {
      pushToast('Level 2 Locked', 'Complete Level 1 with ≥70% to unlock Road Rules Academy.');
      return;
    }
    if (target === 'level3' && !isLevelUnlocked(progress, 3)) {
      pushToast('Level 3 Locked', 'Complete Level 2 with ≥75% to unlock Smart Driver Challenge.');
      return;
    }
    if (target === 'level4' && !isLevelUnlocked(progress, 4)) {
      pushToast('Level 4 Locked', 'Complete Level 3 with ≥80% to unlock the RTO Exam Simulator.');
      return;
    }
    setView(target);
    window.scrollTo(0, 0);
  };

  const handleUpdate = (patch: Partial<PlayerProgress>) => {
    setProgress((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateExamConfig = (cfg: ExamConfig) => {
    setProgress((prev) => ({ ...prev, stateId: cfg.stateId, examConfig: cfg }));
  };

  const handleImport = (imported: PlayerProgress) => {
    setProgress(imported);
    saveProgress(imported);
    pushToast('Backup Restored', 'Your saved LicenseLearn progress has been loaded.');
  };

  const handleReset = () => {
    const fresh = createDefaultProgress();
    setProgress(fresh);
    saveProgress(fresh);
    pushToast('Progress Reset', 'Your LicenseLearn statistics have been cleared.');
    setView('dashboard');
  };

  const handleToggleMute = () => {
    setProgress((prev) => ({
      ...prev,
      sound: { ...prev.sound, muted: !prev.sound.muted },
    }));
  };

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      <Navbar
        currentView={view}
        onNavigate={handleNavigate}
        progress={progress}
        onToggleMute={handleToggleMute}
      />

      <main id="main-content" className="main-container" tabIndex={-1}>
        {view === 'dashboard' && <Dashboard progress={progress} onNavigate={handleNavigate} />}
        {view === 'level1' && (
          <Level1Signs
            onRecordAnswer={handleRecordAnswer}
            onCompleteLevel={handleCompleteLevel}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'level2' && (
          <Level2Rules
            onRecordAnswer={handleRecordAnswer}
            onCompleteLevel={handleCompleteLevel}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'level3' && (
          <Level3Simulator
            onRecordAnswer={handleRecordAnswer}
            onCompleteLevel={handleCompleteLevel}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'level4' && (
          <Level4Exam
            progress={progress}
            onUpdateConfig={handleUpdateExamConfig}
            onRecordExam={handleRecordExam}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'progress' && <ProgressView progress={progress} onNavigate={handleNavigate} />}
        {view === 'achievements' && <AchievementsView progress={progress} onNavigate={handleNavigate} />}
        {view === 'settings' && (
          <SettingsView
            progress={progress}
            onUpdate={handleUpdate}
            onImport={handleImport}
            onReset={handleReset}
            onNavigate={handleNavigate}
          />
        )}
        {view === 'howto' && <HowToPlayView onNavigate={handleNavigate} />}
      </main>

      <footer className="app-footer">
        <div className="footer-inner">
          <div>
            <strong>LicenseLearn</strong> — Learn. Practice. Drive. · Indian Road Safety &amp; RTO Preparation Game
          </div>
          <div>
            Educational simulator only · Verify official rules at{' '}
            <a href="https://parivahan.gov.in" target="_blank" rel="noreferrer" style={{ color: '#F5B800' }}>
              parivahan.gov.in
            </a>
          </div>
        </div>
      </footer>

      {toasts.length > 0 && (
        <div className="toast-stack" role="status" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className="toast-item">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 800, color: '#F5B800' }}>
                <Award size={16} />
                {t.title}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#E2E8F0', marginTop: 3 }}>{t.subtitle}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
