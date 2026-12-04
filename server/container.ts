import type Database from 'better-sqlite3';
import type { AppEnv } from './config/env';
import type {
  AnnouncementRepository,
  AssignmentRepository,
  AttendanceRepository,
  AuditLogRepository,
  BatchRepository,
  ClassTimingRepository,
  ContactRepository,
  CounselingRepository,
  CourseRegistrationRepository,
  CourseRepository,
  DocumentRepository,
  EnrollmentRepository,
  FaqRepository,
  FileRepository,
  HeroSlideRepository,
  InvoiceRepository,
  MentorRepository,
  NotificationRepository,
  ParentStudentRepository,
  PasswordResetRepository,
  ProgramRepository,
  RefreshTokenRepository,
  ResourceRepository,
  ResourceRequestRepository,
  SessionRepository,
  SettingsRepository,
  StudentProfileRepository,
  SubmissionRepository,
  UserRepository,
} from './repositories/interfaces';
import {
  SqliteAssignmentRepository,
  SqliteAttendanceRepository,
  SqliteBatchRepository,
  SqliteEnrollmentRepository,
  SqliteSessionRepository,
  SqliteSubmissionRepository,
} from './repositories/sqlite/academicRepo';
import {
  SqliteCourseRepository,
  SqliteMentorRepository,
  SqliteProgramRepository,
} from './repositories/sqlite/catalogRepo';
import {
  SqliteAnnouncementRepository,
  SqliteAuditLogRepository,
  SqliteContactRepository,
  SqliteCounselingRepository,
  SqliteFaqRepository,
  SqliteFileRepository,
  SqliteNotificationRepository,
  SqliteResourceRepository,
  SqliteResourceRequestRepository,
  SqliteSettingsRepository,
} from './repositories/sqlite/engagementRepo';
import {
  SqliteClassTimingRepository,
  SqliteCourseRegistrationRepository,
  SqliteDocumentRepository,
  SqliteHeroSlideRepository,
  SqliteInvoiceRepository,
  SqliteParentStudentRepository,
  SqliteStudentProfileRepository,
} from './repositories/sqlite/platformRepo';
import {
  SqlitePasswordResetRepository,
  SqliteRefreshTokenRepository,
  SqliteUserRepository,
} from './repositories/sqlite/userRepo';
import {
  ConsoleEmailService,
  LocalStorageService,
  ManualPaymentService,
} from './services/impl';
import type { EmailService, PaymentService, StorageService } from './services/interfaces';

export interface AppContainer {
  db: Database.Database;
  env: AppEnv;
  repos: {
    users: UserRepository;
    refreshTokens: RefreshTokenRepository;
    passwordResets: PasswordResetRepository;
    courses: CourseRepository;
    programs: ProgramRepository;
    mentors: MentorRepository;
    batches: BatchRepository;
    sessions: SessionRepository;
    enrollments: EnrollmentRepository;
    attendance: AttendanceRepository;
    assignments: AssignmentRepository;
    submissions: SubmissionRepository;
    counseling: CounselingRepository;
    resources: ResourceRepository;
    resourceRequests: ResourceRequestRepository;
    contacts: ContactRepository;
    announcements: AnnouncementRepository;
    notifications: NotificationRepository;
    files: FileRepository;
    faqs: FaqRepository;
    settings: SettingsRepository;
    auditLogs: AuditLogRepository;
    studentProfiles: StudentProfileRepository;
    parentStudents: ParentStudentRepository;
    registrations: CourseRegistrationRepository;
    classTimings: ClassTimingRepository;
    documents: DocumentRepository;
    invoices: InvoiceRepository;
    heroSlides: HeroSlideRepository;
  };
  services: {
    email: EmailService;
    storage: StorageService;
    payment: PaymentService;
  };
}

export function createContainer(db: Database.Database, appEnv: AppEnv): AppContainer {
  return {
    db,
    env: appEnv,
    repos: {
      users: new SqliteUserRepository(db),
      refreshTokens: new SqliteRefreshTokenRepository(db),
      passwordResets: new SqlitePasswordResetRepository(db),
      courses: new SqliteCourseRepository(db),
      programs: new SqliteProgramRepository(db),
      mentors: new SqliteMentorRepository(db),
      batches: new SqliteBatchRepository(db),
      sessions: new SqliteSessionRepository(db),
      enrollments: new SqliteEnrollmentRepository(db),
      attendance: new SqliteAttendanceRepository(db),
      assignments: new SqliteAssignmentRepository(db),
      submissions: new SqliteSubmissionRepository(db),
      counseling: new SqliteCounselingRepository(db),
      resources: new SqliteResourceRepository(db),
      resourceRequests: new SqliteResourceRequestRepository(db),
      contacts: new SqliteContactRepository(db),
      announcements: new SqliteAnnouncementRepository(db),
      notifications: new SqliteNotificationRepository(db),
      files: new SqliteFileRepository(db),
      faqs: new SqliteFaqRepository(db),
      settings: new SqliteSettingsRepository(db),
      auditLogs: new SqliteAuditLogRepository(db),
      studentProfiles: new SqliteStudentProfileRepository(db),
      parentStudents: new SqliteParentStudentRepository(db),
      registrations: new SqliteCourseRegistrationRepository(db),
      classTimings: new SqliteClassTimingRepository(db),
      documents: new SqliteDocumentRepository(db),
      invoices: new SqliteInvoiceRepository(db),
      heroSlides: new SqliteHeroSlideRepository(db),
    },
    services: {
      email: new ConsoleEmailService(),
      storage: new LocalStorageService(appEnv.UPLOAD_DIR),
      payment: new ManualPaymentService(),
    },
  };
}
