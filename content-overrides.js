// Per-post card overrides — THE ONE SOURCE (2026-09-17). This file is
// hand-edited and committed; there is no spreadsheet, CSV or generator
// behind it any more (make-overrides.js and content-overrides-rich.js
// were retired and their contents folded in here). To change a post's
// kicker, byline, preview or crop: edit the entry below and rebuild.
//
// Keyed by the post's URL slug — the part after /p/ in its address
// (…/p/luddite-club -> 'luddite-club'). An override follows its post
// everywhere it appears (hero, row cards, list pages, archive) and beats
// whatever the feed provides. Every field is optional:
//   kicker  — courier header above the title (also the archive's Tag,
//             and the topic the kicker filters the ledger by)
//   title   — the card headline
//   dek     — subheading under the title (Substack's subtitle)
//   author  — byline in the meta line, shown uppercase (the post's author
//             field; a postscript's card shows its dek's subject instead —
//             see byline)
//   byline  — the name the card shows where it must differ from both the
//             author field and the dek's subject as written ("14-year-old
//             Eli Goldfine on …" → byline: 'Eli Goldfine'); set psName
//             with it so the postscript index reads the same
//   date    — meta-line date text, e.g. 'Jun 30' (the like count stays automatic)
//   preview — paragraph preview (string, or array for the hero's multiple paragraphs)
//   focal   — CSS object-position for the cover crop, e.g. 'center 20%'
//   head    — [x, y], where the sitter's head is centred in the cover, as
//             fractions of its width and height; a postscript's frame is
//             cropped (and zoomed if need be) to put it in the middle
//             (see headCrop in build.js). `focal` wins if both are set.
//   zoom    — with `head`: the postscript's zoom, overriding the one that
//             centres the head; under 1 stands the drawing back from the
//             frame's edges to give the head air, on
//   mat     — the colour of the frame's ground round a zoomed-out drawing
//   boxZoom — a big card's picture at rest zoomed in its box: its height
//             over the box's (1.24 = 124%), to crop a scan's paper edges
//   boxPos  — with boxZoom: where the picture stands in the box, as a
//             CSS background-position, e.g. '50% 52.5%'

module.exports = {
  'how-should-a-brown-woman-writer-be': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'Identity Arts',
  },
  'good-game-well-played': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'Legends of League',
  },
  'coxon-day': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'Doomer Paradise',
  },
  'big-time-college-football': {
    // ("Use 'Sporting Memories' for kicker of College football post", 2026-12-02)
    kicker: 'Field of Dreams',
  },
  // (the paper above and below the drawing cropped out of the frame —
  // "Zoom to remove white border from most recent post", 2026-10-28: the
  // drawing stands from 5.5% to 93.6% of the scan's height; 1.18 at 47%
  // clears both edges by ~2% of the box)
  'city-of-magnificent-intentions': {
    // ("Use 'Train the Swamp' as the kicker for The City of Magnificent intentions", 2026-10-28)
    kicker: 'Running Up That Hill',
    boxZoom: 1.18,
    boxPos: '50% 47%',
  },
  // (the paper above and below the drawing cropped out of the frame —
  // "Zoom in on the george mcnally so the top and bottom borders aren't
  // visible in the frame", 2026-10-14: the drawing stands from rows 80
  // to 830 of the scan's 912)
  'mcnally-the-younger': {
    kicker: 'Food', // (the contras' kickers the form reviewed — "Add kickers to contras", 2026-12-14)
    boxZoom: 1.24,
    boxPos: '50% 49%',
  },
  // (the paper round the drawing cropped out of the frame, as McNally's —
  // "Remove outline from most recent post, like the george mcnally",
  // 2026-11-04: the drawing stands from rows 34 to 564 of the scan's 608)
  'the-puri-teens': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'The Virgin Generation',
    // (THE over PURI-TEENS, the hyphenated word kept whole on its own line — "I want the puriteens to be The/Puri-Teens", 2026-12-13)
    title: 'The\nPuri-Teens',
    boxZoom: 1.16,
    boxPos: '50% 44%',
  },
  // (and the wall above and the paper below its drawing, "Same with samba
  // coutu", 2026-11-04: rows 38 to 548 of the scan's 594)
  'depleted-shells': {
    kicker: 'Art', // (the contras' kickers the form reviewed — "Add kickers to contras", 2026-12-14)
    boxZoom: 1.17,
    boxPos: '50% 46%',
  },
  // (The Latest's kickers, 2026-10-04, at the user's word: "Set top 6
  // kickers to 'Bay Area Seduction Camp', 'Who's Still Masking?', 'AI
  // Middle School' ... I like the current MrBeast 'Becoming a Journalist'
  // 'The Law School Elite'")
  'safe-at-slutcon': {
    kicker: 'Flirt Camp',
  },
  'long-covid': {
    kicker: 'The Permanent Pandemic',
    // (the paper above and below the drawing cropped out of the frame, as
    // McNally's — "Do the same with Long Covid", 2026-10-14: the drawing
    // stands from rows 58 to 830 of the scan's 898)
    boxZoom: 1.19,
    boxPos: '50% 46%',
  },
  'high-school-or-claude': {
    kicker: '8th Grade Inference',
    // the dek reads "Postscript No. 24 | 14-year-old Eli Goldfine on
    // self-educating through AI"; the card says the name alone
    byline: 'Eli Goldfine',
    psName: 'Eli Goldfine',
  },
  'manifest-man': {
    kicker: 'Market Makers',
  },
  'change-my-mind': {
    kicker: 'Political Betrayal',
    head: [0.47, 0.43],
    zoom: 1,
    author: 'Shabbos Kestenbaum',
  },
  'behaving-badly': {
    kicker: 'Movies',
    author: 'Theodore Gary',
  },
  'the-commodification-of-freya-india': {
    kicker: 'Girlhood',
    head: [0.49, 0.42],
    author: 'Freya India',
    preview: [
      'Maybe you have heard of Freya India. She is a frequent guest on podcasts hosted by middle-aged men, her interviews are clipped into Reels and TikToks and reposted all over the internet, and she has over 54,000 subscribers on Substack.',
      'India paints a dystopian, conservative picture of the gen z woman, psychologically damaged by social media, porn, godlessness, decadence, and divorce. India, investigating the source of her own problems, applies her critique to the culture at large. Girls in general, she contends, feel like India once did — lonely, insecure, and scared.',
      'India, hailing from Essex, England, is only 26. She’s a contributing writer at The Free Press and a contributing “Gen Z voice” for Jonathan Haidt’s After Babel. Now she’s written a mass-market book aptly titled Girls: The Commodification of Everything.',
      'Fellow mass cultural critics have been quick to anoint her.',
    ],
  },
  'luddite-club': {
    kicker: 'To Phone or Not?',
    author: 'Madeline Posner',
  },
  'changing-of-the-guard': {
    kicker: 'Who Is The New Critic?',
    author: 'The New Critic',
  },
  'you-seem-pretty-tame-for-a-girl-in': {
    kicker: 'Music',
    author: 'Tessa Augsberger',
  },
  'the-blackpill': {
    kicker: 'Internet Terrorists',
    author: 'Jacob Zucker',
  },
  'terms-of-service': {
    kicker: 'Movies',
    author: 'Nadav Asal',
  },
  'snug-as-a-gun': {
    kicker: 'Books',
    author: 'Max Parness',
  },
  'ugly-fleshy-flap': {
    kicker: 'Music',
    author: 'Rufus Knuppel',
  },
  'now-the-story-please': {
    kicker: 'Theater',
    author: 'Isabel Mehta',
  },
  'young-mann-in-a-hurry': {
    kicker: 'Books',
    author: 'Elan Kluger',
  },
  'contra': {
    kicker: 'The New Critic’s Criticism',
    author: 'The New Critic',
  },
  'last-girl-at-the-beginning-of-history': {
    kicker: 'New Right Whisperer',
    author: 'Mana Afsari',
    head: [0.55, 0.49],
  },
  'what-was-college-for-3ce': {
    kicker: 'Dark Academia',
    author: 'Benjamin Samuels',
  },
  'voluntary-oasis': {
    kicker: 'Ranch University',
    author: 'Declan Rexer',
    head: [0.60, 0.45],
  },
  'american-berserk': {
    kicker: 'An Englishman Goes South',
    author: 'Samuel Rigg',
  },
  'not-new-york': {
    kicker: 'Postgraduate Exodus',
    author: 'Declan Rexer',
  },
  'worse-than-you-think': {
    kicker: 'Rational Actor',
    author: 'Clare Ashcraft',
  },
  'collegiate-value': {
    kicker: 'What is College Worth?',
    author: 'Clare Ashcraft',
  },
  'the-girls-who-watch-girls': {
    kicker: 'Girlfriends',
    author: 'Sarah Miller',
  },
  'bridge-over-troubled-water': {
    kicker: 'Adventures in Education',
    author: 'Owen Yingling',
  },
  'https://asteriskmag.substack.com/cp/197596620': {
    kicker: 'The Risk-Geist',
    author: 'The New Critic',
  },
  'what-was-college-for': {
    kicker: 'TNC Essay Contest',
    author: 'The New Critic',
  },
  'the-great-zombification': {
    kicker: 'AI University',
    author: 'Owen Yingling',
  },
  'pathological-nostalgia': {
    kicker: 'What is Too Much Camp?',
    author: 'Aitan Avgar, Milo Tasman',
  },
  'notes-on-camp': {
    kicker: 'Camp Kibbutz',
    author: 'Elan Kluger',
  },
  'pee-1': {
    kicker: 'Alternative Space',
    author: 'Ryan Merrifield',
  },
  'curtis-yarvin-jr': {
    kicker: 'Right Rationalism',
    author: 'Steven Miller',
  },
  'commute-cursed-by-god': {
    kicker: 'Driving Mad',
    author: 'James Milstead',
  },
  'couch-burning-season': {
    kicker: 'March Madness',
    author: 'Theodore Gary',
  },
  'veritas': {
    kicker: 'Harvard Humanties',
    author: 'Isabel Mehta',
  },
  'beauty-the-last-taboo': {
    kicker: 'Evil and Sublimity',
    author: 'Isabel Mehta',
  },
  'monitoring-the-monitoring': {
    kicker: 'Prediction Market Pub',
    author: 'Will Diana',
  },
  'the-new-critic-secession': {
    kicker: 'A New Critic Manifesto',
    author: 'The New Critic',
  },
  'showing-your-work': {
    kicker: 'How to Think',
    author: 'Josie Barboriak',
  },
  'good-reading-good-thinking-good-writing': {
    kicker: 'Literary Sociology',
    author: 'Josie Barboriak',
  },
  'naked-journalism': {
    kicker: 'The Journalist and the Student Murderer',
    author: 'Charlotte Hampton, Sarah Miller',
  },
  'chasing-the-story': {
    kicker: 'Reporter’s Notebook',
    author: 'Sarah Miller',
  },
  'ps-the-new-new-critic': {
    kicker: 'Introducing Our Assistant Editors',
    author: 'The New Critic',
  },
  'the-manifesto-is-dead-the-manifesto': {
    kicker: 'The Literary Imperative',
    author: 'Cathy Li',
  },
  'the-manifesto-with-no-name': {
    kicker: 'Revolution at University',
    author: 'Ramsey Alsheikh',
  },
  'freak-show': {
    kicker: 'Streaming Hazard',
    author: 'Theodore Gary',
  },
  'holy-fool': {
    kicker: 'Violence and Sincerity',
    author: 'Theodore Gary',
  },
  'experience-is-psychosis': {
    kicker: 'Covid Freshmen',
    author: 'Will Diana',
  },
  'strangle-your-idols': {
    kicker: 'Creative Writing',
    author: 'Will Diana',
  },
  'pdoom': {
    kicker: 'Quantify Everything',
    author: 'Rufus Knuppel',
  },
  'a-cruel-joke-is-still-a-joke': {
    kicker: 'Collegiate Blues',
    author: 'Nadav Asal',
  },
  'imagematic-life': {
    kicker: 'Keeping Track of Self',
    author: 'Grace Caplan',
  },
  'what-troubled-you-in-2025': {
    kicker: 'Annual Preoccupations',
    author: 'The New Critic',
  },
  'the-crazy-train': {
    kicker: 'How Effective is Altruism?',
    author: 'Matthew Adelstein, Noah Birnbaum, Amos Wollen',
  },
  'end-times': {
    kicker: 'Theater Training',
    author: 'Zayd Vlach',
  },
  'finding-a-scene-among-the-corporate': {
    kicker: 'Absinthe and Yuppies',
    author: 'Will Diana',
  },
  'in-defense-of-the-personal-essay': {
    kicker: 'Vulnerable Arguments',
    author: 'Everett Yum',
  },
  'great-and-wonderful-days': {
    kicker: 'Christians and Lies',
    author: 'Daniel Sandoval',
  },
  'becoming-shrimp-pilled': {
    kicker: 'Veganism Ultra',
    author: 'Bentham\'s Bulldog',
  },
  'some-absolutely-original-thing': {
    kicker: 'Literary Invention',
    author: 'Sagar Castleman',
  },
  'beyond-pain-an-interview-with-the': {
    kicker: 'Riding to the Limit',
    author: 'Elan Kluger',
  },
  'blue-guys': {
    kicker: 'Drunk on College',
    author: 'Theodore Gary',
  },
  'plaster-books-in-a-concrete-prison': {
    kicker: 'The Stacks',
    author: 'Jonas Rosenthal',
  },
  'against-the-confessional-essay': {
    kicker: 'Intimate Arguments',
    author: 'Owen Yingling',
  },
  'in-the-beak-of-the-heron': {
    kicker: 'Exonerating Loneliness',
    author: 'Will Diana',
  },
  'nietzsche-in-friendship': {
    kicker: 'Good Friend/Bad Friend',
    author: 'Josie Barboriak',
  },
  'all-of-russells-men': {
    kicker: 'Christian Conservative Pow-Wow',
    author: 'Elan Kluger',
  },
  'the-lesson-of-charlie-kirk': {
    kicker: 'The Kirk Assassination',
    author: 'John Coleman',
  },
  'the-vagueness-of-her-discontent': {
    kicker: 'High School English',
    author: 'Isabel Mehta',
  },
  'learning-the-machine-an-interview': {
    kicker: 'Artificial Interns',
    author: 'Tessa Augsberger',
  },
  'we-ate-the-gods': {
    kicker: 'Divine Hunger',
    author: 'Toni Burns',
  },
  'living-well': {
    kicker: 'Wellness Complex',
    author: 'Arden Yum',
  },
  'the-loss-of-reciprocity': {
    kicker: 'Self-Sufficient Together',
    author: 'Clare Ashcraft',
  },
  'the-college-combinator-an-interview': {
    kicker: 'How to Prepare for Silicon Valley?',
    author: 'Elan Kluger',
  },
  'those-halcyon-days': {
    kicker: 'Traumatic Nostalgia',
    author: 'Dylan Partner',
  },
  'the-youth': {
    kicker: 'Back to Pre-School',
    author: 'Benjamin Samuels',
  },
  'the-disappearing-act': {
    kicker: 'Dreaming Deluxe',
    author: 'Milla Ben-Ezra',
  },
  'in-need-of-daydreams': {
    kicker: 'Procrastinating Thinking',
    author: 'Tessa Augsberger',
  },
  'the-attention-seekers': {
    kicker: 'Attention Activism',
    author: 'George Porteous',
  },
  'true-impressions-of-our-education-e56': {
    kicker: 'Education as Friendship',
    author: 'Rufus Knuppel',
  },
  'true-impressions-of-our-education': {
    kicker: 'Education as Religion',
    author: 'Elan Kluger',
  },
  'from-my-perch-in-the-sandhills': {
    kicker: 'Nebraskan Gothic',
    author: 'Brendilou Armstrong',
  },
  'the-abbey-in-kalamazoo': {
    kicker: 'The Smell of Caged Men',
    author: 'Benjamin Samuels',
  },
  'from-the-mouth-of-the-flytrap': {
    kicker: 'Sex Education',
    author: 'Eva Murillo',
  },
  'two-state-friendship': {
    kicker: 'Israel-Palestine Relations',
    author: 'Ramsey Alsheikh',
  },
  'pulling-the-veil-from-the-void': {
    kicker: 'Phonelessness',
    author: 'Rufus Knuppel',
  },
  'the-striver-class': {
    kicker: 'Lawyer Up',
  },
  'mrbeast-slop-auteur': {
    kicker: 'The Art of YouTube',
  },
  'present-at-the-creation': {
    kicker: 'Monitoring the Situation',
    head: [0.485, 0.385],
    zoom: 1.05,
  },
  'jasmine-suns-project-of-self-transformation': {
    kicker: 'Founder Mindset',
    // (her name, not the dek's "The tech reporter" — "have the tech reporter say Jasmine Sun on the homepage", 2026-10-24)
    psName: 'Jasmine Sun',
    byline: 'Jasmine Sun',
    head: [0.38, 0.44],
    zoom: 1,
  },
  'a-garish-smile': {
    kicker: 'Music', // ("Add kickers to contras", 2026-12-14: PEACE + WAR, Bassvictim's album)
  },
  'the-doctor-of-girlhood': {
    kicker: 'Books',
  },
  'the-unstageable': {
    kicker: 'Theater',
  },
  'the-new-statesman': {
    kicker: 'Stylish Literature',
    head: [0.53, 0.50],
  },
};
