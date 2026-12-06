export type CourseGroup = 'Math' | 'Language' | 'Brain Games' | 'Teacher Training';
export type DeliveryMode = 'online' | 'offline' | 'both';
export type ClassFormat = 'group' | 'one-on-one' | 'both';

export interface CourseCatalogMeta {
  slug: string;
  group: CourseGroup;
  audience: 'Kids' | 'Adults';
  ageRange: string;
  mode: DeliveryMode;
  modeLabel: string;
  format: ClassFormat;
  formatLabel: string;
  accentHex: string;
  accentBgClass: string;
  accentBorderClass: string;
  accentTextClass: string;
  badgeTone: 'amber' | 'coral' | 'teal' | 'green' | 'purple' | 'navy';
  feeLabel?: string;
  posterTag?: string;
  image?: string;
  imageAlt?: string;
  sampleTitle: string;
  sampleSummary: string;
  sampleVisual:
    | 'abacus'
    | 'vedic'
    | 'finger-math'
    | 'rubiks'
    | 'us-math'
    | 'phonics'
    | 'tamil'
    | 'hindi'
    | 'handwriting'
    | 'camp';
}

export interface TestimonialEntry {
  id: string;
  quote: string;
  author: string;
  role: string;
}

export const ACADEMY_CONFIG = {
  names: {
    primary: 'D2 Learning Root Academy',
    short: 'D2 Learning',
    legacyPoster: 'D2 Tuition Center / Centre',
    instagramDisplay: 'Devaraj Dhana Lakshmi Tuition',
  },
  tagline: 'Learn · Explore · Grow · Achieve',
  posterMottos: [
    'Empowering Young Minds Through Fun & Skill-Based Learning',
    'Nurturing Young Minds, Inspiring Bright Futures',
    'Learn the easy way. Fear no math.',
  ],
  learningFocus: [
    {
      id: 'logical-thinking',
      title: 'Logical Thinking',
      description:
        'Abacus visualization, Vedic mental math shortcuts, and Rubik’s Cube algorithms sharpen structured reasoning step by step.',
      accent: '#11522b',
    },
    {
      id: 'language-development',
      title: 'Language Development',
      description:
        'Jolly Phonics, Jolly Grammar, Tamil Phonics, Hindi Phonics, and Handwriting build confident reading, spelling, and expression.',
      accent: '#1a6839',
    },
    {
      id: 'creative-learning',
      title: 'Creative Learning',
      description:
        'Hands-on beads, finger counting, puzzles, and summer camps turn numbers and sounds into joyful everyday discovery.',
      accent: '#268049',
    },
    {
      id: 'future-skills',
      title: 'Future Skills',
      description:
        'Concentration, calculation speed, memory retention, and independent study habits that support school and beyond.',
      accent: '#0a3b1e',
    },
  ],
  deliveryHighlights: [
    'Online & Offline Classes',
    'Group & One-on-One Training',
    'English & Tamil Instruction',
    'Certificates Provided',
    'Students Worldwide (incl. USA)',
  ],
  ageGroups: {
    overall: 'Ages 6–15',
    posterTracks: ['Ages 7–10', 'Ages 10–14'],
    summerCamp: 'Ages 6+ to 15',
    rubiksWorkshop: 'Ages 8–14',
  },
  contact: {
    phoneDisplay: '94860 92626',
    phoneHref: 'tel:+919486092626',
    whatsappNumber: '919486092626',
    whatsappUrl: 'https://wa.me/919486092626',
    email: 'support@d2learning.in',
    instagramHandle: '@d2_learning_root_academy',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
    /** TODO: Owner to replace with live Facebook page URL */
    facebookUrl: '',
    /** TODO: Owner to replace with full street address */
    addressPlaceholder:
      'Address placeholder — contact us on WhatsApp (+91 94860 92626) for offline centre directions.',
    /** TODO: Owner to replace with Google Maps embed/share URL */
    mapUrlPlaceholder: '',
  },
  posterNotes: {
    fingerMath: {
      title: 'Finger Math Online Workshop',
      details:
        'Covers addition, subtraction, 2-digit numbers, tables, and more · 2 classes a week · ₹500/month.',
      feeLabel: '₹500/month',
    },
    rubiksCube: {
      title: "Rubik's Cube Offline Workshop",
      details:
        'Two cubes provided · Offline · Certificate included · Ages 8–14 · 11:00 AM session.',
      feeLabel: 'Contact us for fees',
    },
    defaultFeeLabel: 'Contact us for fees',
  },
  teacherTraining: {
    headline: 'Certified Teacher Training Programs (Adults)',
    subheadline:
      'Practical methodology, classroom pacing, and certification across Abacus, Vedic Math, Phonics, Handwriting, and Rubik’s Cube.',
    whoCanJoin: [
      'Teachers & Tutors',
      'Preschool Educators',
      'Parents',
      'Students & Graduates',
      'Aspiring Abacus Trainers',
    ],
    delivery: 'Online & Offline options · Certificate provided',
    courses: [
      'Abacus Teacher Training',
      'Vedic Math Teacher Training',
      'Jolly Phonics Teacher Training',
      'Jolly Grammar Teacher Training',
      'Tamil Phonics Teacher Training',
      'Hindi Phonics Teacher Training',
      "Rubik's Cube Teacher Training",
      'Finger Math Teacher Training',
      'Handwriting Teacher Training',
    ],
  },
  multilingualSamples: {
    tamilLabel: 'தமிழ் ஒலியியல் (Tamil Phonics)',
    tamilSample: 'அ ஆ இ ஈ · க் + அ = க — எளிய முறையில் தமிழ் வாசிப்பு',
    hindiLabel: 'हिन्दी फ़ोनिक्स व भाषा (Hindi Phonics)',
    hindiSample: 'अ आ इ ई · क ख ग — सरल ध्वनि और लेखन अभ्यास',
  },
  logoStory: {
    title: 'Why the Root Academy Logo?',
    summary:
      'Our emblem brings together deep roots, growing leaves, an open ABC book, an abacus, and a Rubik’s cube — representing strong fundamentals across language, arithmetic, and logical play.',
    symbols: [
      {
        name: 'Deep Tree & Leaves',
        meaning: 'Strong conceptual roots so young learners grow with steady confidence.',
      },
      {
        name: 'ABC & Open Book',
        meaning:
          'Joyful literacy through Jolly Phonics, Grammar, Tamil, Hindi, and Handwriting.',
      },
      {
        name: 'Rainbow Abacus',
        meaning: 'Visual number sense, Finger Math, Vedic speed, and mental arithmetic.',
      },
      {
        name: "Rubik's Cube",
        meaning: 'Spatial reasoning, pattern recognition, patience, and brain-game mastery.',
      },
    ],
  },
  /**
   * TODO: Owner to add verified parent/student testimonials when ready.
   * Section remains hidden on the public website while this array is empty.
   */
  testimonials: [] as TestimonialEntry[],
  faqs: [
    {
      id: 'faq-ages',
      question: 'What age groups can join student courses?',
      answer:
        'Our kids programs welcome learners aged 6 to 15, with dedicated tracks for ages 7–10 and 10–14, summer camps for 6+ to 15, and Rubik’s Cube workshops for ages 8–14.',
    },
    {
      id: 'faq-delivery',
      question: 'Are classes conducted online or offline?',
      answer:
        'Both! We run in-person offline sessions as well as live interactive online classes for students across India and abroad (including learners joining from the USA). Both group batches and one-on-one coaching are available.',
    },
    {
      id: 'faq-language',
      question: 'What languages of instruction are available?',
      answer:
        'Classes are taught clearly in English and Tamil so children understand concepts comfortably before building speed and fluency.',
    },
    {
      id: 'faq-demo',
      question: 'Can we attend a free demo class before enrolling?',
      answer:
        'Yes. Message us on WhatsApp at 94860 92626 or submit the demo-booking form on the Contact page to schedule a free trial session.',
    },
    {
      id: 'faq-fees',
      question: 'What are the course fees?',
      answer:
        'Fees vary by course, format (group vs. one-on-one), and level. Our Finger Math online workshop poster lists ₹500/month (2 classes a week); for all other programs, please contact us on WhatsApp for current batch fees.',
    },
    {
      id: 'faq-cert',
      question: 'Do students and teacher trainees receive certificates?',
      answer:
        'Yes, certificates are provided upon completing both student skill programs (including workshops like Rubik’s Cube) and adult Teacher Training courses.',
    },
    {
      id: 'faq-teacher',
      question: 'Who can join the Adult Teacher Training programs?',
      answer:
        'Teachers & tutors, preschool educators, parents supporting their children, college students & graduates, and aspiring abacus trainers can enroll online or offline.',
    },
  ],
  publicCopy: {
    heroEyebrow: 'Math · Phonics · Brain Games · Ages 6–15',
    heroHeadline: 'Learn the easy way. Fear no math.',
    heroSubline:
      'Learn · Explore · Grow · Achieve — joyful Abacus, Vedic Maths, Finger Math, Rubik’s Cube, and Phonics classes in English & Tamil.',
    demoCtaLabel: 'Book a Free Demo',
    exploreCtaLabel: 'Explore Courses',
    whatsappCtaLabel: 'WhatsApp Us',
    whatsappDefaultMsg:
      'Hello D2 Learning Root Academy! I would like to book a free demo / know more about your courses.',
  },
} as const;

export function buildAcademyWhatsAppLink(message?: string): string {
  const text = message ?? ACADEMY_CONFIG.publicCopy.whatsappDefaultMsg;
  return `${ACADEMY_CONFIG.contact.whatsappUrl}?text=${encodeURIComponent(text)}`;
}

export const COURSE_CATALOG_META: Record<string, CourseCatalogMeta> = {
  'abacus-kids': {
    slug: 'abacus-kids',
    group: 'Math',
    audience: 'Kids',
    ageRange: 'Ages 6–15',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Visual Mental Math',
    image: '/images/courses/abacus-kids-800w.webp',
    imageAlt: 'Colorful wooden beads on a ten-row rainbow abacus in warm window light',
    sampleTitle: 'Interactive 10-Row Rainbow Abacus',
    sampleSummary:
      'Children visualize bead positions mentally to add, subtract, multiply, and divide rapidly.',
    sampleVisual: 'abacus',
  },
  'vedic-maths-kids': {
    slug: 'vedic-maths-kids',
    group: 'Math',
    audience: 'Kids',
    ageRange: 'Ages 8–15',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Fast Calculation Sutras',
    image: '/images/courses/vedic-maths-kids-800w.webp',
    imageAlt: "Child's hands writing math calculations with a pencil in a grid notebook",
    sampleTitle: 'Vedic ×11 Shortcut',
    sampleSummary:
      'Multiply any 2-digit number by 11 in seconds: split the digits and place their sum in the middle.',
    sampleVisual: 'vedic',
  },
  'finger-math-kids': {
    slug: 'finger-math-kids',
    group: 'Math',
    audience: 'Kids',
    ageRange: 'Ages 6–10',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    feeLabel: '₹500/month (Online Workshop)',
    posterTag: 'From Our Poster · 2 Classes/Week',
    image: '/images/courses/finger-math-kids-800w.webp',
    imageAlt: 'Two open hands showing ten fingers clearly against a soft plain background',
    sampleTitle: 'Two-Hand Finger Value Counting',
    sampleSummary:
      'Use fingers of both hands to master addition, subtraction, 2-digit numbers, and tables.',
    sampleVisual: 'finger-math',
  },
  'us-curriculum-math': {
    slug: 'us-curriculum-math',
    group: 'Math',
    audience: 'Kids',
    ageRange: 'Ages 6–15',
    mode: 'online',
    modeLabel: 'Online (India & USA)',
    format: 'both',
    formatLabel: '1-on-1 & Group',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Global Time-Zone Friendly',
    image: '/images/courses/us-curriculum-math-800w.webp',
    imageAlt:
      "Child's hand writing in a spiral notebook at a study desk beside a wooden ruler and pencil case",
    sampleTitle: 'Number Sense & Word Problems',
    sampleSummary:
      'Aligned to US grade-level standards with visual models, fractions, ratios, and pre-algebra.',
    sampleVisual: 'us-math',
  },
  'jolly-phonics-kids': {
    slug: 'jolly-phonics-kids',
    group: 'Language',
    audience: 'Kids',
    ageRange: 'Ages 6–10',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: '42 Letter Sounds',
    image: '/images/courses/jolly-phonics-kids-800w.webp',
    imageAlt: "Child's hand arranging colorful wooden alphabet letters in a sorting tray",
    sampleTitle: 'Blending & Segmenting Sounds',
    sampleSummary:
      'Children learn 42 letter sounds through stories, actions, and blending into independent reading.',
    sampleVisual: 'phonics',
  },
  'jolly-grammar-kids': {
    slug: 'jolly-grammar-kids',
    group: 'Language',
    audience: 'Kids',
    ageRange: 'Ages 7–14',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Spelling & Sentence Craft',
    image: '/images/courses/jolly-grammar-kids-800w.webp',
    imageAlt:
      'Textbooks and colored chalk pieces on a desk in front of a classroom chalkboard',
    sampleTitle: 'Parts of Speech & Spelling Rules',
    sampleSummary:
      'Color-coded grammar builds accurate punctuation, tenses, comprehension, and creative writing.',
    sampleVisual: 'phonics',
  },
  'handwriting-kids': {
    slug: 'handwriting-kids',
    group: 'Language',
    audience: 'Kids',
    ageRange: 'Ages 6–14',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Print & Cursive Fluency',
    image: '/images/courses/handwriting-kids-800w.webp',
    imageAlt: 'Close-up of a hand holding a yellow wooden pencil over lined notebook paper',
    sampleTitle: 'Stroke Spacing & Grip Alignment',
    sampleSummary:
      'Guided four-line drills improve neatness, letter proportion, and comfortable writing speed.',
    sampleVisual: 'handwriting',
  },
  'tamil-phonics-kids': {
    slug: 'tamil-phonics-kids',
    group: 'Language',
    audience: 'Kids',
    ageRange: 'Ages 6–14',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'உயிர் & மெய் எழுத்துக்கள்',
    image: '/images/courses/tamil-phonics-kids-800w.webp',
    imageAlt:
      "Child's finger pointing at colorful picture flashcards laid out on a wooden study table",
    sampleTitle: 'தமிழ் எழுத்து ஒலி இணைப்பு',
    sampleSummary:
      'Step-by-step Uyir, Mei, and Uyirmei sound blending for confident Tamil reading and writing.',
    sampleVisual: 'tamil',
  },
  'hindi-phonics-kids': {
    slug: 'hindi-phonics-kids',
    group: 'Language',
    audience: 'Kids',
    ageRange: 'Ages 6–15',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'स्वर, व्यंजन & मात्राएँ',
    image: '/images/courses/hindi-phonics-kids-800w.webp',
    imageAlt: 'Classroom chalkboard with chalk sticks and eraser in warm natural light',
    sampleTitle: 'Swar, Vyanjan & Matra Reading',
    sampleSummary:
      'Sound-first Devanagari reading, conversational vocabulary, and clean sentence formation.',
    sampleVisual: 'hindi',
  },
  'pracharexam-hindi-kids': {
    slug: 'pracharexam-hindi-kids',
    group: 'Language',
    audience: 'Kids',
    ageRange: 'Ages 8–15',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Exam Readiness',
    image: '/images/courses/pracharexam-hindi-kids-800w.webp',
    imageAlt:
      'Tidy wooden study desk with stacked notebooks, practice sheets, and a blue pencil case',
    sampleTitle: 'Structured Pracharexam Preparation',
    sampleSummary:
      'Guided prose, grammar, translation, and timed mock papers for Dakshina Bharat Hindi Prachar Sabha levels.',
    sampleVisual: 'hindi',
  },
  'rubiks-cube-kids': {
    slug: 'rubiks-cube-kids',
    group: 'Brain Games',
    audience: 'Kids',
    ageRange: 'Ages 8–14',
    mode: 'both',
    modeLabel: 'Offline Workshop & Online',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'From Our Poster · Two Cubes Provided',
    image: '/images/courses/rubiks-cube-kids-800w.webp',
    imageAlt: 'Colorful 3x3 puzzle cube resting on a clean neutral surface',
    sampleTitle: '3D Layer-by-Layer & Pyraminx',
    sampleSummary:
      'Master cross, corners, middle layer, final orientation, and Pyraminx pattern solving.',
    sampleVisual: 'rubiks',
  },
  'kids-summer-camp': {
    slug: 'kids-summer-camp',
    group: 'Brain Games',
    audience: 'Kids',
    ageRange: 'Ages 6+ to 15',
    mode: 'both',
    modeLabel: 'Offline & Online',
    format: 'group',
    formatLabel: 'Small Group Camp',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'All-in-One Holiday Track',
    image: '/images/courses/kids-summer-camp-800w.webp',
    imageAlt:
      "Children's hands creating colorful craft projects together around a bright activity table",
    sampleTitle: 'Abacus · Phonics · Grammar · Hindi',
    sampleSummary:
      'Fun skill-building holiday camp combining mental math, reading fluency, grammar games, and Basic Hindi.',
    sampleVisual: 'camp',
  },
  // Adult Teacher Training
  'abacus-teacher-training': {
    slug: 'abacus-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Abacus Pedagogy & Level Progression',
    sampleSummary:
      'Learn bead-formula instruction, speed-sheet design, and classroom assessment across levels.',
    sampleVisual: 'abacus',
  },
  'vedic-math-teacher-training': {
    slug: 'vedic-math-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: '16 Sutras Lesson Planning',
    sampleSummary:
      'Teach rapid multiplication, squares, cubes, and algebraic shortcuts clearly to school learners.',
    sampleVisual: 'vedic',
  },
  'finger-math-teacher-training': {
    slug: 'finger-math-teacher-training',
    group: 'Teacher Training',
    ageRange: 'Adults (18+)',
    audience: 'Adults',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Early-Years Finger Arithmetic Coaching',
    sampleSummary:
      'Equip preschool educators and tutors to teach 0–99 addition, subtraction, and tables using fingers.',
    sampleVisual: 'finger-math',
  },
  'jolly-phonics-teacher-training': {
    slug: 'jolly-phonics-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: '42-Sound Phonics Teaching Toolkit',
    sampleSummary:
      'Master multi-sensory sound actions, tricky words, blending drills, and reading readiness checks.',
    sampleVisual: 'phonics',
  },
  'jolly-grammar-teacher-training': {
    slug: 'jolly-grammar-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Structured Grammar & Spelling Instruction',
    sampleSummary:
      'Train to guide young readers through spelling rules, parts of speech, and composition.',
    sampleVisual: 'phonics',
  },
  'tamil-phonics-teacher-training': {
    slug: 'tamil-phonics-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Tamil Phonetic Pedagogy',
    sampleSummary:
      'Structured methods to teach Uyir, Mei, and Uyirmei sound combinations to beginners and diaspora learners.',
    sampleVisual: 'tamil',
  },
  'hindi-phonics-teacher-training': {
    slug: 'hindi-phonics-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Devanagari Sound & Matra Methodology',
    sampleSummary:
      'Teach Hindi letter sounds, matra blending, and reading fluency with confidence.',
    sampleVisual: 'hindi',
  },
  'rubiks-cube-teacher-training': {
    slug: 'rubiks-cube-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Cube Workshop Facilitation',
    sampleSummary:
      'Learn step-by-step teaching scripts for 3×3 Rubik’s Cube and Pyraminx workshops for kids.',
    sampleVisual: 'rubiks',
  },
  'handwriting-teacher-training': {
    slug: 'handwriting-teacher-training',
    group: 'Teacher Training',
    audience: 'Adults',
    ageRange: 'Adults (18+)',
    mode: 'both',
    modeLabel: 'Online & Offline',
    format: 'both',
    formatLabel: 'Group & 1-on-1',
    accentHex: '#11522b',
    accentBgClass: 'bg-[var(--surface-tint)]',
    accentBorderClass: 'border-[var(--border-default)]',
    accentTextClass: 'text-[var(--accent-primary)]',
    badgeTone: 'green',
    posterTag: 'Certificate Provided',
    sampleTitle: 'Handwriting Correction & Drills',
    sampleSummary:
      'Diagnose posture, pencil grip, slant, and spacing to coach neat print and cursive writing.',
    sampleVisual: 'handwriting',
  },
};

export function getCourseCatalogMeta(slug: string): CourseCatalogMeta {
  return (
    COURSE_CATALOG_META[slug] ?? {
      slug,
      group: 'Math',
      audience: 'Kids',
      ageRange: 'Ages 6–15',
      mode: 'both',
      modeLabel: 'Online & Offline',
      format: 'both',
      formatLabel: 'Group & 1-on-1',
      accentHex: '#11522b',
      accentBgClass: 'bg-[var(--surface-tint)]',
      accentBorderClass: 'border-[var(--border-default)]',
      accentTextClass: 'text-[var(--accent-primary)]',
      badgeTone: 'green',
      sampleTitle: 'Structured Skill Practice',
      sampleSummary: 'Guided practice in English and Tamil with live instructor support.',
      sampleVisual: 'abacus',
    }
  );
}
