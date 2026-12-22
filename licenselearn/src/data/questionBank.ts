import { Question } from '../types';
import { QUESTIONS_L1 } from './questionsL1';
import { QUESTIONS_L2 } from './questionsL2';
import { QUESTIONS_L3 } from './questionsL3';
import { QUESTIONS_L4 } from './questionsL4';
import { pickRandom, shuffle } from '../utils/shuffle';

export const QUESTION_BANK: Question[] = [
  ...QUESTIONS_L1,
  ...QUESTIONS_L2,
  ...QUESTIONS_L3,
  ...QUESTIONS_L4,
];

export function getQuestionsByLevel(level: 1 | 2 | 3 | 4): Question[] {
  return QUESTION_BANK.filter((q) => q.level === level);
}

export function getExamQuestionSet(count: number): Question[] {
  // Balanced random selection across traffic signs, rules, scenarios, and legal/advanced
  const signs = shuffle(QUESTIONS_L1.filter((q) => q.type === 'mcq' && q.signId));
  const rules = shuffle(QUESTIONS_L2.filter((q) => q.type === 'mcq'));
  const scenarios = shuffle(QUESTIONS_L3.filter((q) => q.type === 'mcq'));
  const advanced = shuffle(QUESTIONS_L4);

  const selected: Question[] = [];
  const usedIds = new Set<string>();

  const targetSigns = Math.round(count * 0.28);
  const targetRules = Math.round(count * 0.30);
  const targetScenarios = Math.round(count * 0.20);
  const targetAdv = Math.max(0, count - targetSigns - targetRules - targetScenarios);

  const pushFrom = (pool: Question[], limit: number) => {
    let added = 0;
    for (const q of pool) {
      if (added >= limit || selected.length >= count) break;
      if (!usedIds.has(q.id)) {
        usedIds.add(q.id);
        selected.push(q);
        added++;
      }
    }
  };

  pushFrom(signs, targetSigns);
  pushFrom(rules, targetRules);
  pushFrom(scenarios, targetScenarios);
  pushFrom(advanced, targetAdv);

  if (selected.length < count) {
    const remaining = QUESTION_BANK.filter((q) => !usedIds.has(q.id) && q.type === 'mcq');
    pushFrom(pickRandom(remaining, count - selected.length), count - selected.length);
  }

  return shuffle(selected);
}

export const BANK_STATS = {
  total: QUESTION_BANK.length,
  byLevel: {
    1: QUESTIONS_L1.length,
    2: QUESTIONS_L2.length,
    3: QUESTIONS_L3.length,
    4: QUESTIONS_L4.length,
  },
};
