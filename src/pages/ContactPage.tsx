import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Home,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Minus,
  Phone,
  Plus,
  Send,
} from 'lucide-react';
import { ACADEMY_CONFIG, buildAcademyWhatsAppLink } from '../config/academy';
import { api } from '../lib/api';
import { PageMeta } from '../components/PageMeta';
import { Button } from '../components/ui/Button';
import { FormField, Input, Select, Textarea } from '../components/ui/FormControls';
import { useToast } from '../components/ui/Toast';

const DEMO_COURSE_OPTIONS = [
  'Abacus (Ages 6–15)',
  'Vedic Maths (Ages 7–15)',
  'Finger Math (Online Workshop · ₹500/mo)',
  "Rubik's Cube & Pyraminx (Ages 8–14)",
  'US Curriculum Math',
  'Jolly Phonics & Jolly Grammar',
  'Handwriting Improvement',
  'Tamil Phonics',
  'Hindi Phonics / Pracharexam Prep',
  'Kids Summer Camp (Ages 6+–15)',
  'Adult Teacher Training (Certification)',
];

const MODE_OPTIONS = [
  'Online · Group Class',
  'Online · 1-on-1 Coaching',
  'Offline · Group Batch',
  'Offline · 1-on-1 Coaching',
];

const TIME_OPTIONS = [
  'Morning (10:00 AM – 12:30 PM IST)',
  'Evening (4:00 PM – 6:30 PM IST)',
  'Late Evening (6:30 PM – 8:30 PM IST)',
  'Weekend Batch (Saturday / Sunday)',
  'USA / International Morning-Evening Slot',
];

export const ContactPage: React.FC = () => {
  const { showToast } = useToast();
  const [parentName, setParentName] = useState('');
  const [childName, setChildName] = useState('');
  const [age, setAge] = useState('');
  const [course, setCourse] = useState(DEMO_COURSE_OPTIONS[0] ?? 'Abacus');
  const [mode, setMode] = useState(MODE_OPTIONS[0] ?? 'Online · Group Class');
  const [preferredTime, setPreferredTime] = useState(TIME_OPTIONS[1] ?? 'Evening');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedSummary, setSubmittedSummary] = useState<{
    parentName: string;
    course: string;
    slot: string;
  } | null>(null);

  const [openFaqIds, setOpenFaqIds] = useState<string[]>([
    ACADEMY_CONFIG.faqs[0]?.id ?? 'faq-ages',
    ACADEMY_CONFIG.faqs[1]?.id ?? 'faq-delivery',
  ]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (parentName.trim().length < 2) {
      setFormError('Please enter your name (at least 2 characters).');
      return;
    }
    if (phone.trim().length < 7) {
      setFormError('Please enter a valid phone or WhatsApp number.');
      return;
    }

    const combinedSlot = `${mode} · ${preferredTime}`;
    const trimmedAge = age.trim();
    const trimmedNotes = notes.trim();

    setSubmitting(true);
    try {
      await api.post('/counseling', {
        fullName: parentName.trim(),
        phone: phone.trim(),
        track: course,
        preferredSlot: combinedSlot,
        studentName: childName.trim() || undefined,
        levelCode: trimmedAge ? `Age ${trimmedAge}` : undefined,
        topic: trimmedNotes || undefined,
        source: 'demo',
      });
      setSubmittedSummary({
        parentName: parentName.trim(),
        course,
        slot: combinedSlot,
      });
      showToast('Demo class request received! We will call or WhatsApp you shortly.');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to submit demo request';
      setFormError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const resetDemoForm = () => {
    setSubmittedSummary(null);
    setParentName('');
    setChildName('');
    setAge('');
    setPhone('');
    setNotes('');
    setFormError(null);
  };

  return (
    <div className="min-h-screen bg-[#FFFDF7] dark:bg-[#04140d]">
      <PageMeta
        title={`Contact & Book a Free Demo | ${ACADEMY_CONFIG.names.primary}`}
        description="Call or WhatsApp 94860 92626 or book a free trial class for Abacus, Vedic Maths, Finger Math, Rubik's Cube, Phonics, and Teacher Training."
      />

      <section className="math-grid-bg pt-8 pb-12 border-b border-amber-200/70 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-semibold text-slate-500 dark:text-emerald-300 mb-6"
          >
            <Link
              to="/"
              className="hover:text-[#172347] inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <Home className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-[#F26A21] dark:text-amber-300 font-bold">
              Contact &amp; Demo
            </span>
          </nav>

          <div className="text-center max-w-3xl mx-auto space-y-3">
            <p className="text-xs font-extrabold tracking-wider uppercase text-[#2E7D32] dark:text-emerald-300">
              {ACADEMY_CONFIG.tagline}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#172347] dark:text-white tracking-tight">
              Book a Free Demo or Reach Us Directly
            </h1>
            <p className="text-base text-slate-700 dark:text-emerald-100/85 leading-relaxed">
              Call or WhatsApp{' '}
              <strong className="text-[#172347] dark:text-amber-300">
                {ACADEMY_CONFIG.contact.phoneDisplay}
              </strong>{' '}
              for batch timings, online slots (India &amp; USA), and course fees.
            </p>
          </div>
        </div>
      </section>

      <section className="py-12 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-[#071e15] rounded-3xl p-6 sm:p-10 border-2 border-slate-200 dark:border-emerald-900 shadow-sm">
            <div className="border-b border-slate-100 dark:border-emerald-900 pb-5 mb-7">
              <h2 className="font-display text-2xl font-extrabold text-[#172347] dark:text-white">
                Book a Free Demo Class
              </h2>
              <p className="text-sm text-slate-500 dark:text-emerald-200/75 mt-1">
                Tell us your child&apos;s age (or adult training interest) and preferred time.
              </p>
            </div>

            {submittedSummary ? (
              <div className="py-8 px-4 text-center space-y-4 bg-[#EFF9EC] dark:bg-emerald-950/60 rounded-2xl border-2 border-[#5A9E3B]">
                <div className="w-12 h-12 rounded-full bg-[#2E7D32] text-white flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-[#172347] dark:text-white">
                  Thank you, {submittedSummary.parentName}!
                </h3>
                <p className="text-sm text-slate-700 dark:text-emerald-100/85 max-w-md mx-auto">
                  Your demo request for <strong>{submittedSummary.course}</strong> (
                  {submittedSummary.slot}) has been received. We will contact you shortly!
                </p>
                <div className="flex flex-wrap justify-center gap-3 pt-2">
                  <Button size="sm" onClick={resetDemoForm}>
                    Submit Another Request
                  </Button>
                  <a
                    href={buildAcademyWhatsAppLink(
                      `Hi D2 Learning Root Academy, I just submitted a demo booking for ${submittedSummary.course}.`
                    )}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#2E7D32] text-white text-xs font-extrabold"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Message on WhatsApp Now</span>
                  </a>
                </div>
              </div>
            ) : (
              <form onSubmit={handleDemoSubmit} className="space-y-5" noValidate>
                {formError && (
                  <div
                    role="alert"
                    className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-xs font-bold text-rose-800 dark:text-rose-200"
                  >
                    {formError}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Parent / Your Name" htmlFor="demo-parent-name" required>
                    <Input
                      id="demo-parent-name"
                      autoComplete="name"
                      placeholder="e.g. Priya Ramesh"
                      value={parentName}
                      onChange={(e) => setParentName(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Phone / WhatsApp Number" htmlFor="demo-phone" required>
                    <Input
                      id="demo-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="e.g. 94860 92626"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                    />
                  </FormField>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Child Name (optional)" htmlFor="demo-child-name">
                    <Input
                      id="demo-child-name"
                      placeholder="e.g. Aarav (or Self for Adult Training)"
                      value={childName}
                      onChange={(e) => setChildName(e.target.value)}
                    />
                  </FormField>

                  <FormField label="Learner Age (optional)" htmlFor="demo-age">
                    <Input
                      id="demo-age"
                      placeholder="e.g. 8 years (or Adult)"
                      value={age}
                      onChange={(e) => setAge(e.target.value)}
                    />
                  </FormField>
                </div>

                <FormField label="Course of Interest" htmlFor="demo-course" required>
                  <Select
                    id="demo-course"
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                  >
                    {DEMO_COURSE_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </Select>
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField label="Preferred Mode & Format" htmlFor="demo-mode" required>
                    <Select
                      id="demo-mode"
                      value={mode}
                      onChange={(e) => setMode(e.target.value)}
                    >
                      {MODE_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  </FormField>

                  <FormField label="Preferred Time" htmlFor="demo-time" required>
                    <Select
                      id="demo-time"
                      value={preferredTime}
                      onChange={(e) => setPreferredTime(e.target.value)}
                    >
                      {TIME_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </Select>
                  </FormField>
                </div>

                <FormField label="Questions or Notes (optional)" htmlFor="demo-notes">
                  <Textarea
                    id="demo-notes"
                    rows={3}
                    placeholder="Medium (English/Tamil), school grade, or US timezone preference..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </FormField>

                <Button
                  type="submit"
                  loading={submitting}
                  className="w-full bg-[#F26A21] hover:bg-[#d85813] text-white font-extrabold rounded-2xl py-3.5"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>Request Free Demo Class</span>
                </Button>

                <p className="text-xs text-slate-500 dark:text-emerald-300/70 flex items-center justify-center gap-1.5">
                  <Lock
                    className="w-3.5 h-3.5 text-[#2E7D32] dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <span>We only use your number to coordinate your trial class.</span>
                </p>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-5">
            <div className="bg-[#FFF9E6] dark:bg-[#071e15] rounded-3xl p-6 border-2 border-[#F8B91E] shadow-xs space-y-4">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-2xl bg-[#2E7D32] text-white flex items-center justify-center shrink-0">
                  <MessageCircle className="w-6 h-6" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-[#9A6B00] dark:text-amber-300">
                    WhatsApp &amp; Direct Call
                  </div>
                  <a
                    href={ACADEMY_CONFIG.contact.phoneHref}
                    className="text-2xl font-extrabold text-[#172347] dark:text-white mt-0.5 block tabular-nums hover:underline"
                  >
                    +91 {ACADEMY_CONFIG.contact.phoneDisplay}
                  </a>
                  <p className="text-xs text-slate-600 dark:text-emerald-200/80 mt-1">
                    Fastest way to check current batch timings, fees &amp; demo slots.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={buildAcademyWhatsAppLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="min-h-11 px-4 py-2.5 rounded-2xl bg-[#2E7D32] hover:bg-[#236327] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Chat on WhatsApp</span>
                </a>
                <a
                  href={ACADEMY_CONFIG.contact.phoneHref}
                  className="min-h-11 px-4 py-2.5 rounded-2xl bg-[#172347] hover:bg-[#223466] text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
              </div>
            </div>

            <div className="bg-white dark:bg-[#071e15] rounded-3xl p-6 border-2 border-slate-200 dark:border-emerald-900 shadow-xs space-y-3">
              <div className="flex items-start gap-4">
                <div className="w-11 h-11 rounded-2xl bg-pink-50 dark:bg-pink-950/60 border border-pink-200 dark:border-pink-800 flex items-center justify-center text-pink-600 shrink-0">
                  <Instagram className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <div className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                    Social Updates &amp; Posters
                  </div>
                  <a
                    href={ACADEMY_CONFIG.contact.instagramUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm font-extrabold text-[#172347] dark:text-white hover:underline block mt-0.5"
                  >
                    {ACADEMY_CONFIG.contact.instagramHandle}
                  </a>
                  <p className="text-xs text-slate-500 dark:text-emerald-200/75 mt-1">
                    {ACADEMY_CONFIG.contact.facebookUrl
                      ? 'Also on Facebook'
                      : 'Facebook page link placeholder — ask us on WhatsApp for updates.'}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-[#071e15] rounded-3xl p-6 border-2 border-slate-200 dark:border-emerald-900 shadow-xs space-y-3">
              <div className="flex items-start gap-3">
                <MapPin
                  className="w-5 h-5 text-[#F26A21] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <div className="space-y-1.5">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-emerald-300 block">
                    Offline Centre Address &amp; Map (Placeholder)
                  </span>
                  <p className="text-sm text-slate-700 dark:text-emerald-100/85 leading-relaxed">
                    {ACADEMY_CONFIG.contact.addressPlaceholder}
                  </p>
                  <div className="p-3 rounded-xl bg-slate-100 dark:bg-emerald-950/60 border border-dashed border-slate-300 dark:border-emerald-800 text-xs text-slate-500 dark:text-emerald-200/75">
                    TODO: Owner to add street address &amp; Google Maps embed link in{' '}
                    <code>src/config/academy.ts</code>.
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section
        id="faq-section"
        className="py-14 bg-white dark:bg-[#051a11] border-t border-slate-200/80 dark:border-emerald-900"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#172347] dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {ACADEMY_CONFIG.faqs.map((faq) => {
              const isOpen = openFaqIds.includes(faq.id);
              return (
                <div
                  key={faq.id}
                  className="bg-[#FFFDF7] dark:bg-[#071e15] rounded-2xl border border-slate-200 dark:border-emerald-900 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-bold text-[#172347] dark:text-white text-sm sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <span className="w-7 h-7 rounded-full bg-white dark:bg-emerald-950 border border-slate-200 dark:border-emerald-800 flex items-center justify-center shrink-0">
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed border-t border-slate-200/70 dark:border-emerald-900 pt-3">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
