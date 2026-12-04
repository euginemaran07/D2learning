export const CONTENT_CONFIG = {
  brandName: 'D2 Learning Root Academy',
  brandShort: 'D2 Learning',
  supportEmail: 'support@d2learning.in',
  supportPhone: '+91 98765 43210',
  whatsappNumber: '919876543210',
  campusAddress: '#42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru 560103',
  currencySymbol: '₹',
  defaultTimezone: 'Asia/Calcutta',

  // Terminology mapping (single config file for easy customization)
  courseManagementTitle: 'Course Management',
  courseManagementSubtitle: 'Courses, Files & Leads',
  teacherModulesKpiLabel: 'Course Modules',
  audienceStudentsLabel: 'Courses for Students',
  audienceProfessionalsLabel: 'Courses for Professionals',
  studentPrefixLabel: 'Student',
  targetAudienceLabel: 'Target Audience',
  parentAccountsLabel: 'Parent Accounts',
  parentAccountsSubLabel: 'Registered Guardians',
  currentModuleLabel: 'Current Module',
  moduleUnitLabel: 'lessons',
  focusTopicsLabel: 'Focus Topics',
  practiceTasksLabel: 'Practice Tasks',
  homeSupportTipLabel: 'Home Support Tip',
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
