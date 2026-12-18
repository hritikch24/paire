/**
 * Paire dating bio checker: plain rules, no AI and no network. Everything runs in
 * the visitor's browser; the text never leaves the page. It gives writing tips,
 * never a verdict on the person (no attractiveness, age, looks or worth).
 */

export const MAX_CHARS = 1000;

const CLICHES = [
  [/\blove (to )?travel(l?ing)?\b/i, "“love travelling”", "Name one trip or the next place on your list."],
  [/\bfoodie\b/i, "“foodie”", "Name a dish, a stall or a cuisine you would cross the city for."],
  [/\bpartner in crime\b/i, "“partner in crime”", "Say what you would actually do together on a good weekend."],
  [/\b(just )?ask me\b/i, "“ask me”", "Give them something to ask about instead."],
  [/\bsimple (person|guy|girl|boy)\b/i, "“simple person”", "Show it with one everyday detail, like your Sunday routine."],
  [/\bdown to earth\b/i, "“down to earth”", "Show it with a detail rather than the label."],
  [/\bfun[- ]loving\b/i, "“fun-loving”", "Say what fun looks like for you."],
  [/\bwork hard,? party hard\b/i, "“work hard, party hard”", "Pick one real thing you do after work."],
  [/\bnetflix and chill\b/i, "“Netflix and chill”", "Name the show you would rewatch, and why."],
  [/\bnew (here|to this)\b/i, "“new here”", "Skip it; say something about you instead."],
  [/\bdon'?t know what to (write|say)\b/i, "“don't know what to write”", "Start with one thing you did last weekend."],
  [/\b(live,? laugh,? love)\b/i, "“live, laugh, love”", "Replace it with something only you would write."],
  [/\b(gym|fitness) (freak|enthusiast)\b/i, "“fitness freak”", "Say what you train for or your favourite workout."],
  [/\bmusic lover\b/i, "“music lover”", "Name an artist, a song on repeat or your last concert."],
  [/\bfriendly\b/i, "“friendly”", "Show it: what do friends count on you for?"]
];

const NEGATIVE = [
  /\bno (drama|fakes?|time ?pass|timepass|hookups?|bores?|losers?)\b/i,
  /\bswipe left if\b/i,
  /\bdon'?t (message|text|swipe|bother|waste)\b/i,
  /\bnot interested in\b/i,
  /\bif you (can'?t|don'?t|are not|aren'?t)\b/i,
  /\bpl(s|ease) don'?t\b/i,
  /\bmat (karo|bhejo)\b/i
];

const INTENTION = /\b(looking for|serious|relationship|long[- ]term|marriage|marry|settle down|shaadi|life ?partner|friendship|friends first|something real|see where it goes|casual|dating|companion|someone who|dhoondh|chahiye)\b/i;

const INVITE = /\?|\b(tell me|recommend|teach me|convince me|bet you|debate me|guess|your (favourite|favorite|best)|let'?s|join me|show me|batao|bataiye)\b/i;

const HINGLISH = /\b(hai|hoon|hu|nahi|nahin|yaar|kya|mujhe|mera|meri|accha|acha|bas|chalo|bhi|aur|wala|wali|karna|karte|pasand|dost|khana)\b/i;

const CONTACT = [
  [/(?:\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/, "a phone number"],
  [/[\w.+-]+@[\w-]+\.[\w.]{2,}/, "an email address"],
  [/(^|\s)@[A-Za-z0-9_.]{3,}/, "a social handle"],
  [/\b(insta(gram)?|snap(chat)?|telegram|whats ?app|wa\.me|ig)\b\s*[:\-–]?\s*\S/i, "a messaging or social account"],
  [/\b(upi|paytm|gpay|google pay|phonepe)\b/i, "payment details"]
];

/** Contact or payment details found in the text, as plain labels ("a phone number"). */
export function contactWarnings(text) {
  return CONTACT.filter(([pattern]) => pattern.test(String(text ?? ""))).map(([, label]) => label);
}

const EMOJI = /\p{Extended_Pictographic}/gu;

/** Words, ignoring emoji and punctuation. */
export function wordCount(text) {
  return (String(text).match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []).length;
}

/**
 * Checks a bio and returns tips. Each check has { id, ok, title, tip }. `ok: null`
 * means "not applicable", e.g. an empty bio. Safety warnings are separate.
 */
export function checkBio(input) {
  const text = String(input ?? "").slice(0, MAX_CHARS).trim();
  const words = wordCount(text);
  const emoji = (text.match(EMOJI) ?? []).length;
  const letters = text.replace(/[^A-Za-z]/g, "");
  const upper = letters.replace(/[^A-Z]/g, "").length;
  const cliches = CLICHES.filter(([pattern]) => pattern.test(text));
  const negative = NEGATIVE.some((pattern) => pattern.test(text));
  const sentences = text.split(/[.!?\n]+/).map((part) => part.trim()).filter(Boolean);
  const hasNumberOrName = /\d/.test(text) || sentences.some((part) => /\s[A-Z][a-z]{2,}/.test(part));

  const checks = [
    {
      id: "length",
      ok: words >= 15 && words <= 80,
      title: words < 15 ? "Add a little more" : words > 80 ? "Trim it down" : "Good length",
      tip: words < 15
        ? "Two or three short sentences (about 20 to 60 words) give someone enough to reply to."
        : words > 80
          ? "Keep the best two or three details. A shorter bio gets read to the end."
          : "Enough to start a conversation, short enough to read in a few seconds."
    },
    {
      id: "specific",
      ok: cliches.length === 0 && hasNumberOrName,
      title: cliches.length ? "Swap a common phrase for a detail" : hasNumberOrName ? "Has a specific detail" : "Add one specific detail",
      tip: cliches.length
        ? cliches.map(([, phrase, fix]) => `${phrase}: ${fix}`).join(" ")
        : hasNumberOrName
          ? "Specific details (a place, a dish, a book, a number) give people an easy first message."
          : "Name something real: a dish, a place, a book, a song or a weekend habit."
    },
    {
      id: "positive",
      ok: !negative,
      title: negative ? "Say what you want, not what you don't" : "Positive tone",
      tip: negative
        ? "Lines like “no time pass” or “swipe left if…” read as a warning. Say what you're hoping for instead; you can still filter people out with your settings."
        : "It reads as an invitation, not a list of rules."
    },
    {
      id: "intention",
      ok: INTENTION.test(text),
      title: INTENTION.test(text) ? "Clear about what you're looking for" : "Say what you're looking for",
      tip: INTENTION.test(text)
        ? "People who want the same thing can find you faster."
        : "One line is enough: “Looking for something long-term”, “friends first, then let's see” or “dating with marriage in mind”."
    },
    {
      id: "invite",
      ok: INVITE.test(text),
      title: INVITE.test(text) ? "Gives them an opening" : "End with an opening",
      tip: INVITE.test(text)
        ? "A question or an invitation makes the first message easy."
        : "Finish with a small question or challenge, like “Recommend me a book I won't put down” or “Best chai in your area?”."
    },
    {
      id: "easy-read",
      ok: emoji <= 5 && !(letters.length >= 20 && upper / letters.length > 0.6),
      title: emoji > 5 ? "Fewer emoji" : letters.length >= 20 && upper / letters.length > 0.6 ? "Ease off the capitals" : "Easy to read",
      tip: emoji > 5
        ? "Two or three emoji add warmth; more than that hides your words."
        : letters.length >= 20 && upper / letters.length > 0.6
          ? "All capitals reads as shouting. Normal sentence case is easier to read."
          : "Plain, readable writing."
    }
  ];

  const warnings = contactWarnings(text);
  const done = text ? checks.filter((check) => check.ok).length : 0;
  return {
    words,
    chars: text.length,
    empty: !text,
    hinglish: HINGLISH.test(text),
    checks: text ? checks : checks.map((check) => ({ ...check, ok: null })),
    done,
    total: checks.length,
    warnings
  };
}

/** Original example bios. People should rewrite them in their own words. */
export const EXAMPLES = {
  food: {
    label: "Food",
    lines: [
      "Will judge a city by its breakfast. Current mission: the best poha within 5 km of home. Looking for someone to share the second plate and a real conversation. Your go-to late-night order?",
      "I cook a mean rajma on Sundays and burn toast on weekdays. Here for something long-term with someone who likes long dinners more than long texts. Tell me the dish you'd teach me.",
      "Chai pe charcha meri favourite activity hai. Weekend mein naye cafés try karta hoon, weekdays mein ghar ka khana. Kuch serious dhoondh raha hoon. Tumhari favourite street food kya hai?"
    ]
  },
  travel: {
    label: "Travel",
    lines: [
      "Three trips this year: Hampi on a cycle, Spiti in a shared jeep, and my mum's village for Diwali. Next on the list: Meghalaya in the monsoon. Looking for someone curious, not someone with a passport-stamp count. Where should I go next?",
      "Window seat, always. I plan the first day and wing the rest. Friends first, then let's see. What's a place that surprised you?",
      "Pahado ka shauk hai, beaches bhi chalenge. Saal mein ek solo trip pakka. Ek aisa insaan chahiye jo plan bana ke cancel na kare. Tumhara next trip kahan ka hai?"
    ]
  },
  books: {
    label: "Books & films",
    lines: [
      "Reading Ruskin Bond on the metro and pretending I'm in the hills. I'll trade you a book for a film recommendation. Looking for a relationship that feels like a good long chapter. What should I read next?",
      "Rewatched Dil Chahta Hai more times than I'll admit. I like slow Sunday films and long walks after them. Looking for something real. Convince me your favourite film is better than mine."
    ]
  },
  fitness: {
    label: "Fitness & outdoors",
    lines: [
      "Morning runner, 5 km on good days, 2 on honest ones. Badminton on weekends and a big breakfast after. Looking for someone to join the walk, not the race. What gets you out of bed early?",
      "Weekend treks, weekday yoga, and a strict no-phone rule on the trail. Dating with something long-term in mind. Recommend me a trail near the city."
    ]
  },
  music: {
    label: "Music",
    lines: [
      "Arijit on rainy days, old Kishore on long drives, and an open-mic in Bandra once a month. Looking for someone to share headphones with. Send me the song you can't stop replaying.",
      "Gaana gaata hoon, bura nahi gaata. Concerts ka plan ho toh main ready hoon. Kuch long-term chahiye. Tumhari playlist ka top gaana kya hai?"
    ]
  },
  work: {
    label: "Career & ambition",
    lines: [
      "Building a small business by day, learning to cook by night. I like people who are kind about their own goals and other people's. Looking for a partner, not a project. What are you working towards this year?",
      "Doctor on long shifts, so I value good plans and short replies that mean something. Marriage-minded, in no hurry. Tell me how you switch off after a long week."
    ]
  },
  pets: {
    label: "Pets & home",
    lines: [
      "Shared custody of a very opinionated indie dog with my flatmate. Plants on the balcony, mostly alive. Looking for someone who doesn't mind fur on their jeans. Dog person or cat person, and why?",
      "Homebody with a good playlist and a better masala chai. Friends first, then let's see. Recommend me a board game for two."
    ]
  },
  marriage: {
    label: "Marriage-minded",
    lines: [
      "Dating with marriage in mind, at a pace that feels right for both of us. Family matters to me, and so does my own time. I'd like to start with a long conversation over chai. What does a good Sunday look like for you?",
      "Shaadi ke baare mein serious hoon, par jaldi mein nahi. Family close hai, dosti bhi zaroori hai. Pehle baat karte hain, phir dekhte hain. Tumhare liye ek achha weekend kaisa hota hai?"
    ]
  }
};

/** Prompt ideas for profiles that use prompts instead of (or as well as) a bio. */
export const PROMPTS = [
  "The quickest way to my heart is…",
  "A perfect Sunday in my city looks like…",
  "I'll know we'll get along if you…",
  "My most controversial food opinion is…",
  "Two truths and a lie:",
  "The last thing that made me laugh out loud was…",
  "Let's argue about…",
  "A small thing I'm proud of this year:",
  "Mera ideal weekend hai…",
  "Ek cheez jo mujhe har baar khush kar deti hai…"
];

/** First-message ideas built from a topic: a question about something in their profile. */
export const OPENERS = {
  food: ["You mentioned {x}. What's the one dish there I shouldn't miss?", "Settle this: is {x} better for breakfast or for a late-night snack?"],
  travel: ["{x} is on my list too. What surprised you most there?", "If you had one free day in {x}, how would you spend it?"],
  books: ["I haven't read or seen {x} yet. Sell it to me in one line?", "What made {x} stay with you?"],
  music: ["{x} on repeat, nice. Which song would you play first on a long drive?", "Best live gig you've been to, and was {x} part of it?"],
  fitness: ["How did you get into {x}? I'm curious what keeps you going.", "Early morning {x} or evening {x}? I'm trying to pick a side."],
  pets: ["I need to know more about {x}. What's their most dramatic habit?", "Does {x} approve of your dating choices?"],
  other: ["Your profile mentions {x}. What's the story there?", "What's something about {x} most people get wrong?"]
};

/** A safe, short topic phrase (no markup, no line breaks). */
export function cleanTopic(input) {
  return String(input ?? "").replace(/[<>{}\n\r\t]/g, " ").replace(/\s+/g, " ").trim().slice(0, 40);
}

/** Opening lines about a topic the other person mentioned. Never sent anywhere. */
export function openers(kind, topic) {
  const x = cleanTopic(topic);
  if (!x) return [];
  return (OPENERS[kind] ?? OPENERS.other).map((line) => line.split("{x}").join(x));
}
