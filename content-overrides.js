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
//   dekAsIs — the dek exactly as the cards print it, set after the postscript
//             dek parser (which keeps the issue number and the subject's
//             name from the feed's dek and rewrites the rest as "On …")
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
  'portrait-of-a-hunger-striker': {
    // (the new post's kicker — "The Politics of Technology", 2027-01-01)
    kicker: 'The Politics of Technology',
  },
  'how-tech-blogs-took-over-the-world': {
    // (the new post's kicker — "Should go under Technology & Letters", 2026-12-22)
    kicker: 'Technology & Letters',
  },
  'theo-bakers-ruling-class': {
    // (the new contra's kicker — "Letters & Technology should be kicker", 2026-12-18)
    kicker: 'Letters & Technology',
  },
  'is-gen-z-afraid-of-risk-or-just-more': {
    // (a category from the kickers doc — "Update kickers", 2026-12-18)
    kicker: 'Editors’ Notes',
  },
  'how-should-a-brown-woman-writer-be': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'Arts & Letters',
  },
  'good-game-well-played': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'Sports on the Internet',
  },
  'coxon-day': {
    // ("updated some of the kickers" in the shared kickers doc, 2026-12-16)
    kicker: 'The Culture of AI',
  },
  'big-time-college-football': {
    // ("Use 'Sporting Memories' for kicker of College football post", 2026-12-02)
    kicker: 'The Culture of Sports',
  },
  // (the paper above and below the drawing cropped out of the frame —
  // "Zoom to remove white border from most recent post", 2026-10-28: the
  // drawing stands from 5.5% to 93.6% of the scan's height; 1.18 at 47%
  // clears both edges by ~2% of the box)
  'city-of-magnificent-intentions': {
    // ("Use 'Train the Swamp' as the kicker for The City of Magnificent intentions", 2026-10-28)
    kicker: 'Politics & Americana',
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
    kicker: 'The Culture of Sex',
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
    kicker: 'The Culture of Sex',
  },
  'long-covid': {
    kicker: 'The Politics of Health',
    // (the paper above and below the drawing cropped out of the frame, as
    // McNally's — "Do the same with Long Covid", 2026-10-14: the drawing
    // stands from rows 58 to 830 of the scan's 898)
    boxZoom: 1.19,
    boxPos: '50% 46%',
  },
  'high-school-or-claude': {
    kicker: 'The School of AI',
    // the dek reads "Postscript No. 24 | 14-year-old Eli Goldfine on
    // self-educating through AI"; the card says the name alone
    byline: 'Eli Goldfine',
    psName: 'Eli Goldfine',
    // ("Just The 14-year-old on", 2026-12-18)
    dekAsIs: 'The 14-year-old on self-educating through AI',
  },
  'manifest-man': {
    kicker: 'The Culture of Technology',
  },
  'change-my-mind': {
    kicker: 'Politics & Culture',
    head: [0.47, 0.43],
    zoom: 1,
    author: 'Shabbos Kestenbaum',
  },
  'behaving-badly': {
    kicker: 'Movies',
    author: 'Theodore Gary',
  },
  'the-commodification-of-freya-india': {
    kicker: 'Culture & Letters',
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
    kicker: 'The Culture of Technology',
    author: 'Madeline Posner',
  },
  'changing-of-the-guard': {
    kicker: 'Editors’ Notes',
    author: 'The New Critic',
  },
  'you-seem-pretty-tame-for-a-girl-in': {
    kicker: 'Music',
    author: 'Tessa Augsberger',
  },
  'the-blackpill': {
    kicker: 'The Culture of the Internet',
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
    kicker: 'Editors’ Notes',
    author: 'The New Critic',
  },
  'last-girl-at-the-beginning-of-history': {
    kicker: 'Politics & Letters',
    author: 'Mana Afsari',
    head: [0.55, 0.49],
  },
  'what-was-college-for-3ce': {
    kicker: 'School',
    author: 'Benjamin Samuels',
  },
  'voluntary-oasis': {
    kicker: 'School',
    author: 'Declan Rexer',
    head: [0.60, 0.45],
  },
  'american-berserk': {
    kicker: 'Americana',
    author: 'Samuel Rigg',
  },
  'not-new-york': {
    kicker: 'School',
    author: 'Declan Rexer',
  },
  'worse-than-you-think': {
    kicker: 'School & Letters',
    author: 'Clare Ashcraft',
  },
  'collegiate-value': {
    kicker: 'School',
    author: 'Clare Ashcraft',
  },
  'the-girls-who-watch-girls': {
    kicker: 'Arts & Culture',
    author: 'Sarah Miller',
  },
  'bridge-over-troubled-water': {
    kicker: 'School & Letters',
    author: 'Owen Yingling',
  },
  'https://asteriskmag.substack.com/cp/197596620': {
    kicker: 'The Risk-Geist',
    author: 'The New Critic',
  },
  'what-was-college-for': {
    kicker: 'Editors’ Notes',
    author: 'The New Critic',
  },
  'the-great-zombification': {
    kicker: 'AI & School',
    author: 'Owen Yingling',
  },
  'pathological-nostalgia': {
    kicker: 'The Culture of Religion',
    author: 'Aitan Avgar, Milo Tasman',
  },
  'notes-on-camp': {
    kicker: 'The Politics of Religion',
    author: 'Elan Kluger',
  },
  'pee-1': {
    kicker: 'Americana',
    author: 'Ryan Merrifield',
  },
  'curtis-yarvin-jr': {
    kicker: 'The Politics of Technology',
    author: 'Steven Miller',
  },
  'commute-cursed-by-god': {
    kicker: 'Americana',
    author: 'James Milstead',
  },
  'couch-burning-season': {
    kicker: 'School & Americana',
    author: 'Theodore Gary',
  },
  'veritas': {
    kicker: 'School & Letters',
    author: 'Isabel Mehta',
  },
  'beauty-the-last-taboo': {
    kicker: 'Arts & Letters',
    author: 'Isabel Mehta',
  },
  'monitoring-the-monitoring': {
    kicker: 'The Culture of Technology',
    author: 'Will Diana',
  },
  'the-new-critic-secession': {
    kicker: 'Editors’ Notes',
    author: 'The New Critic',
  },
  'showing-your-work': {
    kicker: 'School & Letters',
    author: 'Josie Barboriak',
  },
  'good-reading-good-thinking-good-writing': {
    kicker: 'School & Letters',
    author: 'Josie Barboriak',
  },
  'naked-journalism': {
    kicker: 'School & Letters',
    author: 'Charlotte Hampton, Sarah Miller',
  },
  'chasing-the-story': {
    kicker: 'The Politics of School',
    author: 'Sarah Miller',
  },
  'ps-the-new-new-critic': {
    kicker: 'Editors’ Notes',
    author: 'The New Critic',
  },
  'the-manifesto-is-dead-the-manifesto': {
    kicker: 'The Politics of Letters',
    author: 'Cathy Li',
  },
  'the-manifesto-with-no-name': {
    kicker: 'The Politics of School',
    author: 'Ramsey Alsheikh',
  },
  'freak-show': {
    kicker: 'The Culture of the Internet',
    author: 'Theodore Gary',
  },
  'holy-fool': {
    kicker: 'The Culture of the Internet',
    author: 'Theodore Gary',
  },
  'experience-is-psychosis': {
    kicker: 'School & Americana',
    author: 'Will Diana',
  },
  'strangle-your-idols': {
    kicker: 'Letters & Americana',
    author: 'Will Diana',
  },
  'pdoom': {
    // ("p(doom) Ideas & Technology", 2026-12-18)
    kicker: 'The Culture of Technology',
    author: 'Rufus Knuppel',
  },
  'a-cruel-joke-is-still-a-joke': {
    kicker: 'School',
    author: 'Nadav Asal',
  },
  'imagematic-life': {
    kicker: 'The Letters of Americana',
    author: 'Grace Caplan',
  },
  'what-troubled-you-in-2025': {
    kicker: 'Editors’ Notes',
    author: 'The New Critic',
  },
  'the-crazy-train': {
    kicker: 'The Culture of AI',
    author: 'Matthew Adelstein, Noah Birnbaum, Amos Wollen',
  },
  'end-times': {
    kicker: 'The Culture of Arts',
    author: 'Zayd Vlach',
  },
  'finding-a-scene-among-the-corporate': {
    kicker: 'The Culture of the Arts',
    author: 'Will Diana',
  },
  'in-defense-of-the-personal-essay': {
    kicker: 'Arts & Letters',
    author: 'Everett Yum',
  },
  'great-and-wonderful-days': {
    kicker: 'The Culture of Religion',
    author: 'Daniel Sandoval',
  },
  'becoming-shrimp-pilled': {
    kicker: 'The Culture of Technology',
    author: 'Bentham\'s Bulldog',
  },
  'some-absolutely-original-thing': {
    kicker: 'Arts & Letters',
    author: 'Sagar Castleman',
  },
  'beyond-pain-an-interview-with-the': {
    kicker: 'The Culture of Sports',
    author: 'Elan Kluger',
  },
  'blue-guys': {
    kicker: 'The Culture of School',
    author: 'Theodore Gary',
  },
  'plaster-books-in-a-concrete-prison': {
    kicker: 'The School of Letters',
    author: 'Jonas Rosenthal',
  },
  'against-the-confessional-essay': {
    kicker: 'The Arts of Letters',
    author: 'Owen Yingling',
  },
  'in-the-beak-of-the-heron': {
    kicker: 'School & Americana',
    author: 'Will Diana',
  },
  'nietzsche-in-friendship': {
    kicker: 'School & Letters',
    author: 'Josie Barboriak',
  },
  'all-of-russells-men': {
    kicker: 'The Politics of Religion',
    author: 'Elan Kluger',
  },
  'the-lesson-of-charlie-kirk': {
    kicker: 'Politics & Culture',
    author: 'John Coleman',
  },
  'the-vagueness-of-her-discontent': {
    kicker: 'The School of Letters',
    author: 'Isabel Mehta',
  },
  'learning-the-machine-an-interview': {
    kicker: 'The Culture of AI',
    author: 'Tessa Augsberger',
  },
  'we-ate-the-gods': {
    kicker: 'The Culture of Religion',
    author: 'Toni Burns',
  },
  'living-well': {
    kicker: 'The Culture of Health',
    author: 'Arden Yum',
  },
  'the-loss-of-reciprocity': {
    kicker: 'Culture',
    author: 'Clare Ashcraft',
  },
  'the-college-combinator-an-interview': {
    kicker: 'The School of Technology',
    author: 'Elan Kluger',
  },
  'those-halcyon-days': {
    kicker: 'Politics & Letters',
    author: 'Dylan Partner',
  },
  'the-youth': {
    kicker: 'School',
    author: 'Benjamin Samuels',
  },
  'the-disappearing-act': {
    kicker: 'Health',
    author: 'Milla Ben-Ezra',
  },
  'in-need-of-daydreams': {
    kicker: 'Letters',
    author: 'Tessa Augsberger',
  },
  'the-attention-seekers': {
    kicker: 'The School of Technology',
    author: 'George Porteous',
  },
  'true-impressions-of-our-education-e56': {
    kicker: 'The Culture of School',
    author: 'Rufus Knuppel',
  },
  'true-impressions-of-our-education': {
    kicker: 'The Culture of School',
    author: 'Elan Kluger',
  },
  'from-my-perch-in-the-sandhills': {
    kicker: 'Americana',
    author: 'Brendilou Armstrong',
  },
  'the-abbey-in-kalamazoo': {
    kicker: 'The Religion of Americana',
    author: 'Benjamin Samuels',
  },
  'from-the-mouth-of-the-flytrap': {
    kicker: 'Sex & Health',
    author: 'Eva Murillo',
  },
  'two-state-friendship': {
    kicker: 'The Politics of Religion',
    author: 'Ramsey Alsheikh',
  },
  'pulling-the-veil-from-the-void': {
    kicker: 'The Culture of Technology',
    author: 'Rufus Knuppel',
  },
  'the-striver-class': {
    kicker: 'School',
  },
  'mrbeast-slop-auteur': {
    kicker: 'The Art of the Internet',
  },
  'present-at-the-creation': {
    // ("For Theo Jaffee, The MTS host", 2026-12-18)
    dekAsIs: 'The MTS host on documenting the Singularity',
    // ("Theo Jaffee, AI & Technology", 2026-12-18)
    kicker: 'AI & Technology',
    head: [0.485, 0.385],
    zoom: 1.05,
  },
  'jasmine-suns-project-of-self-transformation': {
    kicker: 'Letters & Technology',
    // (her name, not the dek's "The tech reporter" — "have the tech reporter say Jasmine Sun on the homepage", 2026-10-24)
    psName: 'Jasmine Sun',
    byline: 'Jasmine Sun',
    // ("Do the same with Jasmine Sun, The tech reporter on", 2026-12-18)
    dekAsIs: 'The tech reporter on Sontag, Stanford, and Silicon Valley',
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
    kicker: 'Letters',
    head: [0.53, 0.50],
  },
};
