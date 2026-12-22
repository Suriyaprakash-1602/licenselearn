import React from 'react';
import { Play, Lock, CheckCircle2, ArrowRight, Info, ShieldCheck, BookOpen, Car, ClipboardCheck } from 'lucide-react';
import { PlayerProgress, ViewId } from '../types';
import { LEVEL_METADATA, STATE_PRESETS } from '../data/config';
import { BANK_STATS } from '../data/questionBank';
import { getAccuracy, getDriverRank, isLevelUnlocked } from '../utils/storage';
import { TrafficSignSVG } from './TrafficSignSVG';
import { audio } from '../utils/audio';

interface DashboardProps {
  progress: PlayerProgress;
  onNavigate: (view: ViewId) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ progress, onNavigate }) => {
  const rank = getDriverRank(progress.totalXP);
  const accuracy = getAccuracy(progress);
  const completedCount = ([1, 2, 3, 4] as const).filter((lvl) => progress.levels[lvl].completed).length;
  const activeState = STATE_PRESETS.find((s) => s.id === progress.stateId) ?? STATE_PRESETS[0];

  const getContinueTarget = (): { view: ViewId; label: string } => {
    if (!progress.levels[1].completed) return { view: 'level1', label: progress.levels[1].attempts > 0 ? 'Continue Level 1' : 'Start Learning' };
    if (!progress.levels[2].completed) return { view: 'level2', label: 'Continue Level 2' };
    if (!progress.levels[3].completed) return { view: 'level3', label: 'Continue Level 3' };
    if (!progress.levels[4].completed) return { view: 'level4', label: 'Take RTO Exam' };
    return { view: 'level4', label: 'Retake Mock Exam' };
  };

  const continueTarget = getContinueTarget();

  const handleGo = (view: ViewId) => {
    audio.click();
    onNavigate(view);
  };

  const renderLevelGraphic = (id: 1 | 2 | 3 | 4) => {
    if (id === 1) return <TrafficSignSVG signId="stop" size={48} />;
    if (id === 2) return <BookOpen size={32} color="#0284C7" strokeWidth={2.2} />;
    if (id === 3) return <Car size={32} color="#059669" strokeWidth={2.2} />;
    return <ClipboardCheck size={32} color="#4F46E5" strokeWidth={2.2} />;
  };

  return (
    <div>
      <section className="hero-card">
        <div>
          <div className="hero-badge">
            <ShieldCheck size={14} /> India RTO Prep · {BANK_STATS.total}+ Curated Questions
          </div>
          <h1>
            Learn. Practice. <span>Drive.</span>
          </h1>
          <p className="hero-desc">
            Master Indian traffic signs, road laws, defensive driving decisions, and computer-based
            learner&rsquo;s licence mock exams across four distinct interactive game levels.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={() => handleGo(continueTarget.view)}>
              <Play size={18} fill="currentColor" />
              {continueTarget.label}
            </button>
            <button className="btn btn-ghost-light" onClick={() => handleGo('progress')}>
              My Progress
              <ArrowRight size={16} />
            </button>
            <button className="btn btn-ghost-light" onClick={() => handleGo('howto')}>
              How to Play
            </button>
          </div>
        </div>

        <div className="hero-profile-panel">
          <div className="profile-top">
            <div className="avatar-circle">{progress.playerName.trim().charAt(0).toUpperCase() || 'L'}</div>
            <div>
              <div style={{ fontWeight: 800, fontSize: '1.05rem' }}>{progress.playerName}</div>
              <div style={{ fontSize: '0.8rem', color: '#F5B800', fontWeight: 700 }}>{rank.title}</div>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#CBD5E1' }}>
            <span>XP Progress</span>
            <strong style={{ color: '#fff' }}>
              {progress.totalXP} / {rank.nextXP} XP
            </strong>
          </div>
          <div className="rank-bar-track">
            <div className="rank-bar-fill" style={{ width: `${Math.min(100, rank.progressPct)}%` }} />
          </div>

          <div className="mini-stats-row">
            <div className="mini-stat">
              <strong>{completedCount}/4</strong>
              <span>Levels</span>
            </div>
            <div className="mini-stat">
              <strong>{accuracy}%</strong>
              <span>Accuracy</span>
            </div>
            <div className="mini-stat">
              <strong>{progress.achievements.length}/6</strong>
              <span>Badges</span>
            </div>
          </div>
        </div>
      </section>

      <div className="disclaimer-strip">
        <Info size={18} style={{ flexShrink: 0 }} />
        <div>
          <strong>Educational Practice Notice ({activeState.shortName}):</strong> General road-safety
          knowledge and IRC:67 / Motor Vehicles Act principles are used here. Exam length, timer, and
          pass percentage are <strong>configurable practice defaults</strong> — always confirm current
          state-specific rules on your official RTO / Parivahan Sarathi portal.
        </div>
      </div>

      <div className="section-header">
        <div>
          <h2>Four-Stage Learning Journey</h2>
          <p>Complete each level to unlock the next and earn your LicenseLearn Driving Knowledge Certificate.</p>
        </div>
        {progress.unlockAllPreview && (
          <span className="badge badge-hard">Preview Unlock Mode Active</span>
        )}
      </div>

      <section className="levels-grid">
        {LEVEL_METADATA.map((lvl) => {
          const unlocked = isLevelUnlocked(progress, lvl.id);
          const stat = progress.levels[lvl.id];
          const diffClass =
            lvl.difficulty === 'Easy'
              ? 'badge-easy'
              : lvl.difficulty === 'Medium'
                ? 'badge-medium'
                : lvl.difficulty === 'Hard'
                  ? 'badge-hard'
                  : 'badge-advanced';

          return (
            <article key={lvl.id} className={`level-card ${!unlocked ? 'locked' : ''}`}>
              <div className="level-card-accent" style={{ background: unlocked ? lvl.accent : '#94A3B8' }} />
              <div className="level-card-top">
                <div>
                  <div className="badge-row" style={{ marginBottom: 8 }}>
                    <span className="badge badge-navy">Level {lvl.id}</span>
                    <span className={`badge ${diffClass}`}>{lvl.difficulty}</span>
                    {stat.completed && (
                      <span className="badge badge-complete">
                        <CheckCircle2 size={12} /> Completed
                      </span>
                    )}
                    {!unlocked && (
                      <span className="badge badge-locked">
                        <Lock size={12} /> Locked
                      </span>
                    )}
                  </div>
                  <h3>{lvl.title}</h3>
                </div>
                <div className="level-graphic">{renderLevelGraphic(lvl.id)}</div>
              </div>

              <p className="desc">{lvl.tagline}</p>

              <div className="challenge-chips">
                {lvl.challenges.map((chip) => (
                  <span key={chip} className="challenge-chip">
                    {chip}
                  </span>
                ))}
              </div>

              <div className="level-card-footer">
                <div className="score-meta">
                  {stat.attempts > 0 ? (
                    <>
                      Best Score: <strong>{stat.bestScore}%</strong> · Target: {lvl.passPercent}%
                    </>
                  ) : (
                    <>
                      Pass target: <strong>{lvl.passPercent}%</strong> to{' '}
                      {lvl.id < 4 ? `unlock Level ${lvl.id + 1}` : 'earn certificate'}
                    </>
                  )}
                </div>
                <button
                  className={`btn btn-sm ${unlocked ? (stat.completed ? 'btn-outline' : 'btn-navy') : 'btn-outline'}`}
                  disabled={!unlocked}
                  onClick={() => handleGo(lvl.view)}
                >
                  {unlocked ? (
                    <>
                      <Play size={14} fill="currentColor" />
                      {stat.attempts > 0 ? 'Play Again' : 'Play'}
                    </>
                  ) : (
                    <>
                      <Lock size={14} /> Complete L{lvl.id - 1}
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>
    </div>
  );
};
