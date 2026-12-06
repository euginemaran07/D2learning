export const CONTENT_CONFIG = {
  brandName: 'D2 Learning Root Academy',
  brandShort: 'D2 Learning',
  supportEmail: 'support@d2learning.in',
  supportPhone: '+91 94860 92626',
  whatsappNumber: '919486092626',
  campusAddress:
    'Address placeholder — contact +91 94860 92626 on WhatsApp for offline directions',
  currencySymbol: '₹',
  defaultTimezone: 'Asia/Calcutta',

  // Terminology mapping (single config file for easy customization)
  courseManagementTitle: 'Course Management',
  courseManagementSubtitle: 'Courses, Files & Leads',
  teacherModulesKpiLabel: 'Skill Modules',
  audienceStudentsLabel: 'Courses for Kids',
  audienceProfessionalsLabel: 'Teacher Training (Adults)',
  studentPrefixLabel: 'Student',
  targetAudienceLabel: 'Target Audience',
  parentAccountsLabel: 'Parent Accounts',
  parentAccountsSubLabel: 'Registered Guardians',
  currentModuleLabel: 'Current Module',
  moduleUnitLabel: 'lessons',
  focusTopicsLabel: 'Focus Sounds / Topics',
  practiceTasksLabel: 'Practice Blends / Tasks',
  homeSupportTipLabel: 'Home Practice Tip',
  rollNoPrefix: 'D2L',
  rollNoYear: '2026',

  // Feature flags
  enableParentPortal: true,
} as const;

export function formatCurrencyInr(amount: number): string {
  return `${CONTENT_CONFIG.currencySymbol}${amount.toLocaleString('en-IN')}`;
}

export function getViewerTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || CONTENT_CONFIG.defaultTimezone;
  } catch {
    return CONTENT_CONFIG.defaultTimezone;
  }
}

export function buildWhatsAppUrl(phone: string, prefilledMessage: string): string {
  const digits = phone.replace(/[^\d]/g, '') || CONTENT_CONFIG.whatsappNumber;
  return `https://wa.me/${digits}?text=${encodeURIComponent(prefilledMessage)}`;
}
