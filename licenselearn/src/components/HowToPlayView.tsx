import React from 'react';
import { BookOpen, Car, ClipboardCheck, ShieldAlert, Signpost, Trophy } from 'lucide-react';
import { ViewId } from '../types';
import { BANK_STATS } from '../data/questionBank';

interface HowToPlayViewProps {
  onNavigate: (view: ViewId) => void;
}

export const HowToPlayView: React.FC<HowToPlayViewProps> = ({ onNavigate }) => {
  return (
    <div>
      <div className="level-header">
        <div>
          <h1>How to Play LicenseLearn</h1>
          <p className="sub">Your four-stage roadmap from beginner learner to confident, RTO-ready driver.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => onNavigate('level1')}>
          Start Level 1
        </button>
      </div>

      <div className="levels-grid" style={{ marginBottom: 20 }}>
        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Signpost size={22} color="#D97706" /> Level 1 — Traffic Sign Explorer
          </h3>
          <p style={{ fontSize: '0.91rem', color: '#475569' }}>
            Complete 4 interactive sign challenges: Identify the Sign, Drag-and-Drop Match (or click-to-match),
            Mandatory/Cautionary/Informatory Classification, and Timed Quick Recognition (+15 XP per correct answer!).
            Score <strong>70% or higher</strong> to unlock Level 2.
          </p>
        </div>

        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <BookOpen size={22} color="#0284C7" /> Level 2 — Road Rules Academy
          </h3>
          <p style={{ fontSize: '0.91rem', color: '#475569' }}>
            Master 20 core Indian driving rule topics through Choose the Correct Rule, True or False,
            illustrated <strong>Find the Mistake</strong> road scenes, and Rule Matching. Score <strong>75% or higher</strong> to unlock Level 3.
          </p>
        </div>

        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <Car size={22} color="#059669" /> Level 3 — Smart Driver Challenge
          </h3>
          <p style={{ fontSize: '0.91rem', color: '#475569' }}>
            Explore 10 interactive top-down 2D canvas road simulations. Click signals, vehicles, pedestrians,
            and parking bays to inspect clues, then choose the safest action. Safe choices earn <strong>+50 XP</strong>;
            unsafe choices trigger a warning animation and <strong>-15 pt penalty</strong>. Score <strong>80% or higher</strong> to unlock Level 4.
          </p>
        </div>

        <div className="panel">
          <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <ClipboardCheck size={22} color="#4F46E5" /> Level 4 — RTO Exam Simulator
          </h3>
          <p style={{ fontSize: '0.91rem', color: '#475569' }}>
            Experience a realistic computer-based mock exam drawn randomly from our <strong>{BANK_STATS.total}-question bank</strong>.
            Configure question count, timer, passing mark, and state preset. Use question navigation and Mark for Review.
            Pass to earn your printable <strong>LicenseLearn Driving Knowledge Certificate</strong>!
          </p>
        </div>
      </div>

      <div className="panel" style={{ marginBottom: 20 }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          <Trophy size={20} color="#F5B800" /> Scoring &amp; XP Rewards
        </h3>
        <div className="stats-grid">
          <div className="stat-card"><div className="label">Standard Correct</div><div className="value" style={{ fontSize: '1.35rem' }}>+10 XP</div></div>
          <div className="stat-card"><div className="label">Quick Recognition</div><div className="value" style={{ fontSize: '1.35rem' }}>+15 XP</div></div>
          <div className="stat-card"><div className="label">Safe Simulation</div><div className="value" style={{ fontSize: '1.35rem' }}>+50 XP</div></div>
          <div className="stat-card"><div className="label">Level Completion</div><div className="value" style={{ fontSize: '1.35rem' }}>+100 XP</div></div>
        </div>
        <p style={{ fontSize: '0.86rem', color: '#64748B', marginTop: 12 }}>
          No time penalties apply during beginner practice modes. Progress, scores, and achievements are saved automatically in your browser using <code>localStorage</code>.
        </p>
      </div>

      <div className="panel" style={{ background: '#FFFBEB', borderColor: '#FDE68A' }}>
        <h3 style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#92400E', marginBottom: 8 }}>
          <ShieldAlert size={20} /> Important Educational Disclaimer
        </h3>
        <p style={{ fontSize: '0.89rem', color: '#78350F' }}>
          LicenseLearn is an independent educational simulator built around Indian IRC:67 traffic signage conventions,
          Motor Vehicles Act principles, and general defensive-driving best practices. It does <strong>not</strong> contain
          leaked official examination questions, and practice certificates are educational achievements — not legal driving licences.
          Always verify official state/UT learner&rsquo;s licence procedures on <strong>parivahan.gov.in</strong>.
        </p>
      </div>
    </div>
  );
};
