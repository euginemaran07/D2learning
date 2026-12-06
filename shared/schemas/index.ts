import { z } from 'zod';

export const userRoleSchema = z.enum(['admin', 'teacher', 'student', 'parent']);

export const courseAudienceSchema = z.enum(['students', 'professionals']);

export const courseCategorySchema = z.enum([
  'Math',
  'Language',
  'Brain Games',
  'Teacher Training',
  'Programming & Dev',
  'Data Science & AI',
  'Electronics & IoT',
  'Academic Foundation',
  'Skill & Career Dev',
]);

export const skillLevelSchema = z.enum(['Beginner', 'Intermediate', 'Advanced', 'All Levels']);

export const durationBucketSchema = z.enum(['1-4 Weeks', '1-3 Months', '3+ Months']);

export const paginationQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(12),
  search: z.string().trim().max(120).optional(),
  sort: z.string().trim().max(40).optional(),
  order: z.enum(['asc', 'desc']).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'Password must include an uppercase letter')
    .regex(/[0-9]/, 'Password must include a number'),
  phone: z.string().trim().max(30).optional(),
  track: z.string().trim().max(120).optional(),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
});

export const resetPasswordSchema = z.object({
  token: z.string().trim().min(16, 'Invalid reset token'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'Password must include an uppercase letter')
    .regex(/[0-9]/, 'Password must include a number'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(8, 'New password must be at least 8 characters')
    .max(100)
    .regex(/[A-Z]/, 'New password must include an uppercase letter')
    .regex(/[0-9]/, 'New password must include a number'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  phone: z.string().trim().max(30).nullable().optional(),
  track: z.string().trim().max(120).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
});

export const adminCreateUserSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  password: z.string().min(8).max(100),
  role: userRoleSchema,
  phone: z.string().trim().max(30).nullable().optional(),
  track: z.string().trim().max(120).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
});

export const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  role: userRoleSchema.optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  track: z.string().trim().max(120).nullable().optional(),
  bio: z.string().trim().max(500).nullable().optional(),
  isActive: z.boolean().optional(),
});

export const courseCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(140)
    .regex(/^[a-z0-9-]+$/, 'Slug may only contain lowercase letters, numbers, and hyphens'),
  description: z.string().trim().min(10).max(2000),
  category: courseCategorySchema,
  level: skillLevelSchema,
  instructorId: z.string().trim().nullable().optional(),
  instructorName: z.string().trim().min(2).max(80),
  instructorRole: z.string().trim().min(2).max(100),
  durationLabel: z.string().trim().min(2).max(40),
  durationBucket: durationBucketSchema,
  lessonsLabel: z.string().trim().min(2).max(40),
  priceInr: z.coerce.number().int().min(0).max(500000),
  originalPriceInr: z.coerce.number().int().min(0).max(500000).nullable().optional(),
  isFree: z.boolean().default(false),
  isNew: z.boolean().default(false),
  imageUrl: z.string().trim().min(1).max(300),
  syllabus: z.array(z.string().trim().min(2)).min(1),
  outcomes: z.array(z.string().trim().min(2)).min(1),
  levelCode: z.string().trim().min(2).max(40).optional(),
  audience: courseAudienceSchema.optional(),
  targetAudience: z.string().trim().min(2).max(120).optional(),
  weeklySchedule: z.string().trim().min(2).max(80).optional(),
  formatLabel: z.string().trim().min(2).max(80).optional(),
  priceUnit: z.string().trim().max(30).optional(),
  modulesCount: z.coerce.number().int().min(1).max(500).optional(),
  status: z.enum(['draft', 'published']).default('published'),
});

export const courseUpdateSchema = courseCreateSchema.partial();

export const programCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(140)
    .regex(/^[a-z0-9-]+$/),
  badge: z.string().trim().min(2).max(60),
  levelTag: z.string().trim().min(2).max(60),
  summary: z.string().trim().min(10).max(2000),
  duration: z.string().trim().min(2).max(60),
  level: z.string().trim().min(2).max(60),
  curriculumSummary: z.string().trim().min(2).max(80),
  footerNote: z.string().trim().min(2).max(80),
  categoryFilter: courseCategorySchema,
  imageUrl: z.string().trim().min(1).max(300),
  accentTheme: z.enum(['emerald', 'amber', 'teal', 'forest', 'orange']).default('emerald'),
  wideCard: z.boolean().default(false),
  milestones: z
    .array(
      z.object({
        phase: z.string().trim().min(2),
        title: z.string().trim().min(2),
        details: z.string().trim().min(5),
      })
    )
    .min(1),
  deliverables: z.array(z.string().trim().min(2)).min(1),
  status: z.enum(['draft', 'published']).default('published'),
});

export const mentorCreateSchema = z.object({
  userId: z.string().trim().nullable().optional(),
  name: z.string().trim().min(2).max(80),
  badge: z.string().trim().min(2).max(50),
  role: z.string().trim().min(2).max(120),
  bio: z.string().trim().min(10).max(1000),
  coreSkills: z.string().trim().min(2).max(200),
  experienceYears: z.string().trim().min(1).max(40),
  studentsMentored: z.string().trim().min(1).max(40),
  officeHours: z.string().trim().min(2).max(100),
  accentTone: z.enum(['emerald', 'orange', 'teal']).default('emerald'),
  featured: z.boolean().default(false),
});

export const batchCreateSchema = z.object({
  courseId: z.string().trim().min(1),
  name: z.string().trim().min(2).max(100),
  scheduleLabel: z.string().trim().min(2).max(120),
  teacherId: z.string().trim().nullable().optional(),
  startDate: z.string().trim().min(4).max(40),
  endDate: z.string().trim().max(40).nullable().optional(),
  capacity: z.coerce.number().int().min(1).max(500).default(40),
  status: z.enum(['upcoming', 'active', 'completed']).default('upcoming'),
});

export const sessionCreateSchema = z.object({
  batchId: z.string().trim().nullable().optional(),
  courseId: z.string().trim().min(1),
  teacherId: z.string().trim().nullable().optional(),
  studentId: z.string().trim().nullable().optional(),
  title: z.string().trim().min(2).max(140),
  sessionDate: z.string().trim().min(4).max(60),
  durationMinutes: z.coerce.number().int().min(15).max(480).default(60),
  meetingUrl: z.string().trim().max(300).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  status: z.enum(['scheduled', 'live', 'completed', 'cancelled']).optional(),
});

export const enrollmentCreateSchema = z.object({
  courseId: z.string().trim().min(1, 'Course is required'),
  batchId: z.string().trim().nullable().optional(),
  applicantName: z.string().trim().min(2).max(80).optional(),
  applicantEmail: z.string().trim().email().max(120).optional(),
});

export const enrollmentUpdateSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'completed']).optional(),
  paymentStatus: z.enum(['pending', 'paid', 'waived', 'refunded']).optional(),
  batchId: z.string().trim().nullable().optional(),
  progressPercent: z.coerce.number().int().min(0).max(100).optional(),
  reviewerNotes: z.string().trim().max(500).nullable().optional(),
});

export const attendanceMarkSchema = z.object({
  sessionId: z.string().trim().min(1),
  records: z
    .array(
      z.object({
        studentId: z.string().trim().min(1),
        status: z.enum(['present', 'absent', 'late', 'excused']),
      })
    )
    .min(1),
});

export const assignmentCreateSchema = z.object({
  courseId: z.string().trim().min(1),
  batchId: z.string().trim().nullable().optional(),
  title: z.string().trim().min(2).max(140),
  description: z.string().trim().min(5).max(2000),
  dueDate: z.string().trim().min(4).max(60),
  maxPoints: z.coerce.number().int().min(1).max(1000).default(100),
});

export const submissionCreateSchema = z.object({
  contentText: z
    .string()
    .trim()
    .min(3, 'Please enter your submission notes or solution')
    .max(5000),
  fileId: z.string().trim().nullable().optional(),
});

export const submissionGradeSchema = z.object({
  score: z.coerce.number().int().min(0).max(1000),
  feedback: z.string().trim().min(2).max(2000),
});

export const counselingCreateSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name is required').max(80),
  phone: z.string().trim().min(7, 'Please enter a valid phone number').max(30),
  email: z.string().trim().email().max(120).nullable().optional(),
  track: z.string().trim().min(2).max(120),
  topic: z.string().trim().max(200).nullable().optional(),
  preferredSlot: z.string().trim().min(2, 'Please choose a time slot').max(80),
  studentName: z.string().trim().max(80).nullable().optional(),
  levelCode: z.string().trim().max(40).optional(),
  source: z.enum(['demo', 'admission', 'website']).optional(),
});

export const counselingUpdateSchema = z.object({
  counselorId: z.string().trim().nullable().optional(),
  status: z.enum(['new', 'scheduled', 'completed', 'cancelled']).optional(),
  preferredSlot: z.string().trim().min(2).max(80).optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export const resourceCreateSchema = z.object({
  title: z.string().trim().min(3).max(160),
  slug: z
    .string()
    .trim()
    .min(3)
    .max(160)
    .regex(/^[a-z0-9-]+$/),
  summary: z.string().trim().min(10).max(1000),
  domain: z.string().trim().min(2).max(80),
  category: z.enum([
    'Study Notes',
    'Tutorials & Walkthroughs',
    'Practice Sets & Labs',
    'Career Guides & Interview Prep',
  ]),
  format: z.enum(['PDF Guide', 'Code Repo', 'Interactive Notebook']),
  formatLabel: z.string().trim().min(2).max(80),
  visibility: z.enum(['public', 'enrolled']).default('public'),
  courseId: z.string().trim().nullable().optional(),
  fileId: z.string().trim().nullable().optional(),
  previewSections: z
    .array(
      z.object({
        heading: z.string().trim().min(2),
        content: z.string().trim().min(5),
      })
    )
    .default([]),
  codeSnippet: z.string().max(4000).nullable().optional(),
  accentColor: z.enum(['emerald', 'orange', 'teal', 'green', 'amber']).default('emerald'),
});

export const resourceRequestCreateSchema = z.object({
  topic: z.string().trim().min(3, 'Please specify the topic you need').max(160),
  preferredFormat: z.string().trim().min(2).max(80),
  notes: z.string().trim().max(1000).nullable().optional(),
  requesterName: z.string().trim().max(80).nullable().optional(),
  requesterEmail: z.string().trim().email().max(120).nullable().optional(),
});

export const contactCreateSchema = z.object({
  fullName: z.string().trim().min(2, 'Please enter your full name').max(80),
  email: z.string().trim().email('Please enter a valid email address').max(120),
  phone: z.string().trim().min(8, 'Please enter a valid contact phone number').max(30),
  subject: z.string().trim().min(2).max(100),
  message: z
    .string()
    .trim()
    .min(10, 'Please share at least 10 characters about your goals')
    .max(3000),
  whatsappConsent: z.boolean().default(true),
});

export const contactUpdateSchema = z.object({
  status: z.enum(['unread', 'read', 'replied', 'archived']).optional(),
  replyNotes: z.string().trim().max(2000).nullable().optional(),
});

export const announcementCreateSchema = z.object({
  title: z.string().trim().min(3).max(140),
  body: z.string().trim().min(5).max(3000),
  targetRole: z.enum(['all', 'admin', 'teacher', 'student', 'parent']).default('all'),
  courseId: z.string().trim().nullable().optional(),
});

export const faqUpsertSchema = z.object({
  question: z.string().trim().min(5).max(240),
  answer: z.string().trim().min(10).max(2000),
  sortOrder: z.coerce.number().int().min(0).max(1000).default(0),
  isPublished: z.boolean().default(true),
});

export const siteSettingsUpdateSchema = z.object({
  academyName: z.string().trim().min(2).max(120),
  tagline: z.string().trim().min(2).max(240),
  supportPhone: z.string().trim().min(5).max(40),
  supportEmail: z.string().trim().email().max(120),
  campusAddress: z.string().trim().min(5).max(300),
  workingHoursWeekday: z.string().trim().min(2).max(80),
  workingHoursSaturday: z.string().trim().min(2).max(80),
  workingHoursSunday: z.string().trim().min(2).max(80),
  counselingSlots: z.array(z.string().trim().min(3)).min(1),
  highlights: z
    .array(
      z.object({
        label: z.string().trim().min(2),
        value: z.string().trim().min(1),
      })
    )
    .min(1),
  nextCohortLabel: z.string().trim().min(2).max(80),
  whatsappNumber: z.string().trim().max(30).optional(),
  enableParentPortal: z.boolean().optional(),
});

export const courseRegistrationCreateSchema = z.object({
  parentName: z.string().trim().min(2).max(80),
  studentName: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(7).max(30),
  programLevel: z.string().trim().min(2).max(120),
  courseId: z.string().trim().nullable().optional(),
  batchPreference: z.string().trim().min(2).max(80).default('Weekend Morning'),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export const courseRegistrationUpdateSchema = z.object({
  status: z.enum(['pending', 'approved', 'rejected', 'converted']).optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
});

export const classTimingCreateSchema = z.object({
  dayOfWeek: z.string().trim().min(2).max(60),
  startTime: z.string().trim().min(3).max(20),
  endTime: z.string().trim().min(3).max(20),
  courseId: z.string().trim().min(1),
  teacherId: z.string().trim().nullable().optional(),
  capacity: z.coerce.number().int().min(1).max(200).default(25),
  isActive: z.boolean().default(true),
});

export const documentCreateSchema = z.object({
  title: z.string().trim().min(2).max(160),
  description: z.string().trim().max(1000).default(''),
  docType: z.string().trim().min(2).max(40).default('NOTE'),
  visibility: z.enum(['public', 'enrolled', 'selected']).default('selected'),
  webViewOnly: z.boolean().default(true),
  courseId: z.string().trim().nullable().optional(),
  fileId: z.string().trim().min(1),
});

export const documentSendSchema = z.object({
  studentIds: z.array(z.string().trim().min(1)).optional(),
  batchId: z.string().trim().min(1).optional(),
});

export const invoiceCreateSchema = z.object({
  studentId: z.string().trim().min(1),
  courseId: z.string().trim().nullable().optional(),
  amountInr: z.coerce.number().int().min(1).max(1000000),
  status: z.enum(['pending', 'paid', 'waived', 'refunded']).default('pending'),
  description: z.string().trim().min(3).max(240),
  dueDate: z.string().trim().min(4).max(40),
});

export const invoiceUpdateSchema = z.object({
  status: z.enum(['pending', 'paid', 'waived', 'refunded']).optional(),
  amountInr: z.coerce.number().int().min(1).max(1000000).optional(),
  description: z.string().trim().min(3).max(240).optional(),
  dueDate: z.string().trim().min(4).max(40).optional(),
});

export const heroSlideCreateSchema = z.object({
  pill: z.string().trim().min(2).max(80),
  title: z.string().trim().min(3).max(160),
  subtitle: z.string().trim().min(5).max(500),
  imageUrl: z.string().trim().min(1).max(300),
  primaryLabel: z.string().trim().min(2).max(60),
  primaryLink: z.string().trim().min(1).max(200),
  secondaryLabel: z.string().trim().min(2).max(60),
  secondaryLink: z.string().trim().min(1).max(200),
  sortOrder: z.coerce.number().int().min(0).max(100).default(0),
  isActive: z.boolean().default(true),
});

export const heroSlideUpdateSchema = heroSlideCreateSchema.partial();

export const studentProfileUpdateSchema = z.object({
  rollNo: z.string().trim().min(3).max(40).optional(),
  levelLabel: z.string().trim().min(2).max(60).optional(),
  courseId: z.string().trim().nullable().optional(),
  teacherId: z.string().trim().nullable().optional(),
  currentModule: z.string().trim().min(2).max(160).optional(),
  completedModules: z.coerce.number().int().min(0).max(500).optional(),
  totalModules: z.coerce.number().int().min(1).max(500).optional(),
  focusTopics: z.string().trim().max(1000).optional(),
  practiceTasks: z.string().trim().max(1000).optional(),
  homeSupportTip: z.string().trim().max(1000).optional(),
});

export const parentLinkSchema = z.object({
  parentId: z.string().trim().min(1),
  studentId: z.string().trim().min(1),
  relationship: z.string().trim().min(2).max(40).default('Guardian'),
});
