import React from 'react';
import { Award, BookOpen, CheckCircle2, Lock, Shield, Signpost, Star, Trophy } from 'lucide-react';
import { PlayerProgress, ViewId } from '../types';
import { ACHIEVEMENTS } from '../data/config';

interface AchievementsViewProps {
  progress: PlayerProgress;
  onNavigate: (view: ViewId) => void;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ progress, onNavigate }) => {
  const renderIcon = (icon: string) => {
    switch (icon) {
      case 'sign': return <Signpost size={26} />;
      case 'book': return <BookOpen size={26} />;
      case 'shield': return <Shield size={26} />;
      case 'star': return <Star size={26} />;
      case 'award': return <Award size={26} />;
      default: return <Trophy size={26} />;
    }
  };

  return (
    <div>
      <div className="level-header">
        <div>
          <h1>Achievements &amp; Badges</h1>
          <p className="sub">
            Unlocked <strong>{progress.achievements.length}</strong> of {ACHIEVEMENTS.length} driving education badges
          </p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
          Back to Dashboard
        </button>
      </div>

      <div className="ach-grid">
        {ACHIEVEMENTS.map((ach) => {
          const unlocked = progress.achievements.includes(ach.id);
          return (
            <div key={ach.id} className={`ach-card ${unlocked ? '' : 'locked'}`}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div className="ach-icon" style={{ background: unlocked ? ach.color : '#64748B' }}>
                  {renderIcon(ach.icon)}
                </div>
                {unlocked ? (
                  <span className="badge badge-complete">
                    <CheckCircle2 size={12} /> Unlocked
                  </span>
                ) : (
                  <span className="badge badge-locked">
                    <Lock size={12} /> Locked
                  </span>
                )}
              </div>
              <h3>{ach.title}</h3>
              <p style={{ fontSize: '0.89rem', color: '#475569' }}>{ach.description}</p>
              <div style={{ marginTop: 'auto', fontSize: '0.78rem', fontWeight: 700, color: '#0B1B3B' }}>
                Requirement: {ach.criteriaText}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
