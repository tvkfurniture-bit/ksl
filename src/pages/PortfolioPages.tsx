import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ChevronDown,
  Code2,
  ExternalLink,
  FileText,
  GitCompare,
  Layers,
  Lock,
  PlayCircle,
  Search,
  Send,
  ShieldCheck,
  Star,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ProjectRecord, VerifiedReview } from '../types';
import { apiCall, getStoredTrackingParams, isSafeHttpUrl } from '../services/api';
import { ProjectVisualCover, SocialShareBar } from '../components/Visuals';
import { OpportunityCalculator } from '../components/OpportunityCalculator';

function formatFlexibleText(item: unknown): string {
  if (typeof item === 'string' || typeof item === 'number' || typeof item === 'boolean') {
    return String(item);
  }
  if (item && typeof item === 'object') {
    const obj = item as Record<string, unknown>;
    const main =
      obj.title || obj.name || obj.feature || obj.stream || obj.label || obj.text || obj.description;
    const sub =
      obj.description && obj.description !== main
        ? obj.description
        : obj.value || obj.amount || obj.detail;
    if (main && sub) return `${String(main)} — ${String(sub)}`;
    if (main) return String(main);
    return Object.entries(obj)
      .map(([k, v]) => `${k}: ${String(v ?? '')}`)
      .join(' • ');
  }
  return '';
}

function renderMilestoneItem(m: unknown): React.ReactNode {
  if (typeof m === 'string' || typeof m === 'number') {
    return <span>{String(m)}</span>;
  }
  if (m && typeof m === 'object') {
    const obj = m as Record<string, unknown>;
    const phase = obj.phase ? String(obj.phase) : '';
    const title = String(obj.title || obj.name || obj.milestone || obj.description || '');
    const status = obj.status ? String(obj.status) : '';
    return (
      <div className="flex flex-wrap items-center gap-1.5">
        {phase && <span className="font-semibold text-slate-900 dark:text-white">{phase}:</span>}
        <span>{title || formatFlexibleText(obj)}</span>
        {status && (
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
            {status}
          </span>
        )}
      </div>
    );
  }
  return <span>{String(m ?? '')}</span>;
}

export const OpportunitiesListPage: React.FC = () => {
  const { projects, loadingPortfolio, portfolioError, compareIds, toggleCompare } = useAuth();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [availabilityFilter, setAvailabilityFilter] = useState('ALL');
  const [featuredOnly, setFeaturedOnly] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);

  const categories = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.Category) set.add(p.Category);
    });
    return Array.from(set);
  }, [projects]);

  const availabilities = useMemo(() => {
    const set = new Set<string>();
    projects.forEach((p) => {
      if (p.PartnershipAvailability) set.add(p.PartnershipAvailability);
    });
    return Array.from(set);
  }, [projects]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((p) => {
      if (featuredOnly && !p.IsFeatured) return false;
      if (categoryFilter !== 'ALL' && p.Category !== categoryFilter) return false;
      if (availabilityFilter !== 'ALL' && p.PartnershipAvailability !== availabilityFilter) return false;
      if (!q) return true;
      const haystack = [
        p.ProjectName,
        p.Tagline,
        p.ShortDescription,
        p.Category,
        p.TechnologyStack,
        p.TargetCustomers,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [projects, search, categoryFilter, availabilityFilter, featuredOnly]);

  const comparedProjects = useMemo(
    () => projects.filter((p) => compareIds.includes(p.ProjectID)),
    [projects, compareIds]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Turnkey Business Portfolio
          </span>
          <h1 className="mt-1 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl lg:text-4xl dark:text-white">
            Explore Digital Business &amp; SaaS Opportunities
          </h1>
          <p className="mt-1.5 max-w-2xl text-xs sm:text-sm text-slate-600 dark:text-slate-300">
            Filter ready-to-launch ventures by sector, partnership availability, and technology stack, or compare up to 3 opportunities side-by-side.
          </p>
        </div>

        {compareIds.length > 0 && (
          <button
            type="button"
            onClick={() => setShowCompareModal(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-soft hover:bg-slate-800 dark:bg-brand-700"
          >
            <GitCompare className="h-4 w-4" />
            Compare Selected ({compareIds.length}/3)
          </button>
        )}
      </div>

      {/* Filters Toolbar */}
      <div className="mt-6 sm:mt-8 grid items-center gap-2.5 sm:gap-3 rounded-2xl border border-slate-200 bg-white p-3 shadow-soft sm:p-3.5 md:grid-cols-12 dark:border-slate-800 dark:bg-slate-900">
        <div className="relative md:col-span-5">
          <Search className="pointer-events-none absolute left-3.5 top-3.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, industry, or tech stack..."
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-3 text-xs sm:text-sm focus:border-brand-600 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div className="md:col-span-3">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
            aria-label="Filter by category"
          >
            <option value="ALL">All Categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2">
          <select
            value={availabilityFilter}
            onChange={(e) => setAvailabilityFilter(e.target.value)}
            className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
            aria-label="Filter by availability"
          >
            <option value="ALL">All Availability</option>
            {availabilities.map((a) => (
              <option key={a} value={a}>{a}</option>
            ))}
          </select>
        </div>
        <div className="md:col-span-2 md:justify-self-end">
          <label className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <input
              type="checkbox"
              checked={featuredOnly}
              onChange={(e) => setFeaturedOnly(e.target.checked)}
              className="rounded border-slate-300 accent-brand-700"
            />
            Featured Only
          </label>
        </div>
      </div>

      {/* Results Grid */}
      {loadingPortfolio ? (
        <div className="mt-6 sm:mt-8 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="aspect-video animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800" />
          ))}
        </div>
      ) : portfolioError ? (
        <div className="mt-6 sm:mt-8 rounded-2xl border border-amber-200 bg-amber-50 p-6 sm:p-8 text-center text-xs sm:text-sm text-amber-900 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-200">
          {portfolioError}
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-6 sm:mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center dark:border-slate-700 dark:bg-slate-900">
          <Layers className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-3 text-sm font-bold sm:text-base">No matching opportunities found</h3>
          <p className="mt-1 text-xs text-slate-500">Try clearing your search or filter selections.</p>
        </div>
      ) : (
        <div className="mt-6 sm:mt-8 grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => {
            const isCompared = compareIds.includes(project.ProjectID);
            return (
              <article
                key={project.ProjectID}
                className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-soft transition hover:-translate-y-0.5 hover:shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <ProjectVisualCover project={project} className="aspect-video w-full" />
                <div className="flex flex-1 flex-col p-5 sm:p-6">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                      {project.Category || 'Digital Business'}
                    </span>
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] sm:text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                      {project.ReadinessLabel || project.DevelopmentStatus}
                    </span>
                  </div>

                  <h2 className="mt-2.5 font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
                    {project.ProjectName}
                  </h2>
                  <p className="mt-1 text-xs font-medium text-brand-700 dark:text-brand-400">
                    {project.Tagline}
                  </p>
                  <p className="mt-2 line-clamp-3 flex-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
                    {project.ShortDescription}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 sm:p-3 text-xs dark:bg-slate-800/60">
                    <div>
                      <div className="text-[10px] font-medium uppercase text-slate-500">Price / Entry</div>
                      <div className="mt-0.5 font-bold text-slate-900 dark:text-white">{project.Price || 'Enquire'}</div>
                    </div>
                    <div>
                      <div className="text-[10px] font-medium uppercase text-slate-500">Profit Share</div>
                      <div className="mt-0.5 truncate font-bold text-emerald-600 dark:text-emerald-400">
                        {project.ProfitShare || 'Custom Terms'}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() => toggleCompare(project.ProjectID)}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition ${
                        isCompared
                          ? 'border-brand-700 bg-brand-50 text-brand-700 dark:bg-brand-950 dark:text-brand-300'
                          : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <GitCompare className="h-3.5 w-3.5" />
                      {isCompared ? 'Selected' : 'Compare'}
                    </button>

                    <Link
                      to={`/opportunities/${project.Slug}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-brand-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-brand-800"
                    >
                      Full Dossier <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Side-by-Side Comparison Modal */}
      {showCompareModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-elevated dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5 dark:border-slate-800">
              <h2 className="font-display text-lg sm:text-xl font-bold">Opportunity Comparison</h2>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[560px] text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800">
                    <th className="py-2.5 pr-4 font-semibold text-slate-500">Attribute</th>
                    {comparedProjects.map((p) => (
                      <th key={p.ProjectID} className="px-3 py-2.5 font-bold text-slate-900 dark:text-white">
                        {p.ProjectName}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {[
                    { label: 'Category', get: (p: ProjectRecord) => p.Category },
                    { label: 'Development Status', get: (p: ProjectRecord) => p.DevelopmentStatus },
                    { label: 'Availability', get: (p: ProjectRecord) => p.PartnershipAvailability },
                    { label: 'Price / Entry', get: (p: ProjectRecord) => p.Price },
                    { label: 'Profit Share', get: (p: ProjectRecord) => p.ProfitShare },
                    { label: 'Technology Stack', get: (p: ProjectRecord) => p.TechnologyStack },
                    { label: 'Target Customers', get: (p: ProjectRecord) => p.TargetCustomers },
                  ].map((row) => (
                    <tr key={row.label}>
                      <td className="py-2.5 pr-4 font-semibold text-slate-600 dark:text-slate-400">{row.label}</td>
                      {comparedProjects.map((p) => (
                        <td key={p.ProjectID} className="px-3 py-2.5 text-slate-800 dark:text-slate-200">
                          {row.get(p) || '—'}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const { projects, user, settings, notify } = useAuth();

  const [project, setProject] = useState<ProjectRecord | null>(() =>
    projects.find((p) => p.Slug === slug || p.ProjectID === slug) || null
  );
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [related, setRelated] = useState<ProjectRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(!project);
  const [openProjectFaq, setOpenProjectFaq] = useState<number | null>(0);

  // Enquiry & Discovery Call State
  const [enqForm, setEnqForm] = useState({
    fullName: user?.fullName || '',
    email: user?.email || '',
    phone: user?.phone || '',
    buyerType: 'ENTREPRENEUR',
    modelInterest: 'PARTNERSHIP',
    budgetRange: '',
    preferredSlotIso: '',
    message: '',
  });
  const [submittingEnq, setSubmittingEnq] = useState(false);

  // NDA Quick Submit State
  const [ndaCompany, setNdaCompany] = useState(user?.company || '');
  const [ndaAccepted, setNdaAccepted] = useState(false);
  const [submittingNda, setSubmittingNda] = useState(false);

  useEffect(() => {
    if (user) {
      setEnqForm((prev) => ({
        ...prev,
        fullName: prev.fullName || user.fullName,
        email: prev.email || user.email,
        phone: prev.phone || user.phone,
      }));
    }
  }, [user]);

  useEffect(() => {
    let active = true;
    const loadDetail = async () => {
      if (!slug) return;
      try {
        const res = await apiCall<{
          project: ProjectRecord;
          reviews: VerifiedReview[];
          relatedProjects: ProjectRecord[];
        }>('getProjectDetail', { slug }, '');
        if (!active) return;
        setProject(res.project);
        setReviews(res.reviews || []);
        setRelated(res.relatedProjects || []);
      } catch {
        const fallback = projects.find((p) => p.Slug === slug || p.ProjectID === slug) || null;
        if (active && fallback) setProject(fallback);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadDetail();
    return () => {
      active = false;
    };
  }, [slug, projects]);

  const handleEnquirySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project) return;
    setSubmittingEnq(true);
    try {
      const tracking = getStoredTrackingParams();
      await apiCall('submitEnquiry', {
        ...enqForm,
        ProjectID: project.ProjectID,
        preferredSlotIso: enqForm.preferredSlotIso ? new Date(enqForm.preferredSlotIso).toISOString() : '',
        referralCode: tracking.referralCode,
        utmSource: tracking.utmSource,
        utmMedium: tracking.utmMedium,
        utmCampaign: tracking.utmCampaign,
      });
      notify('success', 'Enquiry submitted! Check your email for confirmation and next steps.');
      setEnqForm((prev) => ({ ...prev, message: '', preferredSlotIso: '' }));
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to submit enquiry.');
    } finally {
      setSubmittingEnq(false);
    }
  };

  const handleNdaSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !user) return;
    setSubmittingNda(true);
    try {
      await apiCall('submitNda', {
        ProjectID: project.ProjectID,
        signerName: user.fullName,
        companyName: ndaCompany,
        acceptedTerms: ndaAccepted,
      });
      notify('success', 'Digital NDA submitted! Track approval & Data Room access inside your Portal.');
      setNdaAccepted(false);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to submit NDA.');
    } finally {
      setSubmittingNda(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <div className="aspect-video animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 sm:py-20 text-center">
        <h1 className="font-display text-xl sm:text-2xl font-bold">Opportunity Not Found</h1>
        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
          This project may be unpublished or the link is incorrect.
        </p>
        <Link to="/opportunities" className="mt-6 inline-block rounded-xl bg-brand-700 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white">
          Back to Portfolio
        </Link>
      </div>
    );
  }

  const techTags = (project.TechnologyStack || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const projectFeatures = Array.isArray(project.Features) ? project.Features : [];
  const projectRevenueStreams = Array.isArray(project.RevenueStreams) ? project.RevenueStreams : [];
  const projectMilestones = Array.isArray(project.LaunchMilestones) ? project.LaunchMilestones : [];
  const projectSpecs = Array.isArray(project.extension?.Specs) ? project.extension.Specs : [];
  const projectFaqs = Array.isArray(project.extension?.FAQs) ? project.extension.FAQs : [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-10 sm:px-6 lg:px-8">
      <div className="mb-4 sm:mb-6 text-xs font-medium text-slate-500">
        <Link to="/opportunities" className="hover:text-brand-700">Portfolio</Link> /{' '}
        <span className="text-slate-900 dark:text-white">{project.ProjectName}</span>
      </div>

      {/* Top Commercial Dossier Header (Clean Straight Typography & Balanced Layout) */}
      <div className="grid items-stretch gap-6 sm:gap-8 overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-card lg:grid-cols-12 lg:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col justify-between lg:col-span-5">
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-950 shadow-soft">
            <ProjectVisualCover project={project} className="aspect-video w-full" />
          </div>
          <div className="mt-4">
            <SocialShareBar
              title={project.ProjectName}
              onCopied={() => notify('success', 'Opportunity link copied to clipboard!')}
            />
          </div>
        </div>

        <div className="flex flex-col justify-between lg:col-span-7">
          <div>
            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                {project.Category}
              </span>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {project.ReadinessLabel || project.DevelopmentStatus}
              </span>
              {project.PartnershipAvailability && (
                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] sm:text-xs font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  {project.PartnershipAvailability}
                </span>
              )}
            </div>

            <h1 className="mt-3 font-display text-2xl font-extrabold text-slate-900 sm:text-3xl lg:text-4xl dark:text-white">
              {project.ProjectName}
            </h1>

            {/* Typography Fix: Crisp straight lead tagline & structured description rhythm */}
            <div className="mt-2.5 rounded-xl border border-indigo-100 bg-indigo-50/50 p-3 sm:p-3.5 dark:border-indigo-950 dark:bg-indigo-950/30">
              <p className="text-xs sm:text-sm font-semibold leading-snug text-brand-900 dark:text-indigo-200">
                {project.Tagline}
              </p>
            </div>

            <p className="mt-3 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {project.FullDescription || project.ShortDescription}
            </p>
          </div>

          <div className="mt-5 sm:mt-6 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3.5 sm:p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <div>
                <div className="text-[10px] sm:text-[11px] font-medium text-slate-500">Entry / Pricing</div>
                <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">{project.Price || 'Enquire'}</div>
              </div>
              <div>
                <div className="text-[10px] sm:text-[11px] font-medium text-slate-500">Profit Share</div>
                <div className="mt-0.5 truncate text-xs sm:text-sm font-bold text-emerald-600 dark:text-emerald-400">
                  {project.ProfitShare || 'Custom Structure'}
                </div>
              </div>
              <div className="col-span-2 sm:col-span-1">
                <div className="text-[10px] sm:text-[11px] font-medium text-slate-500">Build Stage</div>
                <div className="mt-0.5 text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                  {project.DevelopmentStatus}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:gap-3">
              <a
                href="#enquiry-section"
                className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-brand-800 active:scale-98"
              >
                <Send className="h-3.5 w-3.5" /> Enquire / Request NDA
              </a>
              {isSafeHttpUrl(project.BuyURL) && (
                <a
                  href={project.BuyURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 sm:px-5 sm:py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-emerald-700"
                >
                  Direct Buy / WhatsApp <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {isSafeHttpUrl(project.DemoURL) ? (
                <a
                  href={project.DemoURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <PlayCircle className="h-4 w-4 text-brand-600" /> Live Demo
                </a>
              ) : project.DemoURL ? (
                <a
                  href="#enquiry-section"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <PlayCircle className="h-4 w-4 text-brand-600" /> Request Demo: {project.DemoURL}
                </a>
              ) : null}
              {isSafeHttpUrl(project.WebsiteURL) && (
                <a
                  href={project.WebsiteURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  Website <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
              {isSafeHttpUrl(project.extension?.TeaserDocURL) && (
                <a
                  href={project.extension.TeaserDocURL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-200"
                >
                  <FileText className="h-3.5 w-3.5" /> Teaser Brief
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Problem & Solution */}
      <div className="mt-6 sm:mt-8 grid gap-5 sm:gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm sm:text-base font-bold text-rose-600">Validated Business Problem</h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {project.Problem || 'Problem statement documented inside Data Room.'}
          </p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-sm sm:text-base font-bold text-emerald-600">Turnkey Technology Solution</h2>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-700 dark:text-slate-300">
            {project.Solution || 'Solution architecture documented inside Data Room.'}
          </p>
        </div>
      </div>

      {/* Features & Revenue Streams */}
      <div className="mt-6 sm:mt-8 grid gap-5 sm:gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Core Platform Capabilities
          </h2>
          <ul className="mt-3.5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {projectFeatures.map((f, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                <span>{formatFlexibleText(f)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">
            Business Model &amp; Revenue Streams
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">{project.BusinessModel}</p>
          <ul className="mt-3.5 space-y-2 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
            {projectRevenueStreams.map((r, i) => (
              <li key={i} className="flex items-start gap-2.5 rounded-lg bg-slate-50 p-2.5 dark:bg-slate-800/60">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                <span>{formatFlexibleText(r)}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Target Customers, Contributions, Tech Stack & Milestones */}
      <div className="mt-6 sm:mt-8 grid gap-5 sm:gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="flex items-center gap-2 text-sm sm:text-base font-bold">
            <Users className="h-4 w-4 text-brand-600" /> Target Customers &amp; Suitability
          </h3>
          <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {project.TargetCustomers || 'Entrepreneurs, agencies, and investors.'}
          </p>
          <h4 className="mt-4 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-500">
            <Code2 className="h-3.5 w-3.5" /> Technology Stack
          </h4>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {techTags.map((t) => (
              <span
                key={t}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {t}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm sm:text-base font-bold">Founder vs. Partner Contribution</h3>
          <div className="mt-3 space-y-2.5 text-xs sm:text-sm">
            <div className="rounded-xl bg-indigo-50/70 p-3 dark:bg-indigo-950/40">
              <div className="text-xs font-bold text-brand-700 dark:text-indigo-300">Founder / Technical Side</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {project.FounderContribution || 'Codebase, infrastructure, upgrades, and manuals.'}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50/70 p-3 dark:bg-emerald-950/40">
              <div className="text-xs font-bold text-emerald-700 dark:text-emerald-300">Partner / Commercial Side</div>
              <p className="mt-1 text-xs leading-relaxed text-slate-700 dark:text-slate-300">
                {project.PartnerContribution || 'Customer acquisition, demos, and regional expansion.'}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm sm:text-base font-bold">Launch Milestones &amp; Risk Notes</h3>
          <ul className="mt-3 space-y-2 text-xs text-slate-700 dark:text-slate-300">
            {projectMilestones.map((m, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="mt-0.5 font-bold text-brand-700">0{i + 1}.</span>
                <div className="flex-1">{renderMilestoneItem(m)}</div>
              </li>
            ))}
          </ul>
          {project.RiskNotes && (
            <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/40 dark:text-amber-200">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertTriangle className="h-3.5 w-3.5" /> Operational Consideration
              </div>
              <p className="mt-1 leading-relaxed">{project.RiskNotes}</p>
            </div>
          )}
        </div>
      </div>

      {/* Optional Extended Specifications & Project FAQs */}
      {(projectSpecs.length > 0 || projectFaqs.length > 0) && (
        <div className="mt-6 sm:mt-8 grid gap-5 sm:gap-6 lg:grid-cols-2">
          {projectSpecs.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base sm:text-lg font-bold">Specifications &amp; Deliverables</h2>
              <dl className="mt-3 divide-y divide-slate-100 text-xs dark:divide-slate-800">
                {projectSpecs.map((spec, idx) =>
                  spec && typeof spec === 'object' && 'label' in spec && 'value' in spec ? (
                    <div key={idx} className="flex justify-between gap-3 py-2">
                      <dt className="font-semibold text-slate-500">{String(spec.label)}</dt>
                      <dd className="text-right font-medium text-slate-900 dark:text-white">{String(spec.value)}</dd>
                    </div>
                  ) : (
                    <div key={idx} className="py-2 text-slate-700 dark:text-slate-300">
                      {formatFlexibleText(spec)}
                    </div>
                  )
                )}
              </dl>
            </div>
          )}

          {projectFaqs.length > 0 && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-base sm:text-lg font-bold">Opportunity FAQs</h2>
              <div className="mt-3 space-y-2">
                {projectFaqs.map((faq, idx) => {
                  const open = openProjectFaq === idx;
                  return (
                    <div key={idx} className="rounded-lg border border-slate-100 dark:border-slate-800">
                      <button
                        type="button"
                        onClick={() => setOpenProjectFaq(open ? null : idx)}
                        className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-xs font-semibold"
                      >
                        <span>{String(faq?.question || '')}</span>
                        <ChevronDown className={`h-3.5 w-3.5 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <div className="border-t border-slate-100 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                          {String(faq?.answer || '')}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Deterministic Scenario Calculator */}
      <div className="mt-6 sm:mt-8">
        <OpportunityCalculator project={project} defaultCurrency={settings.default_currency || 'INR'} />
      </div>

      {/* Enquiry + Digital NDA Section */}
      <div id="enquiry-section" className="mt-8 sm:mt-10 grid gap-6 sm:gap-8 lg:grid-cols-12">
        <form
          onSubmit={handleEnquirySubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-card lg:col-span-7 dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="font-display text-lg sm:text-xl font-bold text-slate-900 dark:text-white">
            Enquire About {project.ProjectName}
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Submit your interest and optionally select a preferred UTC discovery call slot.
          </p>

          <div className="mt-4 sm:mt-5 grid gap-3 sm:gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Full Name *</label>
              <input
                type="text"
                required
                value={enqForm.fullName}
                onChange={(e) => setEnqForm({ ...enqForm, fullName: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Email *</label>
              <input
                type="email"
                required
                value={enqForm.email}
                onChange={(e) => setEnqForm({ ...enqForm, email: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Phone / WhatsApp</label>
              <input
                type="text"
                value={enqForm.phone}
                onChange={(e) => setEnqForm({ ...enqForm, phone: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Profile Type</label>
              <select
                value={enqForm.buyerType}
                onChange={(e) => setEnqForm({ ...enqForm, buyerType: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="ENTREPRENEUR">Entrepreneur</option>
                <option value="AGENCY">Digital Agency</option>
                <option value="INVESTOR">Investor</option>
                <option value="REGIONAL_PARTNER">Regional Developer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Participation Model *</label>
              <select
                value={enqForm.modelInterest}
                onChange={(e) => setEnqForm({ ...enqForm, modelInterest: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="PARTNERSHIP">Founding Partnership</option>
                <option value="ACQUISITION">Turnkey Acquisition</option>
                <option value="REGIONAL">Regional Business Development</option>
                <option value="RECURRING">Recurring SaaS / Retainer</option>
              </select>
            </div>
            <div>
              <label className="flex items-center gap-1 text-xs font-semibold">
                <Calendar className="h-3.5 w-3.5 text-brand-600" /> Preferred Call Slot
              </label>
              <input
                type="datetime-local"
                value={enqForm.preferredSlotIso}
                onChange={(e) => setEnqForm({ ...enqForm, preferredSlotIso: e.target.value })}
                className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          </div>

          <div className="mt-3.5">
            <label className="block text-xs font-semibold">Target Market &amp; Goals</label>
            <textarea
              rows={3}
              value={enqForm.message}
              onChange={(e) => setEnqForm({ ...enqForm, message: e.target.value })}
              placeholder="Share your target city/vertical, distribution experience, or questions..."
              className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm dark:border-slate-700 dark:bg-slate-800"
            />
          </div>

          <button
            type="submit"
            disabled={submittingEnq}
            className="mt-4 sm:mt-5 inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-brand-700 px-6 py-3 text-xs sm:text-sm font-semibold text-white transition hover:bg-brand-800 disabled:opacity-60"
          >
            <Send className="h-3.5 w-3.5" />
            {submittingEnq ? 'Submitting...' : 'Submit Enquiry'}
          </button>
        </form>

        {/* Gated Data Room / Digital NDA Card */}
        <div className="rounded-2xl border border-slate-200 bg-slate-900 p-5 sm:p-6 text-white shadow-card lg:col-span-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-indigo-300">
            <Lock className="h-4 w-4" /> Gated Technical Data Room
          </div>
          <h3 className="mt-2 font-display text-lg sm:text-xl font-bold">
            Request NDA &amp; Architecture Access
          </h3>
          <p className="mt-2 text-xs leading-relaxed text-slate-300">
            Approved partners receive Google Drive viewer permissions to technical architecture manuals, deployment blueprints, and full commercial schedules.
          </p>

          {user ? (
            <form onSubmit={handleNdaSubmit} className="mt-4 sm:mt-5 space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-200">Company / Entity Name</label>
                <input
                  type="text"
                  value={ndaCompany}
                  onChange={(e) => setNdaCompany(e.target.value)}
                  placeholder="Optional company name"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs sm:text-sm text-white"
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-slate-300">
                <input
                  type="checkbox"
                  required
                  checked={ndaAccepted}
                  onChange={(e) => setNdaAccepted(e.target.checked)}
                  className="mt-0.5 accent-brand-500"
                />
                <span>
                  I agree to treat all {project.ProjectName} Data Room materials as strictly confidential and not redistribute proprietary assets.
                </span>
              </label>
              <button
                type="submit"
                disabled={submittingNda}
                className="w-full rounded-xl bg-brand-600 px-4 py-3 text-xs sm:text-sm font-semibold text-white hover:bg-brand-500 disabled:opacity-60"
              >
                {submittingNda ? 'Submitting NDA...' : 'Sign & Request Data Room'}
              </button>
            </form>
          ) : (
            <div className="mt-5 rounded-xl border border-slate-700 bg-slate-800/80 p-4">
              <p className="text-xs text-slate-300">
                Sign in or create a free Partner account to digitally execute your NDA and track approval status.
              </p>
              <div className="mt-3.5 flex gap-2">
                <Link to="/register" className="rounded-lg bg-brand-600 px-3.5 py-2 text-xs font-semibold text-white">
                  Create Account
                </Link>
                <Link to="/login" className="rounded-lg border border-slate-600 px-3.5 py-2 text-xs font-semibold text-white">
                  Sign In
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Verified Partner Reviews */}
      <div className="mt-8 sm:mt-12 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-base sm:text-lg font-bold">Verified Partner Reviews</h2>
        {reviews.length === 0 ? (
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            No verified partner reviews published for this venture yet. Only partners with active or completed deals may submit reviews.
          </p>
        ) : (
          <div className="mt-4 grid gap-3.5 sm:gap-4 md:grid-cols-2">
            {reviews.map((rev) => (
              <div key={rev.reviewId} className="rounded-xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/50">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-500">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                    Verified Partner
                  </span>
                </div>
                <h4 className="mt-2 text-xs sm:text-sm font-bold">{rev.headline}</h4>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Related Opportunities */}
      {related.length > 0 && (
        <div className="mt-8 sm:mt-12">
          <h2 className="font-display text-lg sm:text-xl font-bold">Related Opportunities</h2>
          <div className="mt-4 grid gap-5 sm:gap-6 md:grid-cols-3">
            {related.map((rel) => (
              <Link
                key={rel.ProjectID}
                to={`/opportunities/${rel.Slug}`}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white transition hover:shadow-card dark:border-slate-800 dark:bg-slate-900"
              >
                <ProjectVisualCover project={rel} className="aspect-video w-full" />
                <div className="p-4">
                  <div className="text-sm font-bold">{rel.ProjectName}</div>
                  <div className="mt-1 text-xs text-slate-500">{rel.Price}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const ParticipationModelsPage: React.FC = () => {
  const { settings } = useAuth();
  const rows = [
    {
      name: 'Turnkey Acquisition',
      bestFor: 'Investors & Operators seeking 100% IP control',
      upfront: 'Full Asset Buyout Fee',
      ongoing: 'Optional SLA Retainer',
      techSupport: 'Handover + Documentation + Optional Support',
    },
    {
      name: 'Founding Partnership',
      bestFor: 'Sales-driven Founders & Agencies',
      upfront: 'Low / Zero Build Cost',
      ongoing: 'Net Profit Share (e.g. 40% Partner)',
      techSupport: 'Full Technical Maintenance & Upgrades Included',
    },
    {
      name: 'Regional Business Development',
      bestFor: 'City / Country Territory Operators',
      upfront: 'Territory Setup / License Fee',
      ongoing: 'Revenue Share or Per-Account Fee',
      techSupport: 'Central Cloud Infrastructure & Localization Support',
    },
    {
      name: 'Recurring SaaS / White-Label',
      bestFor: 'Agencies bundling SaaS to clients',
      upfront: 'Minimal Onboarding Setup',
      ongoing: 'Monthly / Annual Platform Subscription',
      techSupport: '24/7 Cloud Uptime & Automated Updates',
    },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
          Commercial Participation Structures
        </span>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold">
          Choose How You Participate &amp; Scale
        </h1>
        <p className="mt-2.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Whether you prefer outright asset ownership, capital-light profit sharing, or territory exclusivity, every structure keeps technical operations streamlined.
        </p>
      </div>

      <div className="mt-6 sm:mt-8 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
        <table className="w-full min-w-[620px] text-left text-xs sm:text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-[10px] sm:text-xs uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
            <tr>
              <th className="px-5 py-3.5">Participation Model</th>
              <th className="px-5 py-3.5">Best Suited For</th>
              <th className="px-5 py-3.5">Upfront Commitment</th>
              <th className="px-5 py-3.5">Recurring Structure</th>
              <th className="px-5 py-3.5">Engineering Backing</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {rows.map((r) => (
              <tr key={r.name}>
                <td className="px-5 py-3.5 font-bold text-slate-900 dark:text-white">{r.name}</td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.bestFor}</td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.upfront}</td>
                <td className="px-5 py-3.5 font-medium text-emerald-700 dark:text-emerald-400">{r.ongoing}</td>
                <td className="px-5 py-3.5 text-slate-600 dark:text-slate-300">{r.techSupport}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-8 sm:mt-10">
        <OpportunityCalculator defaultCurrency={settings.default_currency || 'INR'} />
      </div>
    </div>
  );
};

export const HowItWorksPage: React.FC = () => {
  const steps = [
    {
      step: 'Step 01',
      title: 'Portfolio Evaluation & AI Fit Matching',
      desc: 'Review validated problems, target customer profiles, tech stacks, and revenue models across the portfolio—or run our AI Opportunity Matcher.',
    },
    {
      step: 'Step 02',
      title: 'Digital NDA & Gated Drive Data Room',
      desc: 'Create your free partner account, sign the confidentiality agreement, and receive approved Google Drive Data Room access plus a Google Calendar discovery call.',
    },
    {
      step: 'Step 03',
      title: 'Deal Structuring & Human-Approved Activation',
      desc: 'Finalize your Acquisition, Founding Partnership, Regional License, or Recurring Retainer terms. Upon approval, your private Partner Workspace and onboarding tasks launch automatically.',
    },
    {
      step: 'Step 04',
      title: 'Market Expansion & Ongoing Tech Stewardship',
      desc: 'Focus on customer acquisition and sales while technical maintenance, updates, automated reminders, and engineering support tickets run seamlessly in your portal.',
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12 sm:px-6 lg:px-8">
      <div className="text-center">
        <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
          Operational Blueprint
        </span>
        <h1 className="mt-1 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold">
          How Venture Onboarding Works
        </h1>
        <p className="mx-auto mt-2.5 max-w-2xl text-xs sm:text-sm text-slate-600 dark:text-slate-300">
          A transparent, security-gated process engineered to move partners from discovery to active revenue operations quickly.
        </p>
      </div>

      <div className="mt-8 space-y-4 sm:space-y-6">
        {steps.map((s) => (
          <div
            key={s.step}
            className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
              {s.step}
            </div>
            <h2 className="mt-1 font-display text-base sm:text-lg font-bold text-slate-900 dark:text-white">{s.title}</h2>
            <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300">{s.desc}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 flex flex-col sm:flex-row justify-center gap-3">
        <Link to="/opportunities" className="rounded-xl bg-brand-700 px-6 py-3 text-xs sm:text-sm font-semibold text-white text-center hover:bg-brand-800">
          Browse Portfolio
        </Link>
        <Link to="/matcher" className="rounded-xl border border-slate-300 px-6 py-3 text-xs sm:text-sm font-semibold text-center dark:border-slate-700">
          Try AI Matcher
        </Link>
      </div>
    </div>
  );
};
