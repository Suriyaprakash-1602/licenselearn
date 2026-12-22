import React from 'react';
import { CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-react';
import { KnowledgeScope } from '../../types';

interface FeedbackBannerProps {
  type: 'correct' | 'incorrect' | 'warning' | 'info';
  title: string;
  explanation: string;
  scope?: KnowledgeScope;
  pointsText?: string;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({
  type,
  title,
  explanation,
  scope,
  pointsText,
}) => {
  const Icon =
    type === 'correct'
      ? CheckCircle2
      : type === 'incorrect'
        ? XCircle
        : type === 'warning'
          ? AlertTriangle
          : Info;

  return (
    <div className={`feedback-banner feedback-${type}`} role="status">
      <div className="feedback-icon">
        <Icon size={22} />
      </div>
      <div className="feedback-content">
        <div className="feedback-header">
          <strong>{title}</strong>
          {pointsText && <span className="feedback-points">{pointsText}</span>}
          {scope && <span className={`scope-pill scope-${scope.replace(/\W+/g, '-').toLowerCase()}`}>{scope}</span>}
        </div>
        <p>{explanation}</p>
      </div>
    </div>
  );
};
