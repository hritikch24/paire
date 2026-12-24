// Search-intent pages for Delhi NCR, where Paire launched (docs/growth/PRODUCT_FACTS.md: "Delhi NCR focus").
// Facts must match PRODUCT_FACTS.md and FEATURE_STATUS.md (LIVE rows only). Never add member counts,
// match or couple numbers, safety guarantees, hosted events or named venue partnerships.
// Place names are well-known public places only, with no prices or opening hours.
const D = "2026-12-24";
const guides = { name: "Dating guides", path: "guides/" };
const cities = { name: "Dating in your city", path: "dating/" };

/** One honest paragraph every intent page carries: who it is for, what is free, what is paid. */
const BASICS = `<p>Paire is our own app: a dating app for adults 18+ that runs in any phone or laptop browser at <a href="/app/">paire.in/app</a>, so there is nothing to install. Joining, 10 likes a day (each can carry a note), matching, reading messages and every privacy and safety control are free. <strong>Sending messages is paid</strong>: each sender needs their own Plus pass or the one-time ₹79 Unlimited Chat (see <a href="/pricing/">pricing</a>). Paying never buys a match or a reply.</p>`;

export const intents = [
  {
    path: "dating/delhi-ncr/", parent: cities, crumb: "Dating in Delhi NCR", published: D, updated: D, eyebrow: "CITIES · DELHI NCR",
    title: "Dating App in Delhi NCR: Delhi, Noida, Gurugram & More | Paire",
    description: "Paire started in Delhi NCR. Likes with notes, free privacy controls for women and city guides for Delhi, Noida, Gurugram, Faridabad and Ghaziabad. 18+.",
    h1: "A dating app for <em>Delhi NCR</em>",
    lede: "Paire started in Delhi NCR. Here is how it works across Delhi, Noida, Gurugram, Faridabad and Ghaziabad, what it costs, and where to go for a relaxed first meeting.",
    about: { "@type": "Place", name: "Delhi NCR", containedInPlace: { "@type": "Country", name: "India" } },
    summary: [
      "Open across Delhi NCR and the rest of India, for adult men and women (18+).",
      "Every like can carry a note, so a match starts with something to reply to.",
      "Free for women and men: notes-only likes, “I'll message first”, incognito and private photos.",
      "Free to join and match. Sending messages needs your own Plus pass or ₹79 Unlimited Chat."
    ],
    body: `
<h2>Pick your part of NCR</h2>
<ul>
<li><a href="/dating/delhi/"><strong>Delhi</strong></a>: Lodhi Garden, Sunder Nursery, Hauz Khas and Connaught Place, all near the Metro.</li>
<li><a href="/dating/noida/"><strong>Noida</strong></a>: Sector 18 market, the big malls and morning walks at Okhla Bird Sanctuary.</li>
<li><a href="/dating/gurugram/"><strong>Gurugram</strong></a>: Cyber Hub and Galleria Market for after-work meetings.</li>
<li><a href="/dating/faridabad/"><strong>Faridabad</strong></a> and <a href="/dating/ghaziabad/"><strong>Ghaziabad</strong></a>: local markets and parks without the trip into Delhi.</li>
</ul>
<p>Paire shows an approximate distance, never your exact location, and location is off until you turn it on. Many NCR dates happen across city lines, so say early which side of the city you're on and pick a place near a Metro station for both of you.</p>
<h2>How Paire works in NCR</h2>
<ol>
<li><strong>Sign up</strong> with Google or email and confirm your email. Known throwaway inboxes are blocked.</li>
<li><strong>Set your intention</strong>, from casual to marriage-minded, and turn on <em>same intentions only</em> if you want people who want the same thing.</li>
<li><strong>Send a like with a note.</strong> Mention something from their profile and ask one easy question.</li>
<li><strong>Match when it's mutual.</strong> Then chat, and when you both feel ready, meet somewhere public.</li>
</ol>
${BASICS}
<h2>Popular with people in NCR</h2>
<ul>
<li><strong>Incognito</strong>: only people you like can see your profile, so a cousin or a colleague won't come across it.</li>
<li><strong>Speaks my language</strong>: see people who share Hindi, Punjabi, English or another language with you.</li>
<li><strong>Duos</strong>: team up with a best friend and match with another pair for a double date.</li>
<li><strong>No caste field or filter.</strong> Religion is optional and never used to filter or rank.</li>
</ul>
<h2>A safer first meeting in NCR</h2>
<ul>
<li>Meet in a busy public place, get there on your own, and leave when you want to.</li>
<li>Winter evenings get dark early and smoggy: daytime or early evening near a Metro station is easiest.</li>
<li>Tell a friend who you're meeting and where. Never send money or share an OTP. See <a href="/guides/dating-scams-india/">dating scams in India</a>.</li>
</ul>`,
    faq: [
      ["Which dating app works in Delhi NCR?", "Paire started in Delhi NCR and is open in Delhi, Noida, Gurugram, Faridabad, Ghaziabad and the rest of India. It runs in your browser at paire.in/app. Likes can carry notes, women-first privacy controls are free, and sending messages is paid."],
      ["How many people use Paire in Delhi?", "We don't publish member numbers. Paire is a young app that launched in 2026 with a Delhi NCR focus. You can join free and see who is near you before paying for anything."],
      ["Is Paire free in Delhi NCR?", "Joining, 10 likes a day with notes, matching, reading messages and all privacy and safety controls are free. Sending messages needs your own Plus pass (from ₹59) or a one-time ₹79 Unlimited Chat. Nothing auto-renews."],
      ["Can I meet someone from Noida if I live in Gurugram?", "Yes. Paire shows an approximate distance, and your distance preference decides how far away people can be. Agree on a public place near a Metro line that suits you both."]
    ],
    related: ["dating/delhi/", "dating/noida/", "dating/gurugram/", "dating/faridabad/", "dating/ghaziabad/", "guides/safe-ways-to-meet-new-people-delhi-ncr/", "guides/dating-app-for-college-students-delhi/", "guides/dating-for-working-professionals-delhi-ncr/"]
  },
  {
    path: "guides/safe-ways-to-meet-new-people-delhi-ncr/", parent: guides, crumb: "Meeting new people safely", published: D, updated: D, eyebrow: "GUIDE · MEETING PEOPLE",
    title: "Safe Ways to Meet New People in Delhi NCR (Dating & Friends)",
    description: "Practical, safer ways to meet new people in Delhi, Noida and Gurugram: hobby groups, friends of friends and dating apps, plus a first-meeting checklist.",
    h1: "Safer ways to meet <em>new people</em> in Delhi NCR",
    lede: "Moving to NCR for work or college, or just tired of the same circle? Here are the usual ways people meet someone new, what each is good for, and the habits that keep a first meeting low-risk.",
    summary: [
      "Mix offline and online: shared activities, friends of friends and apps each work differently.",
      "Whichever way you meet, keep personal details private until you trust someone.",
      "First meetings: public, busy, daytime or early evening, your own transport, a friend who knows.",
      "No app or group can make a meeting safe for you. Your own checks matter most."
    ],
    body: `
<h2>Ways people meet someone new</h2>
<table><thead><tr><th>Way</th><th>Good for</th><th>Keep in mind</th></tr></thead><tbody>
<tr><td>Hobby groups (running, cycling, book clubs, workshops, volunteering)</td><td>Meeting people slowly, around something you already enjoy</td><td>Go a few times before sharing your number; groups vary a lot</td></tr>
<tr><td>Friends of friends</td><td>Someone your circle already knows</td><td>Ask your friend first; say no freely if it doesn't feel right</td></tr>
<tr><td>Office, college and alumni events</td><td>Common ground from day one</td><td>Mixing dating and work can get awkward; check your workplace's policy</td></tr>
<tr><td>Dating apps</td><td>Meeting people outside your circle, with a clear intention</td><td>Profiles are self-described; verify gently and meet in public</td></tr>
</tbody></table>
<h2>If you use a dating app</h2>
<ul>
<li><strong>Use the privacy controls before you start.</strong> On Paire, incognito, private photos until you match and notes-only likes are free for everyone.</li>
<li><strong>Read badges for what they mean.</strong> Confirmed email is required before liking or chatting. A photo-check badge is a separate signal, not every profile has one, and no badge proves identity or intentions. See <a href="/verification/">how verification works</a>.</li>
<li><strong>Keep the chat in the app at first.</strong> Moving to WhatsApp straight away is a common scam pattern. Never send money, gift cards or an OTP.</li>
<li><strong>Short video call before meeting</strong> if you like: it's a quick way to check that someone matches their photos.</li>
</ul>
${BASICS}
<h2>First-meeting checklist for NCR</h2>
<ol>
<li>Pick a busy public place you know: a market, a café strip or a popular park. Our <a href="/date-ideas/">first-date ideas tool</a> suggests types of public places by city, budget and time.</li>
<li>Meet in daylight or early evening, close to a Metro station.</li>
<li>Travel on your own and keep your phone charged. If you use a ride app, share the trip with a friend.</li>
<li>Tell a friend who you're meeting, where and when, and check in afterwards.</li>
<li>Don't share your home, hostel or PG address, office floor or daily routine on a first meeting.</li>
<li>Leave whenever you want. You don't owe anyone a reason.</li>
</ol>
<h2>If something feels wrong</h2>
<p>On Paire, reporting someone also blocks them by default, and a block works immediately. In an emergency in India, call 112. Read the full <a href="/safety/">dating safety guide</a> and <a href="/guides/how-to-spot-fake-dating-profiles/">how to spot fake profiles</a>.</p>`,
    faq: [
      ["What is the safest way to meet new people in Delhi?", "No way of meeting a stranger is free of risk, but some habits help: meet in a busy public place in daylight or early evening, travel on your own, tell a friend where you'll be, and keep personal details private until you trust someone."],
      ["Is it safe to meet someone from a dating app in Delhi NCR?", "Many people do, and the same precautions apply as with any stranger. Keep the chat in the app at first, never send money or OTPs, consider a short video call, and meet somewhere public near the Metro. No app can promise someone's intentions."],
      ["Where can I meet new people in Gurugram or Noida?", "Hobby groups, workshops, alumni and office events, friends of friends and dating apps. For a first meeting, busy places like Cyber Hub in Gurugram or Sector 18 market in Noida are easy to reach and easy to leave."],
      ["Does Paire check every profile?", "Every member confirms an email before liking or chatting, and known throwaway inboxes are blocked. Photo checks are separate and not every profile has one. No check proves who someone is, so use your own judgement too."]
    ],
    related: ["safety/", "guides/dating-app-safety-tips-india/", "guides/dating-scams-india/", "guides/how-to-spot-fake-dating-profiles/", "dating/delhi-ncr/", "date-ideas/"]
  },
  {
    path: "guides/how-to-start-a-conversation-on-a-dating-app/", parent: guides, crumb: "Starting a conversation", published: D, updated: D, eyebrow: "GUIDE · CONVERSATIONS",
    title: "How to Start a Conversation on a Dating App (and Keep It Going)",
    description: "How to start a conversation with a match, what to say after the first message, how to keep it going and when to meet. Examples in English and Hinglish.",
    h1: "How to start a conversation <em>that keeps going</em>",
    lede: "The first message gets the reply. The next five messages decide whether you ever meet. Here is a simple way through both, with examples you can adapt.",
    summary: [
      "Open with something specific from their profile plus one easy question.",
      "Answer, add a little about you, ask one thing back. Repeat.",
      "Move from facts to stories: “why”, “how did that start”, “what's the best part”.",
      "After a good back-and-forth, suggest a short public plan with a day attached."
    ],
    body: `
<h2>1. The opener</h2>
<p>Notice one detail, react to it, ask one question. That's it. On Paire you can send this as a note with your like, so it's the first thing they read. More openers in <a href="/guides/first-message-examples/">first message examples</a>.</p>
<ul>
<li>“Your bio says you make the best rajma in Noida. Bold claim. What's the secret?”</li>
<li>“Sunder Nursery on a Sunday morning in your photos? Peak Delhi. Coffee before or after the walk?”</li>
<li>“Okay, honest answer: momos from a stall or a restaurant?”</li>
<li>“Tumhara ‘always planning trips’ wala prompt: next trip kahan ka hai?”</li>
</ul>
<h2>2. Messages two to five: the reply rhythm</h2>
<p>Most chats die here because one person only answers or only asks. Use three beats in each message:</p>
<ol>
<li><strong>Answer</strong> what they asked.</li>
<li><strong>Add</strong> one small detail about you.</li>
<li><strong>Ask</strong> one thing back, ideally open-ended.</li>
</ol>
<p>Example: “Haha, stall momos, no debate. Mine is a tiny place near my office in Cyber Hub. What's the food you'd cross the city for?”</p>
<h2>3. Go from facts to stories</h2>
<p>Questions with one-word answers (“Where do you work?”) stall. Follow-ups that ask for a story keep things moving:</p>
<ul>
<li>“How did you get into that?”</li>
<li>“What's the best part, honestly?”</li>
<li>“What would 18-year-old you think of that?”</li>
<li>“What's a small thing that made your week?”</li>
</ul>
<p>Stuck for ideas? Our free <a href="/conversation-cards/">conversation cards</a> have 64 questions in eight decks, and the <a href="/texting-style-quiz/">texting style quiz</a> gives a tip for your own chat style.</p>
<h2>4. Signs it's going well (and when it isn't)</h2>
<ul>
<li><strong>Good signs:</strong> they ask questions back, replies get longer, they pick up a joke.</li>
<li><strong>Slow replies</strong> aren't always a bad sign. People in NCR commute a lot. One gentle follow-up is fine; three in a row is pressure.</li>
<li><strong>Not feeling it?</strong> A short, kind “I don't think we're a match, but good luck” beats disappearing. More wording in <a href="/guides/how-to-end-a-dating-app-chat-politely/">how to end a chat politely</a>.</li>
</ul>
<h2>5. Suggest meeting</h2>
<p>After a good back-and-forth over a few days, suggest something short, public and specific: “Would you want to grab chai near Rajiv Chowk on Saturday afternoon? An hour, no pressure.” A specific day is easier to say yes to than “we should meet sometime”. Plan it together with <a href="/date-duet/">Date Duet</a>, a free first-date planner you share by link.</p>
${BASICS}
<h2>What to avoid</h2>
<ul>
<li>Comments only about looks, especially early.</li>
<li>Asking for a phone number or Instagram in the first few messages.</li>
<li>Interview mode: five questions in a row with nothing about you.</li>
<li>Anything sexual unless you're both clearly on the same page.</li>
</ul>`,
    faq: [
      ["How do you start a conversation on a dating app?", "Mention one specific thing from their profile, react to it, and ask one easy question. For example: “Your bio says you make the best rajma in Noida. What's the secret?”"],
      ["How do you keep a conversation going with a match?", "In each message, answer what they asked, add one small detail about yourself, and ask one open question back. Follow-ups that ask for a story (“how did you get into that?”) work better than yes-or-no questions."],
      ["When should you ask to meet someone from a dating app?", "When the chat has a good back-and-forth and you both seem keen, often after a few days. Suggest something short, public and specific, with a day attached."],
      ["What should I do if a match stops replying?", "Send one light follow-up after a day or two. If there is still no reply, let it go. Slow replies are common, and a polite goodbye is kinder than more messages."]
    ],
    related: ["guides/first-message-examples/", "conversation-cards/", "texting-style-quiz/", "guides/dating-profile-bio-examples/", "date-duet/", "guides/first-date-ideas-india/"]
  },
  {
    path: "guides/dating-app-for-college-students-delhi/", parent: guides, crumb: "College students in Delhi NCR", published: D, updated: D, eyebrow: "GUIDE · COLLEGE",
    title: "Dating App for College Students in Delhi NCR (18+): A Guide",
    description: "Dating in college in Delhi NCR: budget first-date ideas near campus areas, privacy tips for hostels and PGs, and what Paire costs a student. 18+ only.",
    h1: "Dating in college, <em>Delhi NCR edition</em>",
    lede: "College in Delhi NCR means a lot of new people and not much money or privacy. This guide covers cheap first dates near the big campus areas, keeping your profile private, and what is free on Paire. Paire is for adults 18 and over only.",
    summary: [
      "18+ only. If you're under 18, Paire isn't for you, and members can report anyone who may be under 18.",
      "Budget first dates: campus markets, gardens and Metro-side café strips.",
      "Privacy: incognito and private photos are free, so classmates won't stumble on you.",
      "Free to join and match; sending messages is paid (the cheapest is ₹79 once)."
    ],
    body: `
<h2>First dates that work on a student budget</h2>
<ul>
<li><strong>Kamla Nagar and the North Campus area</strong>: street food, cafés and the Vishwavidyalaya Metro station close by.</li>
<li><strong>Satya Niketan</strong>: a café lane near South Campus that's busy most evenings.</li>
<li><strong>Hauz Khas</strong>: the Deer Park and lake for a free walk, then a coffee in the village.</li>
<li><strong>Lodhi Garden</strong>: free entry, busy with walkers, and good for a long conversation.</li>
<li><strong>Sector 18, Noida</strong>: easy to reach on the Blue Line, with plenty of cheap food.</li>
</ul>
<p>Our free <a href="/date-ideas/">first-date ideas tool</a> filters by budget and time of day, and <a href="/date-duet/">Date Duet</a> lets two people plan a first date by link, with a spending cap each of you sets.</p>
<h2>Keep it private</h2>
<ul>
<li><strong>Incognito</strong>: only people you like can see your profile. Classmates, seniors and relatives won't come across it.</li>
<li><strong>Private photos</strong>: your photos stay hidden until you match.</li>
<li>Don't put your college, hostel or PG name, roll number or class timetable in your bio. Our <a href="/dating-bio/">dating bio checker</a> flags phone numbers and handles in a bio, and runs in your browser.</li>
</ul>
<h2>What Paire costs a student</h2>
${BASICS}
<p>If you only want to chat with your matches, <strong>Unlimited Chat is ₹79 once</strong>, with no expiry and no renewal. Plus passes start at ₹59 for a day. Nothing auto-renews, and men and women pay the same.</p>
<h2>Say what you're looking for</h2>
<p>College dating covers everything from new friends to something serious. Set your intention honestly and turn on <em>same intentions only</em> to see people who want the same. Read <a href="/guides/how-to-start-a-conversation-on-a-dating-app/">how to start a conversation</a> for openers that don't sound copy-pasted.</p>
<h2>Safety, the student version</h2>
<ul>
<li>Meet in a busy public place and get there on your own. Daytime or early evening is easiest around hostel curfews.</li>
<li>Tell a roommate or friend who you're meeting and where.</li>
<li>Never send money, exam “help” fees or an OTP to someone you met online. See <a href="/guides/dating-scams-india/">common dating scams</a>.</li>
</ul>`,
    faq: [
      ["Is there a dating app for college students in Delhi?", "Paire is open to adults 18 and over across Delhi NCR, including students. It runs in the browser, likes can carry notes, privacy controls such as incognito are free, and sending messages is paid (Unlimited Chat is ₹79 once)."],
      ["Can I use Paire if I'm under 18?", "No. Paire is for adults 18 and over only. Members can report anyone who may be under 18."],
      ["How can I date without my classmates finding my profile?", "Turn on incognito so only people you like can see you, and keep photos private until you match. Both are free. Leave your college, hostel and timetable out of your bio."],
      ["What is a cheap first date idea near Delhi University?", "A walk and street food around Kamla Nagar near North Campus, or the café lane at Satya Niketan near South Campus. Both are public, busy and close to the Metro."]
    ],
    related: ["dating/delhi/", "dating/delhi-ncr/", "date-ideas/", "dating-bio/", "guides/how-to-start-a-conversation-on-a-dating-app/", "guides/dating-app-safety-tips-india/"]
  },
  {
    path: "guides/dating-for-working-professionals-delhi-ncr/", parent: guides, crumb: "Working professionals in Delhi NCR", published: D, updated: D, eyebrow: "GUIDE · WORKING PROFESSIONALS",
    title: "Dating App for Working Professionals in Gurugram, Noida & Delhi",
    description: "Dating for busy professionals in Delhi NCR: after-work first dates in Gurugram and Noida, keeping dating separate from work, and Paire's Work Circles. 18+.",
    h1: "Dating when work <em>takes most of the week</em>",
    lede: "Long commutes, late calls and weekends that vanish: dating as a working professional in NCR needs a little planning. Here's how to make it fit, and keep it separate from the office.",
    summary: [
      "After-work first dates near the office hubs: Cyber Hub, Galleria Market, Sector 18, Connaught Place.",
      "Keep it private from colleagues with incognito, free for everyone.",
      "Work Circles let you meet people by work sector; badges are self-declared, not verified.",
      "Free to join and match; sending messages is paid."
    ],
    body: `
<h2>First dates that fit a work week</h2>
<ul>
<li><strong>Cyber Hub, Gurugram</strong>: dozens of places to eat in one walkable spot, a short walk from the Rapid Metro.</li>
<li><strong>Galleria Market, Gurugram</strong>: cafés and dessert shops for a short weekday meeting.</li>
<li><strong>Sector 18, Noida</strong>: busy, central and on the Blue Line.</li>
<li><strong>Connaught Place, Delhi</strong>: central for anyone on the Yellow or Blue Line, and easy to leave.</li>
<li><strong>Weekend mornings</strong>: Lodhi Garden or Sunder Nursery in Delhi before the day fills up.</li>
</ul>
<p>An hour after work is enough for a first meeting. Pick somewhere near a Metro station for both of you, and agree on the day early in the week.</p>
<h2>Keep dating separate from work</h2>
<ul>
<li><strong>Incognito</strong> means only people you like can see your profile, so colleagues won't come across it. <strong>Private photos</strong> stay hidden until you match.</li>
<li>Leave your employer, team and office address out of your profile. Notifications hide names and message previews by default.</li>
<li>Check your company's policy before dating someone from the same office.</li>
</ul>
<h2>Work Circles</h2>
<p><a href="/circles/">Work Circles</a> let you explore people by work sector, such as <a href="/circles/corporate/">corporate and tech</a>, <a href="/circles/banking/">banking and finance</a> or <a href="/circles/healthcare/">healthcare</a>, without changing your main feed. A sector badge is <strong>self-declared</strong>: Paire does not verify anyone's employer, job title or qualifications.</p>
<h2>Save time without swiping all night</h2>
<ul>
<li>Set your intention and turn on <em>same intentions only</em>, so you only see people who want what you want.</li>
<li>Send fewer, better likes with a note. Everyone gets 10 a day free.</li>
<li>Suggest a specific day and place once the chat is going. See <a href="/guides/how-to-start-a-conversation-on-a-dating-app/">how to start a conversation</a>.</li>
</ul>
${BASICS}`,
    faq: [
      ["What is a good dating app for working professionals in Gurugram?", "Paire is open across Delhi NCR, including Gurugram. Likes can carry notes, “same intentions only” filters for people who want the same thing, Work Circles let you explore by work sector (self-declared), and incognito keeps your profile away from colleagues. Sending messages is paid."],
      ["Are Paire work badges verified?", "No. Work-sector badges are optional self-declarations. Paire does not verify employers, job titles or qualifications."],
      ["How do I stop colleagues seeing my dating profile?", "Turn on incognito so only people you like can see you, and keep your photos private until you match. Both are free for every member."],
      ["Where should I go for an after-work first date in Gurugram?", "Somewhere busy and close to the Metro, like Cyber Hub or Galleria Market. An hour is enough for a first meeting."]
    ],
    related: ["circles/", "dating/gurugram/", "dating/noida/", "dating/delhi-ncr/", "guides/dating-app-for-serious-relationships-india/", "trust/"]
  },
  {
    path: "guides/how-to-end-a-dating-app-chat-politely/", parent: guides, crumb: "Ending a chat politely", published: "2026-12-25", updated: "2026-12-25", eyebrow: "GUIDE · CONVERSATIONS",
    title: "How to End a Dating App Chat Politely (Without Ghosting)",
    description: "How to stop talking to a match kindly: short goodbye messages you can copy, what to say after a first date, and when it is fine to just unmatch or block.",
    h1: "How to end a chat <em>kindly</em>",
    lede: "Not every match is your person, and that is normal. A short, clear goodbye takes thirty seconds and saves the other person days of wondering. Here is what to say, and when you don't owe anyone a message at all.",
    summary: [
      "One or two sentences is enough: thank them, say it isn't a match, wish them well.",
      "Don't give a list of reasons or leave the door half open.",
      "After a first date, a message within a day or two is kinder than going quiet.",
      "If someone is rude, pushy or asks for money, skip the goodbye: block and report."
    ],
    body: `
<h2>Why a goodbye beats ghosting</h2>
<p>Going quiet feels easier in the moment, but the other person is left checking their phone and guessing what went wrong. A short, clear message ends things for both of you. It is also easier to write than it seems: you are not explaining yourself, just closing the conversation.</p>
<h2>The simple formula</h2>
<ol>
<li><strong>Thank them</strong> for the chat or the date.</li>
<li><strong>Say it clearly</strong>: you don't feel it is a match.</li>
<li><strong>Wish them well</strong> and stop there.</li>
</ol>
<p>Skip long reasons. “You're too quiet” or “we're too different” invites an argument and doesn't help anyone. “I don't feel a spark” is complete on its own.</p>
<h2>Messages you can copy (before you've met)</h2>
<ul>
<li>“Hey, I've enjoyed chatting, but I don't think we're a match. Wishing you the best on here.”</li>
<li>“Thanks for the conversation! I'm not feeling a connection, so I'll step back. Good luck, genuinely.”</li>
<li>“I've realised I'm looking for something different, and I don't want to waste your time. Take care.”</li>
<li>“Sach bolun toh mujhe spark feel nahi ho raha. Baat karke achha laga, all the best!”</li>
</ul>
<h2>After a first date</h2>
<p>If you met and don't want a second date, send a message within a day or two, ideally before they ask about the next plan.</p>
<ul>
<li>“Thank you for yesterday, I had a nice time. I don't think we're a romantic match, but I hope you find someone great.”</li>
<li>“It was lovely to meet you. I didn't feel the spark I'm looking for, so I'll be honest rather than go quiet. All the best.”</li>
</ul>
<p>If they reply with “okay, take care”, you're done. You don't need to answer again.</p>
<h2>If they push back</h2>
<p>Some people ask “why?” or try to change your mind. You can repeat yourself once, kindly: “I've thought about it and my answer is the same. Take care.” After that you can stop replying. You have already been clear, and silence after a clear goodbye is not ghosting.</p>
<h2>When you don't owe a goodbye</h2>
<ul>
<li>They are rude, sexual without your consent, or keep messaging after you've said no.</li>
<li>They ask for money, an OTP, a gift card or “investment” help. That is a scam pattern: see <a href="/guides/dating-scams-india/">common dating scams in India</a>.</li>
<li>Anything makes you feel unsafe.</li>
</ul>
<p>In these cases, block and report. On Paire, reporting also blocks by default, and blocking, reporting and unmatching are free for every member.</p>
<h2>Ending things on Paire</h2>
<p>A chat on Paire only opens after a mutual match. If you just matched and never really talked, unmatching quietly is fine. Once you've been talking for a while or have met, a short message is the kinder choice. Sending messages on Paire is paid, so if you don't have messaging access, unmatching is an acceptable way to close a chat that hadn't gone far.</p>
${BASICS}
<h2>Starting the next one better</h2>
<p>Setting your intention on your profile, and using “same intentions only”, means fewer chats that fizzle because you wanted different things. For the next match, see <a href="/guides/how-to-start-a-conversation-on-a-dating-app/">how to start a conversation that keeps going</a> and <a href="/guides/first-message-examples/">first message examples</a>. If you do meet, keep it in a public place and tell a friend where you're going.</p>`,
    faq: [
      ["How do you politely stop talking to someone on a dating app?", "Send one or two sentences: thank them for the chat, say you don't feel it is a match, and wish them well. For example: “I've enjoyed chatting, but I don't think we're a match. Wishing you the best.”"],
      ["Is it okay to unmatch without saying anything?", "If you only just matched and barely talked, yes. Once you've had a real conversation or met in person, a short goodbye is kinder than disappearing."],
      ["What should I text after a first date if I'm not interested?", "Within a day or two, thank them, say you didn't feel a romantic spark, and wish them luck. Keep it short and don't list reasons."],
      ["What if they keep messaging after I say no?", "Repeat yourself once, kindly, then stop replying. If they keep going, are rude or ask for money, block and report them."]
    ],
    related: ["guides/how-to-start-a-conversation-on-a-dating-app/", "guides/first-message-examples/", "guides/dating-scams-india/", "guides/dating-app-safety-tips-india/", "conversation-cards/", "texting-style-quiz/"]
  }
];
