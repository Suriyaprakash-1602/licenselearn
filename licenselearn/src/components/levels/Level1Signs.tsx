import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, RotateCcw, Timer, Trophy, X } from 'lucide-react';
import { SignCategory, TrafficSign, ViewId } from '../../types';
import { TRAFFIC_SIGNS, SIGN_MAP } from '../../data/signs';
import { QUESTIONS_L1 } from '../../data/questionsL1';
import { LEVEL_PASS_THRESHOLDS, XP_REWARDS } from '../../data/config';
import { pickRandom, shuffle } from '../../utils/shuffle';
import { TrafficSignSVG } from '../TrafficSignSVG';
import { FeedbackBanner } from '../common/FeedbackBanner';
import { audio } from '../../utils/audio';

interface Level1Props {
  onRecordAnswer: (category: string, isCorrect: boolean, xp: number, points?: number) => void;
  onCompleteLevel: (level: 1, percentage: number, earnedXP: number, isPerfect: boolean) => void;
  onNavigate: (view: ViewId) => void;
}

type Stage = 'A' | 'B' | 'C' | 'D' | 'summary';

const STAGE_META = [
  { key: 'A' as const, label: 'Challenge A', title: 'Identify the Sign' },
  { key: 'B' as const, label: 'Challenge B', title: 'Match the Sign' },
  { key: 'C' as const, label: 'Challenge C', title: 'Sign Classification' },
  { key: 'D' as const, label: 'Challenge D', title: 'Quick Recognition' },
];

export const Level1Signs: React.FC<Level1Props> = ({ onRecordAnswer, onCompleteLevel, onNavigate }) => {
  const [seed, setSeed] = useState(0);
  const [stage, setStage] = useState<Stage>('A');
  const [showGuide, setShowGuide] = useState(false);
  const [guideSearch, setGuideSearch] = useState('');
  const [guideFilter, setGuideFilter] = useState<'all' | SignCategory>('all');

  // Totals across all 4 challenges
  const [correctCount, setCorrectCount] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [sessionXP, setSessionXP] = useState(0);
  const [doneStages, setDoneStages] = useState<Stage[]>([]);

  // Stage A: Identify the Sign (8 questions)
  const stageAQuestions = useMemo(() => {
    const signQs = QUESTIONS_L1.filter((q) => q.type === 'mcq' && q.signId);
    return pickRandom(signQs, 8);
  }, [seed]);
  const [aIdx, setAIdx] = useState(0);
  const [aPicked, setAPicked] = useState<number | null>(null);

  // Stage B: Match the Sign (6 signs drag-and-drop / click-to-match)
  const stageBSigns = useMemo<TrafficSign[]>(() => {
    const featuredIds = [
      'stop', 'give-way', 'no-entry', 'no-parking', 'u-turn-prohibited', 'horn-prohibited',
      'pedestrian-crossing', 'school-ahead', 'narrow-road', 'railway-crossing', 'speed-breaker', 'hospital',
    ];
    const pool = featuredIds.map((id) => SIGN_MAP[id]).filter(Boolean);
    return pickRandom(pool, 6);
  }, [seed]);
  const stageBDescriptions = useMemo(
    () => shuffle(stageBSigns.map((s) => ({ id: s.id, text: s.shortDesc }))),
    [stageBSigns]
  );
  const [bMatched, setBMatched] = useState<Record<string, string>>({});
  const [bWrongFlash, setBWrongFlash] = useState<string | null>(null);
  const [bSelectedDesc, setBSelectedDesc] = useState<string | null>(null);
  const [bDragOver, setBDragOver] = useState<string | null>(null);
  const [bMistakes, setBMistakes] = useState(0);
  const [bFirstTryRight, setBFirstTryRight] = useState(0);
  const [bMissedIds, setBMissedIds] = useState<string[]>([]);

  // Stage C: Sign Classification (9 signs: 3 mandatory, 3 cautionary, 3 informatory)
  const stageCSigns = useMemo<TrafficSign[]>(() => {
    const mand = pickRandom(TRAFFIC_SIGNS.filter((s) => s.category === 'mandatory'), 3);
    const caut = pickRandom(TRAFFIC_SIGNS.filter((s) => s.category === 'cautionary'), 3);
    const info = pickRandom(TRAFFIC_SIGNS.filter((s) => s.category === 'informatory'), 3);
    return shuffle([...mand, ...caut, ...info]);
  }, [seed]);
  const [cIdx, setCIdx] = useState(0);
  const [cPicked, setCPicked] = useState<SignCategory | null>(null);

  // Stage D: Quick Recognition (8 rapid-fire timed signs, 8 seconds each)
  const stageDItems = useMemo(() => {
    const chosen = pickRandom(TRAFFIC_SIGNS, 8);
    return chosen.map((sign) => {
      const distractors = pickRandom(
        TRAFFIC_SIGNS.filter((s) => s.id !== sign.id),
        3
      );
      const opts = shuffle([sign, ...distractors]);
      return {
        sign,
        options: opts.map((o) => o.name),
        correctIndex: opts.findIndex((o) => o.id === sign.id),
      };
    });
  }, [seed]);
  const [dIdx, setDIdx] = useState(0);
  const [dPicked, setDPicked] = useState<number | null>(null);
  const [dTimeLeft, setDTimeLeft] = useState(8);
  const [dTimedOut, setDTimedOut] = useState(false);
  const completedRef = useRef(false);

  const overallTotal = stageAQuestions.length + stageBSigns.length + stageCSigns.length + stageDItems.length;

  // Quick Recognition countdown timer
  useEffect(() => {
    if (stage !== 'D' || dPicked !== null || dTimedOut) return;
    const interval = window.setInterval(() => {
      setDTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setDTimedOut(true);
          setTotalCount((t) => t + 1);
          onRecordAnswer('Traffic Signs', false, 0, 0);
          audio.incorrect();
          return 0;
        }
        if (prev <= 4) audio.tick();
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [stage, dIdx, dPicked, dTimedOut, onRecordAnswer]);

  // Finalize level once summary is entered
  useEffect(() => {
    if (stage === 'summary' && !completedRef.current) {
      completedRef.current = true;
      const pct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
      const passed = pct >= LEVEL_PASS_THRESHOLDS[1];
      if (passed) {
        audio.levelComplete();
      }
      onCompleteLevel(1, pct, sessionXP, pct === 100);
    }
  }, [stage, correctCount, totalCount, sessionXP, onCompleteLevel]);

  // Keyboard shortcuts (Escape closes library; 1-4 / A-D picks options; Enter advances)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) return;
      if (e.key === 'Escape' && showGuide) {
        setShowGuide(false);
        return;
      }
      const key = e.key.toLowerCase();
      const idxMap: Record<string, number> = { '1': 0, '2': 1, '3': 2, '4': 3, a: 0, b: 1, c: 2, d: 3 };
      if (stage === 'A' && currentA) {
        if (aPicked === null && key in idxMap && idxMap[key] < currentA.options.length) {
          handlePickA(idxMap[key]);
        } else if (aPicked !== null && e.key === 'Enter') {
          nextA();
        }
      } else if (stage === 'C' && currentC) {
        const cats: SignCategory[] = ['mandatory', 'cautionary', 'informatory'];
        if (cPicked === null && (key === '1' || key === '2' || key === '3')) {
          handlePickC(cats[Number(key) - 1]);
        } else if (cPicked !== null && e.key === 'Enter') {
          nextC();
        }
      } else if (stage === 'D' && currentD) {
        if (dPicked === null && !dTimedOut && key in idxMap && idxMap[key] < currentD.options.length) {
          handlePickD(idxMap[key]);
        } else if ((dPicked !== null || dTimedOut) && e.key === 'Enter') {
          nextD();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const restartLevel = () => {
    audio.click();
    completedRef.current = false;
    setSeed((s) => s + 1);
    setStage('A');
    setCorrectCount(0);
    setTotalCount(0);
    setSessionXP(0);
    setDoneStages([]);
    setAIdx(0);
    setAPicked(null);
    setBMatched({});
    setBWrongFlash(null);
    setBSelectedDesc(null);
    setBMistakes(0);
    setBFirstTryRight(0);
    setBMissedIds([]);
    setCIdx(0);
    setCPicked(null);
    setDIdx(0);
    setDPicked(null);
    setDTimeLeft(8);
    setDTimedOut(false);
  };

  // --- Stage A Handlers ---
  const currentA = stageAQuestions[aIdx];
  const handlePickA = (idx: number) => {
    if (aPicked !== null) return;
    setAPicked(idx);
    const isCorrect = idx === currentA.correctAnswer;
    setTotalCount((t) => t + 1);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setSessionXP((x) => x + XP_REWARDS.CORRECT_ANSWER);
      onRecordAnswer('Traffic Signs', true, XP_REWARDS.CORRECT_ANSWER, XP_REWARDS.CORRECT_ANSWER);
      audio.correct();
    } else {
      onRecordAnswer('Traffic Signs', false, 0, 0);
      audio.incorrect();
    }
  };
  const nextA = () => {
    audio.click();
    if (aIdx + 1 < stageAQuestions.length) {
      setAIdx((i) => i + 1);
      setAPicked(null);
    } else {
      setDoneStages((d) => [...d, 'A']);
      setStage('B');
    }
  };

  // --- Stage B Handlers (Drag-drop & Click-to-match) ---
  const attemptMatchB = (signId: string, descId: string) => {
    if (bMatched[signId]) return;
    if (signId === descId) {
      const next = { ...bMatched, [signId]: descId };
      setBMatched(next);
      setBSelectedDesc(null);
      setBDragOver(null);
      const isFirstTry = !bMissedIds.includes(signId);
      setTotalCount((t) => t + 1);
      if (isFirstTry) {
        setCorrectCount((c) => c + 1);
        setBFirstTryRight((r) => r + 1);
        setSessionXP((x) => x + XP_REWARDS.CORRECT_ANSWER);
        onRecordAnswer('Traffic Signs', true, XP_REWARDS.CORRECT_ANSWER, XP_REWARDS.CORRECT_ANSWER);
      } else {
        onRecordAnswer('Traffic Signs', false, 4, 4);
        setSessionXP((x) => x + 4);
      }
      audio.correct();
    } else {
      setBMistakes((m) => m + 1);
      if (!bMissedIds.includes(signId)) setBMissedIds((arr) => [...arr, signId]);
      setBWrongFlash(signId);
      setBDragOver(null);
      audio.incorrect();
      setTimeout(() => setBWrongFlash(null), 500);
    }
  };
  const bAllDone = Object.keys(bMatched).length === stageBSigns.length;

  // --- Stage C Handlers ---
  const currentC = stageCSigns[cIdx];
  const handlePickC = (cat: SignCategory) => {
    if (cPicked !== null) return;
    setCPicked(cat);
    const isCorrect = cat === currentC.category;
    setTotalCount((t) => t + 1);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setSessionXP((x) => x + XP_REWARDS.CORRECT_ANSWER);
      onRecordAnswer('Traffic Signs', true, XP_REWARDS.CORRECT_ANSWER, XP_REWARDS.CORRECT_ANSWER);
      audio.correct();
    } else {
      onRecordAnswer('Traffic Signs', false, 0, 0);
      audio.incorrect();
    }
  };
  const nextC = () => {
    audio.click();
    if (cIdx + 1 < stageCSigns.length) {
      setCIdx((i) => i + 1);
      setCPicked(null);
    } else {
      setDoneStages((d) => [...d, 'C']);
      setStage('D');
      setDTimeLeft(8);
    }
  };

  // --- Stage D Handlers ---
  const currentD = stageDItems[dIdx];
  const handlePickD = (idx: number) => {
    if (dPicked !== null || dTimedOut) return;
    setDPicked(idx);
    const isCorrect = idx === currentD.correctIndex;
    setTotalCount((t) => t + 1);
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
      setSessionXP((x) => x + XP_REWARDS.QUICK_RECOGNITION);
      onRecordAnswer('Traffic Signs', true, XP_REWARDS.QUICK_RECOGNITION, XP_REWARDS.QUICK_RECOGNITION);
      audio.correct();
    } else {
      onRecordAnswer('Traffic Signs', false, 0, 0);
      audio.incorrect();
    }
  };
  const nextD = () => {
    audio.click();
    if (dIdx + 1 < stageDItems.length) {
      setDIdx((i) => i + 1);
      setDPicked(null);
      setDTimedOut(false);
      setDTimeLeft(8);
    } else {
      setDoneStages((d) => [...d, 'D']);
      setStage('summary');
    }
  };

  const progressPct = Math.round((totalCount / overallTotal) * 100);
  const summaryPct = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  const passed = summaryPct >= LEVEL_PASS_THRESHOLDS[1];

  return (
    <div>
      <div className="level-header">
        <div className="level-header-left">
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft size={15} /> Dashboard
          </button>
          <div>
            <h1>Level 1 · Traffic Sign Explorer</h1>
            <p className="sub">Master Indian IRC:67 traffic signs · Pass target: {LEVEL_PASS_THRESHOLDS[1]}%</p>
          </div>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => setShowGuide((g) => !g)}>
          <BookOpen size={15} /> {showGuide ? 'Hide' : 'Sign'} Library ({TRAFFIC_SIGNS.length})
        </button>
      </div>

      {/* Sign Reference Library Panel */}
      {showGuide && (
        <div className="panel" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <h3>Indian Traffic Sign Reference ({TRAFFIC_SIGNS.length} signs)</h3>
            <button className="btn btn-outline btn-sm" onClick={() => setShowGuide(false)}>
              <X size={14} /> Close
            </button>
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
            <input
              type="search"
              value={guideSearch}
              onChange={(e) => setGuideSearch(e.target.value)}
              placeholder="Search signs (e.g. stop, parking, school)..."
              aria-label="Search traffic signs"
              style={{ flex: 1, minWidth: 180, padding: '8px 12px', borderRadius: 10, border: '1.5px solid #CBD5E1', fontSize: 16 }}
            />
            {(['all', 'mandatory', 'cautionary', 'informatory'] as const).map((cat) => (
              <button
                key={cat}
                className={`btn btn-sm ${guideFilter === cat ? 'btn-navy' : 'btn-outline'}`}
                onClick={() => setGuideFilter(cat)}
              >
                {cat === 'all' ? 'All' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </button>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(126px, 1fr))', gap: 10, maxHeight: 340, overflowY: 'auto', WebkitOverflowScrolling: 'touch', paddingRight: 4 }}>
            {TRAFFIC_SIGNS.filter((s) => {
              const matchesCat = guideFilter === 'all' || s.category === guideFilter;
              const q = guideSearch.trim().toLowerCase();
              const matchesText = !q || s.name.toLowerCase().includes(q) || s.shortDesc.toLowerCase().includes(q);
              return matchesCat && matchesText;
            }).map((s) => (
              <div key={s.id} style={{ background: '#F8FAFC', border: '1px solid #E2E8F0', borderRadius: 12, padding: 10, textAlign: 'center' }}>
                <TrafficSignSVG signId={s.id} size={58} />
                <div style={{ fontWeight: 700, fontSize: '0.84rem', marginTop: 6 }}>{s.name}</div>
                <span className={`badge ${s.category === 'mandatory' ? 'badge-hard' : s.category === 'cautionary' ? 'badge-medium' : 'badge-easy'}`} style={{ marginTop: 4 }}>
                  {s.category}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stepper */}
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

      {/* CHALLENGE A */}
      {stage === 'A' && currentA && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
            <span className="badge badge-navy">Challenge A · Question {aIdx + 1} of {stageAQuestions.length}</span>
            <span className="scope-pill">{currentA.scope}</span>
          </div>
          <div className="sign-stage">
            <TrafficSignSVG signId={currentA.signId!} size={156} />
          </div>
          <h2 style={{ fontSize: '1.22rem', textAlign: 'center' }}>{currentA.text}</h2>

          <div className="options-grid">
            {currentA.options.map((opt, idx) => {
              const cls =
                aPicked === null
                  ? ''
                  : idx === currentA.correctAnswer
                    ? 'correct'
                    : idx === aPicked
                      ? 'wrong'
                      : '';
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
                title={aPicked === currentA.correctAnswer ? 'Correct!' : 'Not quite right'}
                explanation={currentA.explanation}
                pointsText={aPicked === currentA.correctAnswer ? `+${XP_REWARDS.CORRECT_ANSWER} XP` : '+0 XP'}
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <button className="btn btn-navy" onClick={nextA}>
                  {aIdx + 1 < stageAQuestions.length ? 'Next Sign' : 'Start Challenge B'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* CHALLENGE B: Drag & Drop + Click-to-Match */}
      {stage === 'B' && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
            <span className="badge badge-navy">Challenge B · Drag &amp; Drop Matching ({Object.keys(bMatched).length}/{stageBSigns.length})</span>
            <span style={{ fontSize: '0.84rem', color: '#475569' }}>
              Tap or drag a description onto its matching sign!
            </span>
          </div>
          {bSelectedDesc && (
            <div style={{ background: '#FEF3C7', border: '1.5px solid #F5B800', color: '#78350F', borderRadius: 10, padding: '8px 12px', fontSize: '0.83rem', fontWeight: 700, marginBottom: 10 }}>
              Selected: &ldquo;{SIGN_MAP[bSelectedDesc]?.shortDesc}&rdquo; — now tap its matching sign!
            </div>
          )}

          <div className="match-layout">
            <div className="match-targets">
              {stageBSigns.map((sign) => {
                const matched = Boolean(bMatched[sign.id]);
                const cls = `match-slot ${matched ? 'matched' : ''} ${bDragOver === sign.id ? 'drag-over' : ''} ${bWrongFlash === sign.id ? 'wrong-flash' : ''}`;
                return (
                  <div
                    key={sign.id}
                    className={cls}
                    onDragOver={(e) => {
                      e.preventDefault();
                      if (!matched) setBDragOver(sign.id);
                    }}
                    onDragLeave={() => setBDragOver(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      const descId = e.dataTransfer.getData('text/plain');
                      if (descId) attemptMatchB(sign.id, descId);
                    }}
                    onClick={() => {
                      if (!matched && bSelectedDesc) attemptMatchB(sign.id, bSelectedDesc);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if ((e.key === 'Enter' || e.key === ' ') && !matched && bSelectedDesc) {
                        e.preventDefault();
                        attemptMatchB(sign.id, bSelectedDesc);
                      }
                    }}
                  >
                    <TrafficSignSVG signId={sign.id} size={76} />
                    {matched ? (
                      <div style={{ fontSize: '0.8rem', fontWeight: 700, color: '#065F46' }}>
                        <CheckCircle2 size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {sign.name}
                        <div style={{ fontWeight: 500, marginTop: 2 }}>{sign.shortDesc}</div>
                      </div>
                    ) : (
                      <span style={{ fontSize: '0.78rem', color: '#64748B', fontWeight: 600 }}>
                        Drop matching meaning here
                      </span>
                    )}
                  </div>
                );
              })}
            </div>

            <div>
              <h4 style={{ marginBottom: 10 }}>Descriptions to Match</h4>
              <div className="match-pool">
                {stageBDescriptions
                  .filter((d) => !Object.values(bMatched).includes(d.id))
                  .map((desc) => (
                    <div
                      key={desc.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('text/plain', desc.id);
                        setBSelectedDesc(desc.id);
                      }}
                      onClick={() => setBSelectedDesc((prev) => (prev === desc.id ? null : desc.id))}
                      className={`draggable-card ${bSelectedDesc === desc.id ? 'selected' : ''}`}
                      role="button"
                      tabIndex={0}
                    >
                      {desc.text}
                    </div>
                  ))}
              </div>
              {bMistakes > 0 && !bAllDone && (
                <p style={{ marginTop: 12, fontSize: '0.82rem', color: '#B45309', fontWeight: 600 }}>
                  Mismatches so far: {bMistakes}. Look closely at shape &amp; colour clues!
                </p>
              )}
              {bAllDone && (
                <>
                  <FeedbackBanner
                    type="correct"
                    title="All 6 signs matched!"
                    explanation={`First-try matches: ${bFirstTryRight} / ${stageBSigns.length}. Notice how red circles prohibit, blue squares inform, and red triangles warn.`}
                  />
                  <div style={{ marginTop: 16 }}>
                    <button
                      className="btn btn-navy"
                      onClick={() => {
                        audio.click();
                        setDoneStages((d) => [...d, 'B']);
                        setStage('C');
                      }}
                    >
                      Start Challenge C <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* CHALLENGE C: Sign Classification */}
      {stage === 'C' && currentC && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 10 }}>
            <span className="badge badge-navy">Challenge C · Classify {cIdx + 1} of {stageCSigns.length}</span>
            <span className="scope-pill">IRC:67 Sign Categories</span>
          </div>
          <div className="sign-stage">
            <TrafficSignSVG signId={currentC.id} size={150} />
            <div style={{ marginTop: 10, fontWeight: 800, color: '#0B1B3B' }}>{currentC.name}</div>
          </div>
          <h2 style={{ fontSize: '1.18rem', textAlign: 'center' }}>Which category does this Indian traffic sign belong to?</h2>

          <div className="classify-grid">
            {([
              { key: 'mandatory', title: 'Mandatory', desc: 'Circles, Stop octagon & Give Way — legally binding' },
              { key: 'cautionary', title: 'Cautionary / Warning', desc: 'Upright red triangles warning of road hazards' },
              { key: 'informatory', title: 'Informatory', desc: 'Blue squares/rectangles showing useful facilities' },
            ] as const).map((cat) => {
              const cls =
                cPicked === null
                  ? ''
                  : cat.key === currentC.category
                    ? 'correct'
                    : cat.key === cPicked
                      ? 'wrong'
                      : '';
              return (
                <button
                  key={cat.key}
                  className={`classify-btn option-btn ${cls}`}
                  style={{ flexDirection: 'column', gap: 4 }}
                  disabled={cPicked !== null}
                  onClick={() => handlePickC(cat.key)}
                >
                  <strong>{cat.title}</strong>
                  <small>{cat.desc}</small>
                </button>
              );
            })}
          </div>

          {cPicked !== null && (
            <>
              <FeedbackBanner
                type={cPicked === currentC.category ? 'correct' : 'incorrect'}
                title={cPicked === currentC.category ? 'Spot on!' : `It is a ${currentC.category.toUpperCase()} sign`}
                explanation={`${currentC.meaning} (${currentC.ircCode ?? 'IRC:67'})`}
                pointsText={cPicked === currentC.category ? `+${XP_REWARDS.CORRECT_ANSWER} XP` : '+0 XP'}
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <button className="btn btn-navy" onClick={nextC}>
                  {cIdx + 1 < stageCSigns.length ? 'Next Sign' : 'Start Quick Recognition'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* CHALLENGE D: Quick Recognition */}
      {stage === 'D' && currentD && (
        <div className="panel">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, gap: 10, flexWrap: 'wrap' }}>
            <span className="badge badge-hard">Challenge D · Rapid Fire {dIdx + 1} of {stageDItems.length} (+{XP_REWARDS.QUICK_RECOGNITION} XP)</span>
            <span className={`timer-badge ${dTimeLeft <= 3 && dPicked === null && !dTimedOut ? 'urgent' : ''}`}>
              <Timer size={16} /> {dTimeLeft}s
            </span>
          </div>
          <div className="progress-track" style={{ marginBottom: 16 }}>
            <div
              className="progress-fill"
              style={{
                width: `${(dTimeLeft / 8) * 100}%`,
                background: dTimeLeft <= 3 ? '#EF4444' : '#F5B800',
              }}
            />
          </div>

          <div className="sign-stage">
            <TrafficSignSVG signId={currentD.sign.id} size={156} />
          </div>
          <h2 style={{ fontSize: '1.18rem', textAlign: 'center' }}>Identify this sign quickly!</h2>

          <div className="options-grid">
            {currentD.options.map((opt, idx) => {
              const revealed = dPicked !== null || dTimedOut;
              const cls = !revealed
                ? ''
                : idx === currentD.correctIndex
                  ? 'correct'
                  : idx === dPicked
                    ? 'wrong'
                    : '';
              return (
                <button key={opt} className={`option-btn ${cls}`} disabled={revealed} onClick={() => handlePickD(idx)}>
                  <span className="option-key">{String.fromCharCode(65 + idx)}</span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {(dPicked !== null || dTimedOut) && (
            <>
              <FeedbackBanner
                type={dPicked === currentD.correctIndex ? 'correct' : 'incorrect'}
                title={dTimedOut ? "Time's up!" : dPicked === currentD.correctIndex ? 'Lightning fast!' : `Correct answer: ${currentD.sign.name}`}
                explanation={currentD.sign.actionTip}
                pointsText={dPicked === currentD.correctIndex ? `+${XP_REWARDS.QUICK_RECOGNITION} XP` : '+0 XP'}
              />
              <div style={{ marginTop: 16, textAlign: 'right' }}>
                <button className="btn btn-navy" onClick={nextD}>
                  {dIdx + 1 < stageDItems.length ? 'Next Quick Sign' : 'View Level 1 Results'} <ArrowRight size={16} />
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {/* SUMMARY */}
      {stage === 'summary' && (
        <div className="panel summary-card">
          <div className={`score-ring ${passed ? '' : 'fail'}`}>
            <strong>{summaryPct}%</strong>
            <span>{passed ? 'PASSED' : 'RETRY'}</span>
          </div>
          <h2>{passed ? 'Level 1 Completed!' : 'Almost There — Keep Practising!'}</h2>
          <p style={{ color: '#475569', marginTop: 8, marginBottom: 18 }}>
            You answered <strong>{correctCount} of {totalCount}</strong> sign challenges correctly and earned{' '}
            <strong>+{sessionXP + (passed ? XP_REWARDS.LEVEL_COMPLETE : 0) + (summaryPct === 100 ? XP_REWARDS.PERFECT_LEVEL_BONUS : 0)} XP</strong>.
            {passed
              ? ' Level 2 (Road Rules Academy) is now unlocked!'
              : ` Score at least ${LEVEL_PASS_THRESHOLDS[1]}% to unlock Level 2.`}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={restartLevel}>
              <RotateCcw size={16} /> Replay Level 1
            </button>
            {passed && (
              <button className="btn btn-emerald" onClick={() => onNavigate('level2')}>
                <Trophy size={16} /> Proceed to Level 2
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
