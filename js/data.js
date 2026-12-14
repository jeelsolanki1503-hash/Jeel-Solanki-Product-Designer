// All site content lives here, taken from the previous homepage build.
// **double asterisks** mark highlighted phrases (rendered as <strong>).
// Slots marked TODO are placeholders waiting for real content.

export const site = {
  name: "Jeel Solanki",
  year: 2026,
  sunflower: "assets/sunflower.png",
};

// TODO: fill these in before going live. Empty values show a friendly
// "coming soon" toast instead of a dead link.
export const contact = {
  email: "jeel.solanki1503@gmail.com",
  linkedin: "https://www.linkedin.com/in/jeel-solanki-32ba63194",
  // Background music: off until the visitor turns it on. If the file is missing,
  // the music button simply doesn't appear.
  // Track: "Piano Ambient Background Music" by Tunetank, Pixabay Content License
  // https://pixabay.com/music/classical-piano-piano-ambient-background-music-348915/
  music: "assets/music/piano-ambient.mp3",
  // Resume on Google Docs (opens in a new tab). A local path like
  // "assets/....pdf" also works; it is checked before linking.
  resume: "https://docs.google.com/document/d/1Un8FweFv-n-QF7Nobg0p0VISz12mTZprCt5YBpbAAcE/edit?usp=sharing",
};

// One route tree, two renderings: top bar links (md+) and bottom tabs (<md).
export const nav = [
  { id: "top", label: "Home", tab: "Home", icon: "home", inTopbar: false },
  { id: "work", label: "Work", tab: "Work", icon: "work", inTopbar: true },
  { id: "ai", label: "AI", tab: "AI", icon: "sparkle", inTopbar: true, inTabbar: false },
  { id: "about", label: "About", tab: "About", icon: "about", inTopbar: true },
  { id: "experience", label: "Experience", tab: "Career", icon: "career", inTopbar: true },
  { id: "education", label: "Education", tab: "Education", icon: "resume", inTopbar: true, inTabbar: false },
  { id: "skills", label: "Skills", tab: "Skills", icon: "skills", inTopbar: true },
  { id: "contact", label: "Contact", tab: "Contact", icon: "mail", inTopbar: true, inTabbar: false },
];

/* ---- 1. Intro ------------------------------------------------------------ */
export const intro = {
  greet: "Hello there, sunshine!",
  name: "I’m Jeel Solanki.",
  text: "I am a Product designer who transitioned from architecture, **8+ years** in. I started out designing buildings, so I still think in structure and systems before I think in screens. **Product thinking and UX research** are where I do my sharpest work, now with **AI woven into how I research, prototype, and ship.** I’ve put them to use across **fintech, healthcare, and ecommerce** with brands like **Avendus, INAARA, and Shyro.** I like owning the messy early thinking, pulling teams toward a clear direction, and shipping work that actually holds up for real users.",
  reachLabel: "Reach out to me at",
  video: {
    src: "assets/intro/intro.mp4", // original colour, 720x900, 18.6s
    poster: "assets/intro/intro-poster.jpg", // shown until play is pressed
    caption: "Intro video, 20 seconds",
  },
};

export const marquee = ["Product Design", "UX Research", "Figma", "AI Prototyping"];

/* ---- 2. Case studies ------------------------------------------------------ */
export const work = {
  title: "Selected works",
  featured: [
    {
      id: "itr",
      name: "ITR, tax-document handoff",
      title: "Cut tax filing from 9+ logins to one checklist for taxpayers and their CAs",
      tags: ["Vibe-coded prototype", "Fintech", "UX Research", "Product Design", "B2B SaaS", "Dashboard Design", "Mobile App"],
      highlightTag: "Vibe-coded prototype", // shown first, in solid amber
      thumb: "assets/work/itr-poster.webp", // still frame: shows first, and for reduced motion
      video: "assets/work/itr.mp4", // looping clip, plays only while on screen
      alt: "ITR case study preview",
    },
    {
      id: "groww",
      name: "Groww, IPO decision screens",
      title: "Redesigned Groww’s IPO flow for first-time investors to take informed decisions",
      tags: ["Business case study", "Fintech", "UX Research", "Team of 6", "Product Design", "Mobile App", "Investing", "Interaction Design"],
      highlightTag: "Business case study",
      highlightIcon: false, // amber chip without the sparkle
      thumb: "assets/work/groww-mockup.webp",
      alt: "Groww case study preview",
    },
    {
      id: "inaara",
      name: "INAARA, premium skincare",
      title: "Shipped INAARA’s premium skincare store, building trust into the listing page and each product page",
      tags: ["Live project", "Ecommerce", "UX Framework", "UI Design", "Shopify", "Product Page", "D2C", "Responsive Design"],
      highlightTag: "Live project",
      highlightIcon: false, // amber chip without the sparkle
      thumb: "assets/work/inaara.webp",
      alt: "INAARA case study preview",
    },
    {
      id: "apollo",
      name: "Apollo 24|7, medicine ordering",
      title: "Redesigned pharma product ordering on Apollo 24|7 after finding multiple issues",
      tags: ["UX Audit", "Usability Testing", "Healthtech", "UX Research", "UI Redesign", "Mobile App", "Ecommerce", "Dark Patterns"],
      highlightTag: ["UX Audit", "Usability Testing"],
      highlightIcon: false, // amber chips without the sparkle
      thumb: "assets/work/apollo.webp", // still, used in small tiles
      anim: "apollo", // card thumbnail: animated before/after phones (components.js)
      alt: "Apollo 24|7 case study preview",
    },
  ],
  // "What I do with AI": stance, then the three prototypes as open cards
  // (looping preview, copy, links). The full write-up opens in a panel.
  ai: {
    title: "What I do with AI",
    stance:
      "AI sits beside me through every project, **never in place of me**. The **final call** on what’s right for the people using the product is **still mine**.",
    builtTitle: "Built with AI",
    built: [
      {
        name: "ITR",
        tag: "Vibe-coded prototype",
        note: "Research to two live web apps for ITR.",
        links: [
          { label: "Taxpayers flow", href: "https://jeelsolanki1503-hash.github.io/ITR-taxpayers/" },
          { label: "CAs flow", href: "https://jeelsolanki1503-hash.github.io/ITR-CA/" },
        ],
        caseId: "itr", // "View case study" opens the ITR case study
        video: "assets/ai/itr.mp4", // looping preview, plays only while on screen
        thumb: "assets/ai/itr-poster.jpg",
      },
      {
        name: "Fixride",
        tag: "Vibe-coded prototype",
        note: "Two users of the same product, held accountable on the ride back from hubs to the doorstep",
        links: [
          { label: "Riders flow", href: "https://jeelsolanki1503-hash.github.io/Public-hubs-Riders-/#/rider/splash" },
          { label: "Drivers flow", href: "https://jeelsolanki1503-hash.github.io/Public-Hubs/" },
        ],
        video: "assets/ai/fixride.mp4", // Fixride preview: rider and driver apps
        thumb: "assets/ai/fixride-poster.jpg",
      },
      {
        name: "TatkalFair",
        tag: "Vibe-coded prototype",
        note: "Solving the Tatkal booking frustrations by adding a queue",
        links: [{ label: "Try the prototype", href: "https://jeelsolanki1503-hash.github.io/IRCTC-Tatkal/" }],
        video: "assets/ai/tatkalfair.mp4",
        thumb: "assets/ai/tatkalfair-poster.jpg",
      },
    ],
    // Full write-up, opened from the stance
    partner: {
          title: "How I make AI my partner",
          intro:
            "AI sits beside me through every project, **never in place of me**. It’s quick, tireless and great at **widening my thinking**. The **final call** on what’s right for the people using the product is **still mine**.",
          groups: [
            {
              label: "In research",
              points: [
                "Draft and **pressure-test interview guides** and research plans before the first call, so I don’t miss the questions that matter",
                "Sort hours of insights and notes into **themes and patterns**, then **check those themes against the raw quotes** myself",
                "Turn findings into **short readouts** a stakeholder can take in over coffee",
              ],
            },
            {
              label: "In design",
              points: [
                "**Explore many directions** early, then narrow them down using what research told me",
                "Ask it to **argue against my design**, hunting for gaps, unhappy paths and edge cases",
                "Walk through a journey screen by screen and flag **where someone might stall or drop off**",
                "Map and analyze user journeys for potential **friction points**",
              ],
            },
            {
              label: "In product thinking",
              points: [
                "Weigh features against goals and effort, so **scope conversations start from evidence**",
                "Lay out **two or three ways to ship on time**, each with its trade-offs",
                "Keep a **running record of decisions** and the reasons behind them, for when priorities shift mid-project",
                "Align features to **product roadmaps and KPIs**",
                "Explore and annotate **competitive analysis** and see what fits on the basis of the research",
              ],
            },
            {
              label: "In handoff to the dev team",
              points: [
                "List **error states, empty states and odd cases** before developers have to ask",
                "Write **handoff notes** clear enough that engineering can build without a dozen follow-ups",
                "Brainstorm the **complex logical problems** with potential solutions",
              ],
            },
            {
              label: "In checking the work",
              points: [
                "Review screens against **accessibility standards** and fix the biggest problems first",
                "Spot design choices that **quietly push people** where they don’t want to go",
                "Expand **inclusive design** thinking",
              ],
            },
          ],
          closing: [
            {
              title: "“What you say is what you get”",
              text: "I treat every request like **a brief to a new teammate**. The framework I follow: **who it should think like, what it needs to know, what shape I want back, and what it can’t change**. Vague questions get vague answers, so **context does most of the work**.",
            },
            {
              title: "Humans need to make the call, always",
              text: "AI makes good thinking faster, and bad thinking faster too. I **question what it gives me**, **push back** when it’s too agreeable, and make sure every decision can be traced back to **a real user and a real reason**. __The tools got quicker. The judgement didn’t move.__",
            },
          ],
    },
  },
  // The "Other projects" box is off: four case studies, two to a row
  moreTitle: "Other projects",
  more: [],
};
/* ---- 3. Recommendations -------------------------------------------------- */
// Each quote is a list of paragraphs, kept word for word.
export const recommendationsTitle = "In their words";
export const recommendations = [
  {
    id: "darshana",
    name: "Darshana Dhakan",
    role: "Associate Creative Director",
    company: "Ting",
    logo: "assets/people/logos/ting.jpg",
    photo: "assets/people/darshana.jpg",
    quote: [
      "I had the pleasure of working closely with Jeel at Ting, and she consistently impressed me with her dedication and positive attitude. She played a key role in our work on Avendus, bringing fresh ideas and reliable execution to the table. She\u2019s a fantastic team player who makes collaboration effortless, and I wish her all the best in whatever she takes on next.",
    ],
  },
  {
    id: "ishwar",
    name: "Ishwar",
    role: "Media Planning Manager",
    company: "WPP",
    logo: "assets/people/logos/wpp.jpg",
    photo: "assets/people/ishwar.jpg",
    quote: [
      "I had the opportunity to work closely with Jeel on projects where design and marketing went hand in hand, and her contribution made a real difference to our work.",
      "We collaborated on client landing pages that supported our paid advertising and SEO campaigns. While my focus was on driving relevant traffic to these pages, Jeel focused on ensuring that visitors had a seamless experience and could easily navigate their way towards conversion.",
      "What stood out to me was her user-first approach to design. She doesn’t just focus on making a page look good; she takes the time to understand who the audience is, what they’re looking for, and what might prevent them from taking action. From a performance marketing perspective, that understanding is invaluable. After all, driving traffic is only half the job; turning that traffic into meaningful conversions is what really matters.",
      "I also appreciate how she embraces AI as part of her creative process. She uses it to explore ideas, while bringing her own creativity and judgment to the final output.",
      "Beyond her design skills, Jeel is collaborative, approachable, and takes ownership of her work. She’s someone who understands the bigger picture, works well with different teams, and genuinely makes collaboration easier.",
      "I’d happily recommend Jeel and look forward to working with her again.",
    ],
  },
  {
    id: "rukmini",
    name: "Rukmini Tata",
    role: "UI/UX Designer",
    company: "KPMG",
    logo: "assets/people/logos/kpmg.jpg",
    photo: "assets/people/rukmini.jpg",
    quote: [
      "I worked with Jeel across multiple business case studies in our Product Design Launchpad cohort, including projects on marketplace trust and on the ride home from public transport hubs.",
      "She starts with a plan. On every case study she would map out what needed to happen when, with the deliverables and our tight deadlines already factored in, and she consistently did the primary research herself rather than theorising from a desk. For the public hubs project she spent an evening at Mumbai T2 arrivals, and what she brought back shaped the whole direction. Every app picked up from a different floor, people were sending drivers photos because the map pin wasn\u2019t enough, and at one booth she counted 10 to 15 people turned away in 15 minutes for not having the app. Two of the concepts we carried forward rested almost entirely on what she saw.",
      "She is also the person I would hand a prototype to. She is genuinely hands-on in Figma and fast, and she has folded AI into her process in a practical way. On one project she took us from solution to a full end to end prototype in a couple of days. On another she sketched the flow in Figma and then built a functional prototype in Claude Code.",
      "She brings real energy to a team, starting discussions, keeping them moving, and pushing back when something needs countering.",
    ],
  },
  {
    id: "adarsh",
    name: "Adarsh Anchan",
    role: "Lead Associate, Interface Developer",
    company: "Ting",
    logo: "assets/people/logos/ting.jpg",
    photo: "assets/people/adarsh.jpg",
    quote: [
      "I've had the pleasure of knowing and working with Jeel, and one thing that really stands out is her ability to combine creativity with a strong understanding of technology.",
      "She has a great eye for modern UI/UX design, a solid understanding of 3D design implementation, and experience working on mobile applications. What I particularly appreciate is her ability to communicate her design ideas clearly and explain the vision to developers, making collaboration between design and development seamless.",
      "Beyond her technical and creative skills, she's a wonderful team player, soft-spoken, approachable, and always pleasant to work with.",
      "I'd highly recommend her to any team looking for a talented designer who brings both creativity and a collaborative mindset to the table!",
    ],
  },
  {
    id: "akshay",
    name: "Akshay",
    role: "Senior Associate UI/UX Designer",
    company: "Ting",
    logo: "assets/people/logos/ting.jpg",
    photo: "assets/people/akshay.jpg",
    quote: [
      "Every office needs a survival kit. I was lucky, because mine was Jeel.",
      "She was literally the person who made my office life easier to get through. Some people simply show up to work, but Jeel brought an energy with her that was always great to be around. It had a way of making the workplace feel livelier and the workday a little lighter.",
      "But don't let the good vibes fool you into thinking that's the whole package. Her commitment and dedication towards work were just as great. She cared about her work and gave it real effort, while still bringing that positive spirit to the office. That combination is special.",
      "Any team would be lucky to have Jeel. She's the kind of colleague who adds to both the work and the workplace.",
    ],
  },
  {
    id: "ria",
    name: "Ria Rastogi",
    role: "UI/UX Designer",
    company: "NIFT",
    logo: "assets/people/logos/nift.jpg",
    photo: "assets/people/ria.jpg",
    quote: [
      "I worked alongside Jeel in the Mastry PDL program, where we worked together on several projects, and she brought something to each of them that lifted the whole team.",
      "Jeel approaches her work with a positive attitude and a never-give-up spirit. When a project got tough, she didn't get discouraged, she kept exploring, iterating and pushing until the work was right.",
      "That same energy carried into the team. She was always full of hope and enthusiasm, and it rubbed off on everyone around her. She naturally stepped into a leadership role, motivating others, encouraging them to keep going and helping whenever someone was stuck, while her friendly, approachable nature made every project genuinely enjoyable to be part of.",
      "As a designer, she thinks through ideas by sketching, shares them openly in discussions and carries them through into clean, well-considered UI in Figma. She also embraced AI as part of her process, using it to explore ideas faster and test more directions, while keeping her own judgement and creativity at the centre of every decision.",
      "She also gives great critique. Her feedback is always honest but kind, and she takes feedback just as openly, using every review to make her work stronger.",
      "Any team would be lucky to have Jeel. I would happily work with her again and recommend her without hesitation.",
    ],
  },
];
/* ---- 4. About ------------------------------------------------------------ */
export const about = {
  // Your photo, shown on the right. Drop it at this path (4:5 works best).
  photo: { src: "assets/about/me.webp", alt: "Jeel Solanki" },
  // The about copy, word for word, broken into short labelled beats.
  lead: "I\u2019m Jeel Solanki, a product designer with 8 years of experience, and a naturally curious one. I ask a lot of questions and chase the \u201cwhy\u201d behind everything.",
  blocks: [
    {
      label: "The beginning of my design journey",
      text: "I started out as an architect, designing buildings. Then I watched someone use a website I had made and ignore everything I had carefully planned. That was the moment I fell for digital design: **a building can\u2019t tell you when it\u2019s confusing, but a screen can, instantly.**",
    },
    {
      label: "Where I do my best",
      text: "I\u2019m at my best with the **initial problems**, the kind where nobody\u2019s sure where to start. I like sitting in that mess, finding the **real question**, and turning it into a **clear direction** a team can move on with. And when things change mid-project, I stay **quick on my feet**.",
    },
    {
      label: "What I\u2019ve worked on",
      text: "I\u2019ve worked on apps and websites across **finance, healthcare, and ecommerce**, usually taking a problem from the very **start and getting product and engineering** on the same page early.",
    },
    {
      label: "AI as my partner",
      text: "AI **speeds up** how I **build and execute**, but **research and the big calls stay human**. I **take a stand** on what the findings mean, and I don\u2019t commit to a decision without a **solid reason**. __The tools got faster, the judgement behind them didn\u2019t.__",
    },
    {
      label: "Things that make me happy!",
      text: "Outside work, I also **sketch** a lot by hand, it\u2019s where the **UI** really takes shape before it ever reaches Figma. I **read** constantly, which has quietly made me better at telling **a clear story**, something every **team and every product** needs.",
    },
  ],
  closing: "If you\u2019re building something ambitious and want someone to lead the thinking and keep everyone moving, __let\u2019s talk!__",
  galleryTitle: "The person I __am__, what I __do__, what I __love__!",
  galleryLabel: "My sketches and reading",
  // All 30 photos, shuffled so sketches, travel, home and portraits mix.
  // The first 15 drift in the top row, the rest in the bottom row.
  // w x h is each photo's real pixel size, so it shows in its own shape.
  gallery: [
    { src: "assets/about/shelf.jpg", w: 900, h: 675, alt: "Bookshelf with crochet sunflowers and lucky bamboo" },
    { src: "assets/about/beach.jpg", w: 853, h: 1280, alt: "Jeel in a white dress, standing in shallow water at sunset" },
    { src: "assets/about/cliff-lake.jpg", w: 960, h: 1280, alt: "Limestone cliff rising out of a blue lake" },
    { src: "assets/about/flowers.jpg", w: 336, h: 466, alt: "Ink drawing of camellias and leaves" },
    { src: "assets/about/living-room.jpg", w: 960, h: 1280, alt: "Sunlit living room with an orange sofa and sheer curtains" },
    { src: "assets/about/wave-building.jpg", w: 900, h: 1600, alt: "Black and white tower with wave-shaped balconies" },
    { src: "assets/about/hammock.jpg", w: 1600, h: 900, alt: "Hammock on a balcony overlooking misty hills" },
    { src: "assets/about/green-door.jpg", w: 832, h: 1040, alt: "Jeel smiling in front of a green door framed by climbing plants" },
    { src: "assets/about/sapiens.jpg", w: 675, h: 900, alt: "Sapiens open in hand" },
    { src: "assets/about/temple.jpg", w: 960, h: 1280, alt: "Red and gold temple roof framed by trees" },
    { src: "assets/about/sunlit-wall.jpg", w: 960, h: 1280, alt: "Afternoon light across a panelled wall beside a leafy plant" },
    { src: "assets/about/face.jpg", w: 392, h: 570, alt: "Pen sketch of a face" },
    { src: "assets/about/gallery-wall.jpg", w: 900, h: 1600, alt: "Five framed artworks hung in a column at a gallery" },
    { src: "assets/about/design-book.jpg", w: 900, h: 616, alt: "Design principles book open on a page about the unusual" },
    { src: "assets/about/sunrays.jpg", w: 960, h: 1280, alt: "Sun rays breaking through clouds at sunset" },
    { src: "assets/about/cat.jpg", w: 392, h: 570, alt: "Pen sketch of a cat saying hey you" },
    { src: "assets/about/tree-path.jpg", w: 832, h: 1040, alt: "Jeel twirling in white on a tree-lined path" },
    { src: "assets/about/hotel-facade.jpg", w: 1010, h: 1262, alt: "Stepped stone hotel facade against a blue sky" },
    { src: "assets/about/signpost.jpg", w: 900, h: 1600, alt: "Black and white signpost beside carved stone columns" },
    { src: "assets/about/tv-shelves.jpg", w: 960, h: 1280, alt: "Suspended black shelves holding small keepsakes beside a TV wall" },
    { src: "assets/about/fish.jpg", w: 336, h: 466, alt: "Ink drawing of angelfish in coral" },
    { src: "assets/about/snow-peaks.jpg", w: 900, h: 1600, alt: "Snow covered mountain ridges under a clear sky" },
    { src: "assets/about/bare-trees.jpg", w: 832, h: 1040, alt: "Jeel in an orange top looking up at bare winter trees" },
    { src: "assets/about/sunset.jpg", w: 720, h: 900, alt: "Reading a book against a sunset sky" },
    { src: "assets/about/embroidery.jpg", w: 900, h: 1600, alt: "Close-up of white beaded embroidery on gold fabric" },
    { src: "assets/about/waterfall.jpg", w: 960, h: 1280, alt: "Waterfall in green misty hills" },
    { src: "assets/about/pink-blossoms.jpg", w: 780, h: 1040, alt: "Jeel laughing beside a large pink blossom arrangement" },
    { src: "assets/about/door.jpg", w: 336, h: 466, alt: "Ink drawing of an old wooden door with blossoms" },
    { src: "assets/about/old-house.jpg", w: 900, h: 1600, alt: "Corner building with carved wooden bay windows" },
    { src: "assets/about/ski-lodge.jpg", w: 900, h: 1600, alt: "Curved timber building below snowy ski slopes" },
  ],
};

/* ---- 5. Experience -------------------------------------------------------- */
export const experience = [
  {
    id: "tingworks",
    role: "Senior Visualiser",
    where: "Tingworks LLP \u00b7 Mumbai",
    when: "Dec 2024 to Oct 2026",
    points: [
      "Designed **25+ products** end to end across **7 industries**, from wireframe to shipped, QC'd build.",
      "Built and ran the team\u2019s internal **design system** (components, variables, tokens), cutting design-to-dev handoff and keeping UI consistent across clients.",
      "Set **art direction**, led client & stakeholder calls, and partnered across **6+ teams** (strategy, branding, UX, development, marketing) to ship accessible (**WCAG**), production-ready work.",
      "**Simpli Organics** (organic oils): built the launch site from scratch; with only 4 products, led **information architecture and visual storytelling** for a minimal, premium website.",
      "**Avendus** (financial services): revamped **data-heavy** sections, turning dense financial data and insights into clear, **scannable visuals**.",
      "**Inaara** (premium skincare): designed the product page to **build trust** in a high-priced buy, using **ingredient storytelling** to justify the price and move users to purchase.",
    ],
    clientsLabel: "Selected clients:",
    clients: "Avendus, Shyro, Nutra Dynamics, INAARA, Supradyn, Simpli Organics, Sunpure, Day Distributors (UK), Aurora, Mark8IQ, ECCU.",
  },
  {
    id: "neel",
    role: "Lead Graphic (UI/UX) Designer",
    where: "Neel Networks \u00b7 Mumbai",
    when: "Dec 2022 to Nov 2024",
    points: [
      "Led UI/UX across web projects; a Summer-Offer landing-page redesign **lifted user engagement 60%**.",
      "Built **100+ reusable components** and prototypes; ran **user research** and **usability testing** to WCAG standards.",
    ],
  },
  // Earlier architecture roles: shown as simple rows, no details to expand
  {
    id: "khushalani",
    role: "Architect",
    where: "Khushalani Associates \u00b7 Mumbai",
    when: "Jan 2020 to Dec 2022",
  },
  {
    id: "made-in-mumbai",
    role: "Architectural Intern",
    where: "MAD(E) IN MUMBAI architects \u00b7 Mumbai",
    when: "Nov 2017 to Apr 2018",
  },
  {
    id: "jdap",
    role: "Architectural Intern",
    where: "JDAP Design - Architecture - Planning \u00b7 Mumbai",
    when: "Apr 2016 to May 2016",
  },
];

// First row of the timeline, above the roles
export const alongside = {
  role: "Mentor",
  text: "Currently mentoring a **team of 11** in **Product Design Launchpad (PDL) Cohort 7** at Mastry.",
};

/* ---- Education ------------------------------------------------------------ */
// Add a year to meta if you want one shown; empty fields stay hidden.
export const education = [
  {
    id: "pdl",
    mono: "PDL",
    title: "Product Design Launchpad",
    sub: "Mastry",
    meta: "July 2026 to Oct 2026",
    feature: true,
    intro: "Selected, research-led case studies",
    points: [
      "**ITR, tax-document handoff** __\u00b7 Solo \u00b7 research to vibe-coded prototype:__ Fixed a taxpayer and CA handoff spread across 9+ logins, from 24 interviews to **two live web apps.**",
      "**Groww, IPO decision screens** __\u00b7 Team of 6 \u00b7 fintech UX research:__ Brought risk, financials and fund use from a **400-page RHP right to the point of apply.**",
      "**Apollo 24|7, medicine ordering** __\u00b7 Solo \u00b7 UX audit + usability testing:__ Audited **8 screens**, tested with **4 users**, found **43 issues** and redesigned **11 screens**, flagging dark patterns.",
      "**Public Hubs, shared airport rides** __\u00b7 Team of 6 \u00b7 discovery research + vibe-coded prototype:__ Turned \"will strangers share a cab?\" into a trust problem, through 12 interviews and a Mumbai **T2 field visit**.",
      "**Rapid business case studies** \u00b7 Solved a live **OLX** problem for **CPO Jasjit Singh**, plus quick sprints on Urban Company, YouTube and IRCTC.",
    ],
  },
  { id: "barch", mono: "B.Arch", title: "Bachelor of Architecture", sub: "Kamla Raheja Vidyanidhi Institute for Architecture and Environmental Studies (KRVIA)", meta: "" },
  { id: "hsc", mono: "HSC", title: "Higher Secondary Certificate", sub: "Narsee Monjee College of Commerce and Economics", meta: "" },
];

/* ---- 6. Skills and tools -------------------------------------------------- */
export const skills = {
  title: "Things I do best",
  core: {
    label: "Core skills",
    groups: [
      { name: "Product & Interaction", items: ["Product Design", "UX Design", "UI Design", "Interaction Design", "Responsive / Mobile-First"] },
      { name: "Research & Testing", items: ["User Research (interviews, surveys, desk research)", "Usability Testing", "Heuristic / UX Audit", "Personas & Journey Mapping"] },
      { name: "Structure & Systems", items: ["Information Architecture", "Wireframing & Prototyping", "Design Systems & Tokens"] },
      { name: "Standards & Ethics", items: ["Accessibility (WCAG)", "Ethical / Anti-dark-pattern Design"] },
      { name: "AI & Delivery", items: ["Vibe Coding", "AI Prototyping", "AI Workflows"] },
      { name: "Collaboration", items: ["Developer Handoff", "Stakeholder Management"] },
    ],
  },
  tools: {
    label: "AI toolkit and tools",
    groups: [
      { name: "Design", items: ["Figma", "Adobe XD", "Photoshop", "Illustrator", "InDesign", "After Effects"] },
      { name: "Research", items: ["Claude", "Perplexity", "GPT"] },
      { name: "Visuals & Motion", items: ["Gemini", "Midjourney", "Higgsfield", "Figma Make"] },
      { name: "Vibe Coding", items: ["Codex", "Claude Code"] },
    ],
  },
};

/* ---- Closing CTA ---------------------------------------------------------- */
export const cta = {
  title: ["Got a problem worth solving?", "Let’s connect."],
};
