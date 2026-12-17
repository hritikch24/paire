// Growth positioning, December 2026 (docs/PRD-growth-positioning-dec-2026.md): Indians abroad,
// trust & privacy, and second chances. Every claim must match the product: no member counts,
// no promise of people nearby abroad, no verification beyond what /verification/ describes.
const D = "2026-12-17";
const abroadParent = { name: "Indians abroad", path: "indians-abroad/" };
const guidesParent = { name: "Dating guides", path: "guides/" };

/** The same honest setup steps on every abroad page, with the place filled in. */
const setup = (city) => `<h2>Setting up Paire from ${city}</h2>
<ol>
<li>Open <a href="/app/">paire.in/app</a> in any phone or laptop browser and sign up with Google or email. You must be 18 or older and confirm your email before you can like or chat.</li>
<li>Write your city as it is, so people know where you are.</li>
<li>In <strong>Edit profile → Where life's at</strong>, answer <em>Where are you based?</em> and <em>Open to long distance?</em> if you want to. Both are optional and self-described.</li>
<li>Leave approximate location off (the default) to see members wherever they are, including India, and to be seen by them. If you turn location on, set <strong>Maximum distance</strong> to <strong>Anywhere</strong> in Settings, or members in India drop out of your feed.</li>
<li>Choose what you're looking for and, if you like, turn on <em>Same intentions only</em>. Every like can carry a note.</li>
</ol>`;

const honesty = `<h2>Honest expectations</h2>
<p>Paire launched in India in 2026 and has not launched separately in any other country. We don't publish member numbers, and we can't promise anyone near you abroad: you may see few or no people close by. What works from day one is meeting members across India on the same terms as everyone else.</p>
<p>Prices are in Indian rupees and the same for every member, wherever they live. Joining, matching, reading messages and every privacy and safety control are free; sending messages needs your own Paire Plus pass or Unlimited Chat (see <a href="/pricing/">pricing</a>). When you do meet, meet in a busy public place.</p>`;

const country = ({ slug, name, place, about, title, description, h1, lede, summary, body, faq, related }) => ({
  path: `indians-abroad/${slug}/`, parent: abroadParent, crumb: name, published: D, updated: D, eyebrow: `INDIANS ABROAD · ${name.toUpperCase()}`,
  title, description, h1, lede, summary, about,
  body: `${body}\n${setup(place)}\n${honesty}`,
  faq, cta: "Meet Indians, wherever you are.",
  related: ["indians-abroad/", ...related, "trust/"]
});

export const abroad = [
  {
    path: "indians-abroad/", crumb: "Indians abroad", published: D, updated: D, eyebrow: "INDIANS ABROAD",
    title: "Indian Dating Abroad: Meet Indians from Anywhere | Paire",
    description: "Living abroad? Meet adult Indians on Paire from any browser. See members in India by default, say where you're based and date across time zones safely.",
    h1: "Indian dating, <em>wherever you live.</em>",
    lede: "In Dubai, London, New Jersey or Toronto, Paire works in your browser. It was built in India for Indian dating, and from abroad you see members across India by default: useful if you're marriage-minded, moving back, or open to long distance.",
    summary: [
      "Open to adults 18+ anywhere. Sign up with Google or email in any browser; nothing to install.",
      "With location off (the default) you see members wherever they are, including India, and they can see you.",
      "Optional profile answers: <em>Where are you based?</em> and <em>Open to long distance?</em> Self-described, never verified.",
      "Paire launched in India. We don't promise people near you abroad.",
      "Free to join and match. Sending messages needs Paire Plus or Unlimited Chat, priced in rupees."
    ],
    body: `
<h2>Who this is for</h2>
<ul>
<li><strong>Moving back to India.</strong> Start talking before you land, so dating doesn't restart from zero when you arrive.</li>
<li><strong>Marriage-minded and hoping to meet someone from home.</strong> Choose <em>Marriage-minded</em> and turn on <em>Same intentions only</em> to see people who want the same.</li>
<li><strong>Open to long distance.</strong> Say so on your profile, and plan video calls around India time.</li>
<li><strong>Students and new arrivals.</strong> Keep a link to home while you settle in, with free privacy controls so your profile isn't on show to everyone.</li>
</ul>
<h2>Guides by country</h2>
<ul>
<li><a href="/indians-abroad/uae/"><strong>Dubai &amp; the UAE</strong></a>: 1½ hours behind India, a short flight home, and local etiquette worth knowing.</li>
<li><a href="/indians-abroad/uk/"><strong>United Kingdom</strong></a>: London, Leicester and Birmingham, students and British Indians, and the new Report Fraud service.</li>
<li><a href="/indians-abroad/usa/"><strong>United States</strong></a>: New Jersey to the Bay Area, two-coast time zones and where to report online fraud.</li>
</ul>
<h2>When a call to India works</h2>
<p>India Standard Time (IST) is UTC+5:30 all year; India doesn't change its clocks. Many other countries do, so the gap moves twice a year.</p>
<table><thead><tr><th>Where you are</th><th>Difference from India</th><th>An easy call window</th></tr></thead><tbody>
<tr><td>UAE</td><td>India is 1½ hours ahead (no clock changes)</td><td>7–10 pm UAE = 8:30–11:30 pm IST</td></tr>
<tr><td>UK</td><td>India is 5½ hours ahead (GMT), 4½ hours during British Summer Time (late March to late October)</td><td>Weekend 9–11 am UK = 2:30–4:30 pm IST in winter</td></tr>
<tr><td>US East Coast, Toronto</td><td>India is 10½ hours ahead (standard time), 9½ during daylight saving</td><td>8–10 am Eastern = 6:30–8:30 pm IST in winter</td></tr>
<tr><td>US West Coast, Vancouver</td><td>India is 13½ hours ahead (standard time), 12½ during daylight saving</td><td>8–10 pm Pacific = 9:30–11:30 am IST next day in winter</td></tr>
<tr><td>Singapore</td><td>Singapore is 2½ hours ahead of India</td><td>9–11 pm Singapore = 6:30–8:30 pm IST</td></tr>
<tr><td>Sydney, Melbourne</td><td>Australia is 5½ hours ahead during its summer time (October to April), 4½ otherwise</td><td>9–11 pm Sydney = 3:30–5:30 pm IST in December</td></tr>
</tbody></table>
<h2>Canada, Singapore and Australia</h2>
<p><strong>Canada.</strong> Large Indian communities live around Brampton and Mississauga near Toronto, and in Surrey near Vancouver, and many arrive as students. Emergencies: 911. Report fraud to the Canadian Anti-Fraud Centre (1-888-495-8501).</p>
<p><strong>Singapore.</strong> Little India around Serangoon Road is an easy, busy place for a first coffee. Emergencies: 999 for police, 995 for an ambulance. The ScamShield helpline is 1799.</p>
<p><strong>Australia.</strong> Harris Park in Sydney and Dandenong in Melbourne are known for Indian food. Emergencies: 000. Report scams to Scamwatch and online crime through ReportCyber.</p>
<p>We haven't written full guides for these countries yet; the setup steps and time-zone tips above apply everywhere.</p>
<h2>Long-distance dating without getting scammed</h2>
<ul>
<li>Video call before you invest weeks in a chat. Someone who always has a broken camera is a warning sign.</li>
<li>Never send money, gift cards, crypto, OTPs or "visa fees", and never accept a parcel or payment for someone you haven't met. Paire AI warns you about messages like these, and you can report and block from any chat.</li>
<li>Be wary of anyone who offers a visa, sponsorship, a job or "marriage for papers". Stop and report.</li>
<li>Keep the chat on Paire until you trust someone. Scammers push you to another app quickly.</li>
<li>When you finally meet, during a trip home or theirs, choose a busy public place, get there on your own and tell a friend.</li>
</ul>
<p>More: <a href="/guides/dating-scams-india/">dating scams in India and where to report them</a>, and <a href="/trust/">what Paire checks and what you control</a>.</p>
<h2>Home for the holidays?</h2>
<p>December to January, Diwali and the wedding season are when many people fly home. If you're visiting, our city guides have public first-date ideas in <a href="/dating/delhi/">Delhi</a>, <a href="/dating/mumbai/">Mumbai</a>, <a href="/dating/bengaluru/">Bengaluru</a>, <a href="/dating/hyderabad/">Hyderabad</a> and <a href="/dating/">more cities</a>.</p>
${setup("abroad")}
${honesty}`,
    faq: [
      ["Can I use Paire if I live outside India?", "Yes. Paire works in any phone or laptop browser and is open to adults 18 and over wherever they live. Sign up with Google or email and confirm your email before liking or chatting."],
      ["Will I see Indians near me abroad on Paire?", "Maybe, but we can't promise it. Paire launched in India in 2026 and has not launched separately in other countries, so you may see few or no people nearby. With location off you see members across India too."],
      ["Can people in India see my profile if I live abroad?", "Yes, if your location is off, which is the default: distance limits only apply between two people who have both shared an approximate location. Incognito, blocks and other privacy settings still apply."],
      ["Do I pay in rupees from abroad?", "Paire's prices are in Indian rupees and the same for every member. Joining, matching, reading messages and privacy controls are free; sending messages needs Paire Plus or Unlimited Chat."],
      ["Is my location shared with other members?", "No. Location is off by default. If you turn it on, Paire keeps an approximate point of about 1 km and shows others a whole-kilometre distance, never your position."]
    ],
    cta: "Meet Indians, wherever you are.",
    related: ["indians-abroad/uae/", "indians-abroad/uk/", "indians-abroad/usa/", "trust/", "guides/dating-app-for-serious-relationships-india/"]
  },
  country({
    slug: "uae", name: "UAE", place: "the UAE",
    about: { "@type": "Country", name: "United Arab Emirates" },
    title: "Indian Dating in Dubai & the UAE: Meet Indians on Paire",
    description: "Indian in Dubai, Abu Dhabi or Sharjah? Date on Paire from your browser, with public first-date ideas, UAE etiquette, IST call times and scam warnings.",
    h1: "Indian dating in <em>Dubai &amp; the UAE</em>",
    lede: "The UAE is home to one of the largest Indian communities outside India, and most Indian metros are a three-to-four-hour flight away. Paire lets you meet adult Indians from your browser, whether you hope to meet someone in the Emirates or back home.",
    summary: [
      "The UAE is 1½ hours behind India all year: 9 pm in Dubai is 10:30 pm in India.",
      "First dates work best in busy public places: creekside walks, malls and the Corniche.",
      "Keep affection and photos private: UAE decency and privacy rules are strict.",
      "Investment, crypto and job-offer scams are common. Never send money to a match.",
      "Paire launched in India; we don't promise members near you in the UAE."
    ],
    body: `
<h2>Dating from the Gulf, with home close by</h2>
<p>Many Indians in the UAE live between two places: a working life in Dubai, Abu Dhabi or Sharjah, and family in Kerala, Mumbai, Delhi or Hyderabad. Flights to most Indian metros take three to four hours, so a match in India isn't as far away as it sounds, and long weekends, Diwali and the December holidays make trips home easy to plan.</p>
<p>The time difference is small and never changes: the UAE doesn't use daylight saving, and India is always 1½ hours ahead. An evening call at 7–10 pm UAE time is 8:30–11:30 pm in India.</p>
<h2>Public first-date ideas</h2>
<ul>
<li><strong>Al Seef and an abra across Dubai Creek</strong>: a heritage waterfront walk, then the old wooden ferry to the souks. Al Ghubaiba Metro station is close by.</li>
<li><strong>Bur Dubai and Meena Bazaar</strong>: chai, dosa and chaat in streets that feel like home, busy until late.</li>
<li><strong>Dubai Mall and the fountain</strong>: air-conditioned, always busy and easy to leave; good in summer.</li>
<li><strong>JBR, The Walk and Kite Beach</strong>: seafront walks and cafés in the cooler months.</li>
<li><strong>Al Qasba, Sharjah</strong>: a relaxed canal-side walk with restaurants, popular with families.</li>
<li><strong>Abu Dhabi Corniche</strong>: a long, well-lit waterfront for an evening walk.</li>
</ul>
<p>From June to September daytime temperatures pass 40°C, so plan indoor or late-evening dates in summer.</p>
<h2>UAE etiquette that matters on a date</h2>
<ul>
<li><strong>Keep affection private.</strong> Public displays of affection beyond holding hands can break local decency rules.</li>
<li><strong>Don't photograph or share people without permission.</strong> Taking photos of people without consent is an offence in the UAE, and that includes sharing screenshots of someone's profile or messages.</li>
<li><strong>Drink only in licensed venues</strong>, and never drink and drive. Plenty of good first dates involve nothing stronger than karak chai.</li>
<li><strong>Dress for the place.</strong> Malls, souks and heritage areas expect modest clothing.</li>
</ul>
<h2>Scams to watch for in the UAE</h2>
<p>Romance scams here often start as a friendly match and turn into an "investment" or crypto trading platform, a job offer, a visa or a parcel stuck in customs. A real match never needs your money. Report and block in Paire, then report the fraud to the police: Dubai Police runs an online eCrime platform, and you can call 999 in an emergency (998 for an ambulance).</p>`,
    faq: [
      ["Can I use Paire in Dubai or Abu Dhabi?", "Yes. Paire runs in any browser and is open to adults 18 and over wherever they live. Follow local laws and norms, and meet in public places."],
      ["Will I find Indians near me in the UAE on Paire?", "We can't promise it. Paire launched in India and has not launched separately in the UAE, so you may see few people nearby. With location off you also see members across India."],
      ["What is the time difference between the UAE and India?", "India is 1½ hours ahead of the UAE all year, because neither country uses daylight saving. 9 pm in Dubai is 10:30 pm in India."],
      ["What should I do if a match asks me for money?", "Stop replying, report and block them in Paire, and report the fraud to the police. A genuine match never needs your money, an investment or a fee."]
    ],
    related: ["indians-abroad/uk/", "dating/mumbai/", "guides/dating-scams-india/"]
  }),
  country({
    slug: "uk", name: "UK", place: "the UK",
    about: { "@type": "Country", name: "United Kingdom" },
    title: "Indian Dating in the UK: London, Leicester & Beyond | Paire",
    description: "Indian in London, Leicester or Birmingham? Meet adult Indians on Paire, with first-date ideas, IST call times, advice for students and UK scam reporting.",
    h1: "Indian dating in <em>the UK</em>",
    lede: "Britain's Indian community runs from students on their first winter to third-generation British Indians. Paire lets you meet adult Indians from your browser, near you or back in India, with privacy controls that keep your profile off general view.",
    summary: [
      "India is 5½ hours ahead of UK winter time and 4½ hours ahead in British Summer Time.",
      "Indian neighbourhoods make easy first dates: Southall, Wembley, Leicester's Belgrave Road.",
      "In winter it's dark before 4:30 pm: plan daytime or well-lit dates.",
      "Students: offers of visas, sponsorship or a marriage for papers are red flags.",
      "Report fraud to Report Fraud (England, Wales, Northern Ireland) or Police Scotland on 101."
    ],
    body: `
<h2>Two kinds of Indian dating in Britain</h2>
<p>Some people want to meet British Indians who grew up here; others are students or professionals who arrived recently and hope to meet someone from home, or someone who understands both. Paire doesn't split you into groups: your profile, your city and your optional <em>Where are you based?</em> answer let people see where you're coming from.</p>
<h2>Public first-date ideas</h2>
<ul>
<li><strong>Southall Broadway, west London</strong>: chaat, jalebi and chai on a busy high street, on the Elizabeth line.</li>
<li><strong>Ealing Road, Wembley</strong>: South Indian and Gujarati cafés, near Alperton station.</li>
<li><strong>Belgrave Road, Leicester</strong>: the "Golden Mile" of sweet shops and restaurants. Leicester's Diwali lights and celebrations are among the largest outside India.</li>
<li><strong>Soho Road, Birmingham</strong>: food and shopping in Handsworth, with plenty of places to sit and talk.</li>
<li><strong>The South Bank, London</strong>: a riverside walk from Westminster to Tower Bridge, busy at all hours.</li>
<li><strong>Kew Gardens or Hampstead Heath</strong>: a daytime walk for a second date.</li>
</ul>
<p>From November to January it's dark before half past four in London, so daytime coffee or a busy evening spot works better than a park after dark.</p>
<h2>If you're an Indian student in the UK</h2>
<ul>
<li>Your visa is yours. Anyone who offers a visa, sponsorship, a job or a "marriage for papers" is someone to block and report; arranging a marriage to get around immigration rules is a crime in the UK.</li>
<li>Never pay a match's "fees", lend your bank account or receive money for someone else. Money mule recruiters target students.</li>
<li>Keep your term-time address and timetable to yourself until you've met in person a few times.</li>
</ul>
<h2>Calling home</h2>
<p>India is 5½ hours ahead of the UK in winter (GMT) and 4½ hours ahead during British Summer Time, from late March to late October. A weekend morning at 9–11 am in the UK is mid-afternoon in India; a weekday 7–8 am call reaches India around lunchtime.</p>
<h2>Getting help in the UK</h2>
<ul>
<li>Emergencies: 999 or 112. Non-emergency police: 101.</li>
<li>Fraud and cyber crime: <strong>Report Fraud</strong>, which replaced Action Fraud in England, Wales and Northern Ireland (reportfraud.police.uk, 0300 123 2040). In Scotland, call Police Scotland on 101.</li>
<li>Scam texts: forward them free to 7726.</li>
</ul>`,
    faq: [
      ["Is Paire available in the UK?", "Yes. Paire works in any browser and is open to adults 18 and over in the UK. It launched in India and has not launched separately in the UK, so you may see few people nearby; with location off you also see members across India."],
      ["What is the time difference between the UK and India?", "India is 5 hours 30 minutes ahead of the UK in winter (GMT) and 4 hours 30 minutes ahead during British Summer Time, from late March to late October."],
      ["Where do I report a dating scam in the UK?", "Report and block the account in Paire, then report the fraud to Report Fraud (reportfraud.police.uk or 0300 123 2040) in England, Wales and Northern Ireland, or to Police Scotland on 101. Call 999 in an emergency."],
      ["Can British Indians use Paire?", "Yes. Paire is for adult men and women of any background. Add your city and, if you want, your Where are you based? answer so people know where you are."]
    ],
    related: ["indians-abroad/usa/", "indians-abroad/uae/", "guides/how-to-spot-fake-dating-profiles/"]
  }),
  country({
    slug: "usa", name: "USA", place: "the US",
    about: { "@type": "Country", name: "United States" },
    title: "Indian Dating in the USA: Meet Indian Singles on Paire",
    description: "Indian in New Jersey, the Bay Area, Texas or Chicago? Meet adult Indians on Paire, with IST call windows, first-date ideas and where to report US fraud.",
    h1: "Indian dating in <em>the USA</em>",
    lede: "From engineers on work visas and graduate students to second-generation Indian Americans, the Indian community in the US is spread across a continent. Paire lets you meet adult Indians from your browser, near you or back in India.",
    summary: [
      "Long distance is normal in the US: New York to the Bay Area is a six-hour flight.",
      "India is 9½ to 13½ hours ahead, depending on your coast and daylight saving.",
      "Busy Indian neighbourhoods make easy first dates: Oak Tree Road, Jackson Heights, Devon Avenue.",
      "Visa, green-card and investment offers from a match are red flags.",
      "Report online fraud to ReportFraud.ftc.gov or the FBI's IC3; call 911 in an emergency."
    ],
    body: `
<h2>A big country, so plan for distance</h2>
<p>Indian communities in the US cluster in a few metros, and they are far apart: New Jersey and New York, the Bay Area, Seattle, Chicago, Dallas and Houston, Atlanta. A good match is often a flight away even inside the country. If you're open to that, say so with the optional <em>Open to long distance?</em> answer, and use video calls to decide whether a trip is worth it.</p>
<h2>Public first-date ideas in Indian neighbourhoods</h2>
<ul>
<li><strong>Oak Tree Road, Edison and Iselin, New Jersey</strong>: chaat, sweets and chai along a busy strip.</li>
<li><strong>74th Street, Jackson Heights, Queens</strong>: South Asian food and shops, a short subway ride from Manhattan.</li>
<li><strong>Devon Avenue, Chicago</strong>: restaurants and sweet shops on the city's North Side.</li>
<li><strong>Fremont and Sunnyvale, Bay Area</strong>: Indian cafés and grocery-store food courts near the tech campuses.</li>
<li><strong>Mahatma Gandhi District, Houston</strong>: the Hillcroft area's restaurants and shops.</li>
<li><strong>Irving and Plano, near Dallas</strong>: busy Indian restaurants in shopping plazas with easy parking.</li>
</ul>
<p>Most US first dates involve a drive. Meet there in your own car or by ride app, and keep your home address to yourself.</p>
<h2>Calling home</h2>
<p>US daylight saving runs from the second Sunday in March to the first Sunday in November. In winter India is 10½ hours ahead of the East Coast and 13½ hours ahead of the West Coast; in summer, 9½ and 12½.</p>
<ul>
<li>East Coast: 8–10 am Eastern is evening in India (6:30–8:30 pm IST in winter).</li>
<li>West Coast: 8–10 pm Pacific is the next morning in India (9:30–11:30 am IST in winter).</li>
</ul>
<h2>Visas, green cards and scams</h2>
<ul>
<li>Anyone who brings up your visa, offers a green card through marriage, or asks you to "help" with theirs is someone to block and report.</li>
<li>Crypto "investment" tips from a new match are among the most common romance scams. A real match never needs your money, gift cards or bank login.</li>
<li>Report fraud to the Federal Trade Commission at ReportFraud.ftc.gov and online crime to the FBI's Internet Crime Complaint Center (ic3.gov). Call 911 in an emergency.</li>
</ul>
<h2>Thanksgiving to New Year</h2>
<p>December is when many Indian Americans and Indians in the US fly home for weddings and family. If you're visiting, our city guides have public first-date ideas in <a href="/dating/bengaluru/">Bengaluru</a>, <a href="/dating/hyderabad/">Hyderabad</a>, <a href="/dating/pune/">Pune</a> and <a href="/dating/">more cities</a>.</p>`,
    faq: [
      ["Can I use Paire in the United States?", "Yes. Paire works in any browser and is open to adults 18 and over in the US. It launched in India and has not launched separately in the US, so you may see few people nearby; with location off you also see members across India."],
      ["What time is it in India compared with the US?", "In winter India is 10 hours 30 minutes ahead of US Eastern time and 13 hours 30 minutes ahead of Pacific time. During US daylight saving the gaps are 9 hours 30 minutes and 12 hours 30 minutes."],
      ["Where do I report a romance scam in the US?", "Report and block the account in Paire, then report the fraud to the Federal Trade Commission at ReportFraud.ftc.gov and to the FBI's Internet Crime Complaint Center at ic3.gov. Call 911 in an emergency."],
      ["Is Paire like Dil Mil or other desi dating apps?", "Paire is an Indian dating app built in India, with notes on likes, free privacy controls and no caste field. It is India-first, so from the US you mostly meet members in India unless people near you have joined."]
    ],
    related: ["indians-abroad/uk/", "dating/bengaluru/", "guides/dating-scams-india/"]
  })
];

export const trust = [
  {
    path: "trust/", crumb: "Trust & privacy", published: D, updated: D, eyebrow: "TRUST & PRIVACY",
    title: "Trust & Privacy at Paire: What We Check, What You Control",
    description: "What Paire checks (18+, confirmed email, photo badges), what it doesn't, how reports work, and the free controls that keep your dating life private.",
    h1: "Trust you can <em>check.</em>",
    lede: "Dating apps ask for a lot of trust. This page sets out what Paire actually checks, what it doesn't, what happens when you report someone, and the free privacy controls that let you date without relatives, neighbours or colleagues coming across your profile.",
    summary: [
      "18+ only. Confirmed email is required before liking or chatting; photo-check badges are separate and not on every profile.",
      "Nobody can message you unless you both liked each other.",
      "Report or block from any profile or chat; reporting blocks by default.",
      "Free privacy controls: incognito, private photos, hiding from discovery, discreet notifications.",
      "No ID or background checks, and no badge guarantees anyone's intentions or safety."
    ],
    body: `
<h2>What Paire checks, and what that does not mean</h2>
<table><thead><tr><th>Check</th><th>What it means</th><th>What it does not mean</th></tr></thead><tbody>
<tr><td>18+ only</td><td>Your birthday is required at sign-up, under-18s cannot join, and the birthday can't be changed in the app.</td><td>People can lie about their birthday. Report anyone who seems under 18.</td></tr>
<tr><td>Confirmed email</td><td>Required before a profile can like or chat. Known disposable inboxes are blocked.</td><td>It proves access to an inbox, not a person's identity.</td></tr>
<tr><td>Photo-check badge</td><td>Shown when a member has a current, completed photo check tied to their photos. Changing photos can remove it, and it can expire.</td><td>Not required for every profile. It is not an ID or background check.</td></tr>
<tr><td>Work-sector badge</td><td>A sector the member chose for themselves, marked "Self-declared".</td><td>Paire does not verify employers or qualifications.</td></tr>
<tr><td>Where life's at answers</td><td>Optional answers such as <em>Where are you based?</em> or <em>Married before?</em>, written by the member.</td><td>Self-described and never verified.</td></tr>
</tbody></table>
<p>Read more in <a href="/verification/">how verification works</a>.</p>
<h2>How conversations are protected</h2>
<ul>
<li><strong>Mutual likes only.</strong> Nobody can message you unless you both liked each other.</li>
<li><strong>Screened notes.</strong> A note sent with a like is refused if it contains money requests, phone numbers, links, abuse or sexual demands.</li>
<li><strong>Paire AI warnings.</strong> Messages that look like requests for money or OTPs, suspicious links, threats or abuse get a warning in the chat; abusive messages are hidden behind a tap.</li>
<li><strong>Your pace.</strong> <em>Likes with a note only</em> and <em>I'll message first</em> are free for everyone.</li>
<li><strong>Clear rules.</strong> Paid arrangements, money requests and harassment break the <a href="/community-guidelines/">community guidelines</a>.</li>
<li><strong>Safety is never paywalled.</strong> Reading messages, reporting, blocking, unmatching and every privacy control are free. Sending messages needs your own Paire Plus pass or Unlimited Chat, and paying never buys a match, a reply or anyone's consent.</li>
</ul>
<h2>What happens when you report someone</h2>
<ol>
<li>Tap Report on their profile or in the chat and pick a reason: fake profile or catfish, inappropriate photos or messages, harassment or threats, may be under 18, scam or asking for money, unsafe behaviour when you met, or something else.</li>
<li>Reporting also blocks them unless you untick it. A block works immediately: the match ends, messages stop both ways, and you disappear from each other's feeds for good.</li>
<li>Paire stores the report with the relevant messages, and the reporter's identity stays private from the person reported.</li>
<li>Follow progress in <strong>Settings → My reports</strong>.</li>
<li>If three different members report the same account within 30 days, it can be hidden automatically until it is reviewed. Repeated serious chat-safety warnings can hide an account too.</li>
</ol>
<p>We don't promise a response time. Blocking never waits for a review.</p>
<h2>Date privately</h2>
<p>Many people in India would rather their family, neighbours or colleagues didn't come across their dating profile. These controls are free for every member and are in Settings:</p>
<table><thead><tr><th>If you want to…</th><th>Use this</th></tr></thead><tbody>
<tr><td>Browse without relatives or colleagues seeing you</td><td><strong>Incognito</strong>: only people you like can see your profile.</td></tr>
<tr><td>Keep your photos from strangers</td><td><strong>Private photos</strong>: hidden in discovery and likes until you match. Turn it on before you start, because a photo link someone already has keeps working.</td></tr>
<tr><td>Take a break</td><td><strong>Show me on Paire</strong> off: new people stop seeing you, and your matches can still chat.</td></tr>
<tr><td>Keep a phone screen discreet</td><td>Names and message previews in notifications are <strong>off by default</strong>. Paire runs in the browser, so there's no app icon unless you add one; sign out on shared devices.</td></tr>
<tr><td>Keep your location to yourself</td><td>Location is <strong>off by default</strong>. If you turn it on, Paire keeps an approximate point (about 1 km) and others see a whole-kilometre distance, never your position.</td></tr>
<tr><td>Hide when you're online</td><td><strong>Show when I'm active</strong> off: nobody sees your online status or last active time.</td></tr>
</tbody></table>
<p>Also true for everyone: Paire never asks for your contacts; photos are re-encoded on upload, which strips hidden metadata such as GPS position; profiles aren't public web pages, and a profile link opens only for signed-in members and still respects blocks and incognito; there is no caste field, and religion is optional and never used to filter or rank.</p>
<h2>Your data</h2>
<ul>
<li>Delete your account in the app or through <a href="/delete-account/">our deletion page</a>. Your profile, photos, likes, matches and messages are erased; safety reports and payment records are kept only as the <a href="/privacy/">privacy policy</a> explains.</li>
<li>Paire uses service providers such as Google Firebase, and data may be processed outside India under their terms. The privacy policy lists them.</li>
</ul>
<h2>If you're outside India</h2>
<p>Paire's Safety Center lists India's numbers (112 for emergencies, 181 for the women's helpline, 1930 for cyber fraud). Elsewhere, call 911 in the US and Canada, 999 in the UK, 999 (police) or 998 (ambulance) in the UAE, 999 (police) or 995 (ambulance) in Singapore, and 000 in Australia. See <a href="/indians-abroad/">Indians abroad</a>.</p>
<h2>What Paire does not do</h2>
<ul>
<li>No ID checks or criminal background checks.</li>
<li>No guarantee of anyone's identity, intentions or safety. Meet in a busy public place, get there on your own and tell a friend.</li>
<li>The browser app lets you save and share a date plan; it doesn't send check-in alerts.</li>
</ul>`,
    faq: [
      ["Is Paire safe?", "No app can guarantee safety. Paire requires members to be 18+ and confirm their email, allows messages only after a mutual like, warns about scam-style messages, and lets you report and block from any profile or chat. Meet in a public place and tell a friend."],
      ["Are Paire profiles verified?", "Every member confirms an email address. Photo checks are separate and not required for every profile, so look for a current photo-check badge. No badge verifies identity, employment or intentions."],
      ["Can my family or colleagues find my Paire profile?", "Profiles are not public web pages; only signed-in members can see them, through discovery or a match. With Incognito on, only people you have liked can see you, and Private photos hides your photos until you match."],
      ["Does Paire read my contacts?", "No. Paire never asks for access to your contacts."],
      ["What happens when I report someone on Paire?", "The report is stored with the relevant messages, and by default the person is blocked at once, which ends the match and removes you from each other's feeds. You can follow progress in Settings, My reports."]
    ],
    cta: "Date on your terms.",
    related: ["verification/", "safety/", "guides/dating-app-safety-tips-india/", "guides/dating-scams-india/", "indians-abroad/"]
  }
];

export const secondChances = [
  {
    path: "guides/dating-after-divorce-india/", parent: guidesParent, crumb: "Dating after divorce", published: D, updated: D, eyebrow: "GUIDE · SECOND CHANCES",
    title: "Dating After Divorce in India: A Practical Guide | Paire",
    description: "Divorced or widowed and ready to date again? Practical advice for India: when to mention it, children, family, privacy and scams to avoid.",
    h1: "Dating after <em>divorce</em> in India",
    lede: "Divorce and widowhood are talked about more openly in India than a generation ago, but starting again can still feel like stepping onto a stage. This guide covers the practical parts: when to say it, how to talk about children, handling family, and staying private while you find your feet.",
    summary: [
      "Date when the past no longer fills every conversation, and ideally once the divorce is final.",
      "Say it upfront or in the first few chats; Paire's optional <em>Married before?</em> answer lets you say it once.",
      "Mention children early; keep their names, photos and school private.",
      "Use incognito and private photos while you decide who should know.",
      "Watch for scams aimed at people after a divorce or loss."
    ],
    body: `
<h2>Are you ready?</h2>
<p>There's no right number of months. Signs you might be ready: you can talk about the marriage without it taking over the conversation, you're curious about someone new rather than looking for a replacement, and you'd be fine if a first date led nowhere.</p>
<p>If proceedings are still running, remember that in law you remain married until the court grants the decree. Many people wait until then; at the least, ask your lawyer first and be honest with matches about where things stand.</p>
<h2>When to mention it</h2>
<p>You don't owe anyone your history on day one, but hiding it rarely ends well. Two approaches work:</p>
<ul>
<li><strong>Upfront.</strong> On Paire, open <strong>Edit profile → Where life's at</strong> and answer <em>Married before?</em> with Divorced or Widowed. It shows on your full profile, it's optional, and it is never used to filter anyone, so the people who like you already know.</li>
<li><strong>In the first few chats.</strong> One calm sentence is enough: "I was married for six years; we separated in 2023 and the divorce is final. Happy to talk about it, but I'm more interested in what's next."</li>
</ul>
<p>Keep the detail for later. Early messages are for finding out whether you enjoy talking to each other.</p>
<h2>Talking about children</h2>
<ul>
<li>Say you're a parent early: it's a dealbreaker for some people and a plus for others, and both are better to know now.</li>
<li>Keep your children's names, photos and school off your profile and out of early chats.</li>
<li>Introduce a partner to your children only once the relationship is steady.</li>
</ul>
<h2>Family and the people around you</h2>
<p>Relatives may push you towards a quick remarriage, or warn you off dating altogether. It helps to decide your own pace first, then share as much as you're comfortable with. You can date privately while you work that out.</p>
<h2>Staying private while you date again</h2>
<ul>
<li><strong>Incognito</strong>: only people you like can see your profile, so mutual friends and colleagues won't stumble on it.</li>
<li><strong>Private photos</strong>: your photos stay hidden until you match.</li>
<li><strong>Block</strong> anyone you don't want to see you, such as an ex or their friends; a block removes you from each other's feeds for good.</li>
</ul>
<p>See every control on our <a href="/trust/">trust and privacy page</a>.</p>
<h2>Scams that target people after a divorce or loss</h2>
<p>Scammers look for people who have recently had a settlement, an insurance payout or an inheritance, or who feel lonely after a loss. The script is familiar: fast affection, a reason they can't meet, then a request for money, an "investment" or help with a fee. Never send money to someone you haven't met. In India, report cyber fraud on 1930 or at cybercrime.gov.in, and read <a href="/guides/dating-scams-india/">dating scams in India</a>.</p>
<h2>Setting up Paire for a second chance</h2>
<ol>
<li>Answer <em>Married before?</em> if you want to say it upfront.</li>
<li>Under <strong>Looking for</strong>, choose Marriage-minded or Long-term, and turn on <em>Same intentions only</em> to see people who want the same.</li>
<li>Set an age range that fits. If you're 35 or older you can mark yourself a Silver Fox or Cougar; Paire Plus members can see that side and filter by it.</li>
<li>Send likes with a short note. It's free, and it shows you read their profile.</li>
</ol>
<p>Paire is for adults 18 and over. Joining and matching are free; sending messages needs Paire Plus or Unlimited Chat. Meet in a busy public place.</p>`,
    faq: [
      ["Should I say I'm divorced on my dating profile?", "If you're comfortable, yes: it saves awkward conversations later. On Paire you can answer the optional Married before? question with Divorced or Widowed. It shows on your full profile and is never used to filter anyone."],
      ["Is there a dating app for divorced people in India?", "Paire is for all adults 18 and over, and lets divorced and widowed members say so upfront if they want to, alongside Marriage-minded and Same intentions only. It is not a separate app for divorced people."],
      ["When should I tell a match about my children?", "Early, in your profile or the first few chats, because it matters to both of you. Keep their names, photos and school private until you know the person well."],
      ["Can I date before my divorce is final?", "In law you remain married until the court grants the decree, and dating can complicate proceedings. Ask your lawyer first, and be honest with any match about where things stand."]
    ],
    cta: "Start your next chapter.",
    related: ["guides/dating-app-for-serious-relationships-india/", "guides/dating-without-caste/", "guides/dating-scams-india/", "trust/"]
  }
];
