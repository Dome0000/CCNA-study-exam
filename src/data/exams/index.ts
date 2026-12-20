import type { ExamQuestion } from '../../types';
import { DOMAIN1_QUESTIONS } from './domain1-questions';
import { DOMAIN2_QUESTIONS } from './domain2-questions';
import { DOMAIN3_QUESTIONS } from './domain3-questions';
import { DOMAIN4_QUESTIONS } from './domain4-questions';
import { DOMAIN5_QUESTIONS } from './domain5-questions';
import { DOMAIN6_QUESTIONS } from './domain6-questions';

export {
  DOMAIN1_QUESTIONS,
  DOMAIN2_QUESTIONS,
  DOMAIN3_QUESTIONS,
  DOMAIN4_QUESTIONS,
  DOMAIN5_QUESTIONS,
  DOMAIN6_QUESTIONS,
};

/**
 * Complete bank of 100 original bilingual CCNA 200-301 v1.1 mock exam questions
 * matching official Cisco blueprint weights (20 / 20 / 25 / 10 / 15 / 10).
 */
export const EXAM_QUESTIONS: ExamQuestion[] = [
  ...DOMAIN1_QUESTIONS,
  ...DOMAIN2_QUESTIONS,
  ...DOMAIN3_QUESTIONS,
  ...DOMAIN4_QUESTIONS,
  ...DOMAIN5_QUESTIONS,
  ...DOMAIN6_QUESTIONS,
];
