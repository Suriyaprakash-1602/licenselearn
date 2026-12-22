import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const read = (p) => fs.readFileSync(path.join(root, p), 'utf8');

// Load signs IDs from signs.ts
const signsSrc = read('src/data/signs.ts');
const signIds = new Set([...signsSrc.matchAll(/id:\s*'([^']+)'/g)].map((m) => m[1]));

// Check TrafficSignSVG has case for every signId
const svgSrc = read('src/components/TrafficSignSVG.tsx');
const svgCases = new Set([...svgSrc.matchAll(/case\s+'([^']+)':/g)].map((m) => m[1]));
const missingSvg = [...signIds].filter((id) => !svgCases.has(id));
if (missingSvg.length) {
  console.error('FAIL: Missing TrafficSignSVG cases for:', missingSvg);
  process.exit(1);
}

// Parse question files safely using regex/TS stripping via dynamic eval on transformed object literals
const files = [
  'src/data/questionsL1.ts',
  'src/data/questionsL2.ts',
  'src/data/questionsL3.ts',
  'src/data/questionsL4.ts',
];

let allQuestions = [];
for (const file of files) {
  const src = read(file);
  const start = src.indexOf('[');
  const end = src.lastIndexOf(']');
  if (start === -1 || end === -1) {
    console.error(`FAIL: Could not locate array in ${file}`);
    process.exit(1);
  }
  const arrayCode = src.slice(start, end + 1);
  // eslint-disable-next-line no-new-func
  const parsed = new Function(`return ${arrayCode}`)();
  allQuestions = allQuestions.concat(parsed);
}

const ids = new Set();
const texts = new Set();
const errors = [];
const byLevel = { 1: 0, 2: 0, 3: 0, 4: 0 };
const byCategory = {};
const l2Topics = new Set();

for (const q of allQuestions) {
  if (!q.id || ids.has(q.id)) errors.push(`Duplicate or missing ID: ${q.id}`);
  ids.add(q.id);

  const normText = q.text.trim().toLowerCase();
  if (texts.has(normText)) errors.push(`Duplicate question text (${q.id}): ${q.text}`);
  texts.add(normText);

  if (!Array.isArray(q.options) || (q.type === 'mcq' && q.options.length !== 4) || (q.type === 'truefalse' && q.options.length !== 2)) {
    errors.push(`Invalid options count in ${q.id}`);
  }
  const optSet = new Set(q.options.map((o) => o.trim().toLowerCase()));
  if (optSet.size !== q.options.length) {
    errors.push(`Duplicate option in ${q.id}`);
  }

  if (typeof q.correctAnswer !== 'number' || q.correctAnswer < 0 || q.correctAnswer >= q.options.length) {
    errors.push(`Invalid correctAnswer index in ${q.id}`);
  }
  if (!q.explanation || q.explanation.trim().length < 15) {
    errors.push(`Short or missing explanation in ${q.id}`);
  }
  if (q.signId && !signIds.has(q.signId)) {
    errors.push(`Unknown signId '${q.signId}' in ${q.id}`);
  }
  byLevel[q.level] = (byLevel[q.level] || 0) + 1;
  byCategory[q.category] = (byCategory[q.category] || 0) + 1;
  if (q.level === 2 && q.topic) l2Topics.add(q.topic.toLowerCase());
}

const requiredL2Topics = [
  'road markings', 'traffic signals', 'right-of-way rules', 'overtaking rules',
  'speed limits', 'parking regulations', 'helmet requirements', 'seat belt requirements',
  'mobile phone usage while driving', 'emergency vehicles', 'pedestrian safety',
  'school zone safety', 'railway crossings', 'driving documents', 'lane discipline',
  'alcohol and driving', 'vehicle registration', 'insurance',
  'pollution under control certificate', "learner's licence requirements",
];
const missingTopics = requiredL2Topics.filter((t) => !l2Topics.has(t));
if (missingTopics.length) errors.push(`Missing L2 topics: ${missingTopics.join(', ')}`);

const scenSrc = read('src/data/scenarios.ts');
const scenCount = [...scenSrc.matchAll(/id:\s*'SC-\d+'/g)].length;
if (scenCount !== 10) errors.push(`Expected 10 Level 3 scenarios, found ${scenCount}`);

if (allQuestions.length < 200) errors.push(`Expected >= 200 questions, found ${allQuestions.length}`);

if (errors.length) {
  console.error('VALIDATION FAILED:');
  errors.forEach((e) => console.error(' -', e));
  process.exit(1);
}

console.log('✅ LicenseLearn Validation Passed!');
console.log(`   Total Questions: ${allQuestions.length}`);
console.log('   By Level:', byLevel);
console.log('   By Category:', byCategory);
console.log(`   Traffic Signs (with SVG): ${signIds.size}`);
console.log(`   L2 Required Topics Covered: ${requiredL2Topics.length - missingTopics.length}/${requiredL2Topics.length}`);
console.log(`   Level 3 Canvas Scenarios: ${scenCount}`);
