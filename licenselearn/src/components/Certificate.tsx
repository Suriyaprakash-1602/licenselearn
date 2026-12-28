import React from 'react';
import { Award, Printer, ShieldCheck } from 'lucide-react';
import { Logo } from './Logo';

interface CertificateProps {
  playerName: string;
  stateName: string;
  percentage: number;
  correct: number;
  total: number;
  certificateId: string;
  date: string;
}

export const Certificate: React.FC<CertificateProps> = ({
  playerName,
  stateName,
  percentage,
  correct,
  total,
  certificateId,
  date,
}) => {
  return (
    <div style={{ marginTop: 22 }}>
      <div className="certificate-frame">
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
          <div style={{ background: '#0B1B3B', padding: '10px 20px', borderRadius: 12 }}>
            <Logo compact />
          </div>
        </div>
        <div style={{ color: '#0284C7', fontWeight: 800, fontSize: '0.82rem', letterSpacing: '0.16em', textTransform: 'uppercase' }}>
          Certificate of Educational Achievement
        </div>
        <h2 style={{ fontSize: '1.9rem', marginTop: 6, color: '#0B1B3B' }}>
          LicenseLearn Driving Knowledge Certificate
        </h2>
        <p style={{ color: '#475569', marginTop: 14, fontSize: '0.96rem' }}>This certifies that</p>
        <div className="certificate-name">{playerName}</div>
        <p style={{ color: '#334155', maxWidth: 580, margin: '0 auto 18px', fontSize: '0.95rem' }}>
          has successfully completed the <strong>LicenseLearn RTO Knowledge Exam Simulator</strong> under the{' '}
          <strong>{stateName}</strong> practice preset with a score of{' '}
          <strong>
            {correct} / {total} ({percentage}%)
          </strong>
          , demonstrating strong readiness in Indian traffic signs, road rules, and safe driving practices.
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', gap: 28, flexWrap: 'wrap', marginTop: 20, paddingTop: 16, borderTop: '1px solid #CBD5E1', fontSize: '0.84rem', color: '#475569' }}>
          <div>
            <strong style={{ display: 'block', color: '#0B1B3B' }}>{date}</strong>
            Issue Date
          </div>
          <div>
            <strong style={{ display: 'block', color: '#0B1B3B', fontFamily: 'monospace' }}>{certificateId}</strong>
            Certificate ID
          </div>
          <div>
            <strong style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#059669' }}>
              <ShieldCheck size={16} /> Verified Practice
            </strong>
            Status
          </div>
        </div>

        <p style={{ fontSize: '0.72rem', color: '#64748B', marginTop: 16 }}>
          Note: Educational practice certificate issued by LicenseLearn. This is not an official government driving licence or RTO pass slip.
        </p>
      </div>

      <div className="no-print" style={{ display: 'flex', justifyContent: 'center', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
        <button className="btn btn-navy btn-sm" onClick={() => window.print()}>
          <Printer size={15} /> Print / Save as PDF
        </button>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: '0.84rem', color: '#059669', fontWeight: 700 }}>
          <Award size={16} /> Saved to your exam history
        </span>
      </div>
      <p className="no-print" style={{ textAlign: 'center', fontSize: '0.78rem', color: '#64748B', marginTop: 8 }}>
        On mobile phones or inside the Android app, you can also take a screenshot of the certificate frame to save or share it.
      </p>
    </div>
  );
};
