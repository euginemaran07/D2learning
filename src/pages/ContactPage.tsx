import React, { useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Check, Home, Lock, Mail, MapPin, Minus, Phone, Plus } from 'lucide-react';
import { contactCreateSchema } from '@shared/schemas';
import type { FaqDTO } from '@shared/types/domain';
import { z } from 'zod';
import type { PublicOutletContext } from '../layouts/PublicLayout';
import { api } from '../lib/api';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { Button } from '../components/ui/Button';
import { FormField, Input, Select, Textarea } from '../components/ui/FormControls';
import { useToast } from '../components/ui/Toast';

type ContactForm = z.input<typeof contactCreateSchema>;

export const ContactPage: React.FC = () => {
  const { openCounseling, openDirections, settings } = useOutletContext<PublicOutletContext>();
  const { showToast } = useToast();
  const [submittedInfo, setSubmittedInfo] = useState<{
    name: string;
    email: string;
    subject: string;
  } | null>(null);
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-1', 'faq-2']);

  const { data: faqsRes } = useQuery({
    queryKey: ['faqs'],
    queryFn: () => api.get<{ data: FaqDTO[] }>('/faqs'),
  });
  const faqs = faqsRes?.data ?? [];

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactForm>({
    resolver: zodResolver(contactCreateSchema),
    defaultValues: {
      subject: 'curriculum',
      whatsappConsent: true,
    },
  });

  const onSubmit = async (values: ContactForm) => {
    try {
      await api.post('/contact', values);
      setSubmittedInfo({
        name: values.fullName,
        email: values.email,
        subject: values.subject,
      });
      showToast('Inquiry received! Our advisory team will respond within 2–4 hours.');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to send message', 'error');
    }
  };

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  return (
    <div>
      <PageMeta
        title="Contact & Campus Locator"
        description="Reach out to D2 Learning Root Academy advisors, check campus hours, or browse admissions FAQs."
      />

      <section className="bg-white dark:bg-[#051a11] pt-8 pb-12 border-b border-slate-100 dark:border-emerald-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-medium text-slate-500 dark:text-emerald-300 mb-6"
          >
            <Link
              to="/"
              className="hover:text-emerald-700 inline-flex items-center gap-1.5 min-h-11 sm:min-h-0"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </Link>
            <span>/</span>
            <span className="text-[#c2410c] dark:text-orange-300 font-semibold">Contact</span>
          </nav>

          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-wider uppercase text-emerald-800 dark:text-emerald-300 mb-3">
              Get in Touch
            </p>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-slate-900 dark:text-white tracking-tight">
              Let’s Talk About Your <span className="text-[#ea580c]">Learning Goals</span>
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-emerald-100/80 leading-relaxed">
              Questions about course curriculums, corporate upskilling, or admissions? Send a
              message directly to our academic team.
            </p>
          </div>
        </div>
      </section>

      <section className="py-14 bg-slate-50 dark:bg-[#04140d]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-7 bg-white dark:bg-[#071e15] rounded-3xl p-6 sm:p-10 border border-slate-200 dark:border-emerald-900 shadow-sm">
            <div className="border-b border-slate-100 dark:border-emerald-900 pb-5 mb-7">
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Send us a Message
              </h2>
              <p className="text-sm text-slate-500 dark:text-emerald-200/75 mt-1">
                Stored directly in our advisory inbox for prompt follow-up.
              </p>
            </div>

            {submittedInfo ? (
              <div className="py-8 px-4 text-center space-y-4 bg-emerald-50 dark:bg-emerald-950/60 rounded-2xl border border-emerald-200 dark:border-emerald-800">
                <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                  <Check className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white">
                  Thank you, {submittedInfo.name}!
                </h3>
                <p className="text-sm text-slate-600 dark:text-emerald-100/80 max-w-md mx-auto">
                  Your message regarding <strong>{submittedInfo.subject}</strong> has been
                  logged. An advisor will reply to <strong>{submittedInfo.email}</strong>.
                </p>
                <Button
                  size="sm"
                  onClick={() => {
                    setSubmittedInfo(null);
                    reset();
                  }}
                >
                  Send Another Inquiry
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
                <FormField
                  label="Full Name"
                  htmlFor="contact-name"
                  required
                  error={errors.fullName?.message}
                >
                  <Input
                    id="contact-name"
                    autoComplete="name"
                    placeholder="e.g. Arun Kumar"
                    hasError={Boolean(errors.fullName)}
                    {...register('fullName')}
                  />
                </FormField>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <FormField
                    label="Email Address"
                    htmlFor="contact-email"
                    required
                    error={errors.email?.message}
                  >
                    <Input
                      id="contact-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="arun@example.com"
                      hasError={Boolean(errors.email)}
                      {...register('email')}
                    />
                  </FormField>

                  <FormField
                    label="Phone Number"
                    htmlFor="contact-phone"
                    required
                    error={errors.phone?.message}
                  >
                    <Input
                      id="contact-phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder="+91 98765 43210"
                      hasError={Boolean(errors.phone)}
                      {...register('phone')}
                    />
                  </FormField>
                </div>

                <FormField
                  label="Inquiry Topic"
                  htmlFor="contact-subject"
                  required
                  error={errors.subject?.message}
                >
                  <Select id="contact-subject" {...register('subject')}>
                    <option value="curriculum">Course &amp; Curriculum Guidance</option>
                    <option value="admission">Enrollment &amp; Admission Inquiries</option>
                    <option value="corporate">Corporate &amp; Institutional Upskilling</option>
                    <option value="mentorship">Mentorship &amp; Doubt Clearing</option>
                    <option value="support">Technical &amp; LMS Support</option>
                    <option value="general">Other General Inquiries</option>
                  </Select>
                </FormField>

                <FormField
                  label="Your Message / Learning Background"
                  htmlFor="contact-message"
                  required
                  error={errors.message?.message}
                >
                  <Textarea
                    id="contact-message"
                    rows={5}
                    placeholder="Tell us about your academic or work background and goals..."
                    hasError={Boolean(errors.message)}
                    {...register('message')}
                  />
                </FormField>

                <label className="flex items-start gap-3 min-h-11 py-1 text-sm sm:text-xs text-slate-600 dark:text-emerald-200/80 cursor-pointer">
                  <input
                    type="checkbox"
                    className="h-4 w-4 mt-1 accent-emerald-700 rounded shrink-0"
                    {...register('whatsappConsent')}
                  />
                  <span>
                    Receive curriculum syllabi and batch schedule updates via WhatsApp and
                    email.
                  </span>
                </label>

                <Button
                  type="submit"
                  variant="accent"
                  loading={isSubmitting}
                  className="w-full"
                >
                  <span>Send Message</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <p className="text-xs text-slate-500 dark:text-emerald-300/70 flex items-center justify-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-emerald-700 dark:text-emerald-400" />
                  <span>
                    Your information is confidential and never shared with third parties.
                  </span>
                </p>
              </form>
            )}
          </div>

          <aside className="lg:col-span-5 space-y-6">
            <div className="bg-white dark:bg-[#071e15] rounded-2xl p-5 border border-slate-200 dark:border-emerald-900 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-orange-100 dark:bg-orange-950 flex items-center justify-center text-[#ea580c] shrink-0">
                <Phone className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                  Direct Phone &amp; WhatsApp
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5 tabular-nums">
                  {settings?.supportPhone ?? '+91 98765 43210'}
                </div>
                <button
                  type="button"
                  onClick={() => openCounseling()}
                  className="mt-1 inline-flex items-center min-h-11 sm:min-h-0 text-sm sm:text-xs font-semibold text-emerald-800 dark:text-emerald-300 underline"
                >
                  Schedule Free Mentor Callback
                </button>
              </div>
            </div>

            <div className="bg-white dark:bg-[#071e15] rounded-2xl p-5 border border-slate-200 dark:border-emerald-900 shadow-xs flex items-start gap-4">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center text-[#063a23] dark:text-emerald-300 shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300">
                  Official Academy Email
                </div>
                <div className="text-base font-extrabold text-slate-900 dark:text-white mt-0.5">
                  {settings?.supportEmail ?? 'support@d2learning.in'}
                </div>
                <p className="text-xs text-slate-500 dark:text-emerald-200/75 mt-1">
                  Answered within 2–4 working hours
                </p>
              </div>
            </div>

            <div className="bg-white dark:bg-[#071e15] rounded-2xl p-5 border border-slate-200 dark:border-emerald-900 shadow-xs text-xs space-y-2 tabular-nums">
              <h3 className="font-bold uppercase tracking-wider text-slate-500 dark:text-emerald-300 mb-2">
                Advisory &amp; Campus Hours
              </h3>
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-emerald-900">
                <span>Monday – Friday:</span>
                <strong className="text-slate-900 dark:text-white">
                  {settings?.workingHoursWeekday ?? '8:30 AM – 8:30 PM IST'}
                </strong>
              </div>
              <div className="flex justify-between pb-1.5 border-b border-slate-100 dark:border-emerald-900">
                <span>Saturday:</span>
                <strong className="text-slate-900 dark:text-white">
                  {settings?.workingHoursSaturday ?? '9:00 AM – 6:00 PM IST'}
                </strong>
              </div>
              <div className="flex justify-between">
                <span>Sunday:</span>
                <strong className="text-emerald-700 dark:text-emerald-300">
                  {settings?.workingHoursSunday ?? 'Closed (LMS Active 24/7)'}
                </strong>
              </div>
            </div>

            <div className="bg-white dark:bg-[#071e15] rounded-2xl overflow-hidden border border-slate-200 dark:border-emerald-900 shadow-xs">
              <div className="relative h-48 overflow-hidden">
                <ResilientImage
                  src="/media/campus_mentorship_hub"
                  alt="Nexus Learning Campus Bengaluru"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent" />
                <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                      Headquarters
                    </span>
                    <div className="text-white text-sm font-bold">Nexus Learning Campus</div>
                  </div>
                  <button
                    type="button"
                    onClick={openDirections}
                    className="inline-flex items-center gap-1 min-h-11 sm:min-h-8 text-xs bg-white text-slate-900 font-bold px-3.5 py-2 sm:py-1.5 rounded-lg shrink-0"
                  >
                    <MapPin className="w-3.5 h-3.5 text-[#c2410c]" />
                    <span>Directions</span>
                  </button>
                </div>
              </div>
              <p className="p-4 text-sm text-slate-600 dark:text-emerald-100/80 leading-relaxed">
                {settings?.campusAddress ??
                  '#42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru 560103'}
              </p>
            </div>
          </aside>
        </div>
      </section>

      <section
        id="faq-section"
        className="py-16 bg-white dark:bg-[#051a11] border-t border-slate-100 dark:border-emerald-900"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-10">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {faqs.map((faq) => {
              const isOpen = openFaqIds.includes(faq.id);
              return (
                <div
                  key={faq.id}
                  className="bg-slate-50/70 dark:bg-[#071e15] rounded-2xl border border-slate-200 dark:border-emerald-900 overflow-hidden"
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full text-left px-6 py-4 flex items-center justify-between gap-4 font-bold text-slate-900 dark:text-white text-sm sm:text-base"
                  >
                    <span>{faq.question}</span>
                    <span className="w-7 h-7 rounded-full bg-white dark:bg-emerald-950 flex items-center justify-center shrink-0">
                      {isOpen ? (
                        <Minus className="w-3.5 h-3.5" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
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

      <AdvisoryBanner
        onScheduleCall={() => openCounseling()}
        onSecondaryAction={() => {
          window.location.assign('/courses');
        }}
      />
    </div>
  );
};
