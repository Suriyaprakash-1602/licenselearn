import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('Running LicenseLearn integrity & logic tests...');

test('TrafficSignSVG covers all signs defined in signs.ts', () => {
  const signsSrc = read('src/data/signs.ts');
  const svgSrc = read('src/components/TrafficSignSVG.tsx');
  const signIds = [...signsSrc.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(signIds.length >= 30, `Expected >= 30 signs, got ${signIds.length}`);
  const svgCases = new Set([...svgSrc.matchAll(/case\s+'([^']+)':/g)].map((m) => m[1]));
  for (const id of signIds) {
    assert.ok(svgCases.has(id), `Missing SVG case for sign '${id}'`);
  }
});

test('All 7 Indian state presets define valid exam defaults', () => {
  const cfg = read('src/data/config.ts');
  const qMatches = [...cfg.matchAll(/examQuestionsDefault:\s*(\d+)/g)].map((m) => Number(m[1]));
  const dMatches = [...cfg.matchAll(/examDurationMinDefault:\s*(\d+)/g)].map((m) => Number(m[1]));
  const pMatches = [...cfg.matchAll(/passPercentDefault:\s*(\d+)/g)].map((m) => Number(m[1]));
  assert.ok(qMatches.length >= 7, 'Expected >= 7 state presets');
  qMatches.forEach((q) => assert.ok(q >= 10 && q <= 50, `Unusual question count ${q}`));
  dMatches.forEach((d) => assert.ok(d >= 5 && d <= 60, `Unusual duration ${d}`));
  pMatches.forEach((p) => assert.ok(p >= 50 && p <= 100, `Unusual pass % ${p}`));
});

test('All 6 required achievements are configured', () => {
  const cfg = read('src/data/config.ts');
  const expected = [
    'traffic-sign-master',
    'road-rules-expert',
    'safe-driving-champion',
    'perfect-practice',
    'rto-ready',
    'licenselearn-champion',
  ];
  for (const id of expected) {
    assert.ok(cfg.includes(`'${id}'`), `Missing achievement '${id}'`);
  }
});

test('All 10 Level 3 simulation scenarios have safe and unsafe options', () => {
  const src = read('src/data/scenarios.ts');
  const start = src.indexOf('[');
  const end = src.lastIndexOf(']');
  // eslint-disable-next-line no-new-func
  const scenarios = new Function(`return ${src.slice(start, end + 1)}`)();
  assert.equal(scenarios.length, 10);
  for (const sc of scenarios) {
    assert.ok(sc.inspectables.length >= 2, `${sc.id} needs >= 2 inspectables`);
    const safe = sc.decisions.filter((d) => d.isSafe);
    const unsafe = sc.decisions.filter((d) => !d.isSafe);
    assert.equal(safe.length, 1, `${sc.id} should have exactly 1 safe decision`);
    assert.ok(unsafe.length >= 1, `${sc.id} should have at least 1 unsafe decision`);
    assert.ok(safe[0].pointsDelta > 0, `${sc.id} safe decision should reward points`);
    unsafe.forEach((u) => assert.ok(u.pointsDelta < 0, `${sc.id} unsafe decision should penalize points`));
  }
});

test('Mistake scenes each have exactly one mistake hotspot', () => {
  const src = read('src/data/mistakeScenes.ts');
  const start = src.indexOf('[');
  const end = src.lastIndexOf(']');
  // eslint-disable-next-line no-new-func
  const scenes = new Function(`return ${src.slice(start, end + 1)}`)();
  assert.ok(scenes.length >= 6);
  for (const sc of scenes) {
    const mistakes = sc.hotspots.filter((h) => h.isMistake);
    assert.equal(mistakes.length, 1, `${sc.id} must have exactly 1 mistake hotspot`);
  }
});

test('Capacitor Android config is valid and offline-safe', () => {
  const cap = read('capacitor.config.ts');
  assert.ok(cap.includes("appId: 'com.licenselearn.app'"));
  assert.ok(cap.includes("webDir: 'dist'"));
  assert.ok(cap.includes('allowMixedContent: false'));
});

test('HTML root never locks vertical scrolling', () => {
  const css = read('src/styles/global.css');
  const htmlBodyBlocks = [...css.matchAll(/html\s*,\s*body[^{]*\{([^}]*)\}/g)].map((m) => m[1]);
  for (const block of htmlBodyBlocks) {
    assert.ok(!/overflow-x\s*:\s*hidden/.test(block), 'html/body must not set overflow-x: hidden');
    assert.ok(!/overscroll-behavior-y\s*:\s*contain/.test(block), 'html/body must not lock overscroll');
  }
});

console.log(`✅ All ${passed} tests passed!`);
