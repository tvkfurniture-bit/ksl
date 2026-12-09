import React, { useState } from 'react';
import {
  CheckCircle2,
  Copy,
  Layers,
  Lock,
  Mail,
  MessageCircle,
  Share2,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { ProjectRecord } from '../types';
import { isSafeHttpUrl } from '../services/api';

/**
 * Standardized 16:9 Widescreen (aspect-video) Project Cover Component
 * Safely renders ImageURL (with no-referrer for Google Drive links)
 * and falls back to a clean, 16:9 vector illustration with zero layout shift.
 */
export const ProjectVisualCover: React.FC<{
  project: Pick<ProjectRecord, 'ProjectName' | 'Category' | 'ImageURL' | 'ReadinessLabel'>;
  className?: string;
}> = ({ project, className = 'aspect-video w-full' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const hasValidImg = isSafeHttpUrl(project.ImageURL) && !imgFailed;

  const catLower = (project.Category || '').toLowerCase();
  const gradientClass = catLower.includes('ai')
    ? 'from-sky-600 via-indigo-700 to-slate-900'
    : catLower.includes('retail') || catLower.includes('commerce')
    ? 'from-indigo-600 via-violet-700 to-slate-900'
    : catLower.includes('agri') || catLower.includes('farm')
    ? 'from-emerald-600 via-teal-700 to-slate-900'
    : 'from-brand-700 via-indigo-800 to-slate-900';

  if (hasValidImg) {
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-slate-950 shadow-soft ${className}`}>
        <img
          src={project.ImageURL}
          alt={project.ProjectName}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/70 via-transparent to-transparent" />
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-white">
          <span className="rounded-full bg-black/40 px-2.5 py-0.5 text-[11px] font-semibold backdrop-blur-md">
            {project.Category}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`relative flex flex-col justify-between overflow-hidden rounded-2xl bg-gradient-to-br ${gradientClass} p-4 sm:p-5 text-white shadow-soft ${className}`}
      role="img"
      aria-label={`${project.ProjectName} visual representation`}
    >
      <svg
        viewBox="0 0 320 180"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        aria-hidden="true"
      >
        <defs>
          <pattern id="vp-grid-169" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="white" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect width="320" height="180" fill="url(#vp-grid-169)" />
        <circle cx="260" cy="40" r="50" fill="white" fillOpacity="0.16" />
        <rect x="180" y="90" width="110" height="60" rx="12" fill="white" fillOpacity="0.14" />
        <path d="M20 140 L90 85 L150 115 L230 50" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
      </svg>

      <div className="relative z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-2.5 py-1 text-[11px] font-semibold backdrop-blur-md">
          <Layers className="h-3 w-3" />
          {project.Category || 'Turnkey Venture'}
        </span>
        {project.ReadinessLabel && (
          <span className="hidden rounded-full bg-black/20 px-2 py-0.5 text-[10px] font-medium backdrop-blur-sm sm:inline-block">
            {project.ReadinessLabel}
          </span>
        )}
      </div>

      <div className="relative z-10">
        <div className="font-display text-base font-bold tracking-tight text-white sm:text-lg">
          {project.ProjectName}
        </div>
        {project.ReadinessLabel && (
          <div className="mt-0.5 text-[11px] font-medium text-indigo-100 sm:hidden">
            {project.ReadinessLabel}
          </div>
        )}
      </div>
    </div>
  );
};

/**
 * Homepage Hero Visual: SaaS Venture Studio & Automation Architecture Mockup.
 * (Fixed for straight, un-cramped reading on mobile viewports)
 */
export const HeroPortfolioIllustration: React.FC = () => {
  return (
    <div className="relative mx-auto w-full max-w-xl">
      <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-indigo-500/20 via-sky-400/15 to-emerald-400/20 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated dark:border-slate-800 dark:bg-slate-900">
        {/* Mockup Window Chrome */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
          </div>
          <span className="rounded-md bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-500 shadow-sm dark:bg-slate-800 dark:text-slate-300">
            Turnkey Venture Operating System
          </span>
          <ShieldCheck className="h-4 w-4 text-emerald-600" />
        </div>

        {/* Mockup Body */}
        <div className="space-y-3.5 p-4 sm:p-5">
          <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
            <div className="rounded-xl border border-indigo-100 bg-indigo-50/70 p-3 sm:p-3.5 dark:border-indigo-900/50 dark:bg-indigo-950/40">
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-indigo-700 dark:text-indigo-300">
                Asset Readiness
              </div>
              <div className="mt-1 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                Codebase + Docs + Infra
              </div>
              <div className="mt-1.5 flex items-center gap-1.5 text-[11px] sm:text-xs text-emerald-700 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                <span>Zero-Build Launch Path</span>
              </div>
            </div>

            <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-3 sm:p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/40">
              <div className="text-[10px] sm:text-[11px] font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
                Participation Paths
              </div>
              <div className="mt-1 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                4 Commercial Models
              </div>
              <div className="mt-1.5 text-[11px] sm:text-xs text-slate-600 dark:text-slate-300">
                Acquisition • Partner • Regional • SaaS
              </div>
            </div>
          </div>

          {/* Automated Lifecycle Diagram (Screenshot 4 Fix: 2x2 grid on mobile, straight lines) */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <Workflow className="h-3.5 w-3.5 text-brand-600" />
                <span>Partner Onboarding Pipeline</span>
              </span>
              <span className="whitespace-nowrap rounded-full bg-brand-100 px-2 py-0.5 text-[10px] font-semibold text-brand-700 dark:bg-brand-900/50 dark:text-brand-300">
                Human-Gated NDA
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {[
                { step: '01', label: 'Evaluate', sub: 'Dossier & AI Fit' },
                { step: '02', label: 'NDA Gate', sub: 'Data Room Access' },
                { step: '03', label: 'Structure', sub: 'Deal & Terms' },
                { step: '04', label: 'Operate', sub: 'Tech Stewardship' },
              ].map((item) => (
                <div
                  key={item.step}
                  className="rounded-lg border border-slate-200/80 bg-white p-2.5 text-left shadow-soft sm:text-center dark:border-slate-700 dark:bg-slate-900"
                >
                  <div className="text-[10px] font-bold text-brand-600 dark:text-brand-400">{item.step}</div>
                  <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">{item.label}</div>
                  <div className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">{item.sub}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Deterministic Capability Footer */}
          <div className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 sm:px-4 sm:py-3 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 sm:h-8 sm:w-8 shrink-0 items-center justify-center rounded-lg bg-brand-700 text-white">
                <Sparkles className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                  Google Cloud Native Stack
                </div>
                <div className="text-[10px] sm:text-[11px] text-slate-500 dark:text-slate-400">
                  Drive Data Rooms • Calendar Calls • Billing Ledger
                </div>
              </div>
            </div>
            <Lock className="h-3.5 w-3.5 text-slate-400" />
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * Distinct SVG/UI compositions for homepage feature sections.
 */
export const FeatureIllustration: React.FC<{
  variant: 'architecture' | 'dataroom' | 'economics' | 'automation';
}> = ({ variant }) => {
  if (variant === 'architecture') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
          <span className="text-xs font-semibold text-slate-500">Turnkey Venture Package</span>
          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
            Ready to Deploy
          </span>
        </div>
        <div className="mt-4 space-y-2.5">
          {[
            'Production Codebase & Cloud Architecture',
            'Defined Target Market & Validated Problem',
            'Commercial Growth & Launch Milestones',
            'Technical Manuals & Ongoing SLA Support',
          ].map((line) => (
            <div
              key={line}
              className="flex items-center gap-2.5 rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{line}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (variant === 'dataroom') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 sm:p-6 text-white shadow-card">
        <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
          <Lock className="h-4 w-4" />
          Gated NDA &amp; Drive Data Room
        </div>
        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3">
          <div className="rounded-xl bg-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Step 1</div>
            <div className="mt-1 text-xs font-semibold">Digital NDA Signature</div>
          </div>
          <div className="rounded-xl bg-slate-800 p-3">
            <div className="text-[11px] text-slate-400">Step 2</div>
            <div className="mt-1 text-xs font-semibold">Admin Review &amp; Audit</div>
          </div>
        </div>
        <div className="mt-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-xs text-emerald-300">
          Auto-provisions Google Drive viewer permissions &amp; logs every access event.
        </div>
      </div>
    );
  }

  if (variant === 'economics') {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
        <div className="text-xs font-semibold text-slate-500">Deterministic Financial Modeling</div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-lg bg-indigo-50 p-2.5 sm:p-3 dark:bg-indigo-950/60">
            <div className="text-[10px] sm:text-[11px] text-indigo-700 dark:text-indigo-300">Upfront</div>
            <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">Buyout / Setup</div>
          </div>
          <div className="rounded-lg bg-sky-50 p-2.5 sm:p-3 dark:bg-sky-950/60">
            <div className="text-[10px] sm:text-[11px] text-sky-700 dark:text-sky-300">Recurring</div>
            <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">Monthly SLA</div>
          </div>
          <div className="rounded-lg bg-emerald-50 p-2.5 sm:p-3 dark:bg-emerald-950/60">
            <div className="text-[10px] sm:text-[11px] text-emerald-700 dark:text-emerald-300">Split</div>
            <div className="mt-0.5 text-xs font-bold text-slate-900 dark:text-white">Profit Share</div>
          </div>
        </div>
        <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div className="h-full w-2/3 rounded-full bg-gradient-to-r from-brand-600 to-emerald-500" />
        </div>
        <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
          Transparent unit-economics estimator with zero hidden fees or inflated projections.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-xs font-semibold text-brand-700 dark:text-brand-400">
        <Workflow className="h-4 w-4" />
        Automated Operations Engine
      </div>
      <div className="mt-4 space-y-2 text-xs text-slate-600 dark:text-slate-300">
        <div className="flex justify-between rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
          <span>Calendar Discovery Calls</span>
          <span className="font-semibold text-emerald-600">Conflict-Checked</span>
        </div>
        <div className="flex justify-between rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
          <span>Partner Onboarding Tasks</span>
          <span className="font-semibold text-emerald-600">Auto-Assigned</span>
        </div>
        <div className="flex justify-between rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
          <span>Renewal &amp; SLA Alerts</span>
          <span className="font-semibold text-emerald-600">Scheduled</span>
        </div>
      </div>
    </div>
  );
};

/**
 * Portal & Command Center Showcase Preview for Homepage.
 */
export const DashboardShowcasePreview: React.FC = () => {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-elevated dark:border-slate-800 dark:bg-slate-900">
      <div className="grid md:grid-cols-12">
        <div className="border-b border-slate-200 bg-slate-900 p-5 text-white md:col-span-4 md:border-b-0 md:border-r md:border-slate-800">
          <div className="text-xs font-semibold uppercase tracking-wider text-indigo-300">
            Partner &amp; Admin Portals
          </div>
          <div className="mt-4 space-y-2 text-xs">
            {[
              'Portfolio Dossiers & Data Rooms',
              'Digital NDA Approval Queue',
              'Deal Onboarding Checklists',
              'Revenue & Expense Ledger',
              'Support Ticketing & SLA',
              'Referral & Campaign Analytics',
            ].map((item, idx) => (
              <div
                key={item}
                className={`rounded-lg px-3 py-2 ${
                  idx === 0 ? 'bg-brand-700 font-semibold text-white' : 'text-slate-300'
                }`}
              >
                {item}
              </div>
            ))}
          </div>
        </div>
        <div className="p-5 sm:p-6 md:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h4 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                End-to-End Venture Lifecycle Control
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Real-time visibility across enquiries, Drive Data Rooms, deals, and billing schedules.
              </p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
              RBAC Protected
            </span>
          </div>

          <div className="mt-4 sm:mt-5 grid gap-2.5 sm:gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500">Data Isolation</div>
              <div className="mt-1 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">Per-Partner Scope</div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500">Audit Trail</div>
              <div className="mt-1 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">Append-Only Logs</div>
            </div>
            <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
              <div className="text-[11px] font-medium text-slate-500">AI Assistance</div>
              <div className="mt-1 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">Gemini + Fallback</div>
            </div>
          </div>

          <div className="mt-4 sm:mt-5 rounded-xl bg-slate-50 p-3.5 sm:p-4 dark:bg-slate-800/60">
            <div className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Automated Weekly Backups &amp; Quota Monitoring
            </div>
            <p className="mt-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400">
              Every Google Sheets write is protected by ScriptLock concurrency control and backed up weekly to Google Drive.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

/**
 * One-click Social & WhatsApp Sharing Bar.
 */
export const SocialShareBar: React.FC<{
  title: string;
  url?: string;
  onCopied?: () => void;
}> = ({ title, url, onCopied }) => {
  const shareUrl = url || window.location.href;
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedText = encodeURIComponent(`${title} — Explore this turnkey digital business opportunity: `);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      if (onCopied) onCopied();
    } catch {
      // Fallback
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
        <Share2 className="h-3.5 w-3.5" /> Share:
      </span>
      <a
        href={`https://wa.me/?text=${encodedText}${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-300"
      >
        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
      </a>
      <a
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        LinkedIn
      </a>
      <a
        href={`https://twitter.com/intent/tweet?text=${encodedText}&url=${encodedUrl}`}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        X
      </a>
      <a
        href={`mailto:?subject=${encodeURIComponent(title)}&body=${encodedText}${encodedUrl}`}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        <Mail className="h-3.5 w-3.5" /> Email
      </a>
      <button
        type="button"
        onClick={handleCopy}
        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
      >
        <Copy className="h-3.5 w-3.5" /> Copy
      </button>
    </div>
  );
};
