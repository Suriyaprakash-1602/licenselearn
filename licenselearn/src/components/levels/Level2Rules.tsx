import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle2, RotateCcw, Trophy } from 'lucide-react';
import { MistakeHotspot, ViewId } from '../../types';
import { QUESTIONS_L2 } from '../../data/questionsL2';
import { MISTAKE_SCENES } from '../../data/mistakeScenes';
import { RULE_MATCH_SETS } from '../../data/ruleMatching';
import { LEVEL_PASS_THRESHOLDS, XP_REWARDS } from '../../data/config';
import { pickRandom, shuffle } from '../../utils/shuffle';
import { MistakeSceneSVG } from '../MistakeSceneSVG';
import { FeedbackBanner } from '../common/FeedbackBanner';
import { audio } from '../../utils/audio';

interface Level2Props {
  onRecordAnswer: (category: string, isCorrect: boolean, xp: number, points?: number) => void;
  onCompleteLevel: (level: 2, percentage: number, earnedXP: number, isPerfect: boolean) => void;
  onNavigate: (view: ViewId) => void;
}

type Stage = 'A' | 'B' | 'C' | 'D' | 'summary';

const STAGE_META = [
  { key: 'A' as const, label: 'Challenge A', title: 'Choose the Rule' },
  { key: 'B' as const, label: 'Challenge B', title: 'True or False' },
  { key: 'C' as const, label: 'Challenge C', title: 'Find the Mistake' },
  { key: 'D' as const, label: 'Challenge D', title: 'Rule Matching' },
];

export const Level2Rules: React.FC<Level2Props> = ({ onRecordAnswer, onCompleteLevel, onNavigate }) => {
  const [seed, setSeed] = useState(0);
  const [stage, setStage] = useState<Stage>('A');
  const [doneStages, setDoneStages] = useState<Stage[]>([]);

  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);

  // Stage A: 8 MCQ questions
  const stageAQuestions = useMemo(
    () => pickRandom(QUESTIONS_L2.filter((q) => q.type === 'mcq'), 8),
    [seed]
  );
  const [aIdx, setAIdx] = useState(0);
  const [aPicked, setAPicked] = useState<number | null>(null);

  // Stage B: 6 True/False statements
  const stageBQuestions = useMemo(
    () => pickRandom(QUESTIONS_L2.filter((q) => q.type === 'truefalse'), 6),
    [seed]
  );
  const [bIdx, setBIdx] = useState(0);
  const [bPicked, setBPicked] = useState<number | null>(null);

  // Stage C: 4 illustrated Find the Mistake scenes
  const stageCScenes = useMemo(() => pickRandom(MISTAKE_SCENES, 4), [seed]);
  const [cIdx, setCIdx] = useState(0);
  const [cPicked, setCPicked] = useState<MistakeHotspot | null>(null);

  // Stage D: Rule Matching (1 set of 4 pairs)
  const stageDSet = useMemo(() => RULE_MATCH_SETS[seed % RULE_MATCH_SETS.length], [seed]);
  const stageDRules = useMemo(() => shuffle(stageDSet.pairs.map((p) => ({ id: p.id, rule: p.rule }))), [stageDSet]);
  const [dMatched, setDMatched] = useState<Record<string, boolean>>({});
  const [dSelectedRule, setDSelectedRule] = useState<string | null>(null);
  const [dDragOver, setDDragOver] = useState<string | null>(null);
  const [dWrongFlash, setDWrongFlash] = useState<string | null>(null);
  const [dMissedIds, setDMissedIds] = useState<string[]>([]);
  const completedRef = useRef(false);

  const overallTotal = stageAQuestions.length + stageBQuestions.length + stageCScenes.length + stageDSet.pairs.length;

  useEffect(() => {
    if (stage === 'summary' && !completedRef.current) {
      completedRef.current = true;
      const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      if (pct >= LEVEL_PASS_THRESHOLDS[2]) audio.levelComplete();
      onCompleteLevel(2, pct, sessionXP, pct === 100);
    }
  }, [stage, correctCount, totalCount, sessionXP, onCompleteLevel]);

  const restartLevel = () => {
    audio.click();
    completedRef.current = false;
    setSeed((s) => s + 1);
    setStage('A');
    setDoneStages([]);
    setCorrectCount(0);
    setTotalCount(0);
    setSessionXP(0);
    setAIdx(0);
    setAPicked(null);
    setBIdx(0);
    setBPicked(null);
    setCIdx(0);
    setCPicked(null);
    setDMatched({});
    setDSelectedRule(null);
    setDMissedIds([]);
  };

  // Stage A
  const currentA = stageAQuestions[aIdx];

  // Keyboard shortcuts for Level 2 quizzes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      const key = e.key.toLowerCase();
      const idxMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (stage === 'A' && currentA) {
        if (aPicked === null && key in idxMap && idxMap[key] < currentA.options.length) {
          handlePickA(idxMap[key]);
        } else if (aPicked !== null && e.key === 'Enter') {
          audio.click();
          if (aIdx + 1 < stageAQuestions.length) {
            setAIdx((i) => i + 1);
            setAPicked(null);
          } else {
            setDoneStages((d) => [...d, 'A']);
            setStage('B');
          }
        }
      } else if (stage === 'B' && stageBQuestions[bIdx]) {
        if (bPicked === null && (key === 't' || key === '1')) {
          handlePickB(0);
        } else if (bPicked === null && (key === 'f' || key === '2')) {
          handlePickB(1);
        } else if (bPicked !== null && e.key === 'Enter') {
          audio.click();
          if (bIdx + 1 < stageBQuestions.length) {
            setBIdx((i) => i + 1);
            setBPicked(null);
          } else {
            setDoneStages((d) => [...d, 'B']);
            setStage('C');
          }
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });
  const handlePickA = (idx: number) => {
    if (aPicked !== null) return;
    setAPicked(idx);
    const ok = idx === currentA.correctAnswer;
    setTotalCount((t) => t + 1);
    if (ok) {
      setCorrectCount((c) => c + 1);
      setSessionXP((x) => x + XP_REWARDS.CORRECT_ANSWER);
      onRecordAnswer(currentA.category, true, XP_REWARDS.CORRECT_ANSWER, XP_REWARDS.CORRECT_ANSWER);
      audio.correct();
    } else {
      onRecordAnswer(currentA.category, false, 0, 0);
      audio.incorrect();
    }
  };

  // Stage B
  const currentB = stageBQuestions[bIdx];
  const handlePickB = (idx: number) => {
    if (bPicked !== null) return;
    setBPicked(idx);
    const ok = idx === currentB.correctAnswer;
    setTotalCount((t) => t + 1);
    if (ok) {
      setCorrectCount((c) => c + 1);
      setSessionXP((x) => x + XP_REWARDS.CORRECT_ANSWER);
      onRecordAnswer(currentB.category, true, XP_REWARDS.CORRECT_ANSWER, XP_REWARDS.CORRECT_ANSWER);
      audio.correct();
    } else {
      onRecordAnswer(currentB.category, false, 0, 0);
      audio.incorrect();
    }
  };

  // Stage C
  const currentC = stageCScenes[cIdx];
  const handleSelectHotspot = (hs: MistakeHotspot) => {
    if (cPicked) return;
    setCPicked(hs);
    setTotalCount((t) => t + 1);
    if (hs.isMistake) {
      setCorrectCount((c) => c + 1);
      setSessionXP((x) => x + 15);
      onRecordAnswer('Practical Road Scenarios', true, 15, 15);
      audio.correct();
    } else {
      onRecordAnswer('Practical Road Scenarios', false, 0, 0);
      audio.incorrect();
    }
  };

  // Stage D
  const attemptRuleMatch = (situationId: string, ruleId: string) => {
    if (dMatched[situationId]) return;
    if (situationId === ruleId) {
      setDMatched((prev) => ({ ...prev, [situationId]: true }));
      setDSelectedRule(null);
      setDDragOver(null);
      setTotalCount((t) => t + 1);
      const firstTry = !dMissedIds.includes(situationId);
      if (firstTry) {
        setCorrectCount((c) => c + 1);
        setSessionXP((x) => x + XP_REWARDS.CORRECT_ANSWER);
        onRecordAnswer('Traffic Rules', true, XP_REWARDS.CORRECT_ANSWER, XP_REWARDS.CORRECT_ANSWER);
      } else {
        setSessionXP((x) => x + 4);
        onRecordAnswer('Traffic Rules', false, 4, 4);
      }
      audio.correct();
    } else {
      if (!dMissedIds.includes(situationId)) setDMissedIds((arr) => [...arr, situationId]);
      setDWrongFlash(situationId);
      setDDragOver(null);
      audio.incorrect();
      setTimeout(() => setDWrongFlash(null), 500);
    }
  };

  const dAllMatched = Object.keys(dMatched).length === stageDSet.pairs.length;
  const progressPct = Math.round((totalCount / overallTotal) * 100);
  const summaryPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const passed = summaryPct >= LEVEL_PASS_THRESHOLDS[2];

  return (
    <div>
      <div className="level-header">
        <div className="level-header-left">
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft size={15} /> Dashboard
          </button>
          <div>
            <h1>Level 2 · Road Rules Academy</h1>
            <p className="sub">20 core traffic law topics · Pass target: {LEVEL_PASS_THRESHOLDS[2]}%</p>
          </div>
        </div>
      </div>

      <div className="challenge-stepper">
        {STAGE_META.map((m) => (
          <div
            key={m.key}
            className={`step-pill ${stage === m.key ? 'active' : doneStages.includes(m.key) ? 'done' : ''}`}
          >
            <span>{m.label}</span>
            <strong>{m.title}</strong>
          </div>
        ))}
      </div>

      {stage !== 'summary' && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', color: '#475569', marginBottom: 5 }}>
            <span>Level Progress: {totalCount} / {overallTotal} items</span>
            <strong>Live Accuracy: {totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0}% · +{sessionXP} XP</strong>
          </div>
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      )}

      {/* Challenge A */}
      {stage === 'A' && currentA && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span className="badge badge-medium">Challenge A · Question {aIdx + 1} of {stageAQuestions.length}</span>
            <div style={{ display: 'flex', gap: 6 }}>
              {currentA.topic && <span className="badge badge-navy">{currentA.topic}</span>}
              <span className="scope-pill">{currentA.scope}</span>
            </div>
          </div>
          <h2 style={{ fontSize: '1.22rem' }}>{currentA.text}</h2>
          <div className="options-grid single">
            {currentA.options.map((opt, idx) => {
              const cls = aPicked === null ? '' : idx === currentA.correctAnswer ? 'correct' : idx === aPicked ? 'wrong' : '';
              return (
                <button key={opt} className={`option-btn ${cls}`} disabled={aPicked !== null} onClick={() => handlePickA(idx)}>
                  <span className="option-key">{String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>
          {aPicked !== null && (
            <>
              <FeedbackBanner
                type={aPicked === currentA.correctAnswer ? 'correct' : 'incorrect'}
                title={aPicked === currentA.correctAnswer ? 'Correct!' : 'Review this rule'}
                explanation={currentA.explanation}
                scope={currentA.scope}
                pointsText={aPicked === currentA.correctAnswer ? `+${XP_REWARDS.CORRECT_ANSWER} XP` : '+0 XP'}
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <button
                  className="btn btn-navy"
                  onClick={() => {
                    audio.click();
                    if (aIdx + 1 < stageAQuestions.length) {
                      setAIdx((i) => i + 1);
                      setAPicked(null);
                    } else {
                      setDoneStages((d) => [...d, 'A']);
                      setStage('B');
                    }
                  }}
                >
                  {aIdx + 1 < stageAQuestions.length ? 'Next Rule' : 'Start True or False'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Challenge B */}
      {stage === 'B' && currentB && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
            <span className="badge badge-medium">Challenge B · True or False ({bIdx + 1}/{stageBQuestions.length})</span>
            <span className="scope-pill">{currentB.scope}</span>
          </div>
          <h2 style={{ fontSize: '1.22rem' }}>{currentB.text}</h2>
          <div className="options-grid">
            {currentB.options.map((opt, idx) => {
              const cls = bPicked === null ? '' : idx === currentB.correctAnswer ? 'correct' : idx === bPicked ? 'wrong' : '';
              return (
                <button key={opt} className={`option-btn ${cls}`} style={{ justifyContent: 'center', padding: '20px' }} disabled={bPicked !== null} onClick={() => handlePickB(idx)}>
                  <strong style={{ fontSize: '1.08rem' }}>{opt}</strong>
                </button>
              );
            })}
          </div>
          {bPicked !== null && (
            <>
              <FeedbackBanner
                type={bPicked === currentB.correctAnswer ? 'correct' : 'incorrect'}
                title={bPicked === currentB.correctAnswer ? 'Correct!' : 'Incorrect'}
                explanation={currentB.explanation}
                scope={currentB.scope}
                pointsText={bPicked === currentB.correctAnswer ? `+${XP_REWARDS.CORRECT_ANSWER} XP` : '+0 XP'}
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <button
                  className="btn btn-navy"
                  onClick={() => {
                    audio.click();
                    if (bIdx + 1 < stageBQuestions.length) {
                      setBIdx((i) => i + 1);
                      setBPicked(null);
                    } else {
                      setDoneStages((d) => [...d, 'B']);
                      setStage('C');
                    }
                  }}
                >
                  {bIdx + 1 < stageBQuestions.length ? 'Next Statement' : 'Start Find the Mistake'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Challenge C: Find the Mistake */}
      {stage === 'C' && currentC && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <span className="badge badge-hard">Challenge C · Find the Mistake ({cIdx + 1}/{stageCScenes.length})</span>
            <span className="scope-pill">{currentC.scope}</span>
          </div>
          <h2 style={{ fontSize: '1.2rem', marginBottom: 4 }}>{currentC.title}</h2>
          <p style={{ color: '#475569', fontSize: '0.92rem', marginBottom: 14 }}>{currentC.prompt}</p>

          <MistakeSceneSVG scene={currentC} selectedId={cPicked?.id ?? null} onSelect={handleSelectHotspot} />

          {/* Accessible fallback buttons for keyboard/mobile */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
            {currentC.hotspots.map((hs) => (
              <button
                key={hs.id}
                className={`btn btn-sm ${cPicked?.id === hs.id ? (hs.isMistake ? 'btn-emerald' : 'btn-danger') : 'btn-outline'}`}
                disabled={Boolean(cPicked)}
                onClick={() => handleSelectHotspot(hs)}
              >
                {hs.label}
              </button>
            ))}
          </div>

          {cPicked && (
            <>
              <FeedbackBanner
                type={cPicked.isMistake ? 'correct' : 'incorrect'}
                title={cPicked.isMistake ? 'Great eye — mistake spotted!' : 'That part is actually following the rule'}
                explanation={`${cPicked.explanation} Key rule: ${currentC.ruleSummary}`}
                pointsText={cPicked.isMistake ? '+15 XP' : '+0 XP'}
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <button
                  className="btn btn-navy"
                  onClick={() => {
                    audio.click();
                    if (cIdx + 1 < stageCScenes.length) {
                      setCIdx((i) => i + 1);
                      setCPicked(null);
                    } else {
                      setDoneStages((d) => [...d, 'C']);
                      setStage('D');
                    }
                  }}
                >
                  {cIdx + 1 < stageCScenes.length ? 'Next Road Scene' : 'Start Rule Matching'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* Challenge D: Rule Matching */}
      {stage === 'D' && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 }}>
            <span className="badge badge-navy">Challenge D · {stageDSet.title}</span>
            <span style={{ fontSize: '0.84rem', color: '#475569' }}>
              Tap or drag a safety rule onto the matching situation!
            </span>
          </div>
          {dSelectedRule && (
            <div style={{ background: '#FEF3C7', border: '1.5px solid #F5B800', color: '#78350F', borderRadius: 10, padding: '8px 12px', fontSize: '0.83rem', fontWeight: 700, marginBottom: 10 }}>
              Selected rule: &ldquo;{stageDSet.pairs.find((p) => p.id === dSelectedRule)?.rule}&rdquo; — now tap its matching situation!
            </div>
          )}

          <div className="match-layout">
            <div style={{ display: 'grid', gap: 12 }}>
              {stageDSet.pairs.map((pair) => {
                const matched = Boolean(dMatched[pair.id]);
                const cls = `match-slot ${matched ? 'matched' : ''} ${dDragOver === pair.id ? 'drag-over' : ''} ${dWrongFlash === pair.id ? 'wrong-flash' : ''}`;
                return (
                  <div
                    key={pair.id}
                    className={cls}
                    style={{ minHeight: 96, alignItems: 'flex-start', textAlign: 'left' }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!matched) setDDragOver(pair.id);
                    }}
                    onDragLeave={() => setDDragOver(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const ruleId = e.dataTransfer.getData('text/plain');
                      if (ruleId) attemptRuleMatch(pair.id, ruleId);
                    }}
                    onClick={() => {
                      if (!matched && dSelectedRule) attemptRuleMatch(pair.id, dSelectedRule);
                    }}
                  >
                    <strong style={{ color: '#0B1B3B', fontSize: '0.94rem' }}>{pair.situation}</strong>
                    {matched ? (
                      <div style={{ fontSize: '0.83rem', color: '#065F46', fontWeight: 600 }}>
                        <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 5 }} />
                        {pair.rule}
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: '#64748B' }}>Drop matching rule here</span>
                    )}
                  </div>
                );
              })}
            </div>

            <div>
              <h4 style={{ marginBottom: 10 }}>Safety Rules</h4>
              <div className="match-pool">
                {stageDRules
                  .filter((r) => !dMatched[r.id])
                  .map((r) => (
                    <div
                      key={r.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', r.id);
                        setDSelectedRule(r.id);
                      }}
                      onClick={() => setDSelectedRule((prev) => (prev === r.id ? null : r.id))}
                      className={`draggable-card ${dSelectedRule === r.id ? 'selected' : ''}`}
                    >
                      {r.rule}
                    </div>
                  ))}
              </div>
              {dAllMatched && (
                <>
                  <FeedbackBanner
                    type="correct"
                    title="All rules matched!"
                    explanation="Great command of essential Indian traffic rules and defensive-driving principles."
                  />
                  <div style={{ marginTop: 16 }}>
                    <button
                      className="btn btn-navy"
                      onClick={() => {
                        audio.click();
                        setDoneStages((d) => [...d, 'D']);
                        setStage('summary');
                      }}
                    >
                      View Level 2 Results <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Summary */}
      {stage === 'summary' && (
        <div className="panel summary-card">
          <div className={`score-ring ${passed ? '' : 'fail'}`}>
            <strong>{summaryPct}%</strong>
            <span>{passed ? 'PASSED' : 'RETRY'}</span>
          </div>
          <h2>{passed ? 'Level 2 Completed!' : 'Keep Reviewing the Rules'}</h2>
          <p style={{ color: '#475569', marginTop: 8, marginBottom: 18 }}>
            You scored <strong>{correctCount} of {totalCount}</strong> across MCQs, True/False, Mistake Scenes &amp; Matching,
            earning <strong>+{sessionXP + (passed ? XP_REWARDS.LEVEL_COMPLETE : 0) + (summaryPct === 100 ? XP_REWARDS.PERFECT_LEVEL_BONUS : 0)} XP</strong>.
            {passed
              ? ' Level 3 (Smart Driver Challenge — Interactive Road Simulation) is now unlocked!'
              : ` Achieve at least ${LEVEL_PASS_THRESHOLDS[2]}% to unlock Level 3.`}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={restartLevel}>
              <RotateCcw size={16} /> Replay Level 2
            </button>
            {passed && (
              <button className="btn btn-emerald" onClick={() => onNavigate('level3')}>
                <Trophy size={16} /> Launch Level 3 Simulator
              </button>
            )}
            <button className="btn btn-navy" onClick={() => onNavigate('dashboard')}>
              Dashboard
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
