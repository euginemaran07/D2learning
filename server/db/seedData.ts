import type {
  CourseDTO,
  FaqDTO,
  MentorDTO,
  ProgramDTO,
  ResourceDTO,
} from '../../shared/types/domain';

export const SEED_MENTORS: Omit<MentorDTO, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'mentor-arun',
    userId: 'user-teacher-arun',
    name: 'Arun Kumar',
    initials: 'AK',
    badge: '14+ Yrs Exp',
    role: 'Lead Architect · Programming & Cloud',
    bio: 'Ex-Staff Engineer with 14+ years building high-throughput distributed systems. Passionate about clean architecture and mentored 1,200+ developers.',
    coreSkills: 'Go, Kubernetes, C++',
    experienceYears: '14+ Years',
    studentsMentored: '1,240+ Learners',
    officeHours: 'Tue & Thu · 6:00 PM – 8:30 PM IST',
    accentTone: 'emerald',
    featured: true,
  },
  {
    id: 'mentor-sharma',
    userId: 'user-teacher-sharma',
    name: 'Dr. R. Sharma',
    initials: 'RS',
    badge: 'PhD Comp. Math',
    role: 'Head of AI & Applied Mathematics',
    bio: 'AI Research Scientist and former university faculty with PhD in Computational Mathematics. Specializes in neural networks and foundational linear algebra.',
    coreSkills: 'PyTorch, Math, LLMs',
    experienceYears: '12+ Years',
    studentsMentored: '980+ Learners',
    officeHours: 'Wed & Sat · 5:00 PM – 7:30 PM IST',
    accentTone: 'orange',
    featured: true,
  },
  {
    id: 'mentor-vikas',
    userId: null,
    name: 'Vikas Nair',
    initials: 'VN',
    badge: 'Hardware Specialist',
    role: 'Director of Embedded Systems & IoT',
    bio: 'Robotics hardware specialist with patents in IoT sensor networks. Dedicated to bringing physical computing and hands-on hardware to every student.',
    coreSkills: 'ARM, RTOS, PCB Design',
    experienceYears: '11+ Years',
    studentsMentored: '760+ Learners',
    officeHours: 'Mon & Fri · 6:30 PM – 8:30 PM IST',
    accentTone: 'teal',
    featured: true,
  },
  {
    id: 'mentor-sneha',
    userId: null,
    name: 'Prof. Sneha Mishra',
    initials: 'SM',
    badge: 'STEM Academic Lead',
    role: 'Head of STEM & Mathematical Foundations',
    bio: '15 years of university teaching experience simplifying calculus, mechanics, and algorithmic proofs for aspiring engineers.',
    coreSkills: 'Calculus, Linear Algebra, Physics',
    experienceYears: '15+ Years',
    studentsMentored: '2,100+ Learners',
    officeHours: 'Tue & Sat · 4:00 PM – 6:30 PM IST',
    accentTone: 'emerald',
    featured: false,
  },
  {
    id: 'mentor-priya',
    userId: null,
    name: 'Priya Ganguly',
    initials: 'PG',
    badge: 'Career & Talent Lead',
    role: 'Head of Talent & Placement',
    bio: 'Former Principal Technical Recruiter and Engineering Manager coaching graduates on system design communication and offer negotiation.',
    coreSkills: 'System Design, Hiring Rubrics, Leadership',
    experienceYears: '10+ Years',
    studentsMentored: '1,450+ Learners',
    officeHours: 'Wed & Fri · 5:30 PM – 8:00 PM IST',
    accentTone: 'orange',
    featured: false,
  },
  {
    id: 'mentor-siddharth',
    userId: null,
    name: 'Siddharth Kapoor',
    initials: 'SK',
    badge: 'Cloud Infrastructure',
    role: 'Principal Backend & DevOps Instructor',
    bio: 'Specializes in high-availability Python microservices, database internals, and resilient Kubernetes production deployments.',
    coreSkills: 'Python, FastAPI, PostgreSQL, Docker',
    experienceYears: '9+ Years',
    studentsMentored: '820+ Learners',
    officeHours: 'Thu & Sat · 6:00 PM – 8:00 PM IST',
    accentTone: 'teal',
    featured: false,
  },
];

export const SEED_COURSES: Omit<CourseDTO, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'fullstack-web-mastery',
    slug: 'fullstack-web-mastery',
    title: 'Full-Stack Web Engineering Mastery',
    description:
      'Master modern React, Node.js, Next.js, and PostgreSQL through building 8 enterprise production-grade web applications.',
    category: 'Programming & Dev',
    level: 'Intermediate',
    instructorId: 'user-teacher-arun',
    instructorName: 'Arun Kumar',
    instructorInitials: 'AK',
    instructorRole: 'Ex-Senior Tech Lead',
    durationLabel: '12 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '48 Lessons',
    originalPriceInr: 18999,
    priceInr: 8499,
    isFree: false,
    isNew: false,
    rating: 4.9,
    reviewCount: '1.4k',
    popularityRank: 1,
    imageUrl: '/media/course_fullstack_ai',
    syllabus: [
      'Module 1: TypeScript Architecture & Modern DOM Internals',
      'Module 2: React 19 Patterns, State Machines & Server Actions',
      'Module 3: Scalable REST & GraphQL APIs with Node.js and PostgreSQL',
      'Module 4: Production CI/CD, Docker Containers & Edge Caching',
    ],
    outcomes: [
      'Deploy 8 production-grade full-stack projects with automated tests',
      'Weekly 1-on-1 architecture & pull-request reviews',
      'QR-verifiable Root Academy Certification',
    ],
    status: 'published',
  },
  {
    id: 'applied-ai-bootcamp',
    slug: 'applied-ai-bootcamp',
    title: 'Applied AI & Deep Learning Bootcamp',
    description:
      'Hands-on neural networks, PyTorch, predictive analytics, LLM fine-tuning, and deployment on AWS cloud clusters.',
    category: 'Data Science & AI',
    level: 'Advanced',
    instructorId: 'user-teacher-sharma',
    instructorName: 'Dr. R. Sharma',
    instructorInitials: 'RS',
    instructorRole: 'AI Research Scientist',
    durationLabel: '16 Weeks',
    durationBucket: '3+ Months',
    lessonsLabel: '64 Lessons',
    originalPriceInr: 24000,
    priceInr: 11999,
    isFree: false,
    isNew: true,
    rating: 4.95,
    reviewCount: '980',
    popularityRank: 2,
    imageUrl: '/media/hero_academy_workspace',
    syllabus: [
      'Module 1: Linear Algebra, Matrix Calculus & Probability Foundations',
      'Module 2: Deep Neural Networks, Backpropagation & PyTorch Pipelines',
      'Module 3: Transformer Attention, RAG Systems & LoRA Fine-Tuning',
      'Module 4: Model Quantization, Serving Latency & MLOps Telemetry',
    ],
    outcomes: [
      'Train and benchmark custom PyTorch & LLM inference endpoints',
      'Receive research-grade feedback from PhD AI faculty',
      'Capstone evaluated on real-world enterprise datasets',
    ],
    status: 'published',
  },
  {
    id: 'embedded-robotics-iot',
    slug: 'embedded-robotics-iot',
    title: 'Embedded Robotics & Smart IoT Lab',
    description:
      'Build real connected circuits with Arduino, ESP32, wireless sensor arrays, and MQTT cloud automation.',
    category: 'Electronics & IoT',
    level: 'Beginner',
    instructorId: null,
    instructorName: 'Vikas Nair',
    instructorInitials: 'VN',
    instructorRole: 'Robotics Engineer',
    durationLabel: '10 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '36 Labs',
    originalPriceInr: 14500,
    priceInr: 6999,
    isFree: false,
    isNew: false,
    rating: 4.88,
    reviewCount: '650',
    popularityRank: 4,
    imageUrl: '/media/course_embedded_iot',
    syllabus: [
      'Module 1: Digital Logic, Oscilloscope Probing & Circuit Safety',
      'Module 2: ESP32 & ARM Cortex Firmware in Embedded C/C++',
      'Module 3: I2C, SPI, UART Sensor Arrays & Servo Actuation',
      'Module 4: FreeRTOS Scheduling, MQTT Brokers & Edge Telemetry',
    ],
    outcomes: [
      'Physical microcontroller & sensor hardware kit shipped to your door',
      'Build an autonomous PID line-following & telemetry rover',
      'Lab safety and PCB schematic design portfolio',
    ],
    status: 'published',
  },
  {
    id: 'core-stem-math',
    slug: 'core-stem-math',
    title: 'Core STEM & Mathematical Reasoning',
    description:
      'Strengthen fundamental calculus, linear algebra, and mechanics with structured conceptual problem-solving sets.',
    category: 'Academic Foundation',
    level: 'All Levels',
    instructorId: null,
    instructorName: 'Prof. Sneha Mishra',
    instructorInitials: 'SM',
    instructorRole: 'Head of STEM Academics',
    durationLabel: '8 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '32 Lessons',
    originalPriceInr: null,
    priceInr: 0,
    isFree: true,
    isNew: false,
    rating: 4.92,
    reviewCount: '810',
    popularityRank: 5,
    imageUrl: '/media/resources_study_desk',
    syllabus: [
      'Module 1: Limits, Differential Calculus & Optimization Intuition',
      'Module 2: Vector Spaces, Eigenvalues & Matrix Decompositions',
      'Module 3: Newtonian Mechanics, Force Diagrams & Energy Conservation',
      'Module 4: Discrete Mathematics, Combinatorics & Algorithmic Proofs',
    ],
    outcomes: [
      'Solve 120+ guided engineering examination problems',
      'Build rock-solid analytical confidence before CS or EE degrees',
      'Open-access certificate upon scoring 80%+ on final assessment',
    ],
    status: 'published',
  },
  {
    id: 'executive-communication-placement',
    slug: 'executive-communication-placement',
    title: 'Executive Communication & Placement',
    description:
      'Mock technical interviews, CV architecture, leadership negotiation, and direct recruiter networking pipelines.',
    category: 'Skill & Career Dev',
    level: 'Beginner',
    instructorId: null,
    instructorName: 'Priya Ganguly',
    instructorInitials: 'PG',
    instructorRole: 'Head of Talent & Placement',
    durationLabel: '6 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '24 Workshops',
    originalPriceInr: 9999,
    priceInr: 4999,
    isFree: false,
    isNew: false,
    rating: 4.97,
    reviewCount: '1.2k',
    popularityRank: 3,
    imageUrl: '/media/career_workshop_seminar',
    syllabus: [
      'Module 1: High-Impact Engineering Resume & GitHub Storytelling',
      'Module 2: Whiteboard System Design & Live Coding Communication',
      'Module 3: Behavioral Leadership Rubrics & Conflict Resolution',
      'Module 4: Offer Evaluation, Compensation Negotiation & Referrals',
    ],
    outcomes: [
      '4 live mock interviews with detailed rubric scorecards',
      'Direct alumni referral review and portfolio audit',
      '94% interview conversion boost within 90 days of completion',
    ],
    status: 'published',
  },
  {
    id: 'python-cloud-microservices',
    slug: 'python-cloud-microservices',
    title: 'Python Cloud Backend & Microservices',
    description:
      'FastAPI, Docker containerization, Redis caching, CI/CD automated pipelines, and asynchronous architecture.',
    category: 'Programming & Dev',
    level: 'Intermediate',
    instructorId: 'user-teacher-arun',
    instructorName: 'Siddharth Kapoor',
    instructorInitials: 'SK',
    instructorRole: 'Cloud Infrastructure Lead',
    durationLabel: '10 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '40 Lessons',
    originalPriceInr: 16000,
    priceInr: 7499,
    isFree: false,
    isNew: true,
    rating: 4.89,
    reviewCount: '740',
    popularityRank: 6,
    imageUrl: '/media/course_fullstack_ai',
    syllabus: [
      'Module 1: Async Python Internals, Pydantic & FastAPI Service Design',
      'Module 2: PostgreSQL Indexing, Redis Queues & Rate Limiting',
      'Module 3: Multi-Stage Docker Builds & Kubernetes Deployments',
      'Module 4: Observability, Structured Logging & Load Testing',
    ],
    outcomes: [
      'Build a fault-tolerant distributed order & telemetry service',
      'Master production profiling and SQL query optimization',
      'End-of-track architecture review with Cloud Leads',
    ],
    status: 'published',
  },
  {
    id: 'git-linux-sprint',
    slug: 'git-linux-sprint',
    title: 'Git Internals, Linux Shell & Dev Workflows',
    description:
      'Rapid 3-week practical sprint covering Bash automation, SSH tunneling, interactive rebasing, and terminal productivity.',
    category: 'Programming & Dev',
    level: 'Beginner',
    instructorId: 'user-teacher-arun',
    instructorName: 'Arun Kumar',
    instructorInitials: 'AK',
    instructorRole: 'Ex-Senior Tech Lead',
    durationLabel: '3 Weeks',
    durationBucket: '1-4 Weeks',
    lessonsLabel: '15 Labs',
    originalPriceInr: 4999,
    priceInr: 2499,
    isFree: false,
    isNew: true,
    rating: 4.85,
    reviewCount: '520',
    popularityRank: 7,
    imageUrl: '/media/hero_academy_workspace',
    syllabus: [
      'Module 1: POSIX Shell Scripting, Pipes & Process Management',
      'Module 2: Git Object Graph, Interactive Rebase & Bisect Debugging',
      'Module 3: Remote Server Hardening, SSH Keys & Systemd Services',
    ],
    outcomes: [
      'Automate local dev environments and deployment scripts cleanly',
      'Eliminate merge conflicts with confident branching workflows',
    ],
    status: 'published',
  },
  {
    id: 'pcb-design-rtos',
    slug: 'pcb-design-rtos',
    title: 'Multi-Layer PCB Design & FreeRTOS Firmware',
    description:
      'Design production 4-layer KiCad circuit boards, impedance-matched traces, and deterministic real-time firmware.',
    category: 'Electronics & IoT',
    level: 'Advanced',
    instructorId: null,
    instructorName: 'Vikas Nair',
    instructorInitials: 'VN',
    instructorRole: 'Robotics Engineer',
    durationLabel: '14 Weeks',
    durationBucket: '3+ Months',
    lessonsLabel: '44 Labs',
    originalPriceInr: 21000,
    priceInr: 10499,
    isFree: false,
    isNew: false,
    rating: 4.91,
    reviewCount: '410',
    popularityRank: 8,
    imageUrl: '/media/course_embedded_iot',
    syllabus: [
      'Module 1: Schematic Capture, Power Integrity & Decoupling Strategy',
      'Module 2: 4-Layer PCB Layout, Ground Planes & Gerber Fabrication',
      'Module 3: FreeRTOS Tasks, Semaphores & DMA Interrupt Handling',
    ],
    outcomes: [
      'Fabricate and bring up your custom STM32 controller board',
      'Master oscilloscope logic analysis and EMC layout rules',
    ],
    status: 'published',
  },
  {
    id: 'data-analytics-sql-bi',
    slug: 'data-analytics-sql-bi',
    title: 'Data Analytics, SQL & Executive Dashboards',
    description:
      'Transform raw operational tables into clear visual narratives using PostgreSQL window functions, Python Pandas, and BI.',
    category: 'Data Science & AI',
    level: 'Beginner',
    instructorId: 'user-teacher-sharma',
    instructorName: 'Dr. R. Sharma',
    instructorInitials: 'RS',
    instructorRole: 'AI Research Scientist',
    durationLabel: '4 Weeks',
    durationBucket: '1-4 Weeks',
    lessonsLabel: '20 Lessons',
    originalPriceInr: 8500,
    priceInr: 3999,
    isFree: false,
    isNew: false,
    rating: 4.82,
    reviewCount: '890',
    popularityRank: 9,
    imageUrl: '/media/resources_study_desk',
    syllabus: [
      'Module 1: Relational Modeling, CTEs & Window Functions in SQL',
      'Module 2: Data Cleaning & Exploratory Analysis with Pandas',
      'Module 3: Cohort Retention Metrics & Stakeholder Storytelling',
    ],
    outcomes: [
      'Publish 3 interactive business intelligence case studies',
      'Write production analytical SQL queries under 50ms',
    ],
    status: 'published',
  },
];

export const SEED_PROGRAMS: Omit<ProgramDTO, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'track-fullstack',
    slug: 'track-fullstack',
    badge: 'Software Engineering',
    levelTag: 'Intermediate',
    title: 'Full-Stack Software Engineering',
    summary:
      'Architect enterprise applications, frontend modern reactive interfaces, cloud backends, and robust CI/CD pipelines.',
    duration: '24 Weeks · Part/Full-time',
    level: 'Beginner to Advanced',
    curriculumSummary: '12 Structured Courses',
    footerNote: 'Cohort Starting Soon',
    categoryFilter: 'Programming & Dev',
    imageUrl: '/media/course_fullstack_ai',
    accentTheme: 'emerald',
    wideCard: false,
    milestones: [
      {
        phase: 'Weeks 1–6',
        title: 'Foundations & Type-Safe Frontend Systems',
        details:
          'HTML semantics, Tailwind CSS systems, TypeScript rigor, and accessible React component architecture.',
      },
      {
        phase: 'Weeks 7–14',
        title: 'Distributed Backends & Relational Data',
        details:
          'Node.js, PostgreSQL schema normalization, Redis caching, OAuth2 flows, and automated integration testing.',
      },
      {
        phase: 'Weeks 15–24',
        title: 'Cloud Deployment & Senior Capstone',
        details:
          'Container orchestration, observability dashboards, load testing, and 1-on-1 principal engineer code audits.',
      },
    ],
    deliverables: [
      '4 Production Capstone Deployments',
      'Weekly 1-on-1 Live Mentor Reviews',
      'Verified LinkedIn & QR Credential',
    ],
    status: 'published',
  },
  {
    id: 'track-ai',
    slug: 'track-ai',
    badge: 'Artificial Intelligence',
    levelTag: 'Advanced',
    title: 'Applied AI & Data Intelligence',
    summary:
      'Master predictive algorithms, neural deep learning architectures, Large Language Models (LLMs), and scalable MLOps.',
    duration: '28 Weeks · Immersive',
    level: 'Intermediate to Advanced',
    curriculumSummary: '14 Practical Courses',
    footerNote: 'High Demand',
    categoryFilter: 'Data Science & AI',
    imageUrl: '/media/hero_academy_workspace',
    accentTheme: 'amber',
    wideCard: false,
    milestones: [
      {
        phase: 'Weeks 1–8',
        title: 'Statistical Modeling & Applied Linear Algebra',
        details:
          'Vector calculus, Bayesian inference, scikit-learn pipelines, and reproducible experiment tracking.',
      },
      {
        phase: 'Weeks 9–18',
        title: 'Deep Learning & Transformer Architectures',
        details:
          'PyTorch autograd, convolutional networks, attention mechanisms, and domain-specific LLM fine-tuning.',
      },
      {
        phase: 'Weeks 19–28',
        title: 'Evaluation Rubrics & Cloud MLOps',
        details:
          'RAG retrieval quality benchmarks, GPU inference serving, drift detection, and capstone research defense.',
      },
    ],
    deliverables: [
      'End-to-End LLM & Vision Systems',
      'PhD Faculty Research Reviews',
      'GPU Sandbox Credits Included',
    ],
    status: 'published',
  },
  {
    id: 'track-iot',
    slug: 'track-iot',
    badge: 'Embedded Hardware',
    levelTag: 'Lab Intensive',
    title: 'Embedded Robotics & Smart IoT',
    summary:
      'Hands-on microcontroller programming, sensor interfacing, PCB design, real-time operating systems, and IoT telemetries.',
    duration: '20 Weeks · Lab Intensive',
    level: 'All Levels Welcome',
    curriculumSummary: '10 Hands-on Labs & Modules',
    footerNote: 'Hardware Kit Provided',
    categoryFilter: 'Electronics & IoT',
    imageUrl: '/media/course_embedded_iot',
    accentTheme: 'teal',
    wideCard: false,
    milestones: [
      {
        phase: 'Weeks 1–6',
        title: 'Circuit Foundations & Bare-Metal C',
        details:
          'Register-level GPIO, PWM motor control, ADC sampling, and multimeter/oscilloscope diagnostics.',
      },
      {
        phase: 'Weeks 7–14',
        title: 'ESP32, FreeRTOS & Custom PCB Layout',
        details:
          'Multi-threaded sensor fusion, 4-layer KiCad PCB routing, and low-power wireless telemetry.',
      },
      {
        phase: 'Weeks 15–20',
        title: 'Autonomous Robotics Capstone',
        details:
          'PID feedback loops, MQTT cloud fleet dashboard, and live hardware demonstration.',
      },
    ],
    deliverables: [
      'Shipped ESP32 & Sensor Lab Kit',
      'Custom Fabricated PCB Project',
      'Live Hardware Benchmark Review',
    ],
    status: 'published',
  },
  {
    id: 'track-stem',
    slug: 'track-stem',
    badge: 'Core STEM',
    levelTag: 'Foundational',
    title: 'STEM & Core Academic Foundations',
    summary:
      'Fortify fundamental mathematics, algorithmic thinking, physics principles, and analytical problem-solving skills.',
    duration: '16 Weeks · Flexible',
    level: 'High School & College',
    curriculumSummary: '8 Core Foundation Modules',
    footerNote: 'Concept Mastery',
    categoryFilter: 'Academic Foundation',
    imageUrl: '/media/resources_study_desk',
    accentTheme: 'forest',
    wideCard: false,
    milestones: [
      {
        phase: 'Weeks 1–5',
        title: 'Visual Calculus & Analytic Geometry',
        details:
          'Intuitive derivatives, integration methods, differential equations, and physical motion modeling.',
      },
      {
        phase: 'Weeks 6–11',
        title: 'Linear Algebra & Discrete Logic',
        details:
          'Matrix transformations, eigenvalues, graph theory, and formal mathematical proof techniques.',
      },
      {
        phase: 'Weeks 12–16',
        title: 'Applied Physics & Algorithmic Thinking',
        details:
          'Electromagnetism basics, computational problem sets, and competitive STEM readiness.',
      },
    ],
    deliverables: [
      '120+ Solved Concept Problem Sets',
      'Weekly Live Doubt-Clearing Labs',
      'Diagnostic Mastery Transcript',
    ],
    status: 'published',
  },
  {
    id: 'track-career',
    slug: 'track-career',
    badge: 'Leadership & Career',
    levelTag: 'Placement Focused',
    title: 'Executive Skills & Career Placement',
    summary:
      'Polished communication, technical interview mastery, strategic leadership, negotiation, and high-impact resume portfolio creation.',
    duration: '12 Weeks · Workshops',
    level: 'Career Transitioners',
    curriculumSummary: '6 Masterclasses',
    footerNote: 'Mock Interviews Included',
    categoryFilter: 'Skill & Career Dev',
    imageUrl: '/media/career_workshop_seminar',
    accentTheme: 'orange',
    wideCard: true,
    milestones: [
      {
        phase: 'Weeks 1–4',
        title: 'Portfolio Architecture & Technical Storytelling',
        details:
          'Crafting quantifiable engineering case studies, ATS-clear resumes, and crisp GitHub README documentation.',
      },
      {
        phase: 'Weeks 5–8',
        title: 'System Design & Live Coding Mastery',
        details:
          'Structured whiteboard communication, trade-off articulation, and timed algorithmic dry runs.',
      },
      {
        phase: 'Weeks 9–12',
        title: 'Executive Presence & Placement Sprints',
        details:
          '4 scored mock interviews, salary negotiation simulations, and warm hiring-partner introductions.',
      },
    ],
    deliverables: [
      '4 Scored Mock Interviews',
      '1-on-1 Hiring Manager Audit',
      'Alumni Referral Network Access',
    ],
    status: 'published',
  },
];

export const SEED_RESOURCES: Omit<ResourceDTO, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'res-react19-cheatsheet',
    slug: 'res-react19-cheatsheet',
    title: 'Modern Full-Stack Architecture & React 19 Cheat Sheet',
    summary:
      'Comprehensive reference notes covering server components, state management workflows, and production API design patterns.',
    domain: 'Programming & Dev',
    category: 'Study Notes',
    format: 'PDF Guide',
    formatLabel: 'PDF Guide · 42 Pages',
    visibility: 'public',
    courseId: null,
    fileId: null,
    rating: 4.9,
    downloadsCount: 1840,
    accentColor: 'emerald',
    previewSections: [
      {
        heading: '1. Component Boundaries & Data Flow',
        content:
          'Keep state co-located close to the leaf nodes that consume it. Lift shared state only when sibling views require synchronized mutations or URL-synced persistence.',
      },
      {
        heading: '2. Type-Safe API Contracts',
        content:
          'Validate request payloads at runtime boundaries with explicit schemas, return structured error codes, and avoid leaking database columns directly to UI props.',
      },
      {
        heading: '3. Performance Checklist',
        content:
          'Measure interaction-to-next-paint (INP), defer heavy chart bundles lazily, and keep animations strictly on compositor properties (transform and opacity).',
      },
    ],
    codeSnippet: `export async function fetchAcademyResource<T>(url: string): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) throw new Error(\`HTTP \${res.status}\`);
    return (await res.json()) as T;
  } finally {
    clearTimeout(timer);
  }
}`,
  },
  {
    id: 'res-pytorch-math',
    slug: 'res-pytorch-math',
    title: 'Foundations of Deep Learning: Math & PyTorch Cheatsheet',
    summary:
      'Intuitive visual breakdowns of tensor operations, backpropagation equations, and practical transformer architecture implementations.',
    domain: 'Data Science & AI',
    category: 'Tutorials & Walkthroughs',
    format: 'Interactive Notebook',
    formatLabel: 'Interactive Notebook · .ipynb',
    visibility: 'public',
    courseId: null,
    fileId: null,
    rating: 4.95,
    downloadsCount: 2800,
    accentColor: 'orange',
    previewSections: [
      {
        heading: '1. Tensor Broadcasting & Shape Discipline',
        content:
          'Annotate every tensor transformation with explicit shape comments (e.g. [B, T, D]) to catch silent broadcasting mismatches before training.',
      },
      {
        heading: '2. Scaled Dot-Product Attention',
        content:
          'Attention(Q, K, V) = softmax((Q K^T) / sqrt(d_k)) V — dividing by sqrt(d_k) prevents dot-product magnitudes from saturating softmax gradients.',
      },
    ],
    codeSnippet: `import torch
import torch.nn.functional as F

def scaled_attention(q, k, v):
    d_k = q.size(-1)
    scores = torch.matmul(q, k.transpose(-2, -1)) / (d_k ** 0.5)
    weights = F.softmax(scores, dim=-1)
    return torch.matmul(weights, v)`,
  },
  {
    id: 'res-esp32-handbook',
    slug: 'res-esp32-handbook',
    title: 'ESP32 & Arduino Sensor Interfacing Master Handbook',
    summary:
      'Step-by-step wiring diagrams, pinout configurations, and production C++ code snippets for 25+ standard sensors and telemetry.',
    domain: 'Electronics & IoT',
    category: 'Practice Sets & Labs',
    format: 'Code Repo',
    formatLabel: 'Schematics & Code Pack',
    visibility: 'public',
    courseId: null,
    fileId: null,
    rating: 4.88,
    downloadsCount: 950,
    accentColor: 'teal',
    previewSections: [
      {
        heading: '1. Safe I2C Pull-Up Sizing',
        content:
          'Use 4.7k ohm pull-up resistors on SDA and SCL lines for 3.3V ESP32 buses running at 400 kHz Fast Mode to preserve crisp rising clock edges.',
      },
      {
        heading: '2. Non-Blocking Telemetry Loop',
        content:
          'Replace delay() calls with FreeRTOS vTaskDelayUntil or millis() state timers so Wi-Fi MQTT heartbeats remain responsive during sensor reads.',
      },
    ],
    codeSnippet: `unsigned long lastSampleMs = 0;
const unsigned long SAMPLE_INTERVAL_MS = 500;

void loop() {
  unsigned long now = millis();
  if (now - lastSampleMs >= SAMPLE_INTERVAL_MS) {
    lastSampleMs = now;
    publishTelemetrySample();
  }
}`,
  },
  {
    id: 'res-calculus-linalg',
    slug: 'res-calculus-linalg',
    title: 'Calculus & Linear Algebra for Computer Science Engineers',
    summary:
      '120+ solved examination problems focusing on vectors, eigenvalues, matrix decompositions, and multivariable rate problems.',
    domain: 'Academic Foundation',
    category: 'Practice Sets & Labs',
    format: 'PDF Guide',
    formatLabel: 'Problem Set · PDF',
    visibility: 'public',
    courseId: null,
    fileId: null,
    rating: 4.92,
    downloadsCount: 3100,
    accentColor: 'green',
    previewSections: [
      {
        heading: '1. Eigenvalues & Spectral Decomposition',
        content:
          'For any real symmetric matrix A, eigenvalues are real and eigenvectors from distinct eigenspaces are orthogonal: A = Q Lambda Q^T.',
      },
      {
        heading: '2. Directional Derivatives & Gradient Descent',
        content:
          'The gradient vector points in the direction of steepest ascent; stepping opposite to the gradient minimizes smooth convex loss surfaces.',
      },
    ],
    codeSnippet: null,
  },
  {
    id: 'res-interview-playbook',
    slug: 'res-interview-playbook',
    title: 'Tech Interview Playbook: System Design & Behavioral Rubrics',
    summary:
      'Tested frameworks for surviving senior engineering interviews, whiteboard system architectural challenges, and salary negotiation tips.',
    domain: 'Career & Placement',
    category: 'Career Guides & Interview Prep',
    format: 'PDF Guide',
    formatLabel: 'Handbook & Templates',
    visibility: 'public',
    courseId: null,
    fileId: null,
    rating: 4.98,
    downloadsCount: 4400,
    accentColor: 'amber',
    previewSections: [
      {
        heading: '1. The 4-Step System Design Cadence',
        content:
          'Clarify scale & constraints (5 min) -> Define core APIs & data schema (10 min) -> High-level architecture & bottlenecks (20 min) -> Reliability & telemetry trade-offs (10 min).',
      },
      {
        heading: '2. Quantified Behavioral Stories',
        content:
          'Frame every leadership example with Context -> Specific Action You Owned -> Measurable Outcome (latency reduced, incidents prevented, revenue saved).',
      },
    ],
    codeSnippet: null,
  },
  {
    id: 'res-docker-k8s',
    slug: 'res-docker-k8s',
    title: 'Containerization & Microservices Deployment Quick Reference',
    summary:
      'Essential command reference, production multi-stage Dockerfiles, and Helm chart manifests for clean cloud deployments.',
    domain: 'Programming & Dev',
    category: 'Tutorials & Walkthroughs',
    format: 'Code Repo',
    formatLabel: 'Docker & K8s QuickRef',
    visibility: 'public',
    courseId: null,
    fileId: null,
    rating: 4.86,
    downloadsCount: 1500,
    accentColor: 'emerald',
    previewSections: [
      {
        heading: '1. Multi-Stage Dockerfile Pattern',
        content:
          'Compile TypeScript or Go binaries in a builder stage, then copy only compiled artifacts and production dependencies into a minimal runtime image.',
      },
      {
        heading: '2. Graceful Shutdown & Probes',
        content:
          'Handle SIGTERM to drain active HTTP connections before exiting, and expose /healthz readiness checks for zero-downtime rolling updates.',
      },
    ],
    codeSnippet: `FROM node:22-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build`,
  },
  {
    id: 'res-fullstack-capstone-rubric',
    slug: 'res-fullstack-capstone-rubric',
    title: 'Full-Stack Capstone Evaluation Rubric & Architecture Starter',
    summary:
      'Enrolled cohort pack containing production PR checklist, database indexing benchmarks, and security audit criteria.',
    domain: 'Programming & Dev',
    category: 'Practice Sets & Labs',
    format: 'PDF Guide',
    formatLabel: 'Cohort Pack · PDF',
    visibility: 'enrolled',
    courseId: 'fullstack-web-mastery',
    fileId: null,
    rating: 4.96,
    downloadsCount: 410,
    accentColor: 'emerald',
    previewSections: [
      {
        heading: '1. Pull Request & Automated Testing Bar',
        content:
          'Every capstone milestone requires typed API validation, migration rollback safety, and integration coverage on auth & ownership guards.',
      },
    ],
    codeSnippet: null,
  },
];

export const SEED_FAQS: Omit<FaqDTO, 'createdAt'>[] = [
  {
    id: 'faq-1',
    question: 'How quickly will an academic advisor respond to my message?',
    answer:
      'Our admissions and advisory team typically responds within 2 to 4 working hours during official business days (Monday to Saturday, 8:30 AM – 8:30 PM IST). For urgent batch inquiries, feel free to call our direct helpline at +91 98765 43210.',
    sortOrder: 1,
    isPublished: true,
  },
  {
    id: 'faq-2',
    question: 'Can I schedule a one-on-one session with a mentor before enrolling?',
    answer:
      'Yes! We offer complimentary 20-minute 1-on-1 counseling calls where an industry practitioner reviews your current technical background, target job roles, and recommends the most aligned learning path with zero high-pressure sales.',
    sortOrder: 2,
    isPublished: true,
  },
  {
    id: 'faq-3',
    question: 'What learning formats are available (self-paced vs. live cohorts)?',
    answer:
      'All our foundational and advanced tracks feature a hybrid blend: structured on-demand HD lecture modules paired with mandatory live weekend masterclasses, code reviews, and weekly doubt clearance sessions.',
    sortOrder: 3,
    isPublished: true,
  },
  {
    id: 'faq-4',
    question: 'Do you offer corporate upskilling programs for engineering teams?',
    answer:
      'Yes, we partner with startups and enterprise tech organizations to deliver customized bootcamps in Full-Stack, Generative AI, Embedded Systems, and Cloud Microservices with direct progress reporting dashboards.',
    sortOrder: 4,
    isPublished: true,
  },
];
