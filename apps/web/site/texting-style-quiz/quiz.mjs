/** Paire Lab 07: what kind of texter are you, and how to keep a new chat going. Original questions. */
export default {
  path: "/texting-style-quiz/",
  app: "/app/?utm_source=texting-style-quiz",
  eyebrow: "YOUR TEXTING STYLE",
  shareTitle: "Texting style quiz",
  shareText: (type) => `I'm a ${type.emoji} ${type.name}. What kind of texter are you? Take Paire's 2-minute quiz:`,
  types: {
    voice: {
      emoji: "🎙️", name: "Voice-note talker",
      line: "You'd rather say it than type it. Tone, laughter and the way someone tells a story matter to you.",
      facts: [
        ["YOU CLICK WITH", "Someone who doesn't mind a two-minute voice note, and maybe sends one back."],
        ["KEEP IT GOING", "Ask before your first voice note. Some people can't listen at work, and a quick “OK if I send a voice note?” goes a long way."],
        ["FIRST MESSAGE IDEA", "Voice notes: love them or hate them?"]
      ],
      profile: "Fair warning: I reply in voice notes."
    },
    quick: {
      emoji: "⚡", name: "Quick replier",
      line: "You keep a conversation moving. A fast back-and-forth is how you know there's a spark.",
      facts: [
        ["YOU CLICK WITH", "Someone who replies the same day and doesn't play games with timing."],
        ["KEEP IT GOING", "Not everyone replies fast, and a slow reply isn't always a no. Give people a day before you read into it."],
        ["FIRST MESSAGE IDEA", "Fast replier, or a “saw it, will reply later” person?"]
      ],
      profile: "I reply fast. You don't have to, just don't vanish."
    },
    deep: {
      emoji: "📝", name: "Paragraph writer",
      line: "You want conversations that go somewhere. You read every word and hope for the same back.",
      facts: [
        ["YOU CLICK WITH", "Someone who asks questions back and doesn't answer in one word."],
        ["KEEP IT GOING", "Early on, shorter messages with one good question keep things easy. Save the long ones for when they're writing long too."],
        ["FIRST MESSAGE IDEA", "What could you talk about for an hour without getting bored?"]
      ],
      profile: "I ask a lot of questions. Bring a good story."
    },
    memes: {
      emoji: "😂", name: "Meme sharer",
      line: "Humour is your first language. If they laugh at the same reel, you're halfway there.",
      facts: [
        ["YOU CLICK WITH", "Someone who gets the joke and sends one back."],
        ["KEEP IT GOING", "A meme starts the chat and a real question keeps it going. Slip one in every few reels."],
        ["FIRST MESSAGE IDEA", "Send me the last meme that made you laugh out loud."]
      ],
      profile: "Will judge you (lovingly) by the memes you send."
    },
    planner: {
      emoji: "📅", name: "Let's-just-meet planner",
      line: "Chat is the warm-up for you. You'd rather find out in person, sooner rather than later.",
      facts: [
        ["YOU CLICK WITH", "Someone who's happy to make a plan after a week or two of chatting."],
        ["KEEP IT GOING", "Enjoy a few good exchanges first, then suggest a public place for the first meet. Never push: comfort comes first."],
        ["FIRST MESSAGE IDEA", "Coffee, chai or a walk: what's your ideal first meet?"]
      ],
      profile: "Two good messages and I'll suggest chai. Fair warning."
    }
  },
  questions: [
    { q: "A match asks “How was your day?” You…", a: [
      ["🎙️", "Send a two-minute voice note about it", "voice"],
      ["⚡", "Reply within a minute with the highlights", "quick"],
      ["📝", "Write a proper answer, then ask about theirs", "deep"],
      ["😂", "Send a meme that sums it up", "memes"],
      ["📅", "Tell them briefly and ask when they're free this week", "planner"]
    ] },
    { q: "Your reply speed, honestly:", a: [
      ["⏱️", "Usually within minutes", "quick"],
      ["🕯️", "When I can give it proper attention", "deep"],
      ["🚶", "Whenever I'm free to talk, often on the go", "voice"],
      ["🤣", "Instant if it's funny, later if it's serious", "memes"],
      ["🗓️", "Fast enough to get a plan made", "planner"]
    ] },
    { q: "A chat that's going well feels like…", a: [
      ["📚", "Long messages back and forth about real things", "deep"],
      ["🎧", "Hearing them laugh in a voice note", "voice"],
      ["🤫", "An inside joke by day two", "memes"],
      ["🏓", "A fast back-and-forth you can't put down", "quick"],
      ["☕", "Nice, but you'd rather meet and find out", "planner"]
    ] },
    { q: "What puts you off most in a chat?", a: [
      ["🐢", "Replies that take days", "quick"],
      ["😶", "One-word answers", "deep"],
      ["⌨️", "Never wanting to talk, only type", "voice"],
      ["🙄", "Taking every joke too seriously", "memes"],
      ["🔁", "Weeks of chatting with no plan to meet", "planner"]
    ] },
    { q: "How would you ask someone out?", a: [
      ["📍", "“Chai on Saturday at 5? I know a good place.”", "planner"],
      ["🎙️", "In a voice note, so they can hear you mean it", "voice"],
      ["💬", "After a great conversation, ask properly", "deep"],
      ["🖼️", "A meme about the place first, then the real ask", "memes"],
      ["🏃", "Mid-chat, quickly, before you overthink it", "quick"]
    ] },
    { q: "Your favourite part of texting someone new:", a: [
      ["😆", "Finding out if your humour matches", "memes"],
      ["🧠", "Learning how they think", "deep"],
      ["✨", "The buzz of a quick reply", "quick"],
      ["🔊", "Hearing their voice for the first time", "voice"],
      ["🤝", "Getting to the part where you actually meet", "planner"]
    ] },
    { q: "When you're busy, you…", a: [
      ["📲", "Still send a quick “busy, talk tonight!”", "quick"],
      ["🚶", "Send a voice note while walking", "voice"],
      ["⏳", "Wait and reply properly later", "deep"],
      ["🎞️", "Send a reel so they know you're thinking of them", "memes"],
      ["📞", "Suggest a time to call or meet instead", "planner"]
    ] },
    { q: "Pick the message you'd love to get:", a: [
      ["📜", "A long one that shows they read everything you said", "deep"],
      ["😄", "A voice note that starts with them laughing", "voice"],
      ["👍", "A fast “yes!” to your plan", "quick"],
      ["🎯", "The perfect meme at the perfect moment", "memes"],
      ["🌇", "“Free on Saturday? I've got an idea.”", "planner"]
    ] }
  ]
};
