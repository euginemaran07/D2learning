import {
  CourseItem,
  FAQItem,
  MentorProfile,
  ProgramTrack,
  ResourceItem,
} from '../types';

export const IMAGES = {
  heroWorkspace: '/src/assets/images/hero_academy_workspace_1796134103425.jpg',
  fullstackAi: '/src/assets/images/course_fullstack_ai_1796134103884.jpg',
  embeddedIot: '/src/assets/images/course_embedded_iot_1796134105102.jpg',
  resourcesDesk: '/src/assets/images/resources_study_desk_1796134104357.jpg',
  campusHub: '/src/assets/images/campus_mentorship_hub_1796134105870.jpg',
  careerSeminar: '/src/assets/images/career_workshop_seminar_1796134106514.jpg',
};

export const HOME_PROGRAMS_SUMMARY = [
  {
    id: 'prog-dev',
    category: 'Programming & Dev' as const,
    title: 'Programming & Development',
    description: 'Build real-world software and development skills.',
    cardBg: 'bg-[#f0faf5] border-emerald-100/70',
    iconColor: 'text-emerald-700',
    btnBg: 'bg-emerald-700 hover:bg-emerald-800',
    iconType: 'code' as const,
  },
  {
    id: 'prog-ai',
    category: 'Data Science & AI' as const,
    title: 'Data Science & AI',
    description: 'Learn data, analytics and AI with practical projects.',
    cardBg: 'bg-[#fff7ee] border-amber-100/70',
    iconColor: 'text-amber-500',
    btnBg: 'bg-amber-500 hover:bg-amber-600',
    iconType: 'chart' as const,
  },
  {
    id: 'prog-iot',
    category: 'Electronics & IoT' as const,
    title: 'Electronics & IoT',
    description: 'Explore electronics, embedded systems and smart IoT solutions.',
    cardBg: 'bg-[#f0f9f9] border-cyan-100/70',
    iconColor: 'text-teal-600',
    btnBg: 'bg-teal-700 hover:bg-teal-800',
    iconType: 'chip' as const,
  },
  {
    id: 'prog-stem',
    category: 'Academic Foundation' as const,
    title: 'Academic Foundation',
    description: 'Strengthen core concepts for long-term success.',
    cardBg: 'bg-[#f2faf3] border-emerald-100/70',
    iconColor: 'text-emerald-600',
    btnBg: 'bg-emerald-700 hover:bg-emerald-800',
    iconType: 'cap' as const,
  },
  {
    id: 'prog-career',
    category: 'Skill & Career Dev' as const,
    title: 'Skill & Career Development',
    description: 'Build soft skills, career readiness and industry exposure.',
    cardBg: 'bg-[#fef8f0] border-amber-100/70',
    iconColor: 'text-orange-500',
    btnBg: 'bg-orange-500 hover:bg-orange-600',
    iconType: 'career' as const,
  },
];

export const COURSES_DATA: CourseItem[] = [
  {
    id: 'fullstack-web-mastery',
    title: 'Full-Stack Web Engineering Mastery',
    description:
      'Master modern React, Node.js, Next.js, and PostgreSQL through building 8 enterprise production-grade web applications.',
    category: 'Programming & Dev',
    level: 'Intermediate',
    instructor: 'Arun Kumar',
    instructorInitials: 'AK',
    instructorRole: 'Ex-Senior Tech Lead',
    rating: 4.9,
    reviewCount: '1.4k',
    durationLabel: '12 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '48 Lessons',
    originalPrice: '₹18,999',
    price: '₹8,499',
    numericPrice: 8499,
    popularityRank: 1,
    image: IMAGES.fullstackAi,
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
  },
  {
    id: 'applied-ai-bootcamp',
    title: 'Applied AI & Deep Learning Bootcamp',
    description:
      'Hands-on neural networks, PyTorch, predictive analytics, LLM fine-tuning, and deployment on AWS cloud clusters.',
    category: 'Data Science & AI',
    level: 'Advanced',
    instructor: 'Dr. R. Sharma',
    instructorInitials: 'DR',
    instructorRole: 'AI Research Scientist',
    rating: 4.95,
    reviewCount: '980',
    durationLabel: '16 Weeks',
    durationBucket: '3+ Months',
    lessonsLabel: '64 Lessons',
    originalPrice: '₹24,000',
    price: '₹11,999',
    numericPrice: 11999,
    isNew: true,
    popularityRank: 2,
    image: IMAGES.heroWorkspace,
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
  },
  {
    id: 'embedded-robotics-iot',
    title: 'Embedded Robotics & Smart IoT Lab',
    description:
      'Build real connected circuits with Arduino, ESP32, wireless sensor arrays, and MQTT cloud automation.',
    category: 'Electronics & IoT',
    level: 'Beginner',
    instructor: 'Vikas Nair',
    instructorInitials: 'VN',
    instructorRole: 'Robotics Engineer',
    rating: 4.88,
    reviewCount: '650',
    durationLabel: '10 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '36 Labs',
    originalPrice: '₹14,500',
    price: '₹6,999',
    numericPrice: 6999,
    popularityRank: 4,
    image: IMAGES.embeddedIot,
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
  },
  {
    id: 'core-stem-math',
    title: 'Core STEM & Mathematical Reasoning',
    description:
      'Strengthen fundamental calculus, linear algebra, and mechanics with structured conceptual problem-solving sets.',
    category: 'Academic Foundation',
    level: 'All Levels',
    instructor: 'Prof. Sneha Mishra',
    instructorInitials: 'SM',
    instructorRole: 'Head of STEM Academics',
    rating: 4.92,
    reviewCount: '810',
    durationLabel: '8 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '32 Lessons',
    price: 'Free Access',
    numericPrice: 0,
    isFree: true,
    popularityRank: 5,
    image: IMAGES.resourcesDesk,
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
  },
  {
    id: 'executive-communication-placement',
    title: 'Executive Communication & Placement',
    description:
      'Mock technical interviews, CV architecture, leadership negotiation, and direct recruiter networking pipelines.',
    category: 'Skill & Career Dev',
    level: 'Beginner',
    instructor: 'Priya Ganguly',
    instructorInitials: 'PG',
    instructorRole: 'Head of Talent & Placement',
    rating: 4.97,
    reviewCount: '1.2k',
    durationLabel: '6 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '24 Workshops',
    originalPrice: '₹9,999',
    price: '₹4,999',
    numericPrice: 4999,
    popularityRank: 3,
    image: IMAGES.careerSeminar,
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
  },
  {
    id: 'python-cloud-microservices',
    title: 'Python Cloud Backend & Microservices',
    description:
      'FastAPI, Docker containerization, Redis caching, CI/CD automated pipelines, and asynchronous architecture.',
    category: 'Programming & Dev',
    level: 'Intermediate',
    instructor: 'Siddharth Kapoor',
    instructorInitials: 'SK',
    instructorRole: 'Cloud Infrastructure Lead',
    rating: 4.89,
    reviewCount: '740',
    durationLabel: '10 Weeks',
    durationBucket: '1-3 Months',
    lessonsLabel: '40 Lessons',
    originalPrice: '₹16,000',
    price: '₹7,499',
    numericPrice: 7499,
    isNew: true,
    popularityRank: 6,
    image: IMAGES.fullstackAi,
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
  },
  {
    id: 'git-linux-sprint',
    title: 'Git Internals, Linux Shell & Dev Workflows',
    description:
      'Rapid 3-week practical sprint covering Bash automation, SSH tunneling, interactive rebasing, and terminal productivity.',
    category: 'Programming & Dev',
    level: 'Beginner',
    instructor: 'Arun Kumar',
    instructorInitials: 'AK',
    instructorRole: 'Ex-Senior Tech Lead',
    rating: 4.85,
    reviewCount: '520',
    durationLabel: '3 Weeks',
    durationBucket: '1-4 Weeks',
    lessonsLabel: '15 Labs',
    originalPrice: '₹4,999',
    price: '₹2,499',
    numericPrice: 2499,
    isNew: true,
    popularityRank: 7,
    image: IMAGES.heroWorkspace,
    syllabus: [
      'Module 1: POSIX Shell Scripting, Pipes & Process Management',
      'Module 2: Git Object Graph, Interactive Rebase & Bisect Debugging',
      'Module 3: Remote Server Hardening, SSH Keys & Systemd Services',
    ],
    outcomes: [
      'Automate local dev environments and deployment scripts cleanly',
      'Eliminate merge conflicts with confident branching workflows',
    ],
  },
  {
    id: 'pcb-design-rtos',
    title: 'Multi-Layer PCB Design & FreeRTOS Firmware',
    description:
      'Design production 4-layer KiCad circuit boards, impedance-matched traces, and deterministic real-time firmware.',
    category: 'Electronics & IoT',
    level: 'Advanced',
    instructor: 'Vikas Nair',
    instructorInitials: 'VN',
    instructorRole: 'Robotics Engineer',
    rating: 4.91,
    reviewCount: '410',
    durationLabel: '14 Weeks',
    durationBucket: '3+ Months',
    lessonsLabel: '44 Labs',
    originalPrice: '₹21,000',
    price: '₹10,499',
    numericPrice: 10499,
    popularityRank: 8,
    image: IMAGES.embeddedIot,
    syllabus: [
      'Module 1: Schematic Capture, Power Integrity & Decoupling Strategy',
      'Module 2: 4-Layer PCB Layout, Ground Planes & Gerber Fabrication',
      'Module 3: FreeRTOS Tasks, Semaphores & DMA Interrupt Handling',
    ],
    outcomes: [
      'Fabricate and bring up your custom STM32 controller board',
      'Master oscilloscope logic analysis and EMC layout rules',
    ],
  },
  {
    id: 'data-analytics-sql-bi',
    title: 'Data Analytics, SQL & Executive Dashboards',
    description:
      'Transform raw operational tables into clear visual narratives using PostgreSQL window functions, Python Pandas, and BI.',
    category: 'Data Science & AI',
    level: 'Beginner',
    instructor: 'Dr. R. Sharma',
    instructorInitials: 'DR',
    instructorRole: 'AI Research Scientist',
    rating: 4.82,
    reviewCount: '890',
    durationLabel: '4 Weeks',
    durationBucket: '1-4 Weeks',
    lessonsLabel: '20 Lessons',
    originalPrice: '₹8,500',
    price: '₹3,999',
    numericPrice: 3999,
    popularityRank: 9,
    image: IMAGES.resourcesDesk,
    syllabus: [
      'Module 1: Relational Modeling, CTEs & Window Functions in SQL',
      'Module 2: Data Cleaning & Exploratory Analysis with Pandas',
      'Module 3: Cohort Retention Metrics & Stakeholder Storytelling',
    ],
    outcomes: [
      'Publish 3 interactive business intelligence case studies',
      'Write production analytical SQL queries under 50ms',
    ],
  },
];

export const PROGRAMS_DATA: ProgramTrack[] = [
  {
    id: 'track-fullstack',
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
    image: IMAGES.fullstackAi,
    accentTheme: 'emerald',
    milestones: [
      {
        phase: 'Weeks 1–6',
        title: 'Foundations & Type-Safe Frontend Systems',
        details: 'HTML semantics, Tailwind CSS systems, TypeScript rigor, and accessible React component architecture.',
      },
      {
        phase: 'Weeks 7–14',
        title: 'Distributed Backends & Relational Data',
        details: 'Node.js, PostgreSQL schema normalization, Redis caching, OAuth2 flows, and automated integration testing.',
      },
      {
        phase: 'Weeks 15–24',
        title: 'Cloud Deployment & Senior Capstone',
        details: 'Container orchestration, observability dashboards, load testing, and 1-on-1 principal engineer code audits.',
      },
    ],
    deliverables: [
      '4 Production Capstone Deployments',
      'Weekly 1-on-1 Live Mentor Reviews',
      'Verified LinkedIn & QR Credential',
    ],
  },
  {
    id: 'track-ai',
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
    image: IMAGES.heroWorkspace,
    accentTheme: 'amber',
    milestones: [
      {
        phase: 'Weeks 1–8',
        title: 'Statistical Modeling & Applied Linear Algebra',
        details: 'Vector calculus, Bayesian inference, scikit-learn pipelines, and reproducible experiment tracking.',
      },
      {
        phase: 'Weeks 9–18',
        title: 'Deep Learning & Transformer Architectures',
        details: 'PyTorch autograd, convolutional networks, attention mechanisms, and domain-specific LLM fine-tuning.',
      },
      {
        phase: 'Weeks 19–28',
        title: 'Evaluation Rubrics & Cloud MLOps',
        details: 'RAG retrieval quality benchmarks, GPU inference serving, drift detection, and capstone research defense.',
      },
    ],
    deliverables: [
      'End-to-End LLM & Vision Systems',
      'PhD Faculty Research Reviews',
      'GPU Sandbox Credits Included',
    ],
  },
  {
    id: 'track-iot',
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
    image: IMAGES.embeddedIot,
    accentTheme: 'teal',
    milestones: [
      {
        phase: 'Weeks 1–6',
        title: 'Circuit Foundations & Bare-Metal C',
        details: 'Register-level GPIO, PWM motor control, ADC sampling, and multimeter/oscilloscope diagnostics.',
      },
      {
        phase: 'Weeks 7–14',
        title: 'ESP32, FreeRTOS & Custom PCB Layout',
        details: 'Multi-threaded sensor fusion, 4-layer KiCad PCB routing, and low-power wireless telemetry.',
      },
      {
        phase: 'Weeks 15–20',
        title: 'Autonomous Robotics Capstone',
        details: 'PID feedback loops, MQTT cloud fleet dashboard, and live hardware demonstration.',
      },
    ],
    deliverables: [
      'Shipped ESP32 & Sensor Lab Kit',
      'Custom Fabricated PCB Project',
      'Live Hardware Benchmark Review',
    ],
  },
  {
    id: 'track-stem',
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
    image: IMAGES.resourcesDesk,
    accentTheme: 'forest',
    milestones: [
      {
        phase: 'Weeks 1–5',
        title: 'Visual Calculus & Analytic Geometry',
        details: 'Intuitive derivatives, integration methods, differential equations, and physical motion modeling.',
      },
      {
        phase: 'Weeks 6–11',
        title: 'Linear Algebra & Discrete Logic',
        details: 'Matrix transformations, eigenvalues, graph theory, and formal mathematical proof techniques.',
      },
      {
        phase: 'Weeks 12–16',
        title: 'Applied Physics & Algorithmic Thinking',
        details: 'Electromagnetism basics, computational problem sets, and competitive STEM readiness.',
      },
    ],
    deliverables: [
      '120+ Solved Concept Problem Sets',
      'Weekly Live Doubt-Clearing Labs',
      'Diagnostic Mastery Transcript',
    ],
  },
  {
    id: 'track-career',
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
    image: IMAGES.careerSeminar,
    accentTheme: 'orange',
    wideCard: true,
    milestones: [
      {
        phase: 'Weeks 1–4',
        title: 'Portfolio Architecture & Technical Storytelling',
        details: 'Crafting quantifiable engineering case studies, ATS-clear resumes, and crisp GitHub README documentation.',
      },
      {
        phase: 'Weeks 5–8',
        title: 'System Design & Live Coding Mastery',
        details: 'Structured whiteboard communication, trade-off articulation, and timed algorithmic dry runs.',
      },
      {
        phase: 'Weeks 9–12',
        title: 'Executive Presence & Placement Sprints',
        details: '4 scored mock interviews, salary negotiation simulations, and warm hiring-partner introductions.',
      },
    ],
    deliverables: [
      '4 Scored Mock Interviews',
      '1-on-1 Hiring Manager Audit',
      'Alumni Referral Network Access',
    ],
  },
];

export const RESOURCES_DATA: ResourceItem[] = [
  {
    id: 'res-react19-cheatsheet',
    title: 'Modern Full-Stack Architecture & React 19 Cheat Sheet',
    summary:
      'Comprehensive reference notes covering server components, state management workflows, and production API design patterns.',
    domain: 'Programming & Dev',
    category: 'Study Notes',
    format: 'PDF Guide',
    formatLabel: 'PDF Guide · 42 Pages',
    updatedLabel: 'Updated 2 days ago',
    recencyDays: 2,
    rating: 4.9,
    downloadsCount: 1840,
    downloadsLabel: '1.8k',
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
    codeSnippet: `// Clean typed fetch wrapper with timeout & error normalization
export async function fetchAcademyResource<T>(url: string): Promise<T> {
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
    title: 'Foundations of Deep Learning: Math & PyTorch Cheatsheet',
    summary:
      'Intuitive visual breakdowns of tensor operations, backpropagation equations, and practical transformer architecture implementations.',
    domain: 'Data Science & AI',
    category: 'Tutorials & Walkthroughs',
    format: 'Interactive Notebook',
    formatLabel: 'Interactive Notebook · .ipynb',
    updatedLabel: 'Updated Oct 2026',
    recencyDays: 14,
    rating: 4.95,
    downloadsCount: 2800,
    downloadsLabel: '2.8k',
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
    title: 'ESP32 & Arduino Sensor Interfacing Master Handbook',
    summary:
      'Step-by-step wiring diagrams, pinout configurations, and production C++ code snippets for 25+ standard sensors and telemetry.',
    domain: 'Electronics & IoT',
    category: 'Practice Sets & Labs',
    format: 'Code Repo',
    formatLabel: 'Schematics & Code Pack',
    updatedLabel: 'Updated 1 week ago',
    recencyDays: 7,
    rating: 4.88,
    downloadsCount: 950,
    downloadsLabel: '950',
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
    codeSnippet: `// Non-blocking ESP32 sensor read cadence
unsigned long lastSampleMs = 0;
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
    title: 'Calculus & Linear Algebra for Computer Science Engineers',
    summary:
      '120+ solved examination problems focusing on vectors, eigenvalues, matrix decompositions, and multivariable rate problems.',
    domain: 'Academic Foundation',
    category: 'Practice Sets & Labs',
    format: 'PDF Guide',
    formatLabel: 'Problem Set · PDF',
    updatedLabel: 'Updated Sep 2026',
    recencyDays: 32,
    rating: 4.92,
    downloadsCount: 3100,
    downloadsLabel: '3.1k',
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
  },
  {
    id: 'res-interview-playbook',
    title: 'Tech Interview Playbook: System Design & Behavioral Rubrics',
    summary:
      'Tested frameworks for surviving senior engineering interviews, whiteboard system architectural challenges, and salary negotiation tips.',
    domain: 'Career & Placement',
    category: 'Career Guides & Interview Prep',
    format: 'PDF Guide',
    formatLabel: 'Handbook & Templates',
    updatedLabel: 'Updated 3 days ago',
    recencyDays: 3,
    rating: 4.98,
    downloadsCount: 4400,
    downloadsLabel: '4.4k',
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
  },
  {
    id: 'res-docker-k8s',
    title: 'Containerization & Microservices Deployment Quick Reference',
    summary:
      'Essential command reference, production multi-stage Dockerfiles, and Helm chart manifests for clean cloud deployments.',
    domain: 'Programming & Dev',
    category: 'Tutorials & Walkthroughs',
    format: 'Code Repo',
    formatLabel: 'Docker & K8s QuickRef',
    updatedLabel: 'Updated Nov 2026',
    recencyDays: 9,
    rating: 4.86,
    downloadsCount: 1500,
    downloadsLabel: '1.5k',
    accentColor: 'emerald',
    previewSections: [
      {
        heading: '1. Multi-Stage Dockerfile Pattern',
        content:
          'Compile TypeScript or Go binaries in a builder stage, then copy only compiled artifacts and production dependencies into a minimal distroless or alpine runtime image.',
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
RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/package*.json ./
RUN npm ci --omit=dev
USER node
CMD ["node", "dist/server.js"]`,
  },
  {
    id: 'res-nextjs-server-actions',
    title: 'Modern SSR & Server Actions Patterns Guide',
    summary:
      'Practical guide to optimistic updates, progressive form validation, and cache revalidation boundaries in full-stack apps.',
    domain: 'Programming & Dev',
    category: 'Study Notes',
    format: 'PDF Guide',
    formatLabel: 'PDF Guide · 24 Pages',
    updatedLabel: 'Added yesterday',
    recencyDays: 1,
    rating: 4.91,
    downloadsCount: 680,
    downloadsLabel: '680',
    accentColor: 'emerald',
    previewSections: [
      {
        heading: '1. Progressive Mutation Boundaries',
        content:
          'Always verify user identity and input schemas server-side inside every mutation handler before writing to persistent storage.',
      },
    ],
  },
  {
    id: 'res-riscv-assembly',
    title: 'RISC-V Architecture Assembly Cheat Sheet',
    summary:
      'Complete RV32I instruction set card covering calling conventions, stack frames, CSR registers, and pipeline hazards.',
    domain: 'Electronics & IoT',
    category: 'Study Notes',
    format: 'PDF Guide',
    formatLabel: 'Reference Card · PDF',
    updatedLabel: 'Added 3 days ago',
    recencyDays: 3,
    rating: 4.89,
    downloadsCount: 540,
    downloadsLabel: '540',
    accentColor: 'teal',
    previewSections: [
      {
        heading: '1. Register ABI Conventions',
        content:
          'x1 (ra) stores return address, x2 (sp) is stack pointer, a0–a7 carry function arguments, and s0–s11 are callee-saved registers.',
      },
    ],
  },
  {
    id: 'res-postgres-tuning',
    title: 'PostgreSQL Indexing & Performance Tuning Notes',
    summary:
      'Hands-on walkthrough of B-Tree vs GIN indexes, EXPLAIN ANALYZE diagnostics, and connection pooling strategies.',
    domain: 'Programming & Dev',
    category: 'Tutorials & Walkthroughs',
    format: 'Interactive Notebook',
    formatLabel: 'SQL Tuning Pack',
    updatedLabel: 'Added 4 days ago',
    recencyDays: 4,
    rating: 4.94,
    downloadsCount: 1120,
    downloadsLabel: '1.1k',
    accentColor: 'emerald',
    previewSections: [
      {
        heading: '1. Composite Index Column Order',
        content:
          'Place equality predicates first and range/sort columns second in composite B-Tree indexes to eliminate expensive in-memory sort steps.',
      },
    ],
  },
];

export const MENTORS_DATA: MentorProfile[] = [
  {
    id: 'mentor-arun',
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

export const FAQS_DATA: FAQItem[] = [
  {
    id: 'faq-1',
    question: 'How quickly will an academic advisor respond to my message?',
    answer:
      'Our admissions and advisory team typically responds within 2 to 4 working hours during official business days (Monday to Saturday, 8:30 AM – 8:30 PM IST). For urgent batch inquiries, feel free to call our direct helpline at +91 98765 43210.',
  },
  {
    id: 'faq-2',
    question: 'Can I schedule a one-on-one session with a mentor before enrolling?',
    answer:
      'Yes! We offer complimentary 20-minute 1-on-1 counseling calls where an industry practitioner reviews your current technical background, target job roles, and recommends the most aligned learning path with zero high-pressure sales.',
  },
  {
    id: 'faq-3',
    question: 'What learning formats are available (self-paced vs. live cohorts)?',
    answer:
      'All our foundational and advanced tracks feature a hybrid blend: structured on-demand HD lecture modules paired with mandatory live weekend masterclasses, code reviews, and weekly doubt clearance sessions.',
  },
  {
    id: 'faq-4',
    question: 'Do you offer corporate upskilling programs for engineering teams?',
    answer:
      'Yes, we partner with startups and enterprise tech organizations to deliver customized bootcamps in Full-Stack, Generative AI, Embedded Systems, and Cloud Microservices with direct progress reporting dashboards.',
  },
];
