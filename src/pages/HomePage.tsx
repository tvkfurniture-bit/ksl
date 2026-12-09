import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Globe2,
  Headphones,
  Layers,
  Lock,
  Rocket,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  DashboardShowcasePreview,
  FeatureIllustration,
  HeroPortfolioIllustration,
  ProjectVisualCover,
} from '../components/Visuals';

const HOME_FAQS = [
  {
    q: 'What is included when participating in a turnkey digital business?',
    a: 'Depending on your chosen model (Acquisition, Founding Partnership, Regional License, or Recurring SaaS), you receive the production codebase, cloud architecture, technical documentation, commercial growth strategy, and ongoing technical support.',
  },
  {
    q: 'Do I need software engineering or coding skills to operate a project?',
    a: 'No. Technical development, software infrastructure, bug fixes, and upgrades are supported so partners can concentrate fully on customer acquisition, demos, sales, and market expansion.',
  },
  {
    q: 'How is confidential technical documentation protected?',
    a: 'Detailed technical architectures and commercial Data Rooms are gated behind a digital NDA workflow inside your Partner Portal. Once verified by our team, Google Drive Data Room permissions are provisioned directly to your account.',
  },
  {
    q: 'Can agencies white-label or operate regionally?',
    a: 'Yes. Digital agencies and regional operators can select Regional Business Development or Recurring Revenue models tailored to their client base or geographic territory.',
  },
];

export const HomePage: React.FC = () => {
  const { projects, loadingPortfolio, settings } = useAuth();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const featured = projects.filter((p) => p.IsFeatured);
  const displayProjects = (featured.length > 0 ? featured : projects).slice(0, 3);
  const brandName = settings.brand_name || 'VenturePort';

  return (
    <div>
      {/* 1. Hero Section (Enhanced Mobile Typography & Proportions) */}
      <section className="relative overflow-hidden border-b border-slate-200 bg-white py-10 sm:py-16 lg:py-24 dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
          <div className="lg:col-span-6">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50/80 px-3 py-1 text-[11px] font-semibold text-brand-700 sm:text-xs dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
              <Sparkles className="h-3 w-3 shrink-0" />
              <span>Turnkey Digital Business &amp; SaaS Portfolio</span>
            </div>

            <h1 className="mt-3.5 font-display text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl lg:text-5xl lg:leading-[1.12] dark:text-white">
              Launch Ready-to-Monetize SaaS &amp; AI Businesses Without Building From Scratch
            </h1>

            <p className="mt-3.5 text-sm leading-relaxed text-slate-600 sm:text-base lg:text-lg dark:text-slate-300">
              Explore a curated portfolio of technology-driven ventures—complete with validated target markets, production software, documentation, and ongoing engineering support so you can focus on sales and recurring revenue.
            </p>

            <div className="mt-6 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:gap-3">
              <Link
                to="/opportunities"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-700 px-5 py-3 text-sm font-semibold text-white shadow-soft transition hover:bg-brand-800 active:scale-98"
              >
                Explore Portfolio <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/matcher"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
              >
                <Sparkles className="h-4 w-4 text-brand-600" />
                Run AI Opportunity Matcher
              </Link>
            </div>

            {/* Architectural Credibility Indicators */}
            <div className="mt-7 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 sm:gap-4 sm:pt-6 dark:border-slate-800">
              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-brand-700 dark:bg-indigo-950/60 dark:text-brand-300">
                  <Briefcase className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">4 Participation Paths</div>
                  <div className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">Buyout, Partner, Regional &amp; SaaS</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">NDA-Protected Rooms</div>
                  <div className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">Verified Google Drive Docs</div>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                  <Headphones className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900 dark:text-white">Ongoing Tech Support</div>
                  <div className="text-[11px] leading-tight text-slate-500 dark:text-slate-400">Zero-Coding Operations</div>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <HeroPortfolioIllustration />
          </div>
        </div>
      </section>

      {/* 2. Problem vs. Solution Comparison */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl lg:text-4xl dark:text-white">
              Skip Months of Engineering Risk. Start Commercializing on Day One.
            </h2>
            <p className="mt-2.5 text-xs text-slate-600 sm:text-sm lg:text-base dark:text-slate-300">
              {brandName} turns complex software R&amp;D into structured, independently operated digital businesses.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-rose-200/80 bg-white p-5 sm:p-7 dark:border-rose-900/40 dark:bg-slate-900">
              <div className="text-xs font-bold uppercase tracking-wider text-rose-600">
                Traditional Custom Build
              </div>
              <h3 className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                Slow, Capital-Heavy &amp; Unvalidated
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {[
                  '6–12 months spent managing agencies or freelancers before launching',
                  'High upfront capital burned before testing real customer demand',
                  'Ongoing server bills, security maintenance, and architecture debt',
                  'No commercial playbook, pricing tiers, or onboarding system ready',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-7 shadow-card dark:border-emerald-900/50 dark:bg-slate-900">
              <div className="text-xs font-bold uppercase tracking-wider text-emerald-600">
                {brandName} Turnkey Portfolio
              </div>
              <h3 className="mt-1.5 text-base font-bold text-slate-900 sm:text-lg dark:text-white">
                Built, Structured &amp; Partner-Ready
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                {[
                  'Defined target market, validated problem, and live software stack',
                  'Flexible entry: Turnkey Buyout, Founding Partner, Regional, or Retainer',
                  'Low-overhead Google Cloud / SaaS architecture with automated workflows',
                  'Technical documentation, onboarding tasks, and SLA support included',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Featured Portfolio Opportunities (16:9 Aspect Ratio) */}
      <section className="border-y border-slate-200 bg-white py-12 sm:py-16 lg:py-20 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Live Opportunity Catalog
              </span>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Featured Digital Businesses
              </h2>
            </div>
            <Link
              to="/opportunities"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-700 hover:underline sm:text-sm dark:text-brand-400"
            >
              View All Opportunities <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {loadingPortfolio ? (
            <div className="mt-6 grid gap-6 md:grid-cols-3">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className="aspect-video animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800"
                />
              ))}
            </div>
          ) : displayProjects.length === 0 ? (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center dark:border-slate-700 dark:bg-slate-900">
              <Layers className="mx-auto h-7 w-7 text-slate-400" />
              <h3 className="mt-2 text-sm font-bold text-slate-900 dark:text-white">
                No Public Projects Published Yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-slate-500 dark:text-slate-400">
                Connect your Google Sheets backend and publish your first project to showcase opportunities here.
              </p>
            </div>
          ) : (
            <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {displayProjects.map((project) => (
                <article
                  key={project.ProjectID}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800 dark:bg-slate-900"
                >
                  <ProjectVisualCover project={project} className="aspect-video w-full" />
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                        {project.Category || 'SaaS'}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                        {project.ReadinessLabel || project.DevelopmentStatus}
                      </span>
                    </div>
                    <h3 className="mt-2.5 font-display text-lg font-bold text-slate-900 dark:text-white">
                      {project.ProjectName}
                    </h3>
                    <p className="mt-1 line-clamp-3 flex-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                      {project.ShortDescription || project.Tagline}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5 text-xs dark:border-slate-800">
                      <div>
                        <span className="text-slate-500">Entry: </span>
                        <span className="font-bold text-slate-900 dark:text-white">{project.Price || 'Enquire'}</span>
                      </div>
                      <Link
                        to={`/opportunities/${project.Slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline dark:text-brand-400"
                      >
                        Dossier <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Alternating Key Features with Visual Illustrations */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl space-y-12 sm:space-y-16 px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Complete Venture Architecture
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Every Project Ships as an Independent Commercial System
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Each opportunity is structured with a clear target audience, validated problem statement, technology stack, launch milestones, and transparent revenue mechanics.
              </p>
            </div>
            <FeatureIllustration variant="architecture" />
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div className="order-2 lg:order-1">
              <FeatureIllustration variant="dataroom" />
            </div>
            <div className="order-1 lg:order-2">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Protected Evaluation
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Digital NDA &amp; Automated Google Drive Data Rooms
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Review public dossiers openly, then sign a digital NDA in one click to request gated access to technical specifications, architecture blueprints, and commercial terms.
              </p>
            </div>
          </div>

          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
                Transparent Modeling &amp; Operations
              </span>
              <h2 className="mt-1.5 font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Deterministic Economics &amp; Automated Partner Operations
              </h2>
              <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                Model your own customer targets using transparent formulas, book Google Calendar discovery calls, track onboarding checklists, and manage recurring renewals seamlessly.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <FeatureIllustration variant="economics" />
              <FeatureIllustration variant="automation" />
            </div>
          </div>
        </div>
      </section>

      {/* 5. How It Works (4-Step Visual Workflow) */}
      <section className="border-y border-slate-200 bg-white py-12 sm:py-16 lg:py-20 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              From Discovery to Active Operations in 4 Structured Steps
            </h2>
          </div>

          <div className="mt-8 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                num: '01',
                icon: Layers,
                title: 'Explore & Match',
                desc: 'Filter turnkey projects or run our AI Opportunity Matcher to align with your market and budget.',
              },
              {
                num: '02',
                icon: Lock,
                title: 'NDA & Data Room',
                desc: 'Submit your digital NDA to unlock verified Drive Data Rooms and schedule a discovery call.',
              },
              {
                num: '03',
                icon: ShieldCheck,
                title: 'Structure Participation',
                desc: 'Choose Turnkey Buyout, Founding Partnership, Regional License, or Recurring SaaS model.',
              },
              {
                num: '04',
                icon: Rocket,
                title: 'Launch & Scale',
                desc: 'Execute your guided onboarding checklist while our technical team backs infrastructure & updates.',
              },
            ].map((step) => {
              const Icon = step.icon;
              return (
                <div
                  key={step.num}
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-display text-2xl font-extrabold text-brand-700/30 dark:text-brand-400/40">
                      {step.num}
                    </span>
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-brand-700 shadow-soft dark:bg-slate-800 dark:text-brand-300">
                      <Icon className="h-4 w-4" />
                    </div>
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 sm:text-base dark:text-white">{step.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. Portal & Command Center Showcase */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-8 max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Unified Partner Portal &amp; Venture Command Center
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              Every partner gets isolated access to deals, Drive workspaces, onboarding tasks, billing schedules, and engineering support.
            </p>
          </div>
          <DashboardShowcasePreview />
        </div>
      </section>

      {/* 7. Four Target Segments / Use Cases */}
      <section className="border-y border-slate-200 bg-white py-12 sm:py-16 lg:py-20 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
              Built for Four High-Leverage Operator Profiles
            </h2>
          </div>
          <div className="mt-8 grid gap-4 sm:gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: Rocket,
                title: 'Entrepreneurs',
                desc: 'Launch your own validated SaaS or AI business in days without hiring an engineering team.',
              },
              {
                icon: Building2,
                title: 'Digital Agencies',
                desc: 'Add recurring SaaS products to your existing client base and diversify beyond one-off services.',
              },
              {
                icon: TrendingUp,
                title: 'Investors',
                desc: 'Acquire structured, documented software assets with transparent economics and technical stewardship.',
              },
              {
                icon: Globe2,
                title: 'Regional Developers',
                desc: 'Secure territory expansion rights and focus 100% on local sales and merchant onboarding.',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <h3 className="mt-3 text-sm font-bold text-slate-900 sm:text-base dark:text-white">{card.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{card.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 8. Participation Models Overview */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
                Flexible Participation Models
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                Choose the ownership or partnership structure that fits your capital and operational goals.
              </p>
            </div>
            <Link to="/models" className="text-xs sm:text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400">
              Compare All Models &rarr;
            </Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                title: 'Turnkey Acquisition',
                badge: '100% Asset Ownership',
                desc: 'Acquire complete IP, codebase, documentation, and operational setup for full independent control.',
              },
              {
                title: 'Founding Partnership',
                badge: 'Profit Share / Co-Build',
                desc: 'Join with zero or low upfront software build cost—you lead sales & market growth while sharing net profit.',
              },
              {
                title: 'Regional Development',
                badge: 'Territory Rights',
                desc: 'Operate a proven platform in an assigned city, country, or vertical with localized commercial rights.',
              },
              {
                title: 'Recurring SaaS / SLA',
                badge: 'Managed Infrastructure',
                desc: 'Deploy under predictable monthly/annual retainers with continuous upgrades and support included.',
              },
            ].map((m) => (
              <div
                key={m.title}
                className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <div>
                  <span className="inline-block rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                    {m.badge}
                  </span>
                  <h3 className="mt-2.5 text-base font-bold text-slate-900 sm:text-lg dark:text-white">{m.title}</h3>
                  <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">{m.desc}</p>
                </div>
                <Link
                  to="/contact"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline dark:text-brand-400"
                >
                  Request Terms <ArrowRight className="h-3 w-3" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Verified Partner Testimonials Placeholder */}
      <section className="border-y border-slate-200 bg-white py-12 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            <Users className="h-3.5 w-3.5" />
            <span>Verified Partner Feedback</span>
          </div>
          <h2 className="mt-2.5 font-display text-xl font-bold text-slate-900 sm:text-2xl dark:text-white">
            Authentic Partner Stories — Zero Fabricated Reviews
          </h2>
          <p className="mt-1.5 text-xs text-slate-600 sm:text-sm dark:text-slate-300">
            In accordance with strict transparency standards, only reviews submitted by verified partners with active or completed deals appear on project pages once published.
          </p>
        </div>
      </section>

      {/* 10. Frequently Asked Questions */}
      <section className="py-12 sm:py-16 lg:py-20">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-center font-display text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Frequently Asked Questions
          </h2>
          <div className="mt-6 space-y-2.5">
            {HOME_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="rounded-xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center justify-between gap-3 px-4 py-3.5 text-left text-xs sm:text-sm font-semibold text-slate-900 dark:text-white"
                  >
                    <span>{item.q}</span>
                    <ChevronDown className={`h-4 w-4 shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {isOpen && (
                    <div className="border-t border-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-600 sm:text-sm dark:border-slate-800 dark:text-slate-300">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="mt-5 text-center">
            <Link to="/faqs" className="text-xs sm:text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400">
              Read all FAQs &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* 11. Final Conversion CTA */}
      <section className="bg-slate-900 py-12 text-white sm:py-16">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <Briefcase className="mx-auto h-7 w-7 text-indigo-400 sm:h-8 sm:w-8" />
          <h2 className="mt-3 font-display text-2xl font-bold sm:text-3xl lg:text-4xl">
            Ready to Launch or Partner on Your Next Digital Venture?
          </h2>
          <p className="mx-auto mt-2.5 max-w-2xl text-xs leading-relaxed text-slate-300 sm:text-sm lg:text-base">
            Create your free partner account to unlock NDA Data Rooms, run deterministic revenue models, or schedule a 1-on-1 portfolio consultation.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-2.5 sm:flex-row sm:gap-3">
            <Link
              to="/register"
              className="rounded-xl bg-brand-600 px-5 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-brand-500"
            >
              Create Free Partner Account
            </Link>
            <Link
              to="/contact"
              className="rounded-xl border border-slate-700 bg-slate-800 px-5 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Schedule Discovery Call
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};
