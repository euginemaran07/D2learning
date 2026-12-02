export type PageRoute = 'home' | 'courses' | 'programs' | 'resources' | 'about' | 'contact';

export type CourseCategory =
  | 'Programming & Dev'
  | 'Data Science & AI'
  | 'Electronics & IoT'
  | 'Academic Foundation'
  | 'Skill & Career Dev';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';

export type DurationBucket = 'all' | '1-4 Weeks' | '1-3 Months' | '3+ Months';

export interface CourseItem {
  id: string;
  title: string;
  description: string;
  category: CourseCategory;
  level: SkillLevel;
  instructor: string;
  instructorInitials: string;
  instructorRole: string;
  rating: number;
  reviewCount: string;
  durationLabel: string;
  durationBucket: Exclude<DurationBucket, 'all'>;
  lessonsLabel: string;
  originalPrice?: string;
  price: string;
  numericPrice: number;
  isFree?: boolean;
  isNew?: boolean;
  popularityRank: number;
  image: string;
  syllabus: string[];
  outcomes: string[];
}

export interface ProgramTrack {
  id: string;
  badge: string;
  levelTag: string;
  title: string;
  summary: string;
  duration: string;
  level: string;
  curriculumSummary: string;
  footerNote: string;
  categoryFilter: CourseCategory;
  image: string;
  accentTheme: 'emerald' | 'amber' | 'teal' | 'forest' | 'orange';
  wideCard?: boolean;
  milestones: { phase: string; title: string; details: string }[];
  deliverables: string[];
}

export type ResourceCategory =
  | 'All Resources'
  | 'Study Notes'
  | 'Tutorials & Walkthroughs'
  | 'Practice Sets & Labs'
  | 'Career Guides & Interview Prep';

export type ResourceFormat = 'All Formats' | 'PDF Guide' | 'Code Repo' | 'Interactive Notebook';

export interface ResourceItem {
  id: string;
  title: string;
  summary: string;
  domain: string;
  category: Exclude<ResourceCategory, 'All Resources'>;
  format: Exclude<ResourceFormat, 'All Formats'>;
  formatLabel: string;
  updatedLabel: string;
  recencyDays: number;
  rating: number;
  downloadsCount: number;
  downloadsLabel: string;
  accentColor: 'emerald' | 'orange' | 'teal' | 'green' | 'amber';
  previewSections: { heading: string; content: string }[];
  codeSnippet?: string;
}

export interface MentorProfile {
  id: string;
  name: string;
  initials: string;
  badge: string;
  role: string;
  bio: string;
  coreSkills: string;
  experienceYears: string;
  studentsMentored: string;
  officeHours: string;
  accentTone: 'emerald' | 'orange' | 'teal';
  featured: boolean;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface LearnerUser {
  name: string;
  email: string;
  track: string;
}
