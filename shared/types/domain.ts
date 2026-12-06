export type UserRole = 'admin' | 'teacher' | 'student' | 'parent';

export type CourseAudience = 'students' | 'professionals';

export type DocumentVisibility = 'public' | 'enrolled' | 'selected';

export type RegistrationStatus = 'pending' | 'approved' | 'rejected' | 'converted';

export type CourseCategory =
  | 'Math'
  | 'Language'
  | 'Brain Games'
  | 'Teacher Training'
  | 'Programming & Dev'
  | 'Data Science & AI'
  | 'Electronics & IoT'
  | 'Academic Foundation'
  | 'Skill & Career Dev';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced' | 'All Levels';

export type DurationBucket = '1-4 Weeks' | '1-3 Months' | '3+ Months';

export type PublishStatus = 'draft' | 'published';

export type EnrollmentStatus = 'pending' | 'approved' | 'rejected' | 'completed';

export type PaymentStatus = 'pending' | 'paid' | 'waived' | 'refunded';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'excused';

export type CounselingStatus = 'new' | 'scheduled' | 'completed' | 'cancelled';

export type ResourceCategory =
  | 'Study Notes'
  | 'Tutorials & Walkthroughs'
  | 'Practice Sets & Labs'
  | 'Career Guides & Interview Prep';

export type ResourceFormat = 'PDF Guide' | 'Code Repo' | 'Interactive Notebook';

export type ResourceVisibility = 'public' | 'enrolled';

export type ResourceRequestStatus = 'new' | 'in_review' | 'fulfilled' | 'archived';

export type ContactStatus = 'unread' | 'read' | 'replied' | 'archived';

export interface ApiErrorShape {
  error: {
    code: string;
    message: string;
    details?: unknown;
  };
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: PaginationMeta;
}

export interface UserDTO {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  phone: string | null;
  track: string | null;
  bio: string | null;
  avatarInitials: string;
  isActive: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CourseDTO {
  id: string;
  slug: string;
  title: string;
  description: string;
  category: CourseCategory;
  level: SkillLevel;
  instructorId: string | null;
  instructorName: string;
  instructorInitials: string;
  instructorRole: string;
  durationLabel: string;
  durationBucket: DurationBucket;
  lessonsLabel: string;
  originalPriceInr: number | null;
  priceInr: number;
  isFree: boolean;
  isNew: boolean;
  rating: number;
  reviewCount: string;
  popularityRank: number;
  imageUrl: string;
  syllabus: string[];
  outcomes: string[];
  levelCode?: string;
  audience?: CourseAudience;
  targetAudience?: string;
  weeklySchedule?: string;
  formatLabel?: string;
  priceUnit?: string;
  modulesCount?: number;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface ProgramMilestone {
  phase: string;
  title: string;
  details: string;
}

export interface ProgramDTO {
  id: string;
  slug: string;
  badge: string;
  levelTag: string;
  title: string;
  summary: string;
  duration: string;
  level: string;
  curriculumSummary: string;
  footerNote: string;
  categoryFilter: CourseCategory;
  imageUrl: string;
  accentTheme: 'emerald' | 'amber' | 'teal' | 'forest' | 'orange';
  wideCard: boolean;
  milestones: ProgramMilestone[];
  deliverables: string[];
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
}

export interface MentorDTO {
  id: string;
  userId: string | null;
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
  createdAt: string;
  updatedAt: string;
}

export interface BatchDTO {
  id: string;
  courseId: string;
  courseTitle?: string;
  name: string;
  scheduleLabel: string;
  teacherId: string | null;
  teacherName?: string | null;
  startDate: string;
  endDate: string | null;
  capacity: number;
  status: 'upcoming' | 'active' | 'completed';
  createdAt: string;
}

export interface SessionDTO {
  id: string;
  batchId: string | null;
  courseId: string;
  courseTitle?: string;
  batchName?: string;
  teacherId?: string | null;
  teacherName?: string | null;
  studentId?: string | null;
  studentName?: string | null;
  title: string;
  sessionDate: string;
  durationMinutes: number;
  meetingUrl: string | null;
  notes: string | null;
  status?: 'scheduled' | 'live' | 'completed' | 'cancelled';
  createdAt: string;
}

export interface EnrollmentDTO {
  id: string;
  userId: string;
  courseId: string;
  batchId: string | null;
  studentName: string;
  studentEmail: string;
  courseTitle: string;
  batchName: string | null;
  status: EnrollmentStatus;
  paymentStatus: PaymentStatus;
  progressPercent: number;
  reviewerNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceDTO {
  id: string;
  sessionId: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  status: AttendanceStatus;
  markedBy: string | null;
  markedAt: string;
}

export interface AssignmentDTO {
  id: string;
  courseId: string;
  courseTitle?: string;
  batchId: string | null;
  teacherId: string;
  title: string;
  description: string;
  dueDate: string;
  maxPoints: number;
  createdAt: string;
}

export interface SubmissionDTO {
  id: string;
  assignmentId: string;
  assignmentTitle?: string;
  courseId?: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  contentText: string;
  fileId: string | null;
  fileName?: string | null;
  status: 'submitted' | 'graded';
  score: number | null;
  feedback: string | null;
  gradedBy: string | null;
  submittedAt: string;
  gradedAt: string | null;
}

export interface CounselingRequestDTO {
  id: string;
  studentId: string | null;
  counselorId: string | null;
  counselorName?: string | null;
  fullName: string;
  phone: string;
  email: string | null;
  track: string;
  topic: string | null;
  preferredSlot: string;
  status: CounselingStatus;
  notes: string | null;
  studentName?: string | null;
  levelCode?: string;
  source?: 'demo' | 'admission' | 'website';
  createdAt: string;
  updatedAt: string;
}

export interface ResourcePreviewSection {
  heading: string;
  content: string;
}

export interface ResourceDTO {
  id: string;
  slug: string;
  title: string;
  summary: string;
  domain: string;
  category: ResourceCategory;
  format: ResourceFormat;
  formatLabel: string;
  visibility: ResourceVisibility;
  courseId: string | null;
  fileId: string | null;
  previewSections: ResourcePreviewSection[];
  codeSnippet: string | null;
  rating: number;
  downloadsCount: number;
  accentColor: 'emerald' | 'orange' | 'teal' | 'green' | 'amber';
  createdAt: string;
  updatedAt: string;
}

export interface ResourceRequestDTO {
  id: string;
  userId: string | null;
  requesterName: string | null;
  requesterEmail: string | null;
  topic: string;
  preferredFormat: string;
  notes: string | null;
  status: ResourceRequestStatus;
  adminNotes: string | null;
  createdAt: string;
}

export interface ContactMessageDTO {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  whatsappConsent: boolean;
  status: ContactStatus;
  replyNotes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AnnouncementDTO {
  id: string;
  authorId: string;
  authorName?: string;
  title: string;
  body: string;
  targetRole: 'all' | UserRole;
  courseId: string | null;
  courseTitle?: string | null;
  createdAt: string;
}

export interface NotificationDTO {
  id: string;
  userId: string;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
}

export interface FaqDTO {
  id: string;
  question: string;
  answer: string;
  sortOrder: number;
  isPublished: boolean;
  createdAt: string;
}

export interface SiteSettingsDTO {
  academyName: string;
  tagline: string;
  supportPhone: string;
  supportEmail: string;
  campusAddress: string;
  workingHoursWeekday: string;
  workingHoursSaturday: string;
  workingHoursSunday: string;
  counselingSlots: string[];
  highlights: { label: string; value: string }[];
  nextCohortLabel: string;
  whatsappNumber?: string;
  enableParentPortal?: boolean;
}

export interface AuditLogDTO {
  id: string;
  actorId: string | null;
  actorEmail?: string | null;
  action: string;
  entityType: string;
  entityId: string | null;
  metadata: Record<string, unknown>;
  ipAddress: string | null;
  createdAt: string;
}

export interface FileDTO {
  id: string;
  originalName: string;
  mimeType: string;
  sizeBytes: number;
  visibility: ResourceVisibility;
  courseId: string | null;
  uploadedBy: string | null;
  createdAt: string;
}

export interface AdminStatsDTO {
  students: number;
  teachers: number;
  parents?: number;
  activeCourses: number;
  pendingEnrollments: number;
  openCounseling: number;
  unreadMessages: number;
  enrollmentsByStatus: { status: string; count: number }[];
  coursesByCategory: { category: string; count: number }[];
  recentAudit: AuditLogDTO[];
}

export interface StudentProfileDTO {
  userId: string;
  studentName?: string;
  studentEmail?: string;
  rollNo: string;
  levelLabel: string;
  courseId: string | null;
  courseTitle?: string | null;
  teacherId: string | null;
  teacherName?: string | null;
  currentModule: string;
  completedModules: number;
  totalModules: number;
  focusTopics: string;
  practiceTasks: string;
  homeSupportTip: string;
  updatedAt: string;
}

export interface ParentStudentLinkDTO {
  id: string;
  parentId: string;
  parentName?: string;
  parentEmail?: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  rollNo?: string;
  levelLabel?: string;
  relationship: string;
  createdAt: string;
}

export interface CourseRegistrationDTO {
  id: string;
  parentName: string;
  studentName: string;
  email: string;
  phone: string;
  programLevel: string;
  courseId: string | null;
  courseTitle?: string | null;
  batchPreference: string;
  status: RegistrationStatus;
  notes: string | null;
  convertedUserId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ClassTimingDTO {
  id: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  courseId: string;
  courseTitle?: string;
  teacherId: string | null;
  teacherName?: string | null;
  capacity: number;
  isActive: boolean;
  createdAt: string;
}

export interface DocumentDTO {
  id: string;
  title: string;
  description: string;
  docType: string;
  visibility: DocumentVisibility;
  webViewOnly: boolean;
  courseId: string | null;
  courseTitle?: string | null;
  fileId: string;
  fileName?: string;
  mimeType?: string;
  sizeBytes?: number;
  uploadedBy: string | null;
  uploaderName?: string | null;
  recipientCount?: number;
  viewsCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface DocumentViewDTO {
  id: string;
  documentId: string;
  viewerId: string | null;
  viewerName: string;
  ipAddress: string | null;
  viewedAt: string;
}

export interface InvoiceDTO {
  id: string;
  receiptNo: string;
  studentId: string;
  studentName?: string;
  studentEmail?: string;
  rollNo?: string;
  courseId: string | null;
  courseTitle?: string | null;
  amountInr: number;
  status: PaymentStatus;
  description: string;
  dueDate: string;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface HeroSlideDTO {
  id: string;
  pill: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  primaryLabel: string;
  primaryLink: string;
  secondaryLabel: string;
  secondaryLink: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: string;
}

export interface AdminDashboardDTO {
  range: string;
  kpis: {
    totalStudents: number;
    facultyCount: number;
    parentAccounts: number;
    totalEnrollments: number;
    enrollmentsInRange: number;
    activeCourses: number;
    todaysClasses: number;
    feeCollectionsInr: number;
    paidInvoicesCount: number;
    pendingInvoicesCount: number;
    attendanceRatePercent: number;
    sessionsLogged: number;
    pendingInquiries: number;
  };
  trends: {
    month: string;
    enrollments: number;
    revenueInr: number;
  }[];
  recentInquiries: CounselingRequestDTO[];
  recentPayments: InvoiceDTO[];
}

export interface TeacherDashboardDTO {
  kpis: {
    activeStudents: number;
    liveBatches: number;
    courseModules: number;
    attendanceRatePercent: number;
  };
  todaysClasses: SessionDTO[];
  notices: AnnouncementDTO[];
  documents: DocumentDTO[];
}

export interface StudentDashboardDTO {
  profile: StudentProfileDTO;
  nextSession: SessionDTO | null;
  classes: SessionDTO[];
  documents: DocumentDTO[];
  notices: AnnouncementDTO[];
  assignmentsCount: number;
  attendancePercent: number;
}

export interface ParentChildSummaryDTO {
  student: StudentProfileDTO;
  attendancePercent: number;
  sessionsLogged: number;
  pendingHomeworkCount: number;
  latestInvoice: InvoiceDTO | null;
  todaysClasses: SessionDTO[];
  upcomingClasses: SessionDTO[];
  notices: AnnouncementDTO[];
  invoices: InvoiceDTO[];
  attendanceRecords: AttendanceDTO[];
  assignments: AssignmentDTO[];
}

export interface ParentDashboardDTO {
  children: ParentStudentLinkDTO[];
  activeChild: ParentChildSummaryDTO | null;
}
