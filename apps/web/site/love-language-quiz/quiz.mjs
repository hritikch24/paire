/** Paire Lab 06: a short reflection quiz on how you like to feel cared for. Original questions. */
export default {
  path: "/love-language-quiz/",
  app: "/app/?utm_source=love-language-quiz",
  eyebrow: "HOW YOU FEEL CARED FOR",
  shareTitle: "Love language quiz",
  shareText: (type) => `My love language came out as ${type.emoji} ${type.name}. What's yours? Take Paire's 2-minute quiz:`,
  types: {
    words: {
      emoji: "💬", name: "Kind words",
      line: "You feel closest when someone says it out loud. Specific, honest words stay with you for days.",
      facts: [
        ["WHAT LANDS ON A DATE", "They tell you what they noticed about you, then message afterwards to say they had a good time."],
        ["ASK A MATCH", "What's the nicest thing anyone has ever said to you?"],
        ["WORTH KNOWING", "Some people find it hard to say. Watch for what they do, too."]
      ],
      profile: "I'll remember the nice thing you said for years. Fair warning."
    },
    time: {
      emoji: "⏳", name: "Time together",
      line: "Undivided attention is how you know you matter. Phones down, plans kept.",
      facts: [
        ["WHAT LANDS ON A DATE", "A long walk or a slow meal with nowhere else to be."],
        ["ASK A MATCH", "What does your perfect slow day look like?"],
        ["WORTH KNOWING", "Busy weeks happen. Say what time together means to you before a cancelled plan turns into a fight."]
      ],
      profile: "Looking for someone who'd rather do nothing together than something apart."
    },
    help: {
      emoji: "🤲", name: "Helping hands",
      line: "Actions speak loudest for you. Someone who quietly makes your day easier wins you over.",
      facts: [
        ["WHAT LANDS ON A DATE", "They notice you've had a long day and sort out the booking or the cab home without any fuss."],
        ["ASK A MATCH", "What's something small someone did that made your whole week easier?"],
        ["WORTH KNOWING", "Some people show care in words rather than deeds. Tell them which kind of help means most to you."]
      ],
      profile: "Green flag: you notice what needs doing and just do it."
    },
    gifts: {
      emoji: "🎁", name: "Thoughtful gifts",
      line: "Price doesn't matter to you. A small thing that proves someone listened means the world.",
      facts: [
        ["WHAT LANDS ON A DATE", "They turn up with the snack you mentioned once, three weeks ago."],
        ["ASK A MATCH", "What's the best small present you've ever been given?"],
        ["WORTH KNOWING", "Let people know that thoughtful beats expensive, so nobody feels they have to overspend."]
      ],
      profile: "I keep every ticket stub. Yes, every one."
    },
    touch: {
      emoji: "🫂", name: "Closeness",
      line: "You feel cared for through closeness: a long hug, a hand to hold, sitting side by side.",
      facts: [
        ["WHAT LANDS ON A DATE", "Something side by side: a film, a walk, a ride across the city."],
        ["ASK A MATCH", "Are you a hugger, or do hugs come later?"],
        ["WORTH KNOWING", "Go at a pace you're both comfortable with, and ask. Comfort and consent come first."]
      ],
      profile: "Big believer in long hugs, once we've both decided we're huggers."
    }
  },
  questions: [
    { q: "After a long, hard week, what would make you feel most looked after?", a: [
      ["💬", "A message saying they're proud of how you handled it", "words"],
      ["⏳", "An evening together, phones away", "time"],
      ["🤲", "They quietly take a chore off your list", "help"],
      ["🎁", "Your favourite snack, waiting for you", "gifts"],
      ["🫂", "A long hug the moment you see them", "touch"]
    ] },
    { q: "Your birthday. Which part would you remember longest?", a: [
      ["🎁", "A small present that shows they really listened", "gifts"],
      ["✍️", "A handwritten note", "words"],
      ["🫂", "Sitting close to them all evening", "touch"],
      ["🗓️", "A whole day planned around being together", "time"],
      ["🧺", "They handled the planning so you could relax", "help"]
    ] },
    { q: "Early on, which one makes you think “they're really into me”?", a: [
      ["📆", "They keep making time, even on busy weeks", "time"],
      ["💬", "They tell you what they like about you, specifically", "words"],
      ["🛠️", "They offer to help with something you mentioned once", "help"],
      ["🤝", "They reach for your hand", "touch"],
      ["🧳", "They bring back something small from a trip", "gifts"]
    ] },
    { q: "Which would hurt the most?", a: [
      ["🗯️", "Harsh words in an argument", "words"],
      ["❌", "Plans cancelled again and again", "time"],
      ["😮‍💨", "Being left to manage everything alone", "help"],
      ["📅", "Them forgetting a day that matters to you", "gifts"],
      ["🧊", "Them pulling away when you reach out", "touch"]
    ] },
    { q: "You've had a big win at work. You'd love them to…", a: [
      ["🗣️", "Tell you, in detail, why they're proud of you", "words"],
      ["🍽️", "Take you out to celebrate, just the two of you", "time"],
      ["🎀", "Surprise you with something to mark it", "gifts"],
      ["🍲", "Sort out dinner so you can enjoy the moment", "help"],
      ["🤗", "Pick you up in a big hug", "touch"]
    ] },
    { q: "A week apart. What keeps you feeling close?", a: [
      ["🌅", "Sweet good-morning messages", "words"],
      ["📹", "A long video call every night", "time"],
      ["📦", "A parcel turning up at your door", "gifts"],
      ["🚕", "They sort something out for you from far away, like booking your cab home", "help"],
      ["✈️", "Counting down to the hug when you're back", "touch"]
    ] },
    { q: "How do you usually show someone you care?", a: [
      ["🧰", "I do things for them", "help"],
      ["💌", "I tell them", "words"],
      ["⏰", "I make time, whatever else is going on", "time"],
      ["🛍️", "I pick up little things that remind me of them", "gifts"],
      ["🫶", "A hug, or a hand on the shoulder", "touch"]
    ] },
    { q: "Pick the date you'd still remember in ten years:", a: [
      ["🌳", "A whole day with no plan except each other", "time"],
      ["🍬", "They tracked down your favourite childhood sweet", "gifts"],
      ["💭", "They told you why they chose you", "words"],
      ["🔧", "They fixed your wobbly shelf before dinner", "help"],
      ["💃", "Slow dancing in the kitchen", "touch"]
    ] }
  ]
};
