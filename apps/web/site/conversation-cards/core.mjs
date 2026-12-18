/**
 * Paire conversation cards: original question decks for two people getting to know
 * each other. Nothing is typed or stored; a shared link carries only the deck name
 * and a shuffle number, never anyone's answers.
 */

export const DECKS = {
  interests: {
    label: "Interests",
    blurb: "Easy openers about what you love doing.",
    cards: [
      "What's something you could talk about for an hour without getting bored?",
      "Which hobby did you pick up as a kid and still secretly miss?",
      "What's the last thing you got properly obsessed with?",
      "If a free Saturday dropped from the sky, how would you spend it?",
      "What's a skill you'd love to learn if time and money didn't matter?",
      "Which song, show or book do you recommend to everyone?",
      "What's something you're quietly good at?",
      "What do your friends always call you for?"
    ]
  },
  travel: {
    label: "Travel",
    blurb: "Places you've been, and places you'd go.",
    cards: [
      "Mountains or beaches, and what's the trip that decided it for you?",
      "What's the best thing you've eaten on a trip?",
      "Which Indian city or town surprised you the most?",
      "Do you plan every hour of a trip, or figure it out when you land?",
      "What's a place you'd go back to tomorrow?",
      "Train journey, road trip or flight: which do you actually enjoy?",
      "What's on your travel list for the next two years?",
      "What's the funniest thing that went wrong on a trip?"
    ]
  },
  food: {
    label: "Food",
    blurb: "Low stakes, high opinions.",
    cards: [
      "What's your comfort food after a long week?",
      "Which dish from home do you miss most when you're away?",
      "Street food or a sit-down meal: where do you find the best food?",
      "What's your most controversial food opinion?",
      "Can you cook? What's the one dish you'd make to impress someone?",
      "Chai, coffee or neither, and how exactly do you take it?",
      "What's a food you hated as a kid and love now?",
      "If we had to pick one place for breakfast in your city, where would it be?"
    ]
  },
  "first-dates": {
    label: "First dates",
    blurb: "What a good first meeting looks like for you.",
    cards: [
      "What makes a first date feel easy for you?",
      "Daytime coffee or an evening plan, and why?",
      "What's a first-date idea you'd love that most people wouldn't think of?",
      "How long should a first date be, honestly?",
      "What helps you feel comfortable meeting someone new?",
      "What's a small thing that makes a great first impression on you?",
      "Do you like a plan, or deciding together on the day?",
      "What's one thing you'd want to know about someone before meeting?"
    ]
  },
  values: {
    label: "Values",
    blurb: "The things that matter, asked gently.",
    cards: [
      "What's something your family taught you that you still live by?",
      "What does a good friend do that you really value?",
      "What's something you've changed your mind about in the last few years?",
      "How do you like to spend time with family, and how often?",
      "What does kindness look like to you in everyday life?",
      "What's a cause or issue you care about?",
      "How do you handle disagreements with people you're close to?",
      "What makes you feel respected?"
    ]
  },
  goals: {
    label: "Goals",
    blurb: "Where you're heading, at your own pace.",
    cards: [
      "What are you working towards this year?",
      "What does a good life look like to you in five years?",
      "Which city do you see yourself living in, long term?",
      "What's something you've achieved that you're proud of?",
      "What would you do if you had a year off with no obligations?",
      "How do you balance work and the rest of your life?",
      "What's a small habit you're trying to build?",
      "Who has inspired the way you work or live?"
    ]
  },
  intentions: {
    label: "What we're looking for",
    blurb: "Clear and kind conversations about intentions.",
    cards: [
      "What are you hoping to find on a dating app right now?",
      "What does a good relationship look like to you, day to day?",
      "How quickly do you like things to move?",
      "What role would you like family to play in your relationship?",
      "How do you feel about long distance, if it came to that?",
      "What's something you'd want a partner to understand about you early?",
      "What does commitment mean to you?",
      "What's a green flag you look out for?"
    ]
  },
  light: {
    label: "Just for fun",
    blurb: "Silly questions that start real conversations.",
    cards: [
      "Which fictional character would you happily be stuck in a lift with?",
      "What's your go-to karaoke song, even if you'd never actually sing it?",
      "Are you a morning person, a night owl or a confused pigeon?",
      "What would your autobiography be called?",
      "What's the most useless talent you have?",
      "Which emoji do you use way too much?",
      "If you could only eat one cuisine for a month, which one?",
      "What's a small thing that instantly makes your day better?"
    ]
  }
};

export const DECK_IDS = Object.keys(DECKS);

/** A deterministic shuffle so two people with the same link see the same order. */
export function shuffled(items, seed) {
  const out = [...items];
  let s = (Number(seed) >>> 0) || 1;
  for (let i = out.length - 1; i > 0; i -= 1) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const j = s % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Reads ?deck=&seed= from a shared link. Anything unexpected falls back safely. */
export function readLink(search) {
  const params = new URLSearchParams(search);
  const deck = params.get("deck");
  const seed = Number(params.get("seed"));
  return {
    deck: DECK_IDS.includes(deck) ? deck : null,
    seed: Number.isInteger(seed) && seed > 0 && seed < 1_000_000 ? seed : null
  };
}

/** A share link holds only the deck and the shuffle number. */
export function shareLink(origin, deck, seed) {
  if (!DECK_IDS.includes(deck)) throw new Error("Unknown deck");
  return `${origin}/conversation-cards/?deck=${deck}&seed=${seed}&utm_source=cards_share`;
}
