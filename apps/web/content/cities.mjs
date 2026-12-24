// City pages: genuinely local, useful content (well-known public places only; no prices or opening hours).
const D = "2026-10-13";
const parent = { name: "Dating in your city", path: "dating/" };

function city({ slug, name, region, intro, ideas, getting, safety, extra = "", faq = [], related = [] }) {
  return {
    path: `dating/${slug}/`, parent, crumb: `Dating in ${name}`, published: D, updated: D, eyebrow: `CITIES · ${name.toUpperCase()}`,
    title: `Dating in ${name} — First-Date Ideas & a Safer Dating App | Paire`,
    description: `Explore public first-date spots in ${name}, local travel tips and dating safety advice. Meet adult singles on Paire with likes, notes and privacy controls.`,
    h1: `Dating in <em>${name}</em>`,
    lede: intro,
    about: { "@type": "City", name, containedInPlace: { "@type": "State", name: region } },
    body: `
<h2>First-date ideas in ${name}</h2>
<ul>${ideas.map(([place, why]) => `<li><strong>${place}</strong>: ${why}</li>`).join("")}</ul>
<h2>Getting there and back</h2>
<p>${getting}</p>
<h2>Staying safe on a first date in ${name}</h2>
<ul>
<li>Meet somewhere public and busy for the first date, and get there on your own.</li>
<li>${safety}</li>
<li>Tell a friend who you're meeting and where. Share your live location if you like.</li>
<li>Keep the chat on Paire until you're comfortable. Never send money, OTPs or "investment" help to someone you've just met. See <a href="/guides/dating-scams-india/">common dating scams</a>.</li>
</ul>
${extra}
<h2>Meeting people in ${name} on Paire</h2>
<p>Paire shows people near you with an approximate distance (never your exact location). Members confirm their email before liking or chatting; photo verification is a separate check. Every like can carry a note, and seeing who likes you comes with Paire Plus. Set your intention, from casual to serious, and turn on <em>same intentions only</em> to see people who want the same thing. Women can accept only likes with a note and choose to message first.</p>`,
    faq: [
      [`Is there a good dating app in ${name}?`, `Paire serves ${name} and the rest of India. Likes can carry notes, women have free privacy controls, and Plus reveals who likes you. Confirmed email is required before liking or chatting; photo-check badges are separate.`],
      [`Where should I go on a first date in ${name}?`, `Somewhere public and easy to leave, like ${ideas[0][0]} or ${ideas[1][0]}. Coffee or a walk in daylight keeps a first meeting relaxed.`],
      ...faq
    ],
    related: ["guides/first-date-ideas-india/", "guides/dating-app-safety-tips-india/", ...related]
  };
}

export const cities = [
  city({
    slug: "delhi", name: "Delhi", region: "Delhi",
    intro: "Delhi is where Paire started. The city mixes centuries-old monuments with some of India's best cafés, which makes it one of the easiest places in the country to plan a good first date.",
    ideas: [
      ["Lodhi Garden", "a long walk among 15th-century tombs, busy with walkers in the morning and evening, with Khan Market's cafés a few minutes away"],
      ["Sunder Nursery", "landscaped gardens next to Humayun's Tomb; relaxed, green and great for conversation"],
      ["Hauz Khas", "the Deer Park and lake for a walk, then the village's cafés and bookshops"],
      ["Connaught Place", "central, on the Metro, and full of places to eat; easy to leave whenever you like"],
      ["Dilli Haat (INA)", "crafts stalls and food from every state, so there's always something to talk about"],
      ["Majnu ka Tilla", "Tibetan cafés and momos; casual and fun for a second date"]
    ],
    getting: "The Delhi Metro reaches most date spots and is the easiest way to travel on your own. For late evenings use a ride app and share the trip with a friend.",
    safety: "In winter it gets dark early: plan daytime or early-evening meetings, and choose places near a Metro station.",
    faq: [["Is Paire available across Delhi NCR?", "Yes. Paire is open across Delhi NCR (Delhi, Noida, Gurugram, Faridabad and Ghaziabad) and the rest of India."]],
    related: ["dating/delhi-ncr/", "dating/gurugram/", "dating/noida/", "dating/faridabad/", "dating/ghaziabad/", "guides/dating-app-for-college-students-delhi/"]
  }),
  city({
    slug: "gurugram", name: "Gurugram", region: "Haryana",
    intro: "Gurugram's offices mean a lot of young professionals who are short on time. Dates here tend to start after work or on weekends, and good first-date spots are concentrated in a few walkable hubs.",
    ideas: [
      ["Cyber Hub", "dozens of restaurants and cafés in one walkable, busy place; ideal for a low-pressure first meeting"],
      ["Galleria Market", "a lively market square with cafés and dessert shops"],
      ["Aravalli Biodiversity Park", "an early-morning walk or run if you both like the outdoors"],
      ["Sector 29", "restaurants and bars close together, good for an evening date"],
      ["Golf Course Road cafés", "quieter coffee spots for a proper conversation"]
    ],
    getting: "The Rapid Metro and Yellow Line connect the main hubs. After dark, take a ride app and share your trip.",
    safety: "Stick to busy hubs like Cyber Hub for a first date, and avoid offers to drive you home on a first meeting.",
    related: ["dating/delhi-ncr/", "dating/delhi/", "dating/noida/", "guides/dating-for-working-professionals-delhi-ncr/"]
  }),
  city({
    slug: "noida", name: "Noida", region: "Uttar Pradesh",
    intro: "Noida and Greater Noida have grown into a home for students and young professionals, with big malls, parks and easy Metro links to Delhi.",
    ideas: [
      ["Sector 18 market", "the city's busiest market, with plenty of cafés and food; easy to find and easy to leave"],
      ["DLF Mall of India", "food, a film or bowling; good on a hot or rainy day"],
      ["Okhla Bird Sanctuary", "a quiet morning walk on the Yamuna, best in winter when migratory birds arrive"],
      ["Noida Haat (Shilp Haat)", "craft fairs and food stalls during festivals and exhibitions"],
      ["Botanical Garden area", "a green walk, right by a Metro station"]
    ],
    getting: "The Blue and Aqua Lines connect Noida with Delhi and Greater Noida. Late at night use a ride app.",
    safety: "Large malls are good first-date spots because they are busy, well lit and easy to leave.",
    related: ["dating/delhi-ncr/", "dating/delhi/", "dating/gurugram/", "guides/dating-for-working-professionals-delhi-ncr/"]
  }),
  city({
    slug: "faridabad", name: "Faridabad", region: "Haryana",
    intro: "Faridabad sits on Delhi's southern edge, linked to the city by the Metro's Violet Line. Many people here work in Delhi or Gurugram, so first dates often happen close to home on weekends or near a Metro stop after work.",
    ideas: [
      ["Town Park, Sector 12", "a large, well-used public park for a relaxed walk and a conversation"],
      ["Surajkund", "the historic reservoir and its grounds, best for a daytime outing"],
      ["Crown Interiorz Mall", "cafés, food and a film; busy, well lit and easy to leave"],
      ["NIT market area", "local cafés and street food in one of the city's older, busier markets"],
      ["Sector 15 and 16 markets", "everyday cafés and eateries close to residential sectors"]
    ],
    getting: "The Violet Line runs through Faridabad to Ballabhgarh and connects straight into central Delhi. After dark, use a ride app and share the trip with a friend.",
    safety: "Some parts of the city are quiet after dark: keep a first meeting to daytime or early evening, at a busy market or mall near a Metro station.",
    related: ["dating/delhi-ncr/", "dating/delhi/", "dating/gurugram/", "guides/safe-ways-to-meet-new-people-delhi-ncr/"]
  }),
  city({
    slug: "ghaziabad", name: "Ghaziabad", region: "Uttar Pradesh",
    intro: "Ghaziabad, with Indirapuram, Vaishali and Kaushambi, is one of Delhi NCR's biggest homes for students and young families. Two Metro lines link it with Delhi, so meeting close to home is easy.",
    ideas: [
      ["Swarn Jayanti Park, Indirapuram", "a big public park for an easy walk in daylight"],
      ["Shipra Mall, Indirapuram", "cafés and food courts in a busy, well-lit place"],
      ["Pacific Mall, Sahibabad", "food, shopping and a film close to the Delhi border"],
      ["City Forest", "a large green space for a morning walk if you both like the outdoors"],
      ["Vaishali and Kaushambi markets", "cafés near the Blue Line, convenient for both of you to reach"]
    ],
    getting: "The Blue Line reaches Kaushambi and Vaishali, and the Red Line runs into Ghaziabad. Late at night, use a ride app and share your trip.",
    safety: "Pick a spot near a Metro station that you can both reach on your own, and avoid accepting a lift home on a first meeting.",
    related: ["dating/delhi-ncr/", "dating/noida/", "dating/delhi/", "guides/safe-ways-to-meet-new-people-delhi-ncr/"]
  }),
  city({
    slug: "mumbai", name: "Mumbai", region: "Maharashtra",
    intro: "Mumbai never really stops, and neither does its dating scene. Long commutes mean people value dates that are easy to reach and worth the trip.",
    ideas: [
      ["Marine Drive", "the classic: a walk along the sea at sunset, then dinner nearby"],
      ["Bandra's Carter Road and Bandstand", "seafront promenades with cafés all around"],
      ["Kala Ghoda", "galleries, cafés and street art in South Mumbai; around the Kala Ghoda Arts Festival it's buzzing"],
      ["Prithvi Theatre, Juhu", "a play and coffee at the café; built-in conversation"],
      ["Sanjay Gandhi National Park", "a morning walk or cycle if you both love the outdoors"],
      ["Colaba Causeway", "street shopping and old cafés"]
    ],
    getting: "Pick somewhere that works for both of you on the local trains or Metro, and avoid peak-hour plans. Share your ride after dark.",
    safety: "In the monsoon, choose indoor places with a backup plan, and check train updates before you set out.",
    related: ["dating/pune/"]
  }),
  city({
    slug: "bengaluru", name: "Bengaluru", region: "Karnataka",
    intro: "Bengaluru's mild weather, café culture and huge young workforce make it one of India's most active cities for dating. Traffic is the only villain.",
    ideas: [
      ["Cubbon Park", "a shaded walk in the middle of the city; lovely on weekend mornings"],
      ["Lalbagh Botanical Garden", "gardens and the glasshouse; flower shows around Republic and Independence Day"],
      ["Church Street", "bookshops, cafés and live music"],
      ["Indiranagar", "plenty of cafés and restaurants within a short walk"],
      ["Koramangala", "relaxed cafés for a long conversation"],
      ["Nandi Hills sunrise", "a drive for a later date once you know each other"]
    ],
    getting: "Choose a place on or near the Namma Metro, or meet halfway to beat the traffic. Share your ride after dark.",
    safety: "Save day trips like Nandi Hills for after a few dates, once you know and trust the person.",
    related: ["dating/hyderabad/", "dating/chennai/"]
  }),
  city({
    slug: "pune", name: "Pune", region: "Maharashtra",
    intro: "With its universities, IT parks and easy-going pace, Pune has a young, open dating scene, and quick escapes into the hills for later dates.",
    ideas: [
      ["Koregaon Park", "leafy lanes full of cafés and restaurants"],
      ["FC Road and JM Road", "student favourites: affordable, lively and central"],
      ["Aga Khan Palace", "history and gardens for a calm afternoon"],
      ["Vetal Tekdi", "a short hill walk with city views"],
      ["Sinhagad Fort", "a trek for a later date, once you know each other"]
    ],
    getting: "Pune's Metro and ride apps cover the main areas. Plan treks in daylight and with friends until you know the person.",
    safety: "Keep hill and fort trips for later dates, and go in daylight.",
    related: ["dating/mumbai/"]
  }),
  city({
    slug: "hyderabad", name: "Hyderabad", region: "Telangana",
    intro: "Hyderabad blends old-city charm with a booming tech scene. Food is half the reason to go on a date here.",
    ideas: [
      ["Necklace Road and Hussain Sagar", "a lakeside walk in the evening"],
      ["Durgam Cheruvu", "the lake and cable bridge lit up at night"],
      ["Lamakaan, Banjara Hills", "an open cultural space with talks, plays and cheap chai"],
      ["Jubilee Hills cafés", "relaxed spots for long conversations"],
      ["Golconda Fort", "history and views for a later daytime date"],
      ["Charminar and Laad Bazaar", "bangles, street food and the old city's energy"]
    ],
    getting: "The Hyderabad Metro covers the main corridors; use a ride app late at night and share your trip.",
    safety: "Busy markets are fun but crowded: agree on a clear meeting point first.",
    related: ["dating/bengaluru/", "dating/chennai/"]
  }),
  city({
    slug: "chennai", name: "Chennai", region: "Tamil Nadu",
    intro: "Chennai's beaches, music and filter coffee make for relaxed first dates. The city can feel traditional, which is why privacy controls matter.",
    ideas: [
      ["Besant Nagar (Elliot's Beach)", "a beach walk and cafés along the road"],
      ["Marina Beach", "the long sea front, best at sunrise or sunset"],
      ["Mylapore", "temples, old streets and some of the city's best filter coffee"],
      ["DakshinaChitra", "a heritage museum on the East Coast Road for a daytime date"],
      ["Nungambakkam and Alwarpet cafés", "quiet places to talk"]
    ],
    getting: "The Chennai Metro and suburban trains connect most areas; share your ride after dark.",
    safety: "If you want to keep dating private from family or neighbours, use incognito and private photos on Paire.",
    related: ["dating/bengaluru/", "dating/hyderabad/"]
  }),
  city({
    slug: "kolkata", name: "Kolkata", region: "West Bengal",
    intro: "Kolkata is made for long conversations: over coffee, books, food and the river. Dates here are rarely rushed.",
    ideas: [
      ["Victoria Memorial gardens", "a walk around the city's most famous monument"],
      ["Prinsep Ghat", "the riverside at sunset, under the Vidyasagar Setu"],
      ["Park Street", "classic restaurants, cafés and music"],
      ["College Street and Indian Coffee House", "books and coffee in a historic room"],
      ["Rabindra Sarobar", "a lakeside walk in South Kolkata"]
    ],
    getting: "The Metro and app cabs make it easy to get around; share your ride late at night.",
    safety: "During Durga Puja the city is packed: agree on a precise meeting point and keep your phone charged.",
    related: ["dating/delhi/"]
  }),
  city({
    slug: "ahmedabad", name: "Ahmedabad", region: "Gujarat",
    intro: "Ahmedabad's riverfront, night food markets and the biggest Navratri in India make it a great city for dates, especially in October.",
    ideas: [
      ["Sabarmati Riverfront and Atal Bridge", "a walk by the river, especially in the evening"],
      ["Law Garden night market", "street food and shopping after dark"],
      ["Manek Chowk", "the famous late-night food square in the old city"],
      ["Kankaria Lake", "a lakeside walk with lots to do"],
      ["Sabarmati Ashram", "a calm, meaningful daytime visit"]
    ],
    getting: "Ahmedabad's Metro, BRTS and ride apps cover the main areas; share your ride at night.",
    safety: "At big Garba events, go with your group, agree on a meeting point and share your pass only once you're comfortable.",
    extra: `<h2>Navratri and Garba</h2><p>Garba and Dandiya nights are a classic way to meet people in Ahmedabad. Go with a group, meet in the crowd and share your pass only once you're comfortable. Paire's 2026 Garba Nights edition has ended; it may return in a future Navratri.</p>`,
    faq: [["How do I find a Garba partner in Ahmedabad?", "Paire's 2026 Garba Nights edition has ended. Until Navratri returns, you can still meet people through ordinary discovery, and plan a relaxed first meeting together with Date Duet."]],
    related: ["dating/jaipur/"]
  }),
  city({
    slug: "jaipur", name: "Jaipur", region: "Rajasthan",
    intro: "Jaipur's forts, bazaars and rooftop cafés give it a romance few cities can match, with a younger crowd than its old walls suggest.",
    ideas: [
      ["Nahargarh Fort", "sunset over the city; go in a group or once you know each other"],
      ["Jawahar Kala Kendra", "art, theatre and a café in a calm campus"],
      ["Patrika Gate, Jawahar Circle", "a colourful walk in the evening"],
      ["Bapu Bazaar and Johari Bazaar", "shopping and street food in the old city"],
      ["C-Scheme cafés", "relaxed places to talk"]
    ],
    getting: "Jaipur Metro covers part of the city; ride apps are easiest at night, and share your trip.",
    safety: "Forts and hilltop spots are better for later dates, in daylight or with friends.",
    related: ["dating/ahmedabad/", "dating/delhi/"]
  }),
  city({
    slug: "lucknow", name: "Lucknow", region: "Uttar Pradesh",
    intro: "Lucknow is known for its tehzeeb, its food and its old monuments, and newer Gomti Nagar has wide parks and a riverfront. That makes it an easy city for an unhurried first date.",
    ideas: [
      ["Hazratganj", "the city's best-known shopping street, with cafés and sweet shops; an evening stroll here is a Lucknow tradition"],
      ["Janeshwar Mishra Park", "one of the biggest parks in the city, in Gomti Nagar; good for a long walk and a proper talk"],
      ["Gomti Riverfront", "a walkway along the river, busy in the evening"],
      ["Bara Imambara and the old city", "heritage and history; a daytime visit works well for a second date"],
      ["Aminabad and Chowk", "kebabs, chaat and street food in the old markets"]
    ],
    getting: "The Lucknow Metro runs north to south through Charbagh and Hazratganj. Ride apps are easiest at night; share your trip with a friend.",
    safety: "Old-city lanes are crowded and easy to get lost in: meet first at a well-known landmark, and save the old markets for when you know each other.",
    related: ["dating/delhi/", "dating/noida/"]
  }),
  city({
    slug: "kochi", name: "Kochi", region: "Kerala",
    intro: "Kochi has an old port town at its heart, a busy modern side in Ernakulam and ferries in between. Sea air, cafés and art make first dates here easy to plan.",
    ideas: [
      ["Fort Kochi", "a walk past the Chinese fishing nets and along the beach, with cafés in old colonial buildings"],
      ["Mattancherry", "antique shops, spice warehouses and galleries for an afternoon of looking around"],
      ["Marine Drive, Ernakulam", "a long waterfront walkway, popular at sunset"],
      ["A ferry or Water Metro ride", "a short, cheap trip across the backwaters that gives you something to share"],
      ["Panampilly Nagar cafés", "quieter places to sit and talk"]
    ],
    getting: "The Kochi Metro runs through Ernakulam, and ferries and the Water Metro link the islands. Check the time of the last boat back before an evening in Fort Kochi.",
    safety: "In the monsoon, plan an indoor backup like a café or gallery, and avoid quiet beach stretches after dark.",
    related: ["dating/bengaluru/", "dating/chennai/"]
  }),
  city({
    slug: "nagpur", name: "Nagpur", region: "Maharashtra",
    intro: "Nagpur sits at the centre of India, with lakes, wide roads and a big student population. Evenings by the water are the classic way to meet someone new here.",
    ideas: [
      ["Futala Lake", "the city's favourite evening spot, with a lakeside promenade and street food"],
      ["Ambazari Lake and garden", "a calmer walk by the water"],
      ["Dharampeth", "cafés and restaurants close together; good for a coffee date"],
      ["Sitabuldi market", "busy shopping streets in the centre, easy to find and easy to leave"],
      ["Maharajbagh", "an old garden in the middle of the city for a daytime stroll"]
    ],
    getting: "Nagpur Metro links Sitabuldi with much of the city. Ride apps are easiest late in the evening; share your trip with a friend.",
    safety: "Summers are very hot: plan early-evening meetings, carry water, and keep the first date short.",
    related: ["dating/pune/", "dating/mumbai/"]
  })
];
