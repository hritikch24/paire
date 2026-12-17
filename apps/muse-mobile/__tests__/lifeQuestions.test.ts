import { noteStarters } from "../src/components/SparkComposer";
import { answeredCount, recordToAnswers, toggleAnswer } from "../src/utils/quickAnswers";
import { isLifeQuestion, LIFE_QUESTIONS, MAX_QUICK_ANSWERS, profileQuestionIds, rapidQuestionMap } from "../src/data/rapidQuestions";
import { reasonText } from "../src/utils/insights";

// The note composer is UI; only its pure starter helper is under test here.
jest.mock("tamagui", () => ({ Text: "Text", XStack: "XStack", YStack: "YStack" }));
jest.mock("../src/components/Chip", () => ({ Chip: "Chip" }));
jest.mock("../src/components/Icon", () => ({ Icon: "Icon" }));
jest.mock("../src/components/MuseButton", () => ({ GhostButton: "GhostButton", PrimaryButton: "PrimaryButton" }));
jest.mock("../src/components/MuseInput", () => ({ TextField: "TextField" }));

describe("Where life's at answers", () => {
  it("adds three optional life questions that every profile reader understands", () => {
    expect(LIFE_QUESTIONS.map((question) => question.id)).toEqual(["based", "long-distance", "second-chance"]);
    for (const question of LIFE_QUESTIONS) {
      expect(rapidQuestionMap.get(question.id)).toBe(question);
      expect(isLifeQuestion(question.id)).toBe(true);
      expect(question.options.every((option) => option.length <= 24)).toBe(true);
    }
    expect(isLifeQuestion("first-date")).toBe(false);
    // Separated and similar statuses are deliberately not offered.
    expect(rapidQuestionMap.get("second-chance")!.options).toEqual(["Never married", "Divorced", "Widowed"]);
  });

  it("saves playful answers first and life answers last, so the server's first shared answer stays playful", () => {
    const saved = recordToAnswers({ "second-chance": "Divorced", based: "Abroad", "first-date": "Live music" });
    expect(saved.map((entry) => entry.questionId)).toEqual(["first-date", "based", "second-chance"]);
    expect(profileQuestionIds.slice(-3)).toEqual(["based", "long-distance", "second-chance"]);
  });

  it("never saves more answers than the Firestore rules accept", () => {
    const everything = Object.fromEntries(profileQuestionIds.map((id) => [id, rapidQuestionMap.get(id)!.options[0]]));
    expect(recordToAnswers(everything).length).toBeLessThanOrEqual(MAX_QUICK_ANSWERS);
    expect(recordToAnswers({ unknown: "x", icebreaker: "Playful tease" })).toEqual([]);
  });

  it("refuses a new answer at the limit but always allows changing or clearing one", () => {
    const ids = profileQuestionIds.slice(0, MAX_QUICK_ANSWERS);
    const full = Object.fromEntries(ids.map((id) => [id, rapidQuestionMap.get(id)!.options[0]]));
    expect(answeredCount(full)).toBe(Math.min(MAX_QUICK_ANSWERS, profileQuestionIds.length));
    const [first] = ids;
    const second = rapidQuestionMap.get(first)!.options[1];
    expect(toggleAnswer(full, first, second)?.[first]).toBe(second);
    expect(toggleAnswer(full, first, full[first])).not.toHaveProperty(first);
    const spare = profileQuestionIds.find((id) => !ids.includes(id));
    if (spare) expect(toggleAnswer(full, spare, rapidQuestionMap.get(spare)!.options[0])).toBeNull();
    expect(toggleAnswer({}, "based", "Abroad")).toEqual({ based: "Abroad" });
  });

  it("caps answers at the rules' limit while the Christmas question adds a seventh", () => {
    jest.isolateModules(() => {
      jest.doMock("../src/data/festive", () => ({ ...jest.requireActual("../src/data/festive"), festiveOpen: () => true }));
      const { Platform } = require("react-native");
      const original = Platform.OS;
      Platform.OS = "web";
      try {
        const questions = require("../src/data/rapidQuestions");
        const editors = require("../src/utils/quickAnswers");
        expect(questions.profileQuestionIds).toHaveLength(7);
        const all = Object.fromEntries(
          questions.profileQuestionIds.map((id: string) => [id, questions.rapidQuestionMap.get(id).options[0]])
        );
        expect(editors.recordToAnswers(all)).toHaveLength(questions.MAX_QUICK_ANSWERS);
        const six = Object.fromEntries(Object.entries(all).slice(0, 6));
        expect(editors.toggleAnswer(six, "second-chance", "Widowed")).toBeNull();
        const changed = editors.toggleAnswer(six, "based", "Abroad");
        expect(changed?.based).toBe("Abroad");
      } finally {
        Platform.OS = original;
      }
    });
  });

  it("keeps marital history and location out of playful note starters", () => {
    const starters = noteStarters({
      displayName: "Riya",
      interests: [],
      quickAnswers: [
        { questionId: "second-chance", answer: "Divorced" },
        { questionId: "based", answer: "Abroad" },
        { questionId: "sunday", answer: "Hike + recharge" }
      ]
    });
    expect(starters.join(" ")).not.toMatch(/Divorced|Abroad/);
    expect(starters[0]).toContain("Hike + recharge");
    const onlyLife = noteStarters({ displayName: "Riya", interests: [], quickAnswers: [{ questionId: "second-chance", answer: "Widowed" }] });
    expect(onlyLife.join(" ")).not.toContain("Widowed");
  });

  it("never turns marital history or a plain 'In India' into a why-you'd-click line", () => {
    expect(reasonText({ kind: "answer", questionId: "second-chance", answer: "Divorced" })).toBeNull();
    expect(reasonText({ kind: "answer", questionId: "based", answer: "In India" })).toBeNull();
    expect(reasonText({ kind: "answer", questionId: "based", answer: "Abroad" })).toBe("Same answer to “Where are you based?”: Abroad");
    expect(reasonText({ kind: "answer", questionId: "long-distance", answer: "Yes" })).toBe("Same answer to “Open to long distance?”: Yes");
  });
});
