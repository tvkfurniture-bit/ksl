import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  Cpu,
  MessageCircle,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { AiMatcherResponse } from '../types';
import { apiCall, getStoredTrackingParams } from '../services/api';

export const AiMatcherPage: React.FC = () => {
  const { notify } = useAuth();
  const [form, setForm] = useState({
    buyerRole: 'Entrepreneur',
    preferredModel: 'PARTNERSHIP',
    technicalLevel: 'NON_TECHNICAL',
    budgetRange: 'Flexible / Profit-Share',
    targetMarket: '',
    goals: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AiMatcherResponse | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await apiCall<AiMatcherResponse>(
        'runAiMatcher',
        { ...form, clientNonce: 'web_matcher' },
        ''
      );
      setResult(data);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to run matcher right now.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-indigo-950 dark:text-brand-300">
          <Sparkles className="h-3.5 w-3.5" /> Gemini-Assisted Portfolio Advisor
        </span>
        <h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">
          AI Opportunity Fit Matcher
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-300">
          Answer 5 quick questions about your commercial background and goals. No personal email or phone is sent to the AI model.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Your Profile</label>
            <select
              value={form.buyerRole}
              onChange={(e) => setForm({ ...form, buyerRole: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Entrepreneur">Entrepreneur / Solo Founder</option>
              <option value="Agency">Digital / Marketing Agency</option>
              <option value="Investor">Investor / Micro-PE</option>
              <option value="Regional Developer">Regional Business Developer</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold">Preferred Participation Model</label>
            <select
              value={form.preferredModel}
              onChange={(e) => setForm({ ...form, preferredModel: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="PARTNERSHIP">Founding Partnership (Profit Share)</option>
              <option value="ACQUISITION">Turnkey Business Acquisition</option>
              <option value="REGIONAL">Regional Business Development</option>
              <option value="RECURRING">Recurring SaaS / White-Label</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold">Technical Background</label>
            <select
              value={form.technicalLevel}
              onChange={(e) => setForm({ ...form, technicalLevel: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="NON_TECHNICAL">Non-Technical (Prefer Full Tech Support)</option>
              <option value="SEMI_TECHNICAL">Operations / Product Savvy</option>
              <option value="TECHNICAL">Technical / Developer Team</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold">Budget / Capital Comfort</label>
            <select
              value={form.budgetRange}
              onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="Flexible / Profit-Share">Low Upfront / Profit-Share Preferred</option>
              <option value="Under ₹1,00,000 / $1,500">Under ₹1,00,000 / $1,500</option>
              <option value="₹1,00,000 - ₹5,00,000 / $1,500 - $6,000">₹1,00,000 – ₹5,00,000 ($1.5k–$6k)</option>
              <option value="₹5,00,000+ / $6,000+">₹5,00,000+ / $6,000+</option>
            </select>
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Target Industry or Region (Optional)</label>
            <input
              type="text"
              value={form.targetMarket}
              onChange={(e) => setForm({ ...form, targetMarket: e.target.value })}
              placeholder="e.g., Retail shops, SaaS, Healthcare, Middle East, India..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold">Commercial Goals (Optional)</label>
            <textarea
              rows={2}
              value={form.goals}
              onChange={(e) => setForm({ ...form, goals: e.target.value })}
              placeholder="Describe your sales strengths or 90-day objective..."
              className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
        >
          <Cpu className="h-4 w-4" />
          {loading ? 'Analyzing Portfolio...' : 'Find Matching Opportunities'}
        </button>
      </form>

      {result && (
        <div className="mt-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-200">{result.summary}</p>
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                result.aiPowered
                  ? 'bg-sky-50 text-sky-700 dark:bg-sky-950 dark:text-sky-300'
                  : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
              }`}
            >
              {result.aiPowered ? 'Engine: Gemini Free API' : 'Engine: Deterministic Fit Scoring'}
            </span>
          </div>

          <div className="grid gap-5 md:grid-cols-3">
            {result.recommendations.map((rec) => (
              <div
                key={rec.ProjectID}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {rec.Category}
                    </span>
                    <span className="text-sm font-extrabold text-emerald-600 tabular-nums">
                      {rec.matchScore}% Match
                    </span>
                  </div>
                  <h3 className="mt-3 font-display text-lg font-bold">{rec.ProjectName}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {rec.rationale}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <div className="mb-3 flex justify-between text-xs">
                    <span className="text-slate-500">Entry:</span>
                    <span className="font-bold">{rec.Price}</span>
                  </div>
                  <Link
                    to={`/opportunities/${rec.Slug}`}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-brand-700 px-3 py-2 text-xs font-semibold text-white hover:bg-brand-800"
                  >
                    Open Project Dossier <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AboutPage: React.FC = () => {
  const { settings } = useAuth();
  const brand = settings.brand_name || 'VenturePort';

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
        Our Vision &amp; Model
      </span>
      <h1 className="mt-2 font-display text-3xl font-extrabold sm:text-4xl">
        Turning Technology Into Independently Operated, Highly Automated Businesses
      </h1>
      <p className="mt-4 text-base leading-relaxed text-slate-600 dark:text-slate-300">
        {brand} builds and curates ready-to-launch digital businesses, SaaS platforms, and AI-powered operational tools designed for sustainable recurring income and low-overhead scalability.
      </p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">Engineering Stewardship</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Technical development, cloud infrastructure, documentation, and ongoing software maintenance are structured so partners do not have to manage engineering overhead.
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold">Partner Focus on Growth</h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            By combining complete product readiness with transparent commercial frameworks, entrepreneurs, agencies, and investors can concentrate purely on distribution, sales, and market expansion.
          </p>
        </div>
      </div>
    </div>
  );
};

export const FaqsPage: React.FC = () => {
  const [query, setQuery] = useState('');
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  const allFaqs = [
    {
      cat: 'Ownership & Models',
      q: 'What is the difference between Turnkey Acquisition and Founding Partnership?',
      a: 'Turnkey Acquisition transfers full ownership of the codebase, assets, and IP for a one-time or milestone buyout fee. Founding Partnership lets sales-focused operators launch with minimal/zero upfront build cost in exchange for a transparent net profit share.',
    },
    {
      cat: 'Ownership & Models',
      q: 'Can I secure exclusive rights for my city or country?',
      a: 'Yes, projects marked open for regional development allow territory agreements defined in your Deal terms.',
    },
    {
      cat: 'Technical & Operations',
      q: 'What cloud stack do these projects run on?',
      a: 'Many portfolio ventures leverage low-overhead serverless Google Cloud / Apps Script / Web architectures designed to minimize fixed monthly hosting bills.',
    },
    {
      cat: 'Technical & Operations',
      q: 'How is ongoing technical support handled after launch?',
      a: 'Approved partners receive an isolated Support Desk inside their Partner Portal with SLA-monitored deployment, bug-fix, and enhancement ticketing.',
    },
    {
      cat: 'Security & Confidentiality',
      q: 'How do I inspect code architecture or private financials before committing?',
      a: 'Create a free account and sign the digital NDA on any project dossier. Once verified by our team, you receive Google Drive Data Room access.',
    },
  ];

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return allFaqs;
    return allFaqs.filter(
      (f) => f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold">Frequently Asked Questions</h1>
      <div className="relative mt-6">
        <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions..."
          className="w-full rounded-xl border border-slate-300 bg-white py-2.5 pl-10 pr-4 text-sm dark:border-slate-700 dark:bg-slate-900"
        />
      </div>
      <div className="mt-6 space-y-3">
        {filtered.map((item, idx) => {
          const open = openIdx === idx;
          return (
            <div key={item.q} className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
              <button
                type="button"
                onClick={() => setOpenIdx(open ? null : idx)}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold"
              >
                <div>
                  <span className="mr-2 text-[11px] font-bold uppercase text-brand-700 dark:text-brand-400">
                    {item.cat}
                  </span>
                  <div className="mt-0.5">{item.q}</div>
                </div>
                <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
              </button>
              {open && (
                <div className="border-t border-slate-100 px-5 py-3.5 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ContactPage: React.FC = () => {
  const { user, projects, settings, notify } = useAuth();
  const [form, setForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    ProjectID: 'GENERAL',
    buyerType: 'ENTREPRENEUR',
    modelInterest: 'PARTNERSHIP',
    preferredSlotIso: '',
    message: '',
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName,
        email: prev.email || user.email,
        phone: prev.phone || user.phone,
      }));
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSending(true);
    try {
      const tracking = getStoredTrackingParams();
      await apiCall('submitEnquiry', {
        ...form,
        preferredSlotIso: form.preferredSlotIso ? new Date(form.preferredSlotIso).toISOString() : '',
        referralCode: tracking.referralCode,
        utmSource: tracking.utmSource,
        utmMedium: tracking.utmMedium,
        utmCampaign: tracking.utmCampaign,
      });
      notify('success', 'Consultation request sent! Check your email for confirmation.');
      setForm((prev) => ({ ...prev, message: '', preferredSlotIso: '' }));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to send enquiry.');
    } finally {
      setSending(false);
    }
  };

  const whatsappClean = (settings.whatsapp_number || '').replace(/[^0-9]/g, '');

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-extrabold">Contact &amp; Discovery Call</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
        Have questions about acquiring a venture, founding partnerships, or regional territories? Send a direct enquiry or request a Google Calendar discovery slot.
      </p>

      {whatsappClean && (
        <div className="mt-5">
          <a
            href={`https://wa.me/${whatsappClean}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <MessageCircle className="h-4 w-4" /> Chat Directly on WhatsApp
          </a>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold">Full Name *</label>
            <input
              type="text"
              required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Email *</label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold">Project of Interest</label>
            <select
              value={form.ProjectID}
              onChange={(e) => setForm({ ...form, ProjectID: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="GENERAL">General Portfolio Consultation</option>
              {projects.map((p) => (
                <option key={p.ProjectID} value={p.ProjectID}>{p.ProjectName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="flex items-center gap-1 text-xs font-semibold">
              <Calendar className="h-3.5 w-3.5 text-brand-600" /> Preferred Call Time (Optional)
            </label>
            <input
              type="datetime-local"
              value={form.preferredSlotIso}
              onChange={(e) => setForm({ ...form, preferredSlotIso: e.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="block text-xs font-semibold">Message *</label>
          <textarea
            rows={4}
            required
            value={form.message}
            onChange={(e) => setForm({ ...form, message: e.target.value })}
            className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <button
          type="submit"
          disabled={sending}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-sm font-semibold text-white hover:bg-brand-800 disabled:opacity-60"
        >
          <Send className="h-4 w-4" />
          {sending ? 'Sending...' : 'Send Consultation Request'}
        </button>
      </form>
    </div>
  );
};

export const LegalPage: React.FC<{ docType: 'terms' | 'privacy' | 'cookies' }> = ({ docType }) => {
  const { settings } = useAuth();
  const brand = settings.brand_name || 'VenturePort';

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 dark:text-brand-400">
        <ShieldCheck className="h-4 w-4" /> Platform Governance
      </div>
      <h1 className="mt-2 font-display text-3xl font-extrabold">
        {docType === 'terms'
          ? 'Terms & Conditions'
          : docType === 'privacy'
          ? 'Privacy Policy'
          : 'Cookie & Local Storage Policy'}
      </h1>
      <div className="mt-6 space-y-4 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        {docType === 'terms' && (
          <>
            <p>
              All business opportunities, acquisitions, partnerships, and licensing arrangements listed on {brand} are subject to formal written deal execution and human administrative approval.
            </p>
            <p>
              Unit-economics calculators provide deterministic arithmetic scenarios based strictly on user-supplied assumptions and do not constitute financial advice or guaranteed revenue projections.
            </p>
            <p>
              Materials shared inside gated Google Drive Data Rooms are confidential under your executed digital NDA and may not be copied or redistributed without written consent.
            </p>
          </>
        )}
        {docType === 'privacy' && (
          <>
            <p>
              {brand} stores account profiles, enquiries, NDA records, and deal data in a private Google Workspace / Google Sheets environment managed by the platform operator.
            </p>
            <p>
              Passwords are protected with per-user salted SHA-256 iterative hashing and are never stored in plaintext. Personal contact information is never transmitted to public AI matching prompts.
            </p>
            <p>
              You may opt out of automated marketing follow-up emails at any time inside your Partner Portal profile settings.
            </p>
          </>
        )}
        {docType === 'cookies' && (
          <>
            <p>
              {brand} uses essential browser <code>localStorage</code> strictly for: (1) keeping your authenticated session token active, (2) remembering your Light/Dark theme preference, and (3) preserving referral and UTM attribution codes during registration.
            </p>
            <p>No third-party advertising trackers or paid analytics cookies are loaded by this application.</p>
          </>
        )}
      </div>
    </div>
  );
};
