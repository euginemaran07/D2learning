import type {
  AttendanceStatus,
  ContactStatus,
  CounselingStatus,
  EnrollmentStatus,
  PaymentStatus,
  PublishStatus,
  ResourceRequestStatus,
} from '@shared/types/domain';

type BadgeTone = 'emerald' | 'orange' | 'amber' | 'slate' | 'red' | 'teal';

export function statusTone(
  status:
    | EnrollmentStatus
    | PaymentStatus
    | AttendanceStatus
    | CounselingStatus
    | ResourceRequestStatus
    | ContactStatus
    | PublishStatus
    | string
): BadgeTone {
  switch (status) {
    case 'approved':
    case 'completed':
    case 'paid':
    case 'present':
    case 'published':
    case 'fulfilled':
    case 'replied':
    case 'graded':
      return 'emerald';
    case 'pending':
    case 'new':
    case 'scheduled':
    case 'late':
    case 'unread':
    case 'in_review':
    case 'submitted':
      return 'amber';
    case 'waived':
    case 'excused':
      return 'teal';
    case 'rejected':
    case 'absent':
    case 'cancelled':
    case 'refunded':
      return 'red';
    case 'draft':
    case 'read':
    case 'archived':
    default:
      return 'slate';
  }
}
