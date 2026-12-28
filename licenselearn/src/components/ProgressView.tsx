import React from 'react';
import { Award, CheckCircle2, Clock, Download, Target, TrendingUp } from 'lucide-react';
import { PlayerProgress, ViewId } from '../types';
import { LEVEL_METADATA } from '../data/config';
import { BANK_STATS } from '../data/questionBank';
import { formatTime } from '../utils/shuffle';
import { getAccuracy, getDriverRank } from '../utils/storage';

interface ProgressViewProps {
  progress: PlayerProgress;
  onNavigate: (view: ViewId) => void;
}

export const ProgressView: React.FC<ProgressViewProps> = ({ progress, onNavigate }) => {
  const accuracy = getAccuracy(progress);
  const rank = getDriverRank(progress.totalXP);
  const completedLevels = ([1, 2, 3, 4] as const).filter((id) => progress.levels[id].completed).length;
  const categories = Object.entries(progress.categoryStats).sort((a, b) => b[1].attempted - a[1].attempted);
  const weakestCategory = categories
    .filter(([, data]) => data.attempted >= 2)
    .map(([cat, data]) => ({ cat, pct: Math.round((data.correct / data.attempted) * 100), attempted: data.attempted }))
    .sort((a, b) => a.pct - b.pct)[0];

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `licenselearn-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div>
      <div className="level-header">
        <div>
          <h1>My Progress &amp; Analytics</h1>
          <p className="sub">
            Driver Rank: <strong>{rank.title}</strong> · Question Bank: {BANK_STATS.total} curated questions
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button className="btn btn-outline btn-sm" onClick={handleExport}>
            <Download size={15} /> Export Backup
          </button>
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
            Back to Dashboard
          </button>
        </div>
      </div>

      <div className="stats-grid" style={{ marginBottom: 22 }}>
        <div className="stat-card">
          <div className="label">Total XP</div>
          <div className="value">{progress.totalXP}</div>
        </div>
        <div className="stat-card">
          <div className="label">Total Points</div>
          <div className="value">{progress.totalPoints}</div>
        </div>
        <div className="stat-card">
          <div className="label">Levels Completed</div>
          <div className="value">{completedLevels} / 4</div>
        </div>
        <div className="stat-card">
          <div className="label">Accuracy</div>
          <div className="value">{accuracy}%</div>
        </div>
        <div className="stat-card">
          <div className="label">Questions Attempted</div>
          <div className="value">{progress.questionsAttempted}</div>
        </div>
        <div className="stat-card">
          <div className="label">Correct Answers</div>
          <div className="value">{progress.correctAnswers}</div>
        </div>
        <div className="stat-card">
          <div className="label">Mock Exam Attempts</div>
          <div className="value">{progress.examHistory.length}</div>
        </div>
        <div className="stat-card">
          <div className="label">Best Exam Score</div>
          <div className="value">{progress.bestExamScore}%</div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 22 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Target size={20} color="#0284C7" /> Level Completion Summary
        </h3>
        <div style={{ display: 'grid', gap: 14 }}>
          {LEVEL_METADATA.map((lvl) => {
            const st = progress.levels[lvl.id];
            return (
              <div key={lvl.id} style={{ borderBottom: '1px solid #E2E8F0', paddingBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span className="badge badge-navy">Level {lvl.id}</span>
                    <strong>{lvl.title}</strong>
                    {st.completed && <CheckCircle2 size={16} color="#10B981" />}
                  </div>
                  <div style={{ fontSize: '0.86rem', color: '#475569' }}>
                    Best: <strong>{st.bestScore}%</strong> · Attempts: {st.attempts} · Best XP: {st.bestXP}
                  </div>
                </div>
                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${st.bestScore}%`,
                      background: st.completed ? '#10B981' : lvl.accent,
                    }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 22 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <TrendingUp size={20} color="#10B981" /> Category Accuracy Breakdown
        </h3>
        {weakestCategory && weakestCategory.pct < 80 && (
          <div style={{ background: '#FEF3C7', border: '1px solid #FDE68A', color: '#78350F', borderRadius: 10, padding: '10px 14px', fontSize: '0.86rem', marginBottom: 14 }}>
            <strong>Recommended Focus:</strong> Practice <strong>{weakestCategory.cat}</strong> next ({weakestCategory.pct}% accuracy across {weakestCategory.attempted} questions).
          </div>
        )}
        {categories.length === 0 ? (
          <p style={{ color: '#64748B', fontSize: '0.92rem' }}>
            Start playing any level to track your strengths across traffic signs, rules, safety, and legal categories.
          </p>
        ) : (
          <div style={{ display: 'grid', gap: 12 }}>
            {categories.map(([cat, data]) => {
              const pct = data.attempted > 0 ? Math.round((data.correct / data.attempted) * 100) : 0;
              return (
                <div key={cat}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', marginBottom: 5 }}>
                    <strong>{cat}</strong>
                    <span>
                      {data.correct}/{data.attempted} ({pct}%)
                    </span>
                  </div>
                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{
                        width: `${pct}%`,
                        background: pct >= 75 ? '#10B981' : pct >= 50 ? '#F59E0B' : '#EF4444',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="panel">
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
          <Award size={20} color="#6366F1" /> RTO Mock Exam History
        </h3>
        {progress.examHistory.length === 0 ? (
          <p style={{ color: '#64748B', fontSize: '0.92rem' }}>
            No mock exam attempts recorded yet. Unlock and complete Level 4 to record results and earn your certificate.
          </p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>State Preset</th>
                  <th>Score</th>
                  <th>Pass Mark</th>
                  <th>Time</th>
                  <th>Result</th>
                </tr>
              </thead>
              <tbody>
                {[...progress.examHistory].reverse().map((rec) => (
                  <tr key={rec.id}>
                    <td>{new Date(rec.date).toLocaleDateString('en-IN')}</td>
                    <td>{rec.stateName}</td>
                    <td>
                      <strong>
                        {rec.correct}/{rec.total} ({rec.percentage}%)
                      </strong>
                    </td>
                    <td>{rec.passPercent}%</td>
                    <td>
                      <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                      {formatTime(rec.timeConsumedSec)}
                    </td>
                    <td>
                      <span className={`badge ${rec.passed ? 'badge-complete' : 'badge-hard'}`}>
                        {rec.passed ? 'PASSED' : 'RETRY'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
