import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Eye, RotateCcw, ShieldAlert, ShieldCheck, Trophy } from 'lucide-react';
import { CanvasObjectInfo, ScenarioDecision, SimulationScenario, ViewId } from '../../types';
import { SIMULATION_SCENARIOS } from '../../data/scenarios';
import { LEVEL_PASS_THRESHOLDS, XP_REWARDS } from '../../data/config';
import { TrafficSignSVG } from '../TrafficSignSVG';
import { FeedbackBanner } from '../common/FeedbackBanner';
import { audio } from '../../utils/audio';

interface Level3Props {
  onRecordAnswer: (category: string, isCorrect: boolean, xp: number, points?: number) => void;
  onCompleteLevel: (level: 3, percentage: number, earnedXP: number, isPerfect: boolean) => void;
  onNavigate: (view: ViewId) => void;
}

const LOGICAL_W = 800;
const LOGICAL_H = 440;

function drawCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  angle: number,
  bodyColor: string,
  roofColor: string,
  opts?: { brake?: boolean; highBeam?: boolean; lowBeam?: boolean; blinkLeft?: boolean; hazards?: boolean; label?: string; t?: number }
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  // Light cones (ahead = +x)
  if (opts?.highBeam) {
    const grad = ctx.createLinearGradient(34, 0, 320, 0);
    grad.addColorStop(0, 'rgba(254, 249, 195, 0.72)');
    grad.addColorStop(1, 'rgba(254, 249, 195, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(32, -16);
    ctx.lineTo(320, -95);
    ctx.lineTo(320, 95);
    ctx.lineTo(32, 16);
    ctx.closePath();
    ctx.fill();
  } else if (opts?.lowBeam) {
    const grad = ctx.createLinearGradient(34, 0, 175, 0);
    grad.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
    grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(32, -14);
    ctx.lineTo(175, -45);
    ctx.lineTo(175, 45);
    ctx.lineTo(32, 14);
    ctx.closePath();
    ctx.fill();
  }

  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.roundRect(-36, -18, 74, 40, 10);
  ctx.fill();

  // Body
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.roundRect(-36, -20, 72, 40, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Windows & Roof
  ctx.fillStyle = '#0F172A';
  ctx.beginPath();
  ctx.roundRect(-18, -15, 40, 30, 6);
  ctx.fill();
  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.roundRect(-10, -13, 22, 26, 4);
  ctx.fill();

  // Headlights
  ctx.fillStyle = '#FEF08A';
  ctx.fillRect(31, -15, 5, 8);
  ctx.fillRect(31, 7, 5, 8);

  // Brake lights
  ctx.fillStyle = opts?.brake ? '#EF4444' : '#7F1D1D';
  ctx.fillRect(-37, -15, 4, 8);
  ctx.fillRect(-37, 7, 4, 8);
  if (opts?.brake) {
    ctx.fillStyle = 'rgba(239,68,68,0.45)';
    ctx.beginPath();
    ctx.arc(-38, -11, 10, 0, Math.PI * 2);
    ctx.arc(-38, 11, 10, 0, Math.PI * 2);
    ctx.fill();
  }

  // Blinkers
  const blinkOn = Math.floor((opts?.t ?? 0) * 4) % 2 === 0;
  if ((opts?.blinkLeft || opts?.hazards) && blinkOn) {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(33, 18, 5, 0, Math.PI * 2);
    ctx.arc(-33, 18, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  if (opts?.hazards && blinkOn) {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath();
    ctx.arc(33, -18, 5, 0, Math.PI * 2);
    ctx.arc(-33, -18, 5, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();

  if (opts?.label) {
    ctx.save();
    ctx.font = '700 11px Inter, sans-serif';
    const w = ctx.measureText(opts.label).width + 12;
    ctx.fillStyle = 'rgba(11, 27, 59, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - w / 2, y - 38, w, 18, 5);
    ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(opts.label, x, y - 29);
    ctx.restore();
  }
}

function drawAmbulance(ctx: CanvasRenderingContext2D, x: number, y: number, t: number) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(0,0,0,0.34)';
  ctx.beginPath();
  ctx.roundRect(-48, -22, 98, 48, 8);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.roundRect(-48, -24, 96, 48, 8);
  ctx.fill();
  ctx.strokeStyle = '#DC2626';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Windshield
  ctx.fillStyle = '#93C5FD';
  ctx.fillRect(22, -18, 18, 36);

  // Red cross
  ctx.fillStyle = '#DC2626';
  ctx.fillRect(-16, -4, 24, 8);
  ctx.fillRect(-8, -12, 8, 24);

  // Flashing siren beacons
  const flash = Math.floor(t * 7) % 2 === 0;
  ctx.fillStyle = flash ? '#EF4444' : '#3B82F6';
  ctx.beginPath();
  ctx.arc(8, -12, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = flash ? '#3B82F6' : '#EF4444';
  ctx.beginPath();
  ctx.arc(8, 12, 6, 0, Math.PI * 2);
  ctx.fill();

  // Pulse halo
  ctx.strokeStyle = flash ? 'rgba(239,68,68,0.55)' : 'rgba(59,130,246,0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(8, 0, 26 + ((t * 45) % 28), 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

function drawRoadBase(ctx: CanvasRenderingContext2D, isNight = false, isRain = false) {
  // Surroundings
  ctx.fillStyle = isNight ? '#0F291E' : isRain ? '#3F6212' : '#4ADE80';
  ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);

  // Shoulders
  ctx.fillStyle = isNight ? '#1E293B' : '#CBD5E1';
  ctx.fillRect(0, 118, LOGICAL_W, 204);

  // Main asphalt road
  ctx.fillStyle = isNight ? '#111827' : '#334155';
  ctx.fillRect(0, 134, LOGICAL_W, 172);

  // Edge lines
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(0, 140, LOGICAL_W, 4);
  ctx.fillRect(0, 296, LOGICAL_W, 4);
}

function drawZebra(ctx: CanvasRenderingContext2D, x: number, yStart = 144, yEnd = 296, w = 52) {
  ctx.fillStyle = '#F8FAFC';
  for (let y = yStart; y < yEnd - 8; y += 22) {
    ctx.fillRect(x, y, w, 13);
  }
}

export const Level3Simulator: React.FC<Level3Props> = ({ onRecordAnswer, onCompleteLevel, onNavigate }) => {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<ScenarioDecision | null>(null);
  const [inspected, setInspected] = useState<CanvasObjectInfo | null>(null);
  const [safeCount, setSafeCount] = useState(0);
  const [scorePoints, setScorePoints] = useState(0);
  const [summaryMode, setSummaryMode] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animRef = useRef({ elapsed: 0, decisionElapsed: 0 });
  const stateRef = useRef<{ scenario: SimulationScenario; picked: ScenarioDecision | null; inspectedId: string | null }>({
    scenario: SIMULATION_SCENARIOS[0],
    picked: null,
    inspectedId: null,
  });
  const completedRef = useRef(false);

  const scenario = SIMULATION_SCENARIOS[idx];

  useEffect(() => {
    stateRef.current = {
      scenario,
      picked,
      inspectedId: inspected?.id ?? null,
    };
    if (!picked) {
      animRef.current.decisionElapsed = 0;
    }
  }, [scenario, picked, inspected]);

  useEffect(() => {
    if (summaryMode && !completedRef.current) {
      completedRef.current = true;
      const pct = Math.round((safeCount / SIMULATION_SCENARIOS.length) * 100);
      if (pct >= LEVEL_PASS_THRESHOLDS[3]) audio.levelComplete();
      onCompleteLevel(3, pct, Math.max(0, scorePoints), pct === 100);
    }
  }, [summaryMode, safeCount, scorePoints, onCompleteLevel]);

  // Canvas animation loop
  useEffect(() => {
    if (summaryMode) return;
    let rafId = 0;
    let lastTime = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      animRef.current.elapsed += dt;
      if (stateRef.current.picked) {
        animRef.current.decisionElapsed += dt;
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const t = animRef.current.elapsed;
          const p = Math.min(1, animRef.current.decisionElapsed / 2.2);
          const { scenario: sc, picked: pk, inspectedId } = stateRef.current;

          ctx.clearRect(0, 0, LOGICAL_W, LOGICAL_H);

          // Draw scenario-specific animated scene
          if (sc.type === 'traffic-signal') {
            drawRoadBase(ctx);
            // Cross road
            ctx.fillStyle = '#334155';
            ctx.fillRect(500, 0, 170, LOGICAL_H);
            ctx.setLineDash([18, 14]);
            ctx.strokeStyle = '#F8FAFC';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, 220);
            ctx.lineTo(500, 220);
            ctx.moveTo(670, 220);
            ctx.lineTo(800, 220);
            ctx.stroke();
            ctx.setLineDash([]);
            // Stop line + zebra
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(424, 142, 8, 156);
            drawZebra(ctx, 442);

            // Signal pole
            const isRed = pk && p > 0.45;
            ctx.fillStyle = '#0F172A';
            ctx.beginPath();
            ctx.roundRect(524, 64, 42, 108, 10);
            ctx.fill();
            ctx.fillStyle = isRed ? '#EF4444' : '#334155';
            ctx.beginPath();
            ctx.arc(545, 88, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = isRed ? '#334155' : '#F59E0B';
            ctx.beginPath();
            ctx.arc(545, 118, 11, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#334155';
            ctx.beginPath();
            ctx.arc(545, 148, 11, 0, Math.PI * 2);
            ctx.fill();

            // Player car
            let px = 195 + Math.sin(t * 1.4) * 8;
            let brake = false;
            if (pk?.animation === 'stop') {
              px = 195 + p * 185;
              brake = true;
            } else if (pk?.animation === 'jump-signal') {
              px = 195 + p * 490;
            } else if (pk?.animation === 'proceed') {
              px = 195 + p * 270;
              brake = p > 0.6;
            }
            drawCar(ctx, px, 266, 0, '#0284C7', '#E0F2FE', { brake, label: 'YOU', t });
          } else if (sc.type === 'pedestrian-crossing') {
            drawRoadBase(ctx);
            ctx.setLineDash([20, 14]);
            ctx.strokeStyle = '#F8FAFC';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, 220);
            ctx.lineTo(800, 220);
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = '#FFFFFF';
            ctx.fillRect(425, 142, 8, 156);
            drawZebra(ctx, 448, 144, 296, 62);

            // Pedestrian
            const pedY = pk?.animation === 'yield' ? 120 + p * 195 : 120 + Math.sin(t * 2) * 3;
            ctx.fillStyle = '#FDE68A';
            ctx.beginPath();
            ctx.arc(479, pedY, 12, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(479, pedY, 6, 0, Math.PI * 2);
            ctx.fill();

            let px = 185;
            let py = 266;
            let angle = 0;
            let brake = false;
            if (pk?.animation === 'yield') {
              px = 185 + Math.min(1, p * 1.4) * 195;
              brake = true;
            } else if (pk?.animation === 'proceed') {
              px = 185 + p * 430;
            } else if (pk?.animation === 'overtake-crash') {
              px = 185 + p * 350;
              py = 266 - Math.sin(p * Math.PI) * 90;
              angle = -0.25 * Math.cos(p * Math.PI);
            }
            drawCar(ctx, px, py, angle, '#0284C7', '#E0F2FE', { brake, label: 'YOU', t });
          } else if (sc.type === 'emergency-vehicle') {
            drawRoadBase(ctx);
            ctx.setLineDash([22, 16]);
            ctx.strokeStyle = '#F8FAFC';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(0, 220);
            ctx.lineTo(800, 220);
            ctx.stroke();
            ctx.setLineDash([]);

            let ax = 115 + (t * 22) % 30;
            let px = 320;
            let py = 180;
            let blinkLeft = false;
            let brake = false;
            if (pk?.animation === 'pullover') {
              py = 180 + Math.min(1, p * 1.6) * 86;
              px = 320 + p * 70;
              blinkLeft = true;
              ax = 115 + p * 590;
            } else if (pk?.animation === 'proceed') {
              px = 320 + p * 380;
              ax = 115 + p * 320;
            } else if (pk?.animation === 'overtake-crash') {
              brake = true;
              ax = 115 + p * 145;
            }
            drawAmbulance(ctx, ax, 180, t);
            drawCar(ctx, px, py, 0, '#0284C7', '#E0F2FE', { blinkLeft, brake, label: 'YOU', t });
          } else if (sc.type === 'overtaking') {
            // Curved road
            ctx.fillStyle = '#4ADE80';
            ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
            ctx.beginPath();
            ctx.moveTo(0, 145);
            ctx.quadraticCurveTo(440, 120, 800, 260);
            ctx.lineTo(800, 420);
            ctx.quadraticCurveTo(440, 290, 0, 315);
            ctx.closePath();
            ctx.fillStyle = '#334155';
            ctx.fill();
            // Solid yellow centre line
            ctx.beginPath();
            ctx.moveTo(0, 230);
            ctx.quadraticCurveTo(440, 205, 800, 340);
            ctx.strokeStyle = '#F5B800';
            ctx.lineWidth = 6;
            ctx.stroke();

            // Truck
            drawCar(ctx, 355 + (pk ? p * 90 : 0), 268, 0.04, '#0F766E', '#14B8A6', { label: 'SLOW TRUCK' });
            // Hidden oncoming car
            const oncX = pk?.animation === 'overtake-crash' ? 680 - p * 320 : 690 - Math.sin(t) * 8;
            drawCar(ctx, oncX, 195, Math.PI - 0.16, '#DC2626', '#FECACA', { lowBeam: true, label: 'ONCOMING' });

            let px = 195;
            let py = 268;
            if (pk?.animation === 'slow') {
              px = 195 + p * 65;
            } else if (pk?.animation === 'overtake-crash') {
              px = 195 + p * 185;
              py = 268 - Math.sin(p * Math.PI * 0.6) * 85;
            } else if (pk?.animation === 'park-bad') {
              px = 195 + p * 165;
              py = 268 + Math.sin(p * Math.PI * 0.7) * 58;
            }
            drawCar(ctx, px, py, 0, '#0284C7', '#E0F2FE', { brake: pk?.animation === 'slow', label: 'YOU', t });
          } else if (sc.type === 'railway-crossing') {
            drawRoadBase(ctx);
            // Tracks
            ctx.fillStyle = '#78716C';
            ctx.fillRect(460, 0, 120, LOGICAL_H);
            ctx.strokeStyle = '#1E293B';
            ctx.lineWidth = 6;
            ctx.beginPath();
            ctx.moveTo(490, 0);
            ctx.lineTo(490, LOGICAL_H);
            ctx.moveTo(550, 0);
            ctx.lineTo(550, LOGICAL_H);
            ctx.stroke();
            for (let y = 10; y < LOGICAL_H; y += 26) {
              ctx.fillStyle = '#44403C';
              ctx.fillRect(475, y, 90, 7);
            }
            // Lowered barrier
            ctx.fillStyle = '#DC2626';
            ctx.fillRect(418, 134, 10, 172);
            for (let y = 140; y < 304; y += 28) {
              ctx.fillStyle = '#FFFFFF';
              ctx.fillRect(418, y, 10, 12);
            }
            // Warning red strobe
            if (Math.floor(t * 5) % 2 === 0) {
              ctx.fillStyle = 'rgba(239,68,68,0.85)';
              ctx.beginPath();
              ctx.arc(423, 126, 9, 0, Math.PI * 2);
              ctx.fill();
            }
            // Express train
            const trainY = pk ? -160 + p * 680 : 60 + ((t * 50) % 20);
            ctx.fillStyle = '#1E3A8A';
            ctx.beginPath();
            ctx.roundRect(482, trainY, 76, 170, 12);
            ctx.fill();
            ctx.strokeStyle = '#F5B800';
            ctx.lineWidth = 3;
            ctx.stroke();
            ctx.fillStyle = '#FFFFFF';
            ctx.font = '800 13px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('TRAIN', 520, trainY + 90);

            let px = 175;
            let brake = false;
            if (pk?.animation === 'stop') {
              px = 175 + p * 145;
              brake = true;
            } else if (pk?.animation === 'proceed') {
              px = 175 + p * 230;
            } else if (pk?.animation === 'overtake-crash') {
              px = 175 + p * 290;
            }
            drawCar(ctx, px, 266, 0, '#0284C7', '#E0F2FE', { brake, label: 'YOU', t });
          } else if (sc.type === 'school-zone') {
            drawRoadBase(ctx);
            ctx.fillStyle = '#FDE68A';
            ctx.fillRect(240, 22, 220, 74);
            ctx.fillStyle = '#92400E';
            ctx.font = '800 18px Plus Jakarta Sans, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('SCHOOL ZONE · 25 km/h', 350, 66);

            // School bus stopped
            ctx.fillStyle = '#F5B800';
            ctx.beginPath();
            ctx.roundRect(270, 146, 152, 52, 9);
            ctx.fill();
            ctx.fillStyle = '#0B1B3B';
            ctx.font = '800 12px Inter, sans-serif';
            ctx.fillText('SCHOOL BUS', 346, 176);

            // Children crossing/walking
            const kidX = 505 + Math.sin(t * 2) * 10;
            ctx.fillStyle = '#EF4444';
            ctx.beginPath();
            ctx.arc(kidX, 154, 8, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0EA5E9';
            ctx.beginPath();
            ctx.arc(kidX + 26, 168, 8, 0, Math.PI * 2);
            ctx.fill();

            let px = 160;
            let brake = false;
            if (pk?.animation === 'slow') {
              px = 160 + p * 185;
              brake = true;
            } else if (pk) {
              px = 160 + p * 430;
            }
            drawCar(ctx, px, 266, 0, '#0284C7', '#E0F2FE', { brake, label: 'YOU', t });
          } else if (sc.type === 'rainy-road') {
            drawRoadBase(ctx, false, true);
            // Puddle
            ctx.fillStyle = 'rgba(56, 189, 248, 0.45)';
            ctx.beginPath();
            ctx.ellipse(465, 266, 76, 30, 0, 0, Math.PI * 2);
            ctx.fill();
            // Lead car
            drawCar(ctx, 595 + (pk ? p * 60 : 0), 266, 0, '#64748B', '#CBD5E1', { label: 'CAR AHEAD', t });
            let px = 190;
            if (pk?.animation === 'slow') {
              px = 190 + p * 120;
            } else if (pk?.animation === 'overtake-crash') {
              px = 190 + p * 330;
            } else if (pk?.animation === 'proceed') {
              px = 190 + p * 265;
            }
            drawCar(ctx, px, 266, 0, '#0284C7', '#E0F2FE', {
              lowBeam: pk?.animation === 'slow',
              hazards: pk?.animation === 'proceed',
              brake: pk?.animation === 'slow',
              label: 'YOU',
              t,
            });
            // Rain drops
            ctx.strokeStyle = 'rgba(224,242,254,0.65)';
            ctx.lineWidth = 2;
            for (let i = 0; i < 65; i++) {
              const rx = ((i * 83 + t * 240) % (LOGICAL_W + 40)) - 20;
              const ry = ((i * 57 + t * 520) % (LOGICAL_H + 40)) - 20;
              ctx.beginPath();
              ctx.moveTo(rx, ry);
              ctx.lineTo(rx - 8, ry + 18);
              ctx.stroke();
            }
          } else if (sc.type === 'intersection') {
            drawRoadBase(ctx);
            ctx.fillStyle = '#334155';
            ctx.fillRect(315, 0, 170, LOGICAL_H);
            // Dashed center lines
            ctx.setLineDash([16, 14]);
            ctx.strokeStyle = '#F8FAFC';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(400, 0);
            ctx.lineTo(400, 134);
            ctx.moveTo(400, 306);
            ctx.lineTo(400, 440);
            ctx.moveTo(0, 220);
            ctx.lineTo(315, 220);
            ctx.moveTo(485, 220);
            ctx.lineTo(800, 220);
            ctx.stroke();
            ctx.setLineDash([]);

            // Car from RIGHT (heading south down the vertical road)
            const ry = pk?.animation === 'yield' ? 105 + p * 270 : 105 + Math.sin(t * 1.5) * 6;
            drawCar(ctx, 438, ry, Math.PI / 2, '#64748B', '#E2E8F0', { label: 'FROM RIGHT', t });

            let px = 200;
            let brake = false;
            if (pk?.animation === 'yield') {
              px = 200 + Math.min(1, p * 1.2) * 70;
              brake = true;
            } else if (pk?.animation === 'overtake-crash') {
              px = 200 + p * 230;
            } else if (pk?.animation === 'park-bad') {
              px = 200 + p * 195;
            }
            drawCar(ctx, px, 265, 0, '#0284C7', '#E0F2FE', { brake, label: 'YOU', t });
          } else if (sc.type === 'night-driving') {
            drawRoadBase(ctx, true);
            ctx.setLineDash([22, 18]);
            ctx.strokeStyle = '#CBD5E1';
            ctx.lineWidth = 3.5;
            ctx.beginPath();
            ctx.moveTo(0, 220);
            ctx.lineTo(800, 220);
            ctx.stroke();
            ctx.setLineDash([]);

            const oncX = pk ? 645 - p * 340 : 645 - Math.sin(t) * 10;
            drawCar(ctx, oncX, 180, Math.PI, '#94A3B8', '#E2E8F0', { lowBeam: true, label: 'ONCOMING', t });

            const isHigh = pk?.animation === 'dip-beam' ? false : pk?.animation === 'overtake-crash' ? false : true;
            const isLow = pk?.animation === 'dip-beam';
            const px = 185 + (pk ? p * 210 : 0);
            drawCar(ctx, px, 268, 0, '#38BDF8', '#E0F2FE', { highBeam: isHigh, lowBeam: isLow, label: 'YOU', t });
          } else if (sc.type === 'parking') {
            drawRoadBase(ctx);
            // Zone A: Hospital Gate
            ctx.fillStyle = '#FEE2E2';
            ctx.fillRect(190, 56, 120, 74);
            ctx.strokeStyle = '#DC2626';
            ctx.lineWidth = 3;
            ctx.strokeRect(190, 56, 120, 74);
            ctx.fillStyle = '#991B1B';
            ctx.font = '800 11px Inter, sans-serif';
            ctx.textAlign = 'center';
            ctx.fillText('ZONE A · NO PARK', 250, 90);
            ctx.fillText('HOSPITAL GATE', 250, 108);

            // Zone B: Zebra crossing
            drawZebra(ctx, 438, 144, 296, 56);
            ctx.fillStyle = '#FEF3C7';
            ctx.beginPath();
            ctx.roundRect(410, 314, 112, 26, 6);
            ctx.fill();
            ctx.fillStyle = '#92400E';
            ctx.fillText('ZONE B · ZEBRA', 466, 331);

            // Zone C: Authorised P Bay
            ctx.fillStyle = '#DBEAFE';
            ctx.fillRect(590, 56, 124, 74);
            ctx.strokeStyle = '#1D4ED8';
            ctx.lineWidth = 3;
            ctx.strokeRect(590, 56, 124, 74);
            ctx.fillStyle = '#1E3A8A';
            ctx.font = '800 26px Plus Jakarta Sans, sans-serif';
            ctx.fillText('P', 652, 92);
            ctx.font = '800 11px Inter, sans-serif';
            ctx.fillText('ZONE C · LEGAL BAY', 652, 116);

            let px = 140;
            let py = 266;
            let ang = 0;
            if (pk?.id === 'park-c') {
              px = 140 + p * 512;
              py = 266 - Math.pow(p, 1.3) * 172;
              ang = p < 0.8 ? -0.25 : 0;
            } else if (pk?.id === 'park-a') {
              px = 140 + p * 110;
              py = 266 - p * 165;
            } else if (pk?.id === 'park-b') {
              px = 140 + p * 320;
              py = 266;
            }
            drawCar(ctx, px, py, ang, '#0284C7', '#E0F2FE', { label: 'YOU', t });
          }

          // Pulsing inspectable hotspot markers (before decision picked)
          if (!pk) {
            sc.inspectables.forEach((obj) => {
              const pulse = 1 + Math.sin(t * 4) * 0.14;
              const isSel = inspectedId === obj.id;
              ctx.save();
              ctx.strokeStyle = isSel ? '#F5B800' : 'rgba(56, 189, 248, 0.9)';
              ctx.lineWidth = isSel ? 4 : 2.5;
              ctx.beginPath();
              ctx.arc(obj.x, obj.y, (obj.r * 0.65) * pulse, 0, Math.PI * 2);
              ctx.stroke();
              ctx.fillStyle = isSel ? 'rgba(245,184,0,0.22)' : 'rgba(56,189,248,0.12)';
              ctx.fill();
              ctx.restore();
            });
          } else {
            // Outcome overlay tint flash
            if (!pk.isSafe) {
              ctx.fillStyle = `rgba(239, 68, 68, ${Math.max(0.08, 0.25 - p * 0.14)})`;
              ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
            } else if (p > 0.5) {
              ctx.fillStyle = 'rgba(16, 185, 129, 0.14)';
              ctx.fillRect(0, 0, LOGICAL_W, LOGICAL_H);
            }
          }
        }
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [summaryMode]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (picked) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = ((e.clientX - rect.left) / rect.width) * LOGICAL_W;
    const cy = ((e.clientY - rect.top) / rect.height) * LOGICAL_H;

    const hit = scenario.inspectables.find((obj) => Math.hypot(cx - obj.x, cy - obj.y) <= obj.r + 14);
    if (hit) {
      audio.click();
      setInspected(hit);
    }
  };

  const handleDecision = (dec: ScenarioDecision) => {
    if (picked) return;
    setPicked(dec);
    animRef.current.decisionElapsed = 0;

    if (dec.isSafe) {
      setSafeCount((c) => c + 1);
      setScorePoints((s) => s + dec.pointsDelta);
      onRecordAnswer('Practical Road Scenarios', true, XP_REWARDS.PERFECT_SCENARIO, dec.pointsDelta);
      audio.correct();
    } else {
      setScorePoints((s) => s + dec.pointsDelta);
      onRecordAnswer('Practical Road Scenarios', false, 0, dec.pointsDelta);
      audio.unsafeAlert();
    }
  };

  const handleNext = () => {
    audio.click();
    if (idx + 1 < SIMULATION_SCENARIOS.length) {
      setIdx((i) => i + 1);
      setPicked(null);
      setInspected(null);
    } else {
      setSummaryMode(true);
    }
  };

  const restartLevel = () => {
    audio.click();
    completedRef.current = false;
    setIdx(0);
    setPicked(null);
    setInspected(null);
    setSafeCount(0);
    setScorePoints(0);
    setSummaryMode(false);
  };

  const pct = Math.round((safeCount / SIMULATION_SCENARIOS.length) * 100);
  const passed = pct >= LEVEL_PASS_THRESHOLDS[3];

  return (
    <div>
      <div className="level-header">
        <div className="level-header-left">
          <button className="btn btn-outline btn-sm" onClick={() => onNavigate('dashboard')}>
            <ArrowLeft size={15} /> Dashboard
          </button>
          <div>
            <h1>Level 3 · Smart Driver Challenge</h1>
            <p className="sub">Interactive 2D Road Simulation · Safe-driving pass target: {LEVEL_PASS_THRESHOLDS[3]}%</p>
          </div>
        </div>
        {!summaryMode && (
          <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
            <span className="badge badge-hard">Scenario {scenario.number} / {SIMULATION_SCENARIOS.length}</span>
            <span className="badge badge-complete">Safe Score: {scorePoints} pts</span>
          </div>
        )}
      </div>

      {!summaryMode ? (
        <>
          <div className="progress-track" style={{ marginBottom: 18 }}>
            <div className="progress-fill" style={{ width: `${((idx + (picked ? 1 : 0)) / SIMULATION_SCENARIOS.length) * 100}%`, background: '#10B981' }} />
          </div>

          <div className="sim-layout">
            <div className="sim-canvas-wrap">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, color: '#E2E8F0', fontSize: '0.84rem', flexWrap: 'wrap', gap: 8 }}>
                <strong>{scenario.title} — {scenario.subtitle}</strong>
                <span style={{ color: '#38BDF8', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                  <Eye size={14} /> Click pulsing circles to inspect hazards
                </span>
              </div>
              <canvas
                ref={canvasRef}
                width={LOGICAL_W}
                height={LOGICAL_H}
                className="sim-canvas"
                onClick={handleCanvasClick}
                aria-label={`${scenario.title} road simulation canvas`}
              />
              {inspected ? (
                <div className="inspect-toast">
                  <Eye size={18} style={{ flexShrink: 0, color: '#F5B800' }} />
                  <div>
                    <strong style={{ color: '#F5B800' }}>{inspected.label}:</strong> {inspected.info}
                  </div>
                </div>
              ) : (
                <div className="inspect-toast" style={{ opacity: 0.85 }}>
                  <Eye size={16} style={{ flexShrink: 0 }} />
                  <span>Tip: {scenario.tip}</span>
                </div>
              )}
            </div>

            <div className="panel">
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginBottom: 12 }}>
                <div>
                  <span className="scope-pill">{scenario.scope}</span>
                  <h2 style={{ fontSize: '1.18rem', marginTop: 6 }}>What is your driving decision?</h2>
                </div>
                {scenario.signId && <TrafficSignSVG signId={scenario.signId} size={52} />}
              </div>

              <p style={{ fontSize: '0.9rem', color: '#475569', marginBottom: 16 }}>{scenario.prompt}</p>

              {scenario.decisions.map((dec) => {
                const isSelected = picked?.id === dec.id;
                const cls = !picked
                  ? ''
                  : isSelected
                    ? dec.isSafe
                      ? 'safe'
                      : 'unsafe'
                    : dec.isSafe
                      ? 'safe'
                      : '';
                return (
                  <button
                    key={dec.id}
                    className={`decision-btn ${cls}`}
                    disabled={Boolean(picked)}
                    onClick={() => handleDecision(dec)}
                  >
                    <strong>{dec.label}</strong>
                    <span>{dec.description}</span>
                  </button>
                );
              })}

              {picked && (
                <>
                  <FeedbackBanner
                    type={picked.isSafe ? 'correct' : 'incorrect'}
                    title={picked.feedbackTitle}
                    explanation={picked.feedbackText}
                    pointsText={picked.isSafe ? `+${picked.pointsDelta} XP` : `${picked.pointsDelta} pts`}
                  />
                  <div style={{ marginTop: 14, textAlign: 'right' }}>
                    <button className="btn btn-navy" onClick={handleNext}>
                      {idx + 1 < SIMULATION_SCENARIOS.length ? 'Next Scenario' : 'View Simulation Report'} <ArrowRight size={16} />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </>
      ) : (
        <div className="panel summary-card">
          <div className={`score-ring ${passed ? '' : 'fail'}`}>
            <strong>{pct}%</strong>
            <span>{passed ? 'SAFE' : 'RETRY'}</span>
          </div>
          <h2 style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8 }}>
            {passed ? <ShieldCheck size={26} color="#10B981" /> : <ShieldAlert size={26} color="#F59E0B" />}
            {passed ? 'Smart Driver Challenge Passed!' : 'More Road Practice Needed'}
          </h2>
          <p style={{ color: '#475569', marginTop: 8, marginBottom: 18 }}>
            You made <strong>{safeCount} / {SIMULATION_SCENARIOS.length}</strong> safe decisions with a net simulation score of{' '}
            <strong>{scorePoints} points</strong>.
            {passed
              ? ' Level 4 (RTO Exam Simulator) is now unlocked!'
              : ` Score at least ${LEVEL_PASS_THRESHOLDS[3]}% (8/10 safe decisions) to unlock Level 4.`}
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
            <button className="btn btn-outline" onClick={restartLevel}>
              <RotateCcw size={16} /> Replay Simulation
            </button>
            {passed && (
              <button className="btn btn-emerald" onClick={() => onNavigate('level4')}>
                <Trophy size={16} /> Enter RTO Exam Simulator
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
