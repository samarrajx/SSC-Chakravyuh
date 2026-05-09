// js/data.js — SSC Chakravyuh 6-Month Daily Study Plan

export const SKILL_COLORS = {
  quant:     { bg: 'var(--s-qu-bg)', tx: 'var(--s-qu-tx)', pr: 'var(--s-qu-pr)' },
  reasoning: { bg: 'var(--s-re-bg)', tx: 'var(--s-re-tx)', pr: 'var(--s-re-pr)' },
  english:   { bg: 'var(--s-en-bg)', tx: 'var(--s-en-tx)', pr: 'var(--s-en-pr)' },
  ga:        { bg: 'var(--s-ga-bg)', tx: 'var(--s-ga-tx)', pr: 'var(--s-ga-pr)' },
  computer:  { bg: 'var(--s-co-bg)', tx: 'var(--s-co-tx)', pr: 'var(--s-co-pr)' },
};

export const SKILL_LABELS = {
  quant: 'Quantitative',
  reasoning: 'Reasoning',
  english: 'English',
  ga: 'Gen. Awareness',
  computer: 'Computer'
};

export const EXAM_DATE = '2026-09-15';

export const SUBJECT_GROUPS = [
  { label: 'TIER 1 — QUALIFYING ROUND', ids: ['m1', 'm2', 'm3', 'm4'] },
  { label: 'TIER 2 — MAINS BATTLE', ids: ['m5', 'm6'] }
];

function xp(t) {
  const n = parseInt(t) || 30;
  return n <= 15 ? 5 : n <= 25 ? 8 : n <= 35 ? 12 : n <= 50 ? 15 : 20;
}

function addXP(months) {
  return months.map(m => ({
    ...m,
    weeks: m.weeks.map(w => ({
      ...w,
      tasks: w.tasks.map(t => ({
        ...t,
        xp: xp(t.time),
        caReminder: m.id === 'm4' || m.id === 'm5' || m.id === 'm6'
      }))
    }))
  }));
}

const rawMonths = [
  {
    id: 'm1', badge: 'M1', title: 'Foundations: Arithmetic & Reasoning', color: '#FFF9E6', txt: '#7C5E00', prog: '#FFBF00',
    skills: ['quant', 'reasoning'],
    weeks: [
      {
        label: 'Week 1 — Arithmetic: Number System & Basics', skill: 'quant', tasks: [
          { t: 'Number System: Classifications, Divisibility rules, Unit digit.', time: '60 min' },
          { t: 'Simplification: VBODMAS, Decimals, Fractions, Surds & Indices.', time: '45 min' },
          { t: 'Percentage: Fraction-to-percentage conversion & Basic word problems.', time: '50 min' },
          { t: 'Ratio & Proportion: Proportions, Mean/Third/Fourth proportion.', time: '45 min' },
          { t: 'Averages: Mean calculation and Age-based problems.', time: '40 min' },
          { t: 'Square Roots & Cube Roots: Calculation methods and practice.', time: '30 min' },
          { t: 'Sunday Revision: Review all Arithmetic concepts from Week 1.', time: '60 min' }
        ]
      },
      {
        label: 'Week 2 — Arithmetic: Commercial Math', skill: 'quant', tasks: [
          { t: 'Simple Interest (SI): Basic formulas and installment concepts.', time: '45 min' },
          { t: 'Compound Interest (CI): Successive percentage & Difference between SI/CI.', time: '60 min' },
          { t: 'Profit & Loss: Cost Price, Selling Price, Discount & Marked Price.', time: '50 min' },
          { t: 'Partnership: Capital ratio and Profit sharing time-base.', time: '40 min' },
          { t: 'Time & Work: Efficiency, Pipes & Cisterns basics.', time: '50 min' },
          { t: 'Speed, Distance & Time: Relative speed, Trains, Boats & Streams.', time: '60 min' },
          { t: 'Sunday Revision: Master Commercial Math shortcuts.', time: '60 min' }
        ]
      },
      {
        label: 'Week 3 — Reasoning: Analytical Basics', skill: 'reasoning', tasks: [
          { t: 'Classification: Number, Letter, and Word based odd-one-out.', time: '30 min' },
          { t: 'Analogy: Semantic, Symbolic, and Figural analogies.', time: '30 min' },
          { t: 'Series: Number series and Alphanumeric series patterns.', time: '40 min' },
          { t: 'Coding-Decoding: Letter shifting, Number coding, and Chinese coding.', time: '45 min' },
          { t: 'Direction & Distance: Shadow problems and Degree rotations.', time: '35 min' },
          { t: 'Blood Relations: Family tree and Coded relations.', time: '40 min' },
          { t: 'Sunday Revision: Practice 50 Reasoning mixed questions.', time: '60 min' }
        ]
      },
      {
        label: 'Week 4 — Reasoning: Logical Structures', skill: 'reasoning', tasks: [
          { t: 'Word Formation: Dictionary order and Meaningful words.', time: '25 min' },
          { t: 'Venn Diagrams: Logical representation and Syllogism basics.', time: '45 min' },
          { t: 'Missing Number: Matrix and Box pattern puzzles.', time: '40 min' },
          { t: 'Order & Ranking: Position from left/right and Total people.', time: '30 min' },
          { t: 'Calendar & Clock: Leap years, odd days, and angle between hands.', time: '45 min' },
          { t: 'Dice & Cubes: Standard/Ordinary dice and Cube painting.', time: '40 min' },
          { t: 'Sunday Revision: Full pass of Month 1 Reasoning topics.', time: '60 min' }
        ]
      }
    ],
    win: 'Arithmetic and Reasoning foundations are solid. You are breaking the outer layer of the Chakravyuh.'
  },
  {
    id: 'm2', badge: 'M2', title: 'Advanced Reasoning & Core Math', color: '#F5EBFF', txt: '#4B0082', prog: '#8A2BE2',
    skills: ['reasoning', 'quant'],
    weeks: [
      {
        label: 'Week 5 — Advanced Reasoning (Tier 1)', skill: 'reasoning', tasks: [
          { t: 'Seating Arrangement: Circular, Linear, and Square tables.', time: '50 min' },
          { t: 'Puzzles: Day/Month based and Floor based puzzles.', time: '50 min' },
          { t: 'Matrix: Solving matrix-based word coding.', time: '30 min' },
          { t: 'Paper Folding & Cutting: Visualizing unfolded patterns.', time: '30 min' },
          { t: 'Verbal Reasoning: Statements & Assumptions/Conclusions.', time: '45 min' },
          { t: 'Non-Verbal Reasoning: Mirror images, Water images, Figure completion.', time: '40 min' },
          { t: 'Sunday Revision: Practice 40 Non-verbal reasoning questions.', time: '60 min' }
        ]
      },
      {
        label: 'Week 6 — Reasoning Tier 2 & Trends', skill: 'reasoning', tasks: [
          { t: 'Space Orientation & Space Visualization: Figural Analogy.', time: '45 min' },
          { t: 'Punched Hole/Folding & Unfolding: Figural Patterns.', time: '40 min' },
          { t: 'Embedded Figures: Identifying hidden patterns in complex grids.', time: '30 min' },
          { t: 'Critical Thinking & Emotional Intelligence basics.', time: '30 min' },
          { t: 'Trends & Social Intelligence: Symbolic/Number Operations.', time: '40 min' },
          { t: 'Drawing Inferences: Analyzing logical flow in passages.', time: '45 min' },
          { t: 'Sunday Revision: Tier 2 Reasoning pattern review.', time: '60 min' }
        ]
      },
      {
        label: 'Week 7 — Algebra: The Variables', skill: 'quant', tasks: [
          { t: 'Algebraic Identities: a+b, a-b, a+b+c square/cube formulas.', time: '60 min' },
          { t: 'Elementary Surds: Rationalization and Comparison.', time: '45 min' },
          { t: 'Graphs of Linear Equations: Intercepts and Point of intersection.', time: '40 min' },
          { t: 'Polynomials: Degree, Remainder theorem, Factor theorem.', time: '50 min' },
          { t: 'Quadratic Equations: Roots, Nature of roots, and Formation.', time: '50 min' },
          { t: 'Advanced Algebra: Conditional identities (x+1/x patterns).', time: '60 min' },
          { t: 'Sunday Revision: Solve 30 complex Algebra problems.', time: '60 min' }
        ]
      },
      {
        label: 'Week 8 — Geometry: Lines to Polygons', skill: 'quant', tasks: [
          { t: 'Lines & Angles: Parallel lines, Transversals, and Angle types.', time: '45 min' },
          { t: 'Triangles: Congruence and Similarity rules (SAS, ASA, SSS).', time: '60 min' },
          { t: 'Circles: Tangents, Chords, and Secants properties.', time: '60 min' },
          { t: 'Quadrilaterals: Parallelogram, Rhombus, Rectangle, Square.', time: '50 min' },
          { t: 'Polygons: Sum of interior/exterior angles, Regular polygons.', time: '40 min' },
          { t: 'Geometry Mix: Practice problems involving multiple theorems.', time: '60 min' },
          { t: 'Sunday Revision: Formula sheet for all Geometry theorems.', time: '60 min' }
        ]
      }
    ],
    win: 'Advanced Logic and Algebra are under your belt. Geometry is taking shape.'
  },
  {
    id: 'm3', badge: 'M3', title: 'Mensuration, Trig & English T1', color: '#E6FFFA', txt: '#006B5E', prog: '#00BFA5',
    skills: ['quant', 'english'],
    weeks: [
      {
        label: 'Week 9 — Mensuration 2D & 3D', skill: 'quant', tasks: [
          { t: 'Mensuration 2D: Area/Perimeter of Triangles & Quadrilaterals.', time: '50 min' },
          { t: 'Circle & Polygons: Area, Sector, Segment, and Arc length.', time: '45 min' },
          { t: 'Right Prism & Cylinder: Volume, CSA, and TSA.', time: '60 min' },
          { t: 'Cone & Sphere/Hemisphere: Volume and Surface area calculations.', time: '60 min' },
          { t: 'Rectangular Parallelepiped & Right Pyramid (Regular base).', time: '50 min' },
          { t: 'Mensuration Mix: Frustum and 3D figure conversion problems.', time: '60 min' },
          { t: 'Sunday Revision: Master the Mensuration formula table.', time: '60 min' }
        ]
      },
      {
        label: 'Week 10 — Trigonometry & Data', skill: 'quant', tasks: [
          { t: 'Trigonometric Ratios: Standard values (0-90) and Degrees/Radians.', time: '50 min' },
          { t: 'Complementary Angles & Standard Identities (sin²θ + cos²θ = 1).', time: '60 min' },
          { t: 'Height & Distances: Angle of elevation and depression.', time: '60 min' },
          { t: 'Statistics: Mean, Median, Mode, and Standard Deviation.', time: '50 min' },
          { t: 'Probability: Simple events, Coins, Dice, and Cards.', time: '45 min' },
          { t: 'Data Interpretation: Tables, Bar, Pie, and Line charts.', time: '60 min' },
          { t: 'Sunday Revision: DI speed practice (20 questions).', time: '60 min' }
        ]
      },
      {
        label: 'Week 11 — English Tier 1: Grammar', skill: 'english', tasks: [
          { t: 'Reading Comprehension: Scan and Skim techniques.', time: '45 min' },
          { t: 'Error Spotting: Noun, Pronoun, and Verb-subject agreement.', time: '50 min' },
          { t: 'Sentence Correction: Tense, Voice, and Modifiers.', time: '50 min' },
          { t: 'Fill in the Blanks: Prepositions, Conjunctions, and Articles.', time: '40 min' },
          { t: 'Cloze Test: Contextual word choice and paragraph flow.', time: '50 min' },
          { t: 'Spellings: Commonly misspelled words in SSC exams.', time: '30 min' },
          { t: 'Sunday Revision: Solve 100 Error Spotting questions.', time: '60 min' }
        ]
      },
      {
        label: 'Week 12 — English Tier 1: Vocabulary & Logic', skill: 'english', tasks: [
          { t: 'One Word Substitution: Categories like Science, Person, Law.', time: '40 min' },
          { t: 'Phrases & Idioms: Top 200 high-frequency SSC idioms.', time: '45 min' },
          { t: 'Para Jumbles: Sentence rearrangement logic (Intro-Body-Conclusion).', time: '50 min' },
          { t: 'Active/Passive Voice: Conversion rules for all tenses.', time: '60 min' },
          { t: 'Direct/Indirect Narration: Reported speech transformation.', time: '60 min' },
          { t: 'Vocabulary Mix: Practice synonyms/antonyms for T1.', time: '40 min' },
          { t: 'Sunday Revision: Full English T1 syllabus review.', time: '60 min' }
        ]
      }
    ],
    win: 'Trigonometry is conquered. English T1 foundations are deep.'
  },
  {
    id: 'm4', badge: 'M4', title: 'English T2 & GA Static', color: '#EBF4FF', txt: '#004A99', prog: '#007FFF',
    skills: ['english', 'ga'],
    weeks: [
      {
        label: 'Week 13 — English Tier 2: Advanced Depth', skill: 'english', tasks: [
          { t: 'Vocabulary: Synonyms, Homonyms, and Antonyms depth.', time: '60 min' },
          { t: 'Passage Analysis: Tier 2 level complex reading passages.', time: '60 min' },
          { t: 'Sentence Shuffling in Passages: Cohesion and coherence.', time: '50 min' },
          { t: 'Cloze Passage Advanced: Nuanced vocabulary selection.', time: '50 min' },
          { t: 'Grammar Deep Dive: Conditionals, Inversion, and Parallelism.', time: '60 min' },
          { t: 'Spot the Error Advanced: Multiple error possibilities.', time: '60 min' },
          { t: 'Sunday Revision: Tier 2 English mock questions (50).', time: '60 min' }
        ]
      },
      {
        label: 'Week 14 — GA: History & Culture', skill: 'ga', tasks: [
          { t: 'Ancient India: Indus Valley, Vedic, Mauryas, Gupta Empire.', time: '60 min' },
          { t: 'Medieval India: Delhi Sultanate and Mughal Empire.', time: '50 min' },
          { t: 'Modern India: Freedom Struggle and 1857 Revolt.', time: '60 min' },
          { t: 'Culture: Folk Dances, Music, and Musical Instruments.', time: '45 min' },
          { t: 'Heritage: UNESCO sites and major Indian festivals.', time: '40 min' },
          { t: 'History Timeline: Quick recap of dates and battles.', time: '40 min' },
          { t: 'Sunday Revision: History Quiz (100 MCQ).', time: '60 min' }
        ]
      },
      {
        label: 'Week 15 — GA: Geography & Economy', skill: 'ga', tasks: [
          { t: 'Physical Geography: Solar System, Earth layers, Atmosphere.', time: '50 min' },
          { t: 'Indian Geography: Rivers, Mountains, Climate, and Soil.', time: '60 min' },
          { t: 'Agriculture: Crops, Seasons, and Soil types.', time: '40 min' },
          { t: 'Economics: GDP, Inflation, Five Year Plans, and RBI.', time: '60 min' },
          { t: 'Banking & Budget: Fiscal policy and Banking terms.', time: '50 min' },
          { t: 'Geography Map practice: States, Borders, and National Parks.', time: '45 min' },
          { t: 'Sunday Revision: Geography and Economy mixed MCQ.', time: '60 min' }
        ]
      },
      {
        label: 'Week 16 — GA: Polity & Science', skill: 'ga', tasks: [
          { t: 'Constitution: Preamble, Fundamental Rights, and Duties.', time: '60 min' },
          { t: 'Parliament: President, PM, Lok Sabha, and Rajya Sabha.', time: '60 min' },
          { t: 'Important Articles & Amendments: The high-yield ones.', time: '50 min' },
          { t: 'Physics: SI Units, Motion, Heat, Light, and Electricity.', time: '60 min' },
          { t: 'Chemistry: Periodic table, Acids, Bases, and Salts.', time: '60 min' },
          { t: 'Biology: Cell, Human systems, Vitamins, and Diseases.', time: '60 min' },
          { t: 'Sunday Revision: Polity and Science Marathon.', time: '60 min' }
        ]
      }
    ],
    win: 'General Awareness static part is complete. English is now at Tier 2 proficiency.'
  },
  {
    id: 'm5', badge: 'M5', title: 'GA Schemes, CA & Computer', color: '#FFF5F7', txt: '#990033', prog: '#FF3366',
    skills: ['ga', 'computer'],
    weeks: [
      {
        label: 'Week 17 — GA: Dynamic & Schemes', skill: 'ga', tasks: [
          { t: 'Govt Schemes: Central and major State welfare plans.', time: '60 min' },
          { t: 'Awards & Honors: Nobel, Bharat Ratna, Gallantry, Sports.', time: '50 min' },
          { t: 'Books & Authors: Historical classics and recent bestsellers.', time: '45 min' },
          { t: 'Sports GK: Terminologies, Cups, Trophies, and Players.', time: '50 min' },
          { t: 'People in News: New appointments and Obituaries.', time: '40 min' },
          { t: 'India & Neighbours: Borders, Treaties, and Facts.', time: '40 min' },
          { t: 'Sunday Revision: Dynamic GA Review.', time: '60 min' }
        ]
      },
      {
        label: 'Week 18 — GA: Research & Current Affairs', skill: 'ga', tasks: [
          { t: 'Scientific Research: ISRO, DRDO missions and facts.', time: '50 min' },
          { t: 'General Policy: Major constitutional bodies (NITI, CAG).', time: '45 min' },
          { t: 'National Events: Summits, Portals, and Govt initiatives.', time: '60 min' },
          { t: 'International Events: G20, BRICS, UN, and bilateral meets.', time: '60 min' },
          { t: 'Economic Survey & Budget: Key highlights for the year.', time: '50 min' },
          { t: 'Current Affairs Tracking: Recap of last 6 months.', time: '60 min' },
          { t: 'Sunday Revision: CA Mega Test.', time: '60 min' }
        ]
      },
      {
        label: 'Week 19 — Computer: Basics & Windows', skill: 'computer', tasks: [
          { t: 'Computer Basics: CPU, Memory, I/O devices, Generations.', time: '50 min' },
          { t: 'Memory Organization: RAM, ROM, Cache, Secondary storage.', time: '45 min' },
          { t: 'Windows OS: File management, Shortcuts, Control Panel.', time: '40 min' },
          { t: 'Software: System vs Application software, Open source.', time: '40 min' },
          { t: 'MS Word: Formatting, Styles, Page setup, Shortcuts.', time: '50 min' },
          { t: 'Computer Hardware: Motherboard, Ports, and Chips.', time: '45 min' },
          { t: 'Sunday Revision: Computer Basics MCQ.', time: '60 min' }
        ]
      },
      {
        label: 'Week 20 — Computer: Internet & Security', skill: 'computer', tasks: [
          { t: 'MS Excel: Formulas, Functions, Cell referencing, Charts.', time: '60 min' },
          { t: 'MS PowerPoint: Slides, Animation, Transition, Views.', time: '50 min' },
          { t: 'Internet: Browsers, Search Engines, Protocols (HTTP, FTP).', time: '50 min' },
          { t: 'Email: Sending/Receiving, Attachments, CC/BCC, Spam.', time: '40 min' },
          { t: 'Networking: LAN, WAN, MAN, Topology, OSI Model.', time: '60 min' },
          { t: 'Cybersecurity: Viruses, Trojans, Firewalls, Encryption.', time: '50 min' },
          { t: 'Sunday Revision: MS Office and Security marathon.', time: '60 min' }
        ]
      }
    ],
    win: 'Computer proficiency is achieved. All subjects covered once. The final battle begins.'
  },
  {
    id: 'm6', badge: 'M6', title: 'Revision & Mock Marathon', color: '#E6FFEB', txt: '#006B1B', prog: '#00B32D',
    skills: ['quant', 'reasoning', 'english', 'ga'],
    weeks: [
      {
        label: 'Week 21 — Rapid Revision (Part 1)', skill: 'quant', tasks: [
          { t: 'Quant Revision: Arithmetic formulas and DI practice.', time: '60 min' },
          { t: 'Quant Revision: Algebra & Geometry theorem pass.', time: '60 min' },
          { t: 'Quant Revision: Mensuration & Trig shortcut pass.', time: '60 min' },
          { t: 'Reasoning Revision: Analogy, Coding, and Series pass.', time: '60 min' },
          { t: 'Reasoning Revision: Syllogism, Blood Relations, Directions.', time: '60 min' },
          { t: 'Reasoning Revision: Puzzles and Seating Arrangement.', time: '60 min' },
          { t: 'Sunday Revision: Full Quant + Reasoning speed test.', time: '60 min' }
        ]
      },
      {
        label: 'Week 22 — Rapid Revision (Part 2)', skill: 'english', tasks: [
          { t: 'English Revision: Grammar rules and Voice/Narration.', time: '60 min' },
          { t: 'English Revision: Vocab, Idioms, and Substitution.', time: '60 min' },
          { t: 'English Revision: Cloze Test and Para Jumbles.', time: '60 min' },
          { t: 'GA Revision: History & Culture key points.', time: '60 min' },
          { t: 'GA Revision: Polity & Geography key facts.', time: '60 min' },
          { t: 'GA Revision: Science & Current Affairs review.', time: '60 min' },
          { t: 'Sunday Revision: Full English + GA speed test.', time: '60 min' }
        ]
      },
      {
        label: 'Week 23 — Mock Marathon: Stage 1', skill: 'ga', tasks: [
          { t: 'Tier 1 Full Mock: Attempt 1 + Detailed analysis.', time: '90 min' },
          { t: 'Tier 2 Full Mock: Attempt 1 + Detailed analysis.', time: '120 min' },
          { t: 'Tier 1 Full Mock: Attempt 2 + Detailed analysis.', time: '90 min' },
          { t: 'Tier 2 Full Mock: Attempt 2 + Detailed analysis.', time: '120 min' },
          { t: 'Tier 1 Full Mock: Attempt 3 + Detailed analysis.', time: '90 min' },
          { t: 'Weak Topic Revision: Focus on lowest scoring subject.', time: '60 min' },
          { t: 'Sunday Revision: Performance review and trend analysis.', time: '60 min' }
        ]
      },
      {
        label: 'Week 24 — Mock Marathon: Final Push', skill: 'quant', tasks: [
          { t: 'Tier 1 Full Mock: Attempt 4 + Analysis.', time: '90 min' },
          { t: 'Tier 2 Full Mock: Attempt 3 + Analysis.', time: '120 min' },
          { t: 'Tier 1 Full Mock: Attempt 5 + Analysis.', time: '90 min' },
          { t: 'Tier 2 Full Mock: Attempt 4 + Analysis.', time: '120 min' },
          { t: 'Tier 1 Full Mock: Attempt 6 + Analysis.', time: '90 min' },
          { t: 'Final Strategy: Time management and question skipping.', time: '60 min' },
          { t: 'Sunday Revision: Chakravyuh Broken. You are ready.', time: '60 min' }
        ]
      }
    ],
    win: 'The Chakravyuh is broken. You are ready for the SSC CHSL 2025/26 selection.'
  }
];

export const ROADMAP_DATA = addXP(rawMonths);
export const totalTasks = ROADMAP_DATA.reduce((a, m) => a + m.weeks.reduce((b, w) => b + w.tasks.length, 0), 0);
