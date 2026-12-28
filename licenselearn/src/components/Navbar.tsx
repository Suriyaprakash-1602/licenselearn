import React from 'react';
import { Home, BarChart3, Trophy, Settings, HelpCircle, Volume2, VolumeX, Zap } from 'lucide-react';
import { PlayerProgress, ViewId } from '../types';
import { Logo } from './Logo';
import { audio } from '../utils/audio';

interface NavbarProps {
  currentView: ViewId;
  onNavigate: (view: ViewId) => void;
  progress: PlayerProgress;
  onToggleMute: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ currentView, onNavigate, progress, onToggleMute }) => {
  const navItems: { id: ViewId; label: string; icon: React.ReactNode }[] = [
    { id: 'dashboard', label: 'Home', icon: <Home size={16} /> },
    { id: 'progress', label: 'My Progress', icon: <BarChart3 size={16} /> },
    { id: 'achievements', label: 'Achievements', icon: <Trophy size={16} /> },
    { id: 'howto', label: 'How to Play', icon: <HelpCircle size={16} /> },
    { id: 'settings', label: 'Settings', icon: <Settings size={16} /> },
  ];

  const handleNav = (id: ViewId) => {
    audio.click();
    onNavigate(id);
  };

  return (
    <>
      <header className="navbar">
        <div className="navbar-inner">
          <button className="nav-brand-btn" onClick={() => handleNav('dashboard')} aria-label="LicenseLearn Home">
            <Logo compact />
          </button>

          <nav className="nav-links" aria-label="Main navigation">
            {navItems.map((item) => (
              <button
                key={item.id}
                className={`nav-link ${currentView === item.id ? 'active' : ''}`}
                onClick={() => handleNav(item.id)}
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="nav-right">
            <div className="xp-pill" title="Total Experience Points">
              <Zap size={14} />
              <span>{progress.totalXP} XP</span>
            </div>
            <button
              className="icon-btn"
              onClick={onToggleMute}
              aria-label={progress.sound.muted ? 'Unmute sound effects' : 'Mute sound effects'}
              title={progress.sound.muted ? 'Sound Off (Click to Unmute)' : 'Sound On (Click to Mute)'}
            >
              {progress.sound.muted ? <VolumeX size={18} /> : <Volume2 size={18} />}
            </button>
          </div>
        </div>
      </header>

      <nav className="mobile-bottom-nav no-print" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            className={`mobile-tab ${currentView === item.id ? 'active' : ''}`}
            onClick={() => handleNav(item.id)}
          >
            {item.icon}
            <span>{item.id === 'progress' ? 'Progress' : item.id === 'achievements' ? 'Badges' : item.id === 'howto' ? 'Guide' : item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
};
