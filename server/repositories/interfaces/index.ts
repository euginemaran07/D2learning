import type {
  AnnouncementDTO,
  AssignmentDTO,
  AttendanceDTO,
  AttendanceStatus,
  AuditLogDTO,
  BatchDTO,
  ClassTimingDTO,
  ContactMessageDTO,
  CounselingRequestDTO,
  CourseAudience,
  CourseDTO,
  CourseRegistrationDTO,
  DocumentDTO,
  DocumentViewDTO,
  DocumentVisibility,
  EnrollmentDTO,
  FaqDTO,
  FileDTO,
  HeroSlideDTO,
  InvoiceDTO,
  MentorDTO,
  NotificationDTO,
  PaginatedResponse,
  ParentStudentLinkDTO,
  PaymentStatus,
  ProgramDTO,
  RegistrationStatus,
  ResourceDTO,
  ResourceRequestDTO,
  SessionDTO,
  SiteSettingsDTO,
  StudentProfileDTO,
  SubmissionDTO,
  UserDTO,
  UserRole,
} from '../../../shared/types/domain';

export interface UserRecord extends UserDTO {
  passwordHash: string;
  verificationToken: string | null;
  failedLoginAttempts: number;
  lockedUntil: string | null;
}

export interface RefreshTokenRecord {
  id: string;
  userId: string;
  tokenHash: string;
  familyId: string;
  expiresAt: string;
  revokedAt: string | null;
  replacedById: string | null;
  createdAt: string;
}

export interface PasswordResetRecord {
  id: string;
  userId: string;
  tokenHash: string;
  expiresAt: string;
  usedAt: string | null;
  createdAt: string;
}

export interface ListQuery {
  page: number;
  limit: number;
  search?: string;
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface UserRepository {
  findById(id: string): UserRecord | null;
  findByEmail(email: string): UserRecord | null;
  list(query: ListQuery & { role?: UserRole; isActive?: boolean }): PaginatedResponse<UserDTO>;
  create(input: {
    id: string;
    name: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    phone?: string | null;
    track?: string | null;
    bio?: string | null;
    avatarInitials: string;
    emailVerified?: boolean;
    verificationToken?: string | null;
  }): UserDTO;
  update(
    id: string,
    patch: Partial<{
      name: string;
      role: UserRole;
      phone: string | null;
      track: string | null;
      bio: string | null;
      avatarInitials: string;
      isActive: boolean;
      emailVerified: boolean;
      verificationToken: string | null;
      passwordHash: string;
      failedLoginAttempts: number;
      lockedUntil: string | null;
    }>
  ): UserDTO | null;
  countByRole(): Record<UserRole, number>;
}

export interface RefreshTokenRepository {
  create(input: Omit<RefreshTokenRecord, 'createdAt' | 'revokedAt' | 'replacedById'>): void;
  findByHash(tokenHash: string): RefreshTokenRecord | null;
  markRotated(id: string, replacedById: string): void;
  revokeByHash(tokenHash: string): void;
  revokeFamily(familyId: string): void;
  revokeAllForUser(userId: string): void;
}

export interface PasswordResetRepository {
  create(input: { id: string; userId: string; tokenHash: string; expiresAt: string }): void;
  findValidByHash(tokenHash: string): PasswordResetRecord | null;
  markUsed(id: string): void;
}

export interface CourseFilter extends ListQuery {
  category?: string;
  level?: string;
  durationBucket?: string;
  audience?: CourseAudience | 'all';
  minRating?: number;
  status?: 'draft' | 'published' | 'all';
  instructorId?: string;
}

export interface CourseRepository {
  findById(id: string): CourseDTO | null;
  findBySlug(slug: string): CourseDTO | null;
  list(filter: CourseFilter): PaginatedResponse<CourseDTO>;
  create(input: Omit<CourseDTO, 'createdAt' | 'updatedAt'>): CourseDTO;
  update(
    id: string,
    patch: Partial<Omit<CourseDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): CourseDTO | null;
  delete(id: string): boolean;
  countActive(): number;
  countByCategory(): { category: string; count: number }[];
}

export interface ProgramRepository {
  findById(id: string): ProgramDTO | null;
  list(
    filter: ListQuery & { status?: 'draft' | 'published' | 'all' }
  ): PaginatedResponse<ProgramDTO>;
  create(input: Omit<ProgramDTO, 'createdAt' | 'updatedAt'>): ProgramDTO;
  update(
    id: string,
    patch: Partial<Omit<ProgramDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): ProgramDTO | null;
  delete(id: string): boolean;
}

export interface MentorRepository {
  findById(id: string): MentorDTO | null;
  list(filter: ListQuery & { featured?: boolean }): PaginatedResponse<MentorDTO>;
  create(input: Omit<MentorDTO, 'createdAt' | 'updatedAt'>): MentorDTO;
  update(
    id: string,
    patch: Partial<Omit<MentorDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): MentorDTO | null;
  delete(id: string): boolean;
}

export interface BatchRepository {
  findById(id: string): BatchDTO | null;
  list(
    filter: ListQuery & { courseId?: string; teacherId?: string }
  ): PaginatedResponse<BatchDTO>;
  create(input: Omit<BatchDTO, 'createdAt' | 'courseTitle' | 'teacherName'>): BatchDTO;
  update(id: string, patch: Partial<Omit<BatchDTO, 'id' | 'createdAt'>>): BatchDTO | null;
  delete(id: string): boolean;
}

export interface SessionRepository {
  findById(id: string): SessionDTO | null;
  list(
    filter: ListQuery & {
      courseId?: string;
      batchId?: string;
      teacherId?: string;
      studentId?: string;
    }
  ): PaginatedResponse<SessionDTO>;
  create(input: Omit<SessionDTO, 'createdAt' | 'courseTitle' | 'batchName'>): SessionDTO;
  delete(id: string): boolean;
}

export interface EnrollmentRepository {
  findById(id: string): EnrollmentDTO | null;
  findByUserAndCourse(userId: string, courseId: string): EnrollmentDTO | null;
  list(
    filter: ListQuery & {
      userId?: string;
      courseId?: string;
      teacherId?: string;
      status?: string;
    }
  ): PaginatedResponse<EnrollmentDTO>;
  create(input: {
    id: string;
    userId: string;
    courseId: string;
    batchId: string | null;
    applicantName: string;
    applicantEmail: string;
    status: EnrollmentDTO['status'];
    paymentStatus: EnrollmentDTO['paymentStatus'];
  }): EnrollmentDTO;
  update(
    id: string,
    patch: Partial<{
      status: EnrollmentDTO['status'];
      paymentStatus: EnrollmentDTO['paymentStatus'];
      batchId: string | null;
      progressPercent: number;
      reviewerNotes: string | null;
    }>
  ): EnrollmentDTO | null;
  countByStatus(): { status: string; count: number }[];
  isUserEnrolledInCourse(userId: string, courseId: string): boolean;
}

export interface AttendanceRepository {
  listBySession(sessionId: string): AttendanceDTO[];
  listByStudent(studentId: string, courseId?: string): AttendanceDTO[];
  upsertMany(
    sessionId: string,
    records: { id: string; studentId: string; status: AttendanceStatus }[],
    markedBy: string
  ): AttendanceDTO[];
}

export interface AssignmentRepository {
  findById(id: string): AssignmentDTO | null;
  list(
    filter: ListQuery & { courseId?: string; teacherId?: string; studentId?: string }
  ): PaginatedResponse<AssignmentDTO>;
  create(input: Omit<AssignmentDTO, 'createdAt' | 'courseTitle'>): AssignmentDTO;
  delete(id: string): boolean;
}

export interface SubmissionRepository {
  findById(id: string): SubmissionDTO | null;
  findByAssignmentAndStudent(assignmentId: string, studentId: string): SubmissionDTO | null;
  list(
    filter: ListQuery & {
      assignmentId?: string;
      teacherId?: string;
      studentId?: string;
      status?: 'submitted' | 'graded';
    }
  ): PaginatedResponse<SubmissionDTO>;
  upsertSubmission(input: {
    id: string;
    assignmentId: string;
    studentId: string;
    contentText: string;
    fileId: string | null;
  }): SubmissionDTO;
  grade(
    id: string,
    input: { score: number; feedback: string; gradedBy: string }
  ): SubmissionDTO | null;
}

export interface CounselingRepository {
  findById(id: string): CounselingRequestDTO | null;
  list(
    filter: ListQuery & { studentId?: string; counselorId?: string; status?: string }
  ): PaginatedResponse<CounselingRequestDTO>;
  create(input: {
    id: string;
    studentId: string | null;
    fullName: string;
    phone: string;
    email: string | null;
    track: string;
    topic: string | null;
    preferredSlot: string;
    studentName?: string | null;
    levelCode?: string;
    source?: CounselingRequestDTO['source'];
  }): CounselingRequestDTO;
  update(
    id: string,
    patch: Partial<{
      counselorId: string | null;
      status: CounselingRequestDTO['status'];
      preferredSlot: string;
      notes: string | null;
    }>
  ): CounselingRequestDTO | null;
  countOpen(): number;
}

export interface ResourceRepository {
  findById(id: string): ResourceDTO | null;
  list(
    filter: ListQuery & {
      category?: string;
      format?: string;
      visibility?: 'public' | 'enrolled' | 'all';
      includeEnrolledForUser?: boolean;
    }
  ): PaginatedResponse<ResourceDTO>;
  create(
    input: Omit<ResourceDTO, 'createdAt' | 'updatedAt' | 'downloadsCount' | 'rating'>
  ): ResourceDTO;
  update(
    id: string,
    patch: Partial<Omit<ResourceDTO, 'id' | 'createdAt' | 'updatedAt'>>
  ): ResourceDTO | null;
  delete(id: string): boolean;
  incrementDownloads(id: string): void;
}

export interface ResourceRequestRepository {
  list(
    filter: ListQuery & { userId?: string; status?: string }
  ): PaginatedResponse<ResourceRequestDTO>;
  create(input: {
    id: string;
    userId: string | null;
    requesterName: string | null;
    requesterEmail: string | null;
    topic: string;
    preferredFormat: string;
    notes: string | null;
  }): ResourceRequestDTO;
  updateStatus(
    id: string,
    status: ResourceRequestDTO['status'],
    adminNotes: string | null
  ): ResourceRequestDTO | null;
}

export interface ContactRepository {
  findById(id: string): ContactMessageDTO | null;
  list(filter: ListQuery & { status?: string }): PaginatedResponse<ContactMessageDTO>;
  create(input: {
    id: string;
    fullName: string;
    email: string;
    phone: string;
    subject: string;
    message: string;
    whatsappConsent: boolean;
  }): ContactMessageDTO;
  update(
    id: string,
    patch: Partial<{ status: ContactMessageDTO['status']; replyNotes: string | null }>
  ): ContactMessageDTO | null;
  countUnread(): number;
}

export interface AnnouncementRepository {
  list(
    filter: ListQuery & { role?: UserRole; courseIds?: string[]; authorId?: string }
  ): PaginatedResponse<AnnouncementDTO>;
  create(input: {
    id: string;
    authorId: string;
    title: string;
    body: string;
    targetRole: AnnouncementDTO['targetRole'];
    courseId: string | null;
  }): AnnouncementDTO;
  delete(id: string): boolean;
}

export interface NotificationRepository {
  listForUser(userId: string, query: ListQuery): PaginatedResponse<NotificationDTO>;
  create(input: {
    id: string;
    userId: string;
    title: string;
    body: string;
    link?: string | null;
  }): NotificationDTO;
  markRead(id: string, userId: string): boolean;
  markAllRead(userId: string): void;
}

export interface FileRepository {
  findById(id: string): (FileDTO & { storedName: string }) | null;
  create(input: Omit<FileDTO, 'createdAt'> & { storedName: string }): FileDTO;
  delete(id: string): boolean;
}

export interface FaqRepository {
  list(includeUnpublished?: boolean): FaqDTO[];
  create(input: Omit<FaqDTO, 'createdAt'>): FaqDTO;
  update(id: string, patch: Partial<Omit<FaqDTO, 'id' | 'createdAt'>>): FaqDTO | null;
  delete(id: string): boolean;
}

export interface SettingsRepository {
  getSiteSettings(): SiteSettingsDTO;
  updateSiteSettings(settings: SiteSettingsDTO): SiteSettingsDTO;
}

export interface StudentProfileRepository {
  findByUserId(userId: string): StudentProfileDTO | null;
  findByRollNo(rollNo: string): StudentProfileDTO | null;
  list(
    filter: ListQuery & { teacherId?: string; courseId?: string }
  ): PaginatedResponse<StudentProfileDTO>;
  upsert(input: {
    userId: string;
    rollNo?: string;
    levelLabel?: string;
    courseId?: string | null;
    teacherId?: string | null;
    currentModule?: string;
    completedModules?: number;
    totalModules?: number;
    focusTopics?: string;
    practiceTasks?: string;
    homeSupportTip?: string;
  }): StudentProfileDTO;
}

export interface ParentStudentRepository {
  listByParent(parentId: string): ParentStudentLinkDTO[];
  listAll(filter: ListQuery): PaginatedResponse<ParentStudentLinkDTO>;
  link(input: {
    id: string;
    parentId: string;
    studentId: string;
    relationship: string;
  }): ParentStudentLinkDTO;
  unlink(parentId: string, studentId: string): boolean;
  isParentOfStudent(parentId: string, studentId: string): boolean;
}

export interface CourseRegistrationRepository {
  findById(id: string): CourseRegistrationDTO | null;
  list(
    filter: ListQuery & { status?: string; programLevel?: string; courseId?: string }
  ): PaginatedResponse<CourseRegistrationDTO>;
  create(
    input: Omit<
      CourseRegistrationDTO,
      'createdAt' | 'updatedAt' | 'courseTitle' | 'convertedUserId' | 'status'
    > & { status?: RegistrationStatus }
  ): CourseRegistrationDTO;
  update(
    id: string,
    patch: Partial<{
      status: RegistrationStatus;
      notes: string | null;
      convertedUserId: string | null;
    }>
  ): CourseRegistrationDTO | null;
}

export interface ClassTimingRepository {
  findById(id: string): ClassTimingDTO | null;
  list(
    filter: ListQuery & { courseId?: string; teacherId?: string }
  ): PaginatedResponse<ClassTimingDTO>;
  create(
    input: Omit<ClassTimingDTO, 'createdAt' | 'courseTitle' | 'teacherName'>
  ): ClassTimingDTO;
  update(
    id: string,
    patch: Partial<Omit<ClassTimingDTO, 'id' | 'createdAt' | 'courseTitle' | 'teacherName'>>
  ): ClassTimingDTO | null;
  delete(id: string): boolean;
}

export interface DocumentRepository {
  findById(id: string): DocumentDTO | null;
  list(
    filter: ListQuery & {
      visibility?: DocumentVisibility | 'all';
      uploaderId?: string;
      courseId?: string;
      studentId?: string;
    }
  ): PaginatedResponse<DocumentDTO>;
  create(
    input: Omit<
      DocumentDTO,
      | 'createdAt'
      | 'updatedAt'
      | 'courseTitle'
      | 'fileName'
      | 'mimeType'
      | 'sizeBytes'
      | 'uploaderName'
      | 'recipientCount'
      | 'viewsCount'
    >
  ): DocumentDTO;
  delete(id: string): boolean;
  sendToStudents(documentId: string, studentIds: string[], sentBy: string): number;
  listRecipients(
    documentId: string
  ): { studentId: string; studentName: string; studentEmail: string; sentAt: string }[];
  isRecipient(documentId: string, studentId: string): boolean;
  logView(input: {
    id: string;
    documentId: string;
    viewerId: string | null;
    viewerName: string;
    ipAddress: string | null;
  }): DocumentViewDTO;
  listViews(documentId: string): DocumentViewDTO[];
}

export interface InvoiceRepository {
  findById(id: string): InvoiceDTO | null;
  list(
    filter: ListQuery & {
      studentId?: string;
      status?: PaymentStatus | 'all';
      sinceIso?: string;
      untilIso?: string;
    }
  ): PaginatedResponse<InvoiceDTO>;
  create(input: {
    id: string;
    receiptNo: string;
    studentId: string;
    courseId: string | null;
    amountInr: number;
    status: PaymentStatus;
    description: string;
    dueDate: string;
    paidAt?: string | null;
  }): InvoiceDTO;
  update(
    id: string,
    patch: Partial<{
      status: PaymentStatus;
      amountInr: number;
      description: string;
      dueDate: string;
      paidAt: string | null;
    }>
  ): InvoiceDTO | null;
}

export interface HeroSlideRepository {
  list(includeInactive?: boolean): HeroSlideDTO[];
  create(input: Omit<HeroSlideDTO, 'createdAt'>): HeroSlideDTO;
  update(
    id: string,
    patch: Partial<Omit<HeroSlideDTO, 'id' | 'createdAt'>>
  ): HeroSlideDTO | null;
  delete(id: string): boolean;
}

export interface AuditLogRepository {
  log(input: {
    id: string;
    actorId: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    metadata?: Record<string, unknown>;
    ipAddress?: string | null;
  }): void;
  list(
    filter: ListQuery & { actorId?: string; action?: string }
  ): PaginatedResponse<AuditLogDTO>;
}
