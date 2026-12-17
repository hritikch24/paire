import { getRapidQuestionSet, MAX_QUICK_ANSWERS, profileQuestionIds } from "../data/rapidQuestions";
import type { QuickAnswer } from "../types/models";

/** Answers in saved order (playful questions first, life answers last), within the rules' limit. */
export function recordToAnswers(record: Record<string, string>): QuickAnswer[] {
  return getRapidQuestionSet(profileQuestionIds)
    .filter((question) => record[question.id])
    .map((question) => ({ questionId: question.id, answer: record[question.id] }))
    .slice(0, MAX_QUICK_ANSWERS);
}

/** Answers that will actually be saved (current questions only). */
export const answeredCount = (record: Record<string, string>) => recordToAnswers(record).length;

/** The next answers after tapping an option; null when a new answer would pass the saved limit. */
export function toggleAnswer(record: Record<string, string>, questionId: string, option: string): Record<string, string> | null {
  const next = { ...record };
  if (next[questionId] === option) {
    delete next[questionId];
    return next;
  }
  const isNewQuestion = !recordToAnswers(record).some((entry) => entry.questionId === questionId);
  if (isNewQuestion && answeredCount(record) >= MAX_QUICK_ANSWERS) return null;
  next[questionId] = option;
  return next;
}
