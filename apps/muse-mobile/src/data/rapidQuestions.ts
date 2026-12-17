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
  }
];

export const defaultRapidQuestionIds = [...seasonalQuestions.map((question) => question.id), "first-date", "sunday", "texting"];

export const rapidQuestionMap = new Map(rapidQuestions.map((question) => [question.id, question]));

export const getRapidQuestionSet = (ids: string[] = defaultRapidQuestionIds) =>
  ids
    .map((id) => rapidQuestionMap.get(id))
    .filter((question): question is RapidQuestion => Boolean(question));
