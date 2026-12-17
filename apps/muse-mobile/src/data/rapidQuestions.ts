import { Platform } from "react-native";
import { FESTIVE_QUESTION, festiveOpen } from "./festive";

export type RapidQuestion = {
  id: string;
  question: string;
  options: string[];
};

/**
 * Christmas & New Year: the seasonal question exists only in the browser app and only while the
 * season is open (checked when the app loads). It comes first so it shows on profiles. Afterwards
 * every reader skips its id, and the answer drops out the next time the member saves their profile.
 */
const seasonalQuestions: RapidQuestion[] = Platform?.OS === "web" && festiveOpen() ? [FESTIVE_QUESTION] : [];

/**
 * "Where life's at": optional, self-described answers for members abroad, long-distance and
 * second chances (docs/PRD-growth-positioning-dec-2026.md). Stored as ordinary quick answers, so no
 * rules or Functions change. Never verified, never a filter, and never used for playful openers.
 */
export const LIFE_QUESTIONS: RapidQuestion[] = [
  { id: "based", question: "Where are you based?", options: ["In India", "Abroad", "Moving back to India", "Moving abroad soon"] },
  { id: "long-distance", question: "Open to long distance?", options: ["Yes", "For the right person", "Nearby only"] },
  { id: "second-chance", question: "Married before?", options: ["Never married", "Divorced", "Widowed"] }
];
export const lifeQuestionIds = LIFE_QUESTIONS.map((question) => question.id);
const lifeIds = new Set(lifeQuestionIds);
/** Life answers describe circumstances; they are not conversation starters. */
export const isLifeQuestion = (id: string) => lifeIds.has(id);

/** Firestore rules accept at most 6 quick answers (`optList(d, 'quickAnswers', 6)`). */
export const MAX_QUICK_ANSWERS = 6;

export const rapidQuestions: RapidQuestion[] = [
  ...seasonalQuestions,
  {
    id: "first-date",
    question: "Ideal first date?",
    options: ["Coffee + walk", "Live music", "Museum + snacks", "Sunset picnic"]
  },
  {
    id: "sunday",
    question: "Perfect Sunday?",
    options: ["Brunch + market", "Hike + recharge", "Creative project", "Friends + family"]
  },
  {
    id: "texting",
    question: "Texting style?",
    options: ["Quick check-ins", "Voice notes", "Memes only", "Long chats"]
  },
  {
    id: "icebreaker",
    question: "My opener is usually...",
    options: ["Playful tease", "Thoughtful question", "Bold compliment", "Shared interest"]
  },
  ...LIFE_QUESTIONS
];

export const defaultRapidQuestionIds = [...seasonalQuestions.map((question) => question.id), "first-date", "sunday", "texting"];
/** Everything Edit profile saves, in saved order. Life answers go last so the server's first shared answer stays a playful one. */
export const profileQuestionIds = [...defaultRapidQuestionIds, ...lifeQuestionIds];

export const rapidQuestionMap = new Map(rapidQuestions.map((question) => [question.id, question]));

export const getRapidQuestionSet = (ids: string[] = defaultRapidQuestionIds) =>
  ids
    .map((id) => rapidQuestionMap.get(id))
    .filter((question): question is RapidQuestion => Boolean(question));
