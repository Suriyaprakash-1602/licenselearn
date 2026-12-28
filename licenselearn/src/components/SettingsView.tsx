import React, { useState } from 'react';
import { RotateCcw, Save, Upload, Volume2, VolumeX } from 'lucide-react';
import { PlayerProgress, VehiclePreference, ViewId } from '../types';
import { STATE_PRESETS } from '../data/config';
import { audio } from '../utils/audio';
import { parseProgressBackup } from '../utils/storage';

interface SettingsViewProps {
  progress: PlayerProgress;
  onUpdate: (patch: Partial<PlayerProgress>) => void;
  onImport: (imported: PlayerProgress) => void;
  onReset: () => void;
  onNavigate: (view: ViewId) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ progress, onUpdate, onImport, onReset, onNavigate }) => {
  const [name, setName] = useState(progress.playerName);
  const [savedMsg, setSavedMsg] = useState('');
  const [importMsg, setImportMsg] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseProgressBackup(String(reader.result ?? ''));
      if (parsed) {
        onImport(parsed);
        setName(parsed.playerName);
        setImportMsg('Backup restored successfully!');
        audio.correct();
      } else {
        setImportMsg('Invalid backup file — please choose a LicenseLearn JSON export.');
        audio.incorrect();
      }
      setTimeout(() => setImportMsg(''), 3500);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const selectedState = STATE_PRESETS.find((s) => s.id === progress.stateId) ?? STATE_PRESETS[0];

  const handleSaveProfile = () => {
    const clean = name.trim() || 'Learner Driver';
    onUpdate({ playerName: clean });
    audio.click();
    setSavedMsg('Profile saved!');
    setTimeout(() => setSavedMsg(''), 2000);
  };

  const handleStateChange = (stateId: string) => {
    const preset = STATE_PRESETS.find((s) => s.id === stateId) ?? STATE_PRESETS[0];
    onUpdate({
      stateId: preset.id,
      examConfig: {
        stateId: preset.id,
        numQuestions: preset.examQuestionsDefault,
        durationMinutes: preset.examDurationMinDefault,
        passPercent: preset.passPercentDefault,
      },
    });
    audio.click();
  };

  return (
    <div>
      <div className="level-header">
        <div>
          <h1>Settings &amp; Configuration</h1>
          <p className="sub">Personalise your profile, regional RTO practice defaults, audio, and progression options.</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
          Back to Dashboard
        </button>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 14 }}>Learner Profile</h3>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="player-name-input">Display Name (appears on Certificate)</label>
            <input
              id="player-name-input"
              type="text"
              maxLength={40}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
            />
          </div>
          <div className="form-field">
            <label htmlFor="vehicle-pref">Licence Preparation Track</label>
            <select
              id="vehicle-pref"
              value={progress.vehiclePreference}
              onChange={(e) => onUpdate({ vehiclePreference: e.target.value as VehiclePreference })}
            >
              <option value="both">Both Two-Wheeler &amp; Four-Wheeler</option>
              <option value="two-wheeler">Two-Wheeler (MCWG / MCWOG)</option>
              <option value="four-wheeler">Four-Wheeler (LMV)</option>
            </select>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 14 }}>
          <button className="btn btn-navy btn-sm" onClick={handleSaveProfile}>
            <Save size={15} /> Save Name
          </button>
          {savedMsg && <span style={{ color: '#059669', fontWeight: 700, fontSize: '0.88rem' }}>{savedMsg}</span>}
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 6 }}>State / UT Exam Defaults (Configurable)</h3>
        <p style={{ fontSize: '0.86rem', color: '#475569', marginBottom: 14 }}>
          Select a practice preset. These values are editable inside Level 4 and are NOT guaranteed official RTO rules.
        </p>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="state-select">State / Region Preset</label>
            <select id="state-select" value={progress.stateId} onChange={(e) => handleStateChange(e.target.value)}>
              {STATE_PRESETS.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.name}
                </option>
              ))}
            </select>
          </div>
          <div style={{ background: '#F1F5F9', padding: 12, borderRadius: 10, fontSize: '0.84rem', color: '#334155' }}>
            <strong>Preset Defaults:</strong> {selectedState.examQuestionsDefault} questions ·{' '}
            {selectedState.examDurationMinDefault} min · {selectedState.passPercentDefault}% pass mark.
            <br />
            <span style={{ color: '#64748B' }}>{selectedState.note}</span>
          </div>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 14 }}>Sound &amp; Audio Feedback</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
          <button
            className="btn btn-outline btn-sm"
            onClick={() => onUpdate({ sound: { ...progress.sound, muted: !progress.sound.muted } })}
          >
            {progress.sound.muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
            {progress.sound.muted ? 'Unmute Sound' : 'Mute Sound'}
          </button>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: 1, minWidth: 220 }}>
            <label htmlFor="vol-slider" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
              Volume ({Math.round(progress.sound.volume * 100)}%)
            </label>
            <input
              id="vol-slider"
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={progress.sound.volume}
              onChange={(e) => onUpdate({ sound: { ...progress.sound, volume: Number(e.target.value) } })}
              style={{ flex: 1 }}
            />
          </div>
          <button className="btn btn-outline btn-sm" onClick={() => audio.correct()}>
            Test Sound
          </button>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 8 }}>Instructor / Testing Option</h3>
        <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', fontSize: '0.92rem' }}>
          <input
            type="checkbox"
            checked={progress.unlockAllPreview}
            onChange={(e) => onUpdate({ unlockAllPreview: e.target.checked })}
          />
          <span>
            <strong>Preview Unlock All Levels</strong> (allows instructors or reviewers to jump straight into Levels 2–4 without completing prerequisites first)
          </span>
        </label>
      </div>

      <div className="panel" style={{ marginBottom: 18 }}>
        <h3 style={{ marginBottom: 8 }}>Restore Progress Backup</h3>
        <p style={{ fontSize: '0.88rem', color: '#475569', marginBottom: 12 }}>
          Import a previously exported LicenseLearn JSON backup file to restore your XP, levels, exam history, and badges.
        </p>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <label className="btn btn-outline btn-sm" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> Import JSON Backup
            <input type="file" accept="application/json,.json" onChange={handleImportFile} style={{ display: 'none' }} />
          </label>
          {importMsg && (
            <span style={{ fontSize: '0.86rem', fontWeight: 700, color: importMsg.startsWith('Invalid') ? '#DC2626' : '#059669' }}>
              {importMsg}
            </span>
          )}
        </div>
      </div>

      <div className="panel" style={{ borderColor: '#FECACA', background: '#FEF2F2' }}>
        <h3 style={{ color: '#991B1B', marginBottom: 6 }}>Reset All Progress</h3>
        <p style={{ fontSize: '0.88rem', color: '#7F1D1D', marginBottom: 12 }}>
          Clears saved XP, level scores, exam history, and badges stored in this browser.
        </p>
        {!confirmReset ? (
          <button className="btn btn-danger btn-sm" onClick={() => setConfirmReset(true)}>
            <RotateCcw size={15} /> Reset Progress
          </button>
        ) : (
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => {
                onReset();
                setConfirmReset(false);
                setName('Learner Driver');
              }}
            >
              Confirm Permanent Reset
            </button>
            <button className="btn btn-outline btn-sm" onClick={() => setConfirmReset(false)}>
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
