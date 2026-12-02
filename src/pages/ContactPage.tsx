import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Compass,
  GraduationCap,
  Home,
  Lock,
  Mail,
  MapPin,
  Minus,
  Phone,
  Plus,
  Settings,
  User,
} from 'lucide-react';
import { FAQS_DATA, IMAGES } from '../data/academyData';
import { PageRoute } from '../types';
import { AdvisoryBanner } from '../components/AdvisoryBanner';
import { ResilientImage } from '../components/ResilientImage';

interface ContactPageProps {
  onNavigate: (page: PageRoute) => void;
  onScheduleCall: () => void;
  onOpenDirections: () => void;
  onShowToast: (msg: string) => void;
}

export const ContactPage: React.FC<ContactPageProps> = ({
  onNavigate,
  onScheduleCall,
  onOpenDirections,
  onShowToast,
}) => {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('curriculum');
  const [message, setMessage] = useState('');
  const [whatsappConsent, setWhatsappConsent] = useState(true);
  const [submittedData, setSubmittedData] = useState<{
    name: string;
    email: string;
    subject: string;
  } | null>(null);
  const [formError, setFormError] = useState('');

  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-1', 'faq-2']);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');

    const cleanPhone = phone.replace(/\D/g, '');
    if (fullName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!email.includes('@') || !email.includes('.')) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (cleanPhone.length < 8) {
      setFormError('Please enter a valid contact phone number.');
      return;
    }
    if (message.trim().length < 10) {
      setFormError('Please share a brief description of your learning goals.');
      return;
    }

    setSubmittedData({
      name: fullName.trim(),
      email: email.trim(),
      subject,
    });
    onShowToast('Inquiry sent! An academic advisor will reply within 2–4 hours.');
  };

  const handlePreFillSupport = () => {
    setSubject('support');
    setSubmittedData(null);
    const formEl = document.getElementById('contact-form-section');
    formEl?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div>
      {/* Hero Intro Section */}
      <section className="relative bg-white pt-8 pb-12 overflow-hidden border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 relative z-10">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center space-x-2 text-xs font-medium text-slate-500 mb-6"
          >
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hover:text-emerald-700 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </button>
            <span className="text-slate-300">/</span>
            <span className="text-orange-600 font-semibold">Contact</span>
          </nav>

          <div className="text-center max-w-3xl mx-auto">
            <p className="text-xs font-bold tracking-wider uppercase text-emerald-800 mb-3">
              Get in Touch with Us
            </p>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">
              Let’s Talk About Your{' '}
              <span className="text-orange-600 underline decoration-orange-300 underline-offset-4">
                Learning Goals
              </span>
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-600 font-normal leading-relaxed">
              Whether you have questions about course curriculums, customized corporate training, or enrollment roadmaps, our academic advisory team is here to guide your journey.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-y-2 gap-x-6 text-xs sm:text-sm font-semibold text-slate-700">
              <span className="inline-flex items-center gap-1.5 text-emerald-800">
                <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                Personalized Academic Mapping
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-800">
                <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                Direct 1-on-1 Mentor Counseling
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-800">
                <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                2–4 Hour Rapid Inquiry Response
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Two-Column Grid */}
      <main className="py-14 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Left Column: Interactive Contact Form */}
            <section
              id="contact-form-section"
              className="lg:col-span-7 bg-white rounded-3xl p-6 sm:p-10 border border-gray-200/80 shadow-sm"
            >
              <div className="border-b border-gray-100 pb-5 mb-7">
                <h2 className="text-2xl font-extrabold text-slate-900 tracking-tight">
                  Send us a Message
                </h2>
                <p className="text-sm text-slate-500 mt-1">
                  Fill out the form below and an assigned engineering educator will reach out promptly.
                </p>
              </div>

              {submittedData ? (
                <div className="py-8 px-4 text-center space-y-4 bg-[#f3fbf6] rounded-2xl border border-emerald-200">
                  <div className="w-12 h-12 rounded-full bg-emerald-600 text-white flex items-center justify-center mx-auto">
                    <Check className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-extrabold text-slate-900">
                    Thank you, {submittedData.name}!
                  </h3>
                  <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                    Your inquiry regarding <strong>{submittedData.subject}</strong> has been assigned to an academic advisor. We will respond to{' '}
                    <strong>{submittedData.email}</strong> within 2–4 business hours.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedData(null);
                      setFullName('');
                      setEmail('');
                      setPhone('');
                      setMessage('');
                    }}
                    className="px-5 py-2.5 rounded-xl bg-[#053b2a] text-white text-xs font-bold cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                  {formError && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-semibold text-red-800"
                    >
                      {formError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="full-name"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                    >
                      Full Name <span className="text-orange-600">*</span>
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                      <input
                        id="full-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="e.g. Arun Kumar"
                        className="block w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="email-address"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                      >
                        Email Address <span className="text-orange-600">*</span>
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                          id="email-address"
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="arun@example.com"
                          className="block w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="phone-number"
                        className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                      >
                        Phone Number <span className="text-orange-600">*</span>
                      </label>
                      <div className="flex">
                        <span className="inline-flex items-center px-3 rounded-l-xl border border-r-0 border-gray-200 bg-gray-50 text-slate-600 text-xs font-semibold tabular-nums">
                          +91
                        </span>
                        <input
                          id="phone-number"
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="98765 43210"
                          className="block w-full px-3.5 py-3 bg-white border border-gray-200 rounded-r-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent tabular-nums"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="inquiry-subject"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                    >
                      Inquiry Topic / Reason <span className="text-orange-600">*</span>
                    </label>
                    <select
                      id="inquiry-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="block w-full px-4 py-3 bg-white border border-gray-200 rounded-xl text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent"
                    >
                      <option value="curriculum">Course &amp; Curriculum Guidance</option>
                      <option value="admission">Enrollment &amp; Admission Inquiries</option>
                      <option value="corporate">Corporate &amp; Institutional Upskilling</option>
                      <option value="mentorship">Mentorship &amp; Doubt Clearing System</option>
                      <option value="support">Technical &amp; Platform Sandbox Support</option>
                      <option value="general">Other General Inquiries</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="message-body"
                      className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2"
                    >
                      Your Message / Learning Background{' '}
                      <span className="text-orange-600">*</span>
                    </label>
                    <textarea
                      id="message-body"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us about your current academic or work background, desired technologies (Cloud, AI, Embedded, Go, RTOS), or any specific queries..."
                      className="block w-full p-4 bg-white border border-gray-200 rounded-xl text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:border-transparent resize-y"
                    />
                  </div>

                  <div className="flex items-start gap-3 pt-1">
                    <input
                      id="whatsapp-consent"
                      type="checkbox"
                      checked={whatsappConsent}
                      onChange={(e) => setWhatsappConsent(e.target.checked)}
                      className="h-4 w-4 mt-1 accent-emerald-600 rounded cursor-pointer"
                    />
                    <label
                      htmlFor="whatsapp-consent"
                      className="text-xs text-slate-600 leading-relaxed cursor-pointer select-none"
                    >
                      I would like to receive detailed curriculum syllabi, masterclass invitations, and batch timing updates via WhatsApp and official email.
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full inline-flex justify-center items-center gap-2 px-8 py-3.5 rounded-xl shadow-md text-base font-bold text-white bg-orange-600 hover:bg-orange-700 transition-colors cursor-pointer"
                  >
                    <span>Send Message</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1.5 pt-1">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" />
                    <span>
                      We respect your privacy. Your information is 100% confidential and never shared with third parties.
                    </span>
                  </p>
                </form>
              )}
            </section>

            {/* Right Column: Info & Campus Cards */}
            <aside className="lg:col-span-5 space-y-6">
              {/* Direct Phone & WhatsApp */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-orange-100 flex items-center justify-center text-orange-600 shrink-0">
                  <Phone className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Direct Phone &amp; WhatsApp
                  </div>
                  <div className="text-base font-extrabold text-slate-900 mt-0.5 tabular-nums">
                    +91 98765 43210
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Mon – Sat from 9:00 AM to 8:00 PM IST
                  </div>
                  <div className="mt-2.5 flex items-center gap-3">
                    <a
                      href="tel:+919876543210"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline decoration-emerald-400"
                    >
                      Call Support <ArrowUpRight className="w-3 h-3" />
                    </a>
                    <span className="text-slate-300">·</span>
                    <button
                      type="button"
                      onClick={onScheduleCall}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline decoration-emerald-400 cursor-pointer"
                    >
                      Request Callback <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Official Email */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-800 shrink-0">
                  <Mail className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Official Academy Email
                  </div>
                  <div className="text-base font-extrabold text-slate-900 mt-0.5">
                    support@d2learning.in
                  </div>
                  <div className="text-xs text-slate-500 mt-1">
                    Inquiries answered within 4 business hours
                  </div>
                  <div className="mt-2.5">
                    <a
                      href="mailto:support@d2learning.in"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 hover:text-emerald-950 underline decoration-emerald-400"
                    >
                      Write to Us <ArrowUpRight className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Academy Hours */}
              <div className="bg-white rounded-2xl p-5 border border-gray-200/80 shadow-xs">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                  Advisory &amp; Campus Hours
                </h3>
                <div className="space-y-2 text-xs tabular-nums">
                  <div className="flex justify-between pb-1.5 border-b border-gray-100">
                    <span className="text-slate-600">Monday – Friday:</span>
                    <span className="font-bold text-slate-800">8:30 AM – 8:30 PM IST</span>
                  </div>
                  <div className="flex justify-between pb-1.5 border-b border-gray-100">
                    <span className="text-slate-600">Saturday:</span>
                    <span className="font-bold text-slate-800">9:00 AM – 6:00 PM IST</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-600">Sunday:</span>
                    <span className="font-bold text-emerald-700">
                      Closed (Self-Paced LMS Active 24/7)
                    </span>
                  </div>
                </div>
              </div>

              {/* Campus Preview Card */}
              <div className="bg-white rounded-2xl overflow-hidden border border-gray-200/80 shadow-xs">
                <div className="relative h-48 overflow-hidden group">
                  <ResilientImage
                    src={IMAGES.campusHub}
                    alt="Nexus Learning Campus and Innovation Hub Bengaluru"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent" />
                  <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Headquarters &amp; Labs
                      </span>
                      <div className="text-white text-sm font-bold mt-0.5">
                        Nexus Learning Campus
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={onOpenDirections}
                      className="inline-flex items-center gap-1 text-xs bg-white text-slate-900 font-bold px-3 py-1.5 rounded-lg shadow-xs hover:bg-slate-100 transition-colors shrink-0 cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-orange-600" />
                      <span>Directions</span>
                    </button>
                  </div>
                </div>
                <div className="p-4 text-xs">
                  <p className="text-slate-600 font-medium leading-relaxed">
                    #42, Knowledge Park, Tech Innovation Hub, Outer Ring Road, Bengaluru, Karnataka 560103, India
                  </p>
                </div>
              </div>

              {/* Community Channels */}
              <div className="bg-emerald-50/70 rounded-2xl p-5 border border-emerald-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-900 mb-2">
                  Join our Active Tech Community
                </h4>
                <p className="text-xs text-slate-600 mb-4">
                  Connect with 5,000+ active learners, mentors, and alumni across our digital channels.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  {['LinkedIn', 'YouTube', 'Discord', 'GitHub'].map((channel) => (
                    <button
                      key={channel}
                      type="button"
                      onClick={() =>
                        onShowToast(`Opening D2 Learning ${channel} community workspace.`)
                      }
                      className="px-3 py-1.5 bg-white hover:bg-emerald-700 hover:text-white rounded-lg text-xs font-semibold text-slate-700 border border-emerald-200/70 transition-colors shadow-2xs cursor-pointer"
                    >
                      {channel}
                    </button>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>

      {/* Quick Help Cards */}
      <section className="py-14 bg-white border-t border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-wider text-orange-600">
              Quick Assistance
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              How Else Can We Support You?
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-gray-50/80 rounded-2xl p-7 border border-gray-200/70 hover:border-emerald-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-5">
                <Compass className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Course Guidance &amp; Roadmaps
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                Unsure which tech track fits your career goals? Talk with our senior curriculum architects for personalized skill mapping.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('programs')}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <span>Explore Learning Roadmaps</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="bg-gray-50/80 rounded-2xl p-7 border border-gray-200/70 hover:border-orange-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center mb-5">
                <GraduationCap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Enrollment &amp; Scholarships
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                Queries regarding installment fee structures, merit discounts, corporate sponsorships, or upcoming batch kick-off schedules.
              </p>
              <a
                href="#faq-section"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-orange-800"
              >
                <span>Check Admissions FAQ</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="bg-gray-50/80 rounded-2xl p-7 border border-gray-200/70 hover:border-emerald-300 hover:shadow-md transition-all group">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-5">
                <Settings className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 mb-2">
                Technical &amp; LMS Assistance
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5">
                Existing enrolled students needing help with sandbox access, lab environments, or digital code repository permissions.
              </p>
              <button
                type="button"
                onClick={handlePreFillSupport}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-800 hover:text-emerald-950 cursor-pointer"
              >
                <span>Open Support Ticket</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Accordion Section */}
      <section id="faq-section" className="py-16 bg-slate-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-8">
          <div className="text-center mb-12">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-800">
              Clear Answers
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mt-2">
              Frequently Asked Questions
            </h2>
            <p className="text-sm text-slate-500 mt-2">
              Find quick answers to common questions about admissions, response times, and online learning formats.
            </p>
          </div>

          <div className="space-y-4">
            {FAQS_DATA.map((faq) => {
              const isOpen = openFaqIds.includes(faq.id);
              return (
                <div
                  key={faq.id}
                  className={`bg-white rounded-2xl border shadow-xs overflow-hidden transition-colors ${
                    isOpen ? 'border-emerald-200' : 'border-gray-200'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => toggleFaq(faq.id)}
                    className="w-full text-left px-6 py-5 flex items-center justify-between gap-4 font-bold text-slate-900 text-sm sm:text-base cursor-pointer hover:bg-gray-50/60 transition-colors"
                  >
                    <span>{faq.question}</span>
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        isOpen
                          ? 'bg-emerald-50 text-emerald-800'
                          : 'bg-gray-100 text-slate-600'
                      }`}
                    >
                      {isOpen ? <Minus className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                    </span>
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-xs sm:text-sm text-slate-600 leading-relaxed border-t border-gray-100 pt-3">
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
        title="Ready to grow your technical roots with us?"
        subtitle="Join thousands of learners mastering real-world skills with personalized mentor support and career-aligned curriculums."
        secondaryLabel="Explore Courses"
        onScheduleCall={onScheduleCall}
        onSecondaryAction={() => onNavigate('courses')}
      />
    </div>
  );
};
