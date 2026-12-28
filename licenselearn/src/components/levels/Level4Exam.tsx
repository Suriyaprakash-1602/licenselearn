import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Info,
  Play,
  RotateCcw,
  Send,
  XCircle,
} from 'lucide-react';
import { ExamConfig, ExamResultRecord, PlayerProgress, Question, ViewId } from '../../types';
import { STATE_PRESETS } from '../../data/config';
import { getExamQuestionSet } from '../../data/questionBank';
import { formatTime, generateCertificateId } from '../../utils/shuffle';
import { TrafficSignSVG } from '../TrafficSignSVG';
import { Certificate } from '../Certificate';
import { audio } from '../../utils/audio';

interface Level4Props {
  progress: PlayerProgress;
  onUpdateConfig: (cfg: ExamConfig) => void;
  onRecordExam: (record: ExamResultRecord, categoryDeltas: Record<string, { attempted: number; correct: number }>, earnedXP: number) => void;
  onNavigate: (view: ViewId) => void;
}

type ExamPhase = 'config' | 'running' | 'result';

export const Level4Exam: React.FC<Level4Props> = ({ progress, onUpdateConfig, onRecordExam, onNavigate }) => {
  const [phase, setPhase] = useState<ExamPhase>('config');
  const [config, setConfig] = useState<ExamConfig>(progress.examConfig);

  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [marked, setMarked] = useState<Record<string, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [startTimeMs, setStartTimeMs] = useState(0);
  const [showConfirm, setShowConfirm] = useState(false);

  const [resultRecord, setResultRecord] = useState<ExamResultRecord | null>(null);
  const [reviewFilter, setReviewFilter] = useState<'all' | 'wrong' | 'unanswered' | 'marked'>('all');
  const submittedRef = useRef(false);

  const activeState = useMemo(
    () => STATE_PRESETS.find((s) => s.id === config.stateId) ?? STATE_PRESETS[0],
    [config.stateId]
  );

  const submitExam = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setShowConfirm(false);

    const total = questions.length;
    let correct = 0;
    let incorrect = 0;
    let unanswered = 0;
    const catDeltas: Record<string, { attempted: number; correct: number }> = {};

    questions.forEach((q) => {
      const picked = answers[q.id];
      if (picked === undefined) {
        unanswered++;
      } else {
        if (!catDeltas[q.category]) catDeltas[q.category] = { attempted: 0, correct: 0 };
        catDeltas[q.category].attempted++;
        if (picked === q.correctAnswer) {
          correct++;
          catDeltas[q.category].correct++;
        } else {
          incorrect++;
        }
      }
    });

    const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
    const passed = percentage >= config.passPercent;
    const elapsedSec = Math.min(config.durationMinutes * 60, Math.max(1, Math.round((Date.now() - startTimeMs) / 1000)));
    const certId = passed ? generateCertificateId() : undefined;

    const record: ExamResultRecord = {
      id: `EX-${Date.now()}`,
      date: new Date().toISOString(),
      stateName: activeState.shortName,
      total,
      correct,
      incorrect,
      unanswered,
      percentage,
      passPercent: config.passPercent,
      passed,
      timeConsumedSec: elapsedSec,
      certificateId: certId,
    };

    const earnedXP = correct * 10 + (passed ? 100 : 0) + (percentage === 100 ? 75 : 0);
    setResultRecord(record);
    setPhase('result');
    onRecordExam(record, catDeltas, earnedXP);
    if (passed) audio.levelComplete();
    else audio.incorrect();
  }, [questions, answers, config, startTimeMs, activeState.shortName, onRecordExam]);

  // Exam countdown timer
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          submitExam();
          return 0;
        }
        if (prev <= 11) audio.tick();
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, submitExam]);

  // Close confirm submit modal on Escape
  useEffect(() => {
    if (!showConfirm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowConfirm(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [showConfirm]);

  // Exam keyboard shortcuts: Arrows navigate, 1-4/A-D pick answer, R marks for review
  useEffect(() => {
    if (phase !== 'running' || showConfirm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) return;
      const q = questions[currentIdx];
      if (!q) return;
      const key = e.key.toLowerCase();
      const idxMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (e.key === 'ArrowRight' && currentIdx + 1 < questions.length) {
        audio.click();
        setCurrentIdx((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        audio.click();
        setCurrentIdx((i) => i - 1);
      } else if (key === 'r') {
        audio.click();
        setMarked((prev) => ({ ...prev, [q.id]: !prev[q.id] }));
      } else if (key in idxMap && idxMap[key] < q.options.length) {
        audio.click();
        setAnswers((prev) => ({ ...prev, [q.id]: idxMap[key] }));
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [phase, showConfirm, questions, currentIdx]);

  const startExam = () => {
    audio.click();
    submittedRef.current = false;
    onUpdateConfig(config);
    const set = getExamQuestionSet(config.numQuestions);
    setQuestions(set);
    setCurrentIdx(0);
    setAnswers({});
    setMarked({});
    setSecondsLeft(config.durationMinutes * 60);
    setStartTimeMs(Date.now());
    setResultRecord(null);
    setReviewFilter('all');
    setPhase('running');
  };

  const currentQ = questions[currentIdx];
  const answeredCount = Object.keys(answers).length;
  const markedCount = Object.values(marked).filter(Boolean).length;
  const unansweredCount = questions.length - answeredCount;

  const filteredReview = useMemo(() => {
    return questions.filter((q) => {
      const picked = answers[q.id];
      if (reviewFilter === 'wrong') return picked !== undefined && picked !== q.correctAnswer;
      if (reviewFilter === 'unanswered') return picked === undefined;
      if (reviewFilter === 'marked') return Boolean(marked[q.id]);
      return true;
    });
  }, [questions, answers, marked, reviewFilter]);

  return (
    <div>
      <div className="level-header no-print">
        <div className="level-header-left">
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft size={15} /> Dashboard
          </button>
          <div>
            <h1>Level 4 · RTO Exam Simulator</h1>
            <p className="sub">Computer-Based Learner&rsquo;s Licence Mock Examination</p>
          </div>
        </div>
        {phase === 'running' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className={`timer-badge ${secondsLeft <= 60 ? 'urgent' : ''}`}>
              <Clock size={16} /> {formatTime(secondsLeft)}
            </span>
          </div>
        )}
      </div>

      {/* CONFIGURATION */}
      {phase === 'config' && (
        <div className="panel" style={{ maxWidth: 820, margin: '0 auto' }}>
          <h2 style={{ marginBottom: 6 }}>Configure Your Mock Examination</h2>
          <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: 16 }}>
            Every attempt draws a fresh randomised question set covering traffic signs, road rules, markings, vehicle safety, legal rules, and situational judgement.
          </p>

          <div className="disclaimer-strip" style={{ marginTop: 0, marginBottom: 20 }}>
            <Info size={18} style={{ flexShrink: 0 }} />
            <div>
              <strong>Practice Defaults Notice:</strong> Default 20 questions / 20 minutes / 70% pass mark are{' '}
              <strong>practice defaults</strong> — NOT guaranteed official RTO examination rules. Adjust them to match your state&rsquo;s current LL exam format.
            </div>
          </div>

          <div className="form-grid" style={{ marginBottom: 18 }}>
            <div className="form-field">
              <label htmlFor="exam-state">State / UT Preset</label>
              <select
                id="exam-state"
                value={config.stateId}
                onChange={(e) => {
                  const preset = STATE_PRESETS.find((s) => s.id === e.target.value) ?? STATE_PRESETS[0];
                  setConfig({
                    stateId: preset.id,
                    numQuestions: preset.examQuestionsDefault,
                    durationMinutes: preset.examDurationMinDefault,
                    passPercent: preset.passPercentDefault,
                  });
                }}
              >
                {STATE_PRESETS.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="exam-qcount">Number of Questions</label>
              <select
                id="exam-qcount"
                value={config.numQuestions}
                onChange={(e) => setConfig({ ...config, numQuestions: Number(e.target.value) })}
              >
                {[10, 15, 20, 25, 30, 40].map((n) => (
                  <option key={n} value={n}>{n} Questions</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="exam-dur">Duration (Minutes)</label>
              <select
                id="exam-dur"
                value={config.durationMinutes}
                onChange={(e) => setConfig({ ...config, durationMinutes: Number(e.target.value) })}
              >
                {[5, 10, 15, 20, 30, 45].map((m) => (
                  <option key={m} value={m}>{m} Minutes</option>
                ))}
              </select>
            </div>
            <div className="form-field">
              <label htmlFor="exam-pass">Passing Percentage (%)</label>
              <select
                id="exam-pass"
                value={config.passPercent}
                onChange={(e) => setConfig({ ...config, passPercent: Number(e.target.value) })}
              >
                {[60, 65, 70, 73, 75, 80, 85].map((p) => (
                  <option key={p} value={p}>{p}% Required to Pass</option>
                ))}
              </select>
            </div>
          </div>

          <div style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 14, marginBottom: 20, fontSize: '0.86rem', color: '#334155' }}>
            <strong>Candidate:</strong> {progress.playerName} &nbsp;|&nbsp; <strong>Preset:</strong> {activeState.shortName} &nbsp;|&nbsp;{' '}
            <strong>Target:</strong> {Math.ceil((config.numQuestions * config.passPercent) / 100)} / {config.numQuestions} correct
          </div>

          <button className="btn btn-primary" style={{ width: '100%', padding: '14px' }} onClick={startExam}>
            <Play size={18} fill="currentColor" /> Start RTO Mock Examination
          </button>
        </div>
      )}

      {/* RUNNING EXAM */}
      {phase === 'running' && currentQ && (
        <div>
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 5 }}>
              <span>Answered: <strong>{answeredCount}/{questions.length}</strong> · Marked: <strong>{markedCount}</strong></span>
              <span>{activeState.shortName} Practice · Pass mark: {config.passPercent}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${(answeredCount / questions.length) * 100}%`, background: '#6366F1' }} />
            </div>
          </div>

          <div className="cbt-grid">
            <div className="panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span className="badge badge-navy">Question {currentIdx + 1} of {questions.length}</span>
                  <span className="badge badge-advanced">{currentQ.category}</span>
                </div>
                <button
                  className={`btn btn-sm ${marked[currentQ.id] ? 'btn-primary' : 'btn-outline'}`}
                  onClick={() => {
                    audio.click();
                    setMarked((prev) => ({ ...prev, [currentQ.id]: !prev[currentQ.id] }));
                  }}
                >
                  <Flag size={14} /> {marked[currentQ.id] ? 'Marked' : 'Mark for Review'}
                </button>
              </div>

              {currentQ.signId && (
                <div className="sign-stage" style={{ padding: 16 }}>
                  <TrafficSignSVG signId={currentQ.signId} size={132} />
                </div>
              )}

              <h2 style={{ fontSize: '1.18rem', marginBottom: 8 }}>{currentQ.text}</h2>

              <div className="options-grid single">
                {currentQ.options.map((opt, idx) => {
                  const selected = answers[currentQ.id] === idx;
                  return (
                    <button
                      key={opt}
                      className={`option-btn ${selected ? 'selected' : ''}`}
                      onClick={() => {
                        audio.click();
                        setAnswers((prev) => ({ ...prev, [currentQ.id]: idx }));
                      }}
                    >
                      <span className="option-key">{String.fromCharCode(65 + idx)}</span>
                      <span>{opt}</span>
                    </button>
                  );
                })}
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginTop: 22, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button
                    className="btn btn-outline btn-sm"
                    disabled={currentIdx === 0}
                    onClick={() => {
                      audio.click();
                      setCurrentIdx((i) => i - 1);
                    }}
                  >
                    <ArrowLeft size={15} /> Previous
                  </button>
                  {answers[currentQ.id] !== undefined && (
                    <button
                      className="btn btn-outline btn-sm"
                      onClick={() =>
                        setAnswers((prev) => {
                          const next = { ...prev };
                          delete next[currentQ.id];
                          return next;
                        })
                      }
                    >
                      Clear Response
                    </button>
                  )}
                </div>

                {currentIdx + 1 < questions.length ? (
                  <button
                    className="btn btn-navy btn-sm"
                    onClick={() => {
                      audio.click();
                      setCurrentIdx((i) => i + 1);
                    }}
                  >
                    Save &amp; Next <ArrowRight size={15} />
                  </button>
                ) : (
                  <button className="btn btn-emerald btn-sm" onClick={() => setShowConfirm(true)}>
                    <Send size={15} /> Submit Exam
                  </button>
                )}
              </div>
            </div>

            <aside className="panel" style={{ padding: 18 }}>
              <h3 style={{ fontSize: '1rem' }}>Question Palette</h3>
              <div className="q-palette">
                {questions.map((q, idx) => {
                  const isAns = answers[q.id] !== undefined;
                  const isMk = Boolean(marked[q.id]);
                  const isCur = idx === currentIdx;
                  const cls = `q-num-btn ${isCur ? 'current' : ''} ${isAns ? 'answered' : ''} ${isMk ? 'marked' : ''}`;
                  return (
                    <button
                      key={q.id}
                      className={cls}
                      onClick={() => {
                        audio.click();
                        setCurrentIdx(idx);
                      }}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="legend-row" style={{ marginBottom: 16 }}>
                <span><span className="legend-dot" style={{ background: '#10B981' }} />Answered ({answeredCount})</span>
                <span><span className="legend-dot" style={{ background: '#F59E0B' }} />Marked ({markedCount})</span>
                <span><span className="legend-dot" style={{ background: '#FFFFFF', border: '1px solid #CBD5E1' }} />Unanswered ({unansweredCount})</span>
              </div>

              <button className="btn btn-emerald" style={{ width: '100%' }} onClick={() => setShowConfirm(true)}>
                <Send size={16} /> Finish &amp; Submit Exam
              </button>
            </aside>
          </div>
        </div>
      )}

      {/* CONFIRM SUBMIT MODAL */}
      {showConfirm && (
        <div className="modal-backdrop">
          <div className="modal-card">
            <h2 style={{ marginBottom: 10 }}>Submit Examination?</h2>
            <p style={{ color: '#475569', marginBottom: 16, fontSize: '0.93rem' }}>
              Answered: <strong>{answeredCount}</strong> · Unanswered: <strong>{unansweredCount}</strong> · Marked for review: <strong>{markedCount}</strong>
              <br />
              Time remaining: <strong>{formatTime(secondsLeft)}</strong>
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 10 }}>
              <button className="btn btn-outline" onClick={() => setShowConfirm(false)}>
                Return to Exam
              </button>
              <button className="btn btn-emerald" onClick={submitExam}>
                Confirm Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* RESULT SCREEN */}
      {phase === 'result' && resultRecord && (
        <div>
          <div className="panel summary-card no-print" style={{ maxWidth: '100%', marginBottom: 20 }}>
            <div className={`score-ring ${resultRecord.passed ? '' : 'fail'}`}>
              <strong>{resultRecord.percentage}%</strong>
              <span>{resultRecord.passed ? 'PASS' : 'FAIL'}</span>
            </div>
            <h2>
              {resultRecord.passed
                ? 'Congratulations — You Passed the Mock Exam!'
                : 'Not Passed This Time — Try a Fresh Question Set'}
            </h2>
            <p style={{ color: '#475569', marginTop: 6, marginBottom: 18 }}>
              Required pass score: <strong>{resultRecord.passPercent}%</strong> · Time consumed:{' '}
              <strong>{formatTime(resultRecord.timeConsumedSec)}</strong>
            </p>

            <div className="stats-grid" style={{ marginBottom: 20 }}>
              <div className="stat-card"><div className="label">Total Questions</div><div className="value">{resultRecord.total}</div></div>
              <div className="stat-card"><div className="label">Correct</div><div className="value" style={{ color: '#059669' }}>{resultRecord.correct}</div></div>
              <div className="stat-card"><div className="label">Incorrect</div><div className="value" style={{ color: '#DC2626' }}>{resultRecord.incorrect}</div></div>
              <div className="stat-card"><div className="label">Unanswered</div><div className="value" style={{ color: '#64748B' }}>{resultRecord.unanswered}</div></div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
              <button className="btn btn-primary" onClick={startExam}>
                <RotateCcw size={16} /> Retake (New Random Set)
              </button>
              <button className="btn btn-outline" onClick={() => setPhase('config')}>
                Adjust Exam Settings
              </button>
              <button className="btn btn-navy" onClick={() => onNavigate('dashboard')}>
                Back to Dashboard
              </button>
            </div>
          </div>

          {resultRecord.passed && resultRecord.certificateId && (
            <Certificate
              playerName={progress.playerName}
              stateName={activeState.shortName}
              percentage={resultRecord.percentage}
              correct={resultRecord.correct}
              total={resultRecord.total}
              certificateId={resultRecord.certificateId}
              date={new Date(resultRecord.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
            />
          )}

          {/* Review Explanations */}
          <div className="panel no-print" style={{ marginTop: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10, marginBottom: 16 }}>
              <h3>Detailed Answer Review &amp; Explanations</h3>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {(['all', 'wrong', 'unanswered', 'marked'] as const).map((f) => (
                  <button
                    key={f}
                    className={`btn btn-sm ${reviewFilter === f ? 'btn-navy' : 'btn-outline'}`}
                    onClick={() => setReviewFilter(f)}
                  >
                    {f === 'all' ? `All (${questions.length})` : f === 'wrong' ? `Wrong (${resultRecord.incorrect})` : f === 'unanswered' ? `Unanswered (${resultRecord.unanswered})` : `Marked (${markedCount})`}
                  </button>
                ))}
              </div>
            </div>

            {filteredReview.length === 0 ? (
              <p style={{ color: '#64748B' }}>No questions match this filter.</p>
            ) : (
              <div style={{ display: 'grid', gap: 14 }}>
                {filteredReview.map((q) => {
                  const picked = answers[q.id];
                  const isOk = picked === q.correctAnswer;
                  return (
                    <div
                      key={q.id}
                      style={{
                        border: `1.5px solid ${picked === undefined ? '#CBD5E1' : isOk ? '#A7F3D0' : '#FECACA'}`,
                        background: picked === undefined ? '#F8FAFC' : isOk ? '#ECFDF5' : '#FEF2F2',
                        borderRadius: 12,
                        padding: 14,
                      }}
                    >
                      <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                        {q.signId && (
                          <div style={{ flexShrink: 0, background: '#fff', borderRadius: 10, padding: 6, border: '1px solid #E2E8F0' }}>
                            <TrafficSignSVG signId={q.signId} size={56} />
                          </div>
                        )}
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 4, flexWrap: 'wrap' }}>
                            {isOk ? (
                              <CheckCircle2 size={17} color="#059669" />
                            ) : (
                              <XCircle size={17} color={picked === undefined ? '#64748B' : '#DC2626'} />
                            )}
                            <strong>{q.text}</strong>
                          </div>
                          <div style={{ fontSize: '0.86rem', color: '#334155', marginBottom: 4 }}>
                            <strong>Your Answer:</strong>{' '}
                            {picked === undefined ? 'Not answered' : q.options[picked]} &nbsp;|&nbsp;{' '}
                            <strong style={{ color: '#065F46' }}>Correct:</strong> {q.options[q.correctAnswer]}
                          </div>
                          <p style={{ fontSize: '0.84rem', color: '#475569' }}>{q.explanation}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
