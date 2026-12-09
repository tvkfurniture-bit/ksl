import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  Bot,
  Database,
  DollarSign,
  Edit3,
  ExternalLink,
  FolderKanban,
  LifeBuoy,
  Mail,
  Plus,
  RefreshCw,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Users,
  Workflow,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  AccessGrantRecord,
  AdminAnalyticsData,
  AuditHealthData,
  CampaignRecord,
  DealRecord,
  EnquiryRecord,
  FinancialSummary,
  LedgerEntry,
  NdaRecord,
  ProjectRecord,
  ReferralRecord,
  SupportTicket,
  UserProfile,
  VerifiedReview,
} from '../types';
import { apiCall, formatCurrency, isSafeHttpUrl } from '../services/api';

type AdminTab =
  | 'overview'
  | 'portfolio'
  | 'crm'
  | 'deals'
  | 'users'
  | 'support'
  | 'campaigns'
  | 'automation'
  | 'analytics'
  | 'ai'
  | 'settings';

interface AdminBundleResponse {
  projects: ProjectRecord[];
  users: UserProfile[];
  enquiries: EnquiryRecord[];
  ndas: NdaRecord[];
  grants: AccessGrantRecord[];
  deals: DealRecord[];
  ledger: LedgerEntry[];
  summary: FinancialSummary;
  tickets: SupportTicket[];
  referrals: ReferralRecord[];
  reviews: VerifiedReview[];
  campaigns: CampaignRecord[];
  analytics: AdminAnalyticsData;
  health: AuditHealthData;
}

function serializeArrayForEditor(arr: unknown[] | undefined): string {
  if (!Array.isArray(arr) || arr.length === 0) return '';
  return arr
    .map((item) => {
      if (typeof item === 'object' && item !== null) {
        return JSON.stringify(item);
      }
      return String(item ?? '');
    })
    .join('\n');
}

function deserializeLinesFromEditor(text: string): unknown[] {
  if (!text || !text.trim()) return [];
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      if (line.startsWith('{') && line.endsWith('}')) {
        try {
          return JSON.parse(line);
        } catch {
          return line;
        }
      }
      return line;
    });
}

const EMPTY_PROJECT_DRAFT = {
  ProjectID: '',
  ProjectName: '',
  Slug: '',
  Category: 'SaaS',
  Tagline: '',
  ShortDescription: '',
  FullDescription: '',
  Problem: '',
  Solution: '',
  FeaturesText: '',
  TargetCustomers: '',
  BusinessModel: '',
  RevenueStreamsText: '',
  DevelopmentStatus: 'Built & Ready to Monetize',
  ReadinessLabel: 'Turnkey Ready • Partner Open',
  TechnologyStack: '',
  FounderContribution: '',
  PartnerContribution: '',
  PartnershipAvailability: 'OPEN_FOR_PARTNER',
  ProfitShare: '',
  LaunchMilestonesText: '',
  RiskNotes: '',
  ImageURL: '',
  DemoURL: '',
  WebsiteURL: '',
  IsFeatured: false,
  IsPublic: true,
  DisplayOrder: 1,
  LastUpdated: new Date().toISOString().substring(0, 10),
  BuyURL: '',
  Price: 'Partnership',
  DataRoomFolderId: '',
  TeaserDocURL: '',
  Currency: 'INR',
  NumericAcquisitionPrice: 0,
  NumericMonthlyRetainer: 0,
};

export const AdminDashboardPage: React.FC = () => {
  const { user, settings, refreshPortfolio, notify } = useAuth();
  const [tab, setTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(true);

  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [ndas, setNdas] = useState<NdaRecord[]>([]);
  const [grants, setGrants] = useState<AccessGrantRecord[]>([]);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [finSummary, setFinSummary] = useState<FinancialSummary | null>(null);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);
  const [reviews, setReviews] = useState<VerifiedReview[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignRecord[]>([]);
  const [analytics, setAnalytics] = useState<AdminAnalyticsData | null>(null);
  const [health, setHealth] = useState<AuditHealthData | null>(null);

  // Forms
  const [editingProj, setEditingProj] = useState<typeof EMPTY_PROJECT_DRAFT | null>(null);
  const [dealDraft, setDealDraft] = useState({
    userId: '',
    ProjectID: '',
    enquiryId: '',
    modelType: 'PARTNERSHIP',
    territory: 'Global',
    totalContractValue: 0,
    upfrontAmount: 0,
    recurringAmount: 0,
    billingCycle: 'MONTHLY',
    royaltyPercent: 0,
    sendProposal: true,
  });
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: 0,
    expenseCategory: 'INFRA',
    currency: settings.default_currency || 'INR',
  });
  const [ticketEdits, setTicketEdits] = useState<Record<string, { status: string; adminNotes: string }>>({});
  const [campaignForm, setCampaignForm] = useState({
    name: '',
    targetSegment: 'ALL_PROSPECTS',
    subject: '',
    bodyText: '',
    sendNow: false,
  });
  const [aiTask, setAiTask] = useState<'DRAFT_PROPOSAL_EMAIL' | 'DRAFT_CAMPAIGN' | 'PORTFOLIO_INSIGHTS'>('DRAFT_PROPOSAL_EMAIL');
  const [aiContext, setAiContext] = useState('');
  const [aiOutput, setAiOutput] = useState('');
  const [aiBusy, setAiBusy] = useState(false);
  const [settingsForm, setSettingsForm] = useState<Record<string, string>>({
    brand_name: settings.brand_name || 'VenturePort',
    brand_tagline: settings.brand_tagline || '',
    support_email: settings.support_email || '',
    whatsapp_number: settings.whatsapp_number || '',
    default_currency: settings.default_currency || 'INR',
    social_linkedin: settings.social_linkedin || '',
    social_twitter: settings.social_twitter || '',
    social_youtube: settings.social_youtube || '',
    social_github: settings.social_github || '',
    social_whatsapp_channel: settings.social_whatsapp_channel || '',
    experiment_1_name: settings.experiment_1_name || '',
    experiment_1_target: settings.experiment_1_target || '',
    experiment_2_name: settings.experiment_2_name || '',
    experiment_2_target: settings.experiment_2_target || '',
  });

  useEffect(() => {
    setSettingsForm({
      brand_name: settings.brand_name || 'VenturePort',
      brand_tagline: settings.brand_tagline || '',
      support_email: settings.support_email || '',
      whatsapp_number: settings.whatsapp_number || '',
      default_currency: settings.default_currency || 'INR',
      social_linkedin: settings.social_linkedin || '',
      social_twitter: settings.social_twitter || '',
      social_youtube: settings.social_youtube || '',
      social_github: settings.social_github || '',
      social_whatsapp_channel: settings.social_whatsapp_channel || '',
      experiment_1_name: settings.experiment_1_name || '',
      experiment_1_target: settings.experiment_1_target || '',
      experiment_2_name: settings.experiment_2_name || '',
      experiment_2_target: settings.experiment_2_target || '',
    });
    setExpenseForm((prev) => ({ ...prev, currency: settings.default_currency || 'INR' }));
  }, [settings]);

  const isSuperAdmin = user?.role === 'ADMIN';
  const currency = settings.default_currency || 'INR';

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const bundle = await apiCall<AdminBundleResponse>('adminGetDashboardBundle', { limit: 80 });
      setProjects(bundle.projects || []);
      setUsers(bundle.users || []);
      setEnquiries(bundle.enquiries || []);
      setNdas(bundle.ndas || []);
      setGrants(bundle.grants || []);
      setDeals(bundle.deals || []);
      setLedger(bundle.ledger || []);
      setFinSummary(bundle.summary || null);
      setTickets(bundle.tickets || []);
      setReferrals(bundle.referrals || []);
      setReviews(bundle.reviews || []);
      setCampaigns(bundle.campaigns || []);
      setAnalytics(bundle.analytics || null);
      setHealth(bundle.health || null);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to load admin dashboard.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const userLabel = (uid: string) => {
    const u = users.find((x) => x.userId === uid);
    return u ? `${u.fullName} (${u.email})` : uid;
  };

  const projectLabel = (pid: string) => {
    const p = projects.find((x) => x.ProjectID === pid);
    return p ? p.ProjectName : pid;
  };

  const openEditProject = (p?: ProjectRecord) => {
    if (!p) {
      setEditingProj({ ...EMPTY_PROJECT_DRAFT, DisplayOrder: projects.length + 1 });
      return;
    }
    setEditingProj({
      ProjectID: p.ProjectID,
      ProjectName: p.ProjectName,
      Slug: p.Slug,
      Category: p.Category,
      Tagline: p.Tagline,
      ShortDescription: p.ShortDescription,
      FullDescription: p.FullDescription,
      Problem: p.Problem,
      Solution: p.Solution,
      FeaturesText: serializeArrayForEditor(p.Features),
      TargetCustomers: p.TargetCustomers,
      BusinessModel: p.BusinessModel,
      RevenueStreamsText: serializeArrayForEditor(p.RevenueStreams),
      DevelopmentStatus: p.DevelopmentStatus,
      ReadinessLabel: p.ReadinessLabel,
      TechnologyStack: p.TechnologyStack,
      FounderContribution: p.FounderContribution,
      PartnerContribution: p.PartnerContribution,
      PartnershipAvailability: p.PartnershipAvailability,
      ProfitShare: p.ProfitShare,
      LaunchMilestonesText: serializeArrayForEditor(p.LaunchMilestones),
      RiskNotes: p.RiskNotes,
      ImageURL: p.ImageURL,
      DemoURL: p.DemoURL,
      WebsiteURL: p.WebsiteURL,
      IsFeatured: p.IsFeatured,
      IsPublic: p.IsPublic,
      DisplayOrder: p.DisplayOrder,
      LastUpdated: p.LastUpdated || new Date().toISOString().substring(0, 10),
      BuyURL: p.BuyURL,
      Price: p.Price,
      DataRoomFolderId: p.extension?.DataRoomFolderId || '',
      TeaserDocURL: p.extension?.TeaserDocURL || '',
      Currency: p.extension?.Currency || 'INR',
      NumericAcquisitionPrice: p.extension?.NumericAcquisitionPrice || 0,
      NumericMonthlyRetainer: p.extension?.NumericMonthlyRetainer || 0,
    });
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProj) return;
    try {
      await apiCall('adminSaveProject', {
        ...editingProj,
        Features: deserializeLinesFromEditor(editingProj.FeaturesText),
        RevenueStreams: deserializeLinesFromEditor(editingProj.RevenueStreamsText),
        LaunchMilestones: deserializeLinesFromEditor(editingProj.LaunchMilestonesText),
        extension: {
          DataRoomFolderId: editingProj.DataRoomFolderId,
          TeaserDocURL: editingProj.TeaserDocURL,
          Currency: editingProj.Currency,
          NumericAcquisitionPrice: editingProj.NumericAcquisitionPrice,
          NumericMonthlyRetainer: editingProj.NumericMonthlyRetainer,
        },
      });
      notify('success', 'Project saved to Google Sheets.');
      setEditingProj(null);
      await loadAllAdminData();
      await refreshPortfolio();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save project.');
    }
  };

  const handleReviewNda = async (ndaId: string, decision: 'APPROVED' | 'REJECTED') => {
    try {
      const res = await apiCall<{ driveError?: string }>('adminReviewNda', { ndaId, decision });
      if (decision === 'APPROVED' && res.driveError) {
        notify('info', `NDA approved, but Drive Data Room note: ${res.driveError}`);
      } else {
        notify('success', `NDA ${decision.toLowerCase()}.`);
      }
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'NDA update failed.');
    }
  };

  const handleRevokeGrant = async (grantId: string) => {
    if (!window.confirm('Revoke Drive Data Room access for this user?')) return;
    try {
      await apiCall('adminRevokeAccess', { grantId });
      notify('success', 'Data Room access revoked.');
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Revocation failed.');
    }
  };

  const handleCreateDeal = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('adminCreateDeal', dealDraft);
      notify('success', 'Deal created.');
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to create deal.');
    }
  };

  const handleApproveDeal = async (dealId: string) => {
    if (!window.confirm('Approve & Activate this deal? This creates the Partner Workspace, tasks, and initial billing ledger.')) {
      return;
    }
    try {
      await apiCall('adminApproveDeal', { dealId, currency });
      notify('success', 'Deal approved and partner onboarding initiated.');
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Deal approval failed.');
    }
  };

  const handleVerifyPayment = async (ledgerId: string, decision: 'PAID' | 'OVERDUE') => {
    try {
      await apiCall('adminVerifyLedgerPayment', { ledgerId, decision });
      notify('success', `Ledger entry marked ${decision}.`);
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Verification failed.');
    }
  };

  const handleRecordExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('adminRecordExpense', expenseForm);
      notify('success', 'Expense recorded.');
      setExpenseForm({ description: '', amount: 0, expenseCategory: 'INFRA', currency });
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to record expense.');
    }
  };

  const handleUpdateUser = async (targetUserId: string, patch: { role?: string; status?: string }) => {
    try {
      await apiCall('adminUpdateUser', { userId: targetUserId, ...patch });
      notify('success', 'User updated.');
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'User update failed.');
    }
  };

  const handleUpdateTicket = async (ticket: SupportTicket) => {
    const edit = ticketEdits[ticket.ticketId] || { status: ticket.status, adminNotes: ticket.adminNotes };
    try {
      await apiCall('adminUpdateTicket', { ticketId: ticket.ticketId, ...edit });
      notify('success', 'Ticket updated & partner notified.');
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Ticket update failed.');
    }
  };

  const handleSendCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (campaignForm.sendNow && !window.confirm('Send this email campaign now (respecting opt-out & daily Gmail reserve)?')) {
      return;
    }
    try {
      const res = await apiCall<{ campaign: CampaignRecord }>('adminSendCampaign', campaignForm);
      notify('success', `Campaign saved (${res.campaign.status}, sent: ${res.campaign.sentCount}).`);
      setCampaignForm({ name: '', targetSegment: 'ALL_PROSPECTS', subject: '', bodyText: '', sendNow: false });
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Campaign failed.');
    }
  };

  const handleRunAutomationOp = async (operation: string) => {
    try {
      await apiCall('adminAutomationAction', { operation });
      notify('success', `Operation ${operation} completed.`);
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Automation operation failed.');
    }
  };

  const handleRunBackup = async () => {
    try {
      const res = await apiCall<{ backupName: string }>('adminTriggerBackup');
      notify('success', `Backup created: ${res.backupName}`);
      loadAllAdminData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Backup failed.');
    }
  };

  const handleRunAiCopilot = async (e: React.FormEvent) => {
    e.preventDefault();
    setAiBusy(true);
    try {
      const res = await apiCall<{ draft: string }>('adminAiCopilot', {
        taskType: aiTask,
        context: aiContext,
      });
      setAiOutput(res.draft);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'AI Copilot failed.');
    } finally {
      setAiBusy(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('adminUpdateSettings', { settings: settingsForm });
      notify('success', 'Platform settings updated.');
      await refreshPortfolio();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to save settings.');
    }
  };

  const tabs: Array<{ id: AdminTab; label: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'portfolio', label: 'Portfolio (31-Col)', icon: FolderKanban },
    { id: 'crm', label: 'CRM & NDAs', icon: ShieldCheck },
    { id: 'deals', label: 'Deals & P&L', icon: DollarSign },
    { id: 'users', label: 'Users & Reviews', icon: Users },
    { id: 'support', label: 'Support Desk', icon: LifeBuoy },
    { id: 'campaigns', label: 'Campaigns', icon: Mail },
    { id: 'automation', label: 'Automation & Errors', icon: Workflow },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'ai', label: 'AI Copilot', icon: Bot },
    { id: 'settings', label: 'Audit & Settings', icon: Settings },
  ];

  const pendingNdas = ndas.filter((n) => n.approvalStatus === 'PENDING');
  const pendingVerifications = ledger.filter((l) => l.status === 'PENDING_VERIFICATION');

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Command Center • {user?.role}
          </span>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            Venture Operations &amp; Automation Console
          </h1>
        </div>
        <button
          type="button"
          onClick={loadAllAdminData}
          disabled={loading}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Sync Sheets
        </button>
      </div>

      {/* Navigation Tabs */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === t.id
                  ? 'bg-slate-900 text-white dark:bg-brand-700'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Published Projects', value: `${analytics?.funnel.publishedProjects || 0} / ${projects.length}` },
              { label: 'Pending NDAs', value: pendingNdas.length },
              { label: 'Active MRR', value: formatCurrency(finSummary?.activeMRR || 0, currency) },
              { label: 'Net Profit (Realized)', value: formatCurrency(finSummary?.netProfit || 0, currency) },
            ].map((k) => (
              <div key={k.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs font-medium text-slate-500">{k.label}</div>
                <div className="mt-2 font-display text-2xl font-extrabold tabular-nums">{k.value}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold">Human Approval Queue: Pending NDAs ({pendingNdas.length})</h2>
              {pendingNdas.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No pending NDA approvals.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {pendingNdas.map((n) => (
                    <div key={n.ndaId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800">
                      <div>
                        <div className="font-bold">{n.signerName} ({n.signerEmail})</div>
                        <div className="text-slate-500">{projectLabel(n.ProjectID)} • {n.companyName || 'Individual'}</div>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => handleReviewNda(n.ndaId, 'APPROVED')}
                          className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Approve &amp; Grant Drive
                        </button>
                        <button
                          type="button"
                          onClick={() => handleReviewNda(n.ndaId, 'REJECTED')}
                          className="rounded-lg bg-rose-600 px-3 py-1.5 font-semibold text-white"
                        >
                          Reject
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold">
                Payment Verifications ({pendingVerifications.length})
              </h2>
              {pendingVerifications.length === 0 ? (
                <p className="mt-3 text-xs text-slate-500">No remittances awaiting Super Admin verification.</p>
              ) : (
                <div className="mt-4 space-y-3">
                  {pendingVerifications.map((l) => (
                    <div key={l.ledgerId} className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-100 p-3 text-xs dark:border-slate-800">
                      <div>
                        <div className="font-bold">{l.description}</div>
                        <div className="text-slate-500">
                          {formatCurrency(l.amount, l.currency)} • Ref: {l.paymentRef}
                        </div>
                      </div>
                      {isSuperAdmin && (
                        <button
                          type="button"
                          onClick={() => handleVerifyPayment(l.ledgerId, 'PAID')}
                          className="rounded-lg bg-brand-700 px-3 py-1.5 font-semibold text-white"
                        >
                          Verify PAID
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* 2. PORTFOLIO MANAGER (EXACT 31 COLUMNS) */}
      {tab === 'portfolio' && (
        <div className="space-y-6">
          <div className="flex justify-between">
            <h2 className="font-display text-lg font-bold">Projects Catalog ({projects.length})</h2>
            <button
              type="button"
              onClick={() => openEditProject()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white"
            >
              <Plus className="h-4 w-4" /> New Project
            </button>
          </div>

          {editingProj && (
            <form
              onSubmit={handleSaveProject}
              className="rounded-2xl border border-brand-200 bg-white p-6 shadow-card dark:border-brand-900 dark:bg-slate-900"
            >
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-bold">
                  {editingProj.ProjectID ? `Editing ${editingProj.ProjectID}` : 'Create New Project'}
                </h3>
                <button type="button" onClick={() => setEditingProj(null)} className="text-xs text-slate-500 underline">
                  Cancel
                </button>
              </div>
              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="block text-xs font-semibold">ProjectName *</label>
                  <input
                    required
                    value={editingProj.ProjectName}
                    onChange={(e) => setEditingProj({ ...editingProj, ProjectName: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Slug *</label>
                  <input
                    required
                    value={editingProj.Slug}
                    onChange={(e) => setEditingProj({ ...editingProj, Slug: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Category</label>
                  <input
                    value={editingProj.Category}
                    onChange={(e) => setEditingProj({ ...editingProj, Category: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold">Tagline</label>
                  <input
                    value={editingProj.Tagline}
                    onChange={(e) => setEditingProj({ ...editingProj, Tagline: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Price</label>
                  <input
                    value={editingProj.Price}
                    onChange={(e) => setEditingProj({ ...editingProj, Price: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold">ShortDescription</label>
                  <textarea
                    rows={2}
                    value={editingProj.ShortDescription}
                    onChange={(e) => setEditingProj({ ...editingProj, ShortDescription: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold">FullDescription</label>
                  <textarea
                    rows={3}
                    value={editingProj.FullDescription}
                    onChange={(e) => setEditingProj({ ...editingProj, FullDescription: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Problem</label>
                  <textarea
                    rows={2}
                    value={editingProj.Problem}
                    onChange={(e) => setEditingProj({ ...editingProj, Problem: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Solution</label>
                  <textarea
                    rows={2}
                    value={editingProj.Solution}
                    onChange={(e) => setEditingProj({ ...editingProj, Solution: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">TargetCustomers</label>
                  <textarea
                    rows={2}
                    value={editingProj.TargetCustomers}
                    onChange={(e) => setEditingProj({ ...editingProj, TargetCustomers: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Features (1 per line)</label>
                  <textarea
                    rows={3}
                    value={editingProj.FeaturesText}
                    onChange={(e) => setEditingProj({ ...editingProj, FeaturesText: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">RevenueStreams (1 per line)</label>
                  <textarea
                    rows={3}
                    value={editingProj.RevenueStreamsText}
                    onChange={(e) => setEditingProj({ ...editingProj, RevenueStreamsText: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">LaunchMilestones (1 per line)</label>
                  <textarea
                    rows={3}
                    value={editingProj.LaunchMilestonesText}
                    onChange={(e) => setEditingProj({ ...editingProj, LaunchMilestonesText: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">DevelopmentStatus</label>
                  <input
                    value={editingProj.DevelopmentStatus}
                    onChange={(e) => setEditingProj({ ...editingProj, DevelopmentStatus: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">ReadinessLabel</label>
                  <input
                    value={editingProj.ReadinessLabel}
                    onChange={(e) => setEditingProj({ ...editingProj, ReadinessLabel: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">TechnologyStack</label>
                  <input
                    value={editingProj.TechnologyStack}
                    onChange={(e) => setEditingProj({ ...editingProj, TechnologyStack: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">BusinessModel</label>
                  <input
                    value={editingProj.BusinessModel}
                    onChange={(e) => setEditingProj({ ...editingProj, BusinessModel: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">PartnershipAvailability</label>
                  <input
                    value={editingProj.PartnershipAvailability}
                    onChange={(e) => setEditingProj({ ...editingProj, PartnershipAvailability: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">ProfitShare</label>
                  <input
                    value={editingProj.ProfitShare}
                    onChange={(e) => setEditingProj({ ...editingProj, ProfitShare: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">FounderContribution</label>
                  <input
                    value={editingProj.FounderContribution}
                    onChange={(e) => setEditingProj({ ...editingProj, FounderContribution: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">PartnerContribution</label>
                  <input
                    value={editingProj.PartnerContribution}
                    onChange={(e) => setEditingProj({ ...editingProj, PartnerContribution: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">RiskNotes</label>
                  <input
                    value={editingProj.RiskNotes}
                    onChange={(e) => setEditingProj({ ...editingProj, RiskNotes: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">ImageURL</label>
                  <input
                    value={editingProj.ImageURL}
                    onChange={(e) => setEditingProj({ ...editingProj, ImageURL: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">DemoURL (URL or Title)</label>
                  <input
                    value={editingProj.DemoURL}
                    onChange={(e) => setEditingProj({ ...editingProj, DemoURL: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">WebsiteURL</label>
                  <input
                    value={editingProj.WebsiteURL}
                    onChange={(e) => setEditingProj({ ...editingProj, WebsiteURL: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">BuyURL</label>
                  <input
                    value={editingProj.BuyURL}
                    onChange={(e) => setEditingProj({ ...editingProj, BuyURL: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">DisplayOrder</label>
                  <input
                    type="number"
                    value={editingProj.DisplayOrder}
                    onChange={(e) => setEditingProj({ ...editingProj, DisplayOrder: Number(e.target.value) })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold">Drive DataRoom Folder ID (Ext)</label>
                  <input
                    value={editingProj.DataRoomFolderId}
                    onChange={(e) => setEditingProj({ ...editingProj, DataRoomFolderId: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
                <div className="flex items-center gap-4 pt-4">
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={editingProj.IsPublic}
                      onChange={(e) => setEditingProj({ ...editingProj, IsPublic: e.target.checked })}
                    />
                    IsPublic
                  </label>
                  <label className="inline-flex items-center gap-1.5 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={editingProj.IsFeatured}
                      onChange={(e) => setEditingProj({ ...editingProj, IsFeatured: e.target.checked })}
                    />
                    IsFeatured
                  </label>
                </div>
              </div>
              <button
                type="submit"
                className="mt-5 rounded-xl bg-brand-700 px-6 py-2.5 text-xs font-semibold text-white hover:bg-brand-800"
              >
                Save Project Row
              </button>
            </form>
          )}

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <table className="w-full min-w-[700px] text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-800 dark:bg-slate-800/50">
                <tr>
                  <th className="px-4 py-3">ID</th>
                  <th className="px-4 py-3">Project Name</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Visibility</th>
                  <th className="px-4 py-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {projects.map((p) => (
                  <tr key={p.ProjectID}>
                    <td className="px-4 py-3 font-mono font-bold">{p.ProjectID}</td>
                    <td className="px-4 py-3 font-semibold">{p.ProjectName}</td>
                    <td className="px-4 py-3">{p.Category}</td>
                    <td className="px-4 py-3">{p.Price}</td>
                    <td className="px-4 py-3">
                      {p.IsPublic ? 'Public' : 'Draft'} {p.IsFeatured ? '• Featured' : ''}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => openEditProject(p)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 font-semibold hover:bg-slate-50 dark:border-slate-700"
                      >
                        <Edit3 className="h-3 w-3" /> Edit
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. CRM, LEADS & NDAs */}
      {tab === 'crm' && (
        <div className="space-y-8">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Enquiries &amp; Lead Pipeline ({enquiries.length})</h2>
            <table className="mt-4 w-full min-w-[780px] text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2.5">Lead</th>
                  <th className="py-2.5">Project</th>
                  <th className="py-2.5">Model / UTM</th>
                  <th className="py-2.5">Score</th>
                  <th className="py-2.5">Status</th>
                  <th className="py-2.5">Quick Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {enquiries.map((e) => (
                  <tr key={e.enquiryId}>
                    <td className="py-3">
                      <div className="font-bold">{e.fullName}</div>
                      <div className="text-slate-500">{e.email}</div>
                    </td>
                    <td className="py-3">{projectLabel(e.ProjectID)}</td>
                    <td className="py-3">
                      <div>{e.modelInterest}</div>
                      {e.utmSource && <div className="text-[10px] text-slate-400">utm: {e.utmSource}</div>}
                    </td>
                    <td className="py-3 font-bold tabular-nums">{e.aiScore}/100</td>
                    <td className="py-3">
                      <select
                        value={e.status}
                        onChange={async (ev) => {
                          await apiCall('adminUpdateEnquiryStatus', { enquiryId: e.enquiryId, status: ev.target.value });
                          notify('success', 'Lead status updated.');
                          loadAllAdminData();
                        }}
                        className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                      >
                        {['NEW', 'NDA_PENDING', 'QUALIFIED', 'CALL_BOOKED', 'PROPOSAL_SENT', 'CONVERTED', 'CLOSED'].map((st) => (
                          <option key={st} value={st}>{st}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3">
                      {e.userId && (
                        <button
                          type="button"
                          onClick={() => {
                            setDealDraft({
                              ...dealDraft,
                              userId: e.userId,
                              ProjectID: e.ProjectID === 'GENERAL' ? (projects[0]?.ProjectID || '') : e.ProjectID,
                              enquiryId: e.enquiryId,
                            });
                            setTab('deals');
                          }}
                          className="rounded bg-brand-700 px-2.5 py-1 font-semibold text-white"
                        >
                          Draft Deal
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">NDA Records &amp; Approvals ({ndas.length})</h2>
            <table className="mt-4 w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2">Signer</th>
                  <th className="py-2">Project</th>
                  <th className="py-2">Signed At</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ndas.map((n) => (
                  <tr key={n.ndaId}>
                    <td className="py-2.5">
                      <div className="font-bold">{n.signerName}</div>
                      <div className="text-slate-500">{n.signerEmail}</div>
                    </td>
                    <td className="py-2.5">{projectLabel(n.ProjectID)}</td>
                    <td className="py-2.5 tabular-nums">{String(n.signedAt).substring(0, 10)}</td>
                    <td className="py-2.5 font-semibold">{n.approvalStatus}</td>
                    <td className="py-2.5">
                      {n.approvalStatus === 'PENDING' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleReviewNda(n.ndaId, 'APPROVED')}
                            className="rounded bg-emerald-600 px-2.5 py-1 font-semibold text-white"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReviewNda(n.ndaId, 'REJECTED')}
                            className="rounded bg-rose-600 px-2.5 py-1 font-semibold text-white"
                          >
                            Reject
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Google Drive Data Room Grants ({grants.length})</h2>
            <div className="mt-4 space-y-2 text-xs">
              {grants.map((g) => (
                <div key={g.grantId} className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                  <div>
                    <span className="font-bold">{userLabel(g.userId)}</span> — {projectLabel(g.ProjectID)} ({g.status})
                  </div>
                  {g.status === 'ACTIVE' && (
                    <button
                      type="button"
                      onClick={() => handleRevokeGrant(g.grantId)}
                      className="rounded bg-rose-600 px-2.5 py-1 font-semibold text-white"
                    >
                      Revoke Access
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 4. DEALS & DETERMINISTIC P&L LEDGER */}
      {tab === 'deals' && (
        <div className="space-y-8">
          {finSummary && (
            <div className="grid gap-4 sm:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs text-slate-500">Gross Revenue (Paid)</div>
                <div className="mt-1 text-xl font-bold text-emerald-600 tabular-nums">
                  {formatCurrency(finSummary.grossRevenuePaid, currency)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs text-slate-500">Recorded Expenses</div>
                <div className="mt-1 text-xl font-bold text-rose-600 tabular-nums">
                  {formatCurrency(finSummary.totalExpenses, currency)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs text-slate-500">Net Profit</div>
                <div className="mt-1 text-xl font-bold tabular-nums">
                  {formatCurrency(finSummary.netProfit, currency)}
                </div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs text-slate-500">Active ARR ({finSummary.activeDealsCount} Deals)</div>
                <div className="mt-1 text-xl font-bold text-brand-700 tabular-nums">
                  {formatCurrency(finSummary.activeARR, currency)}
                </div>
              </div>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <form onSubmit={handleCreateDeal} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <h2 className="font-display text-lg font-bold">Structure New Deal / Proposal</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2 text-xs">
                <select
                  required
                  value={dealDraft.userId}
                  onChange={(e) => setDealDraft({ ...dealDraft, userId: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="">Select User *</option>
                  {users.map((u) => (
                    <option key={u.userId} value={u.userId}>{u.fullName} ({u.email})</option>
                  ))}
                </select>
                <select
                  required
                  value={dealDraft.ProjectID}
                  onChange={(e) => setDealDraft({ ...dealDraft, ProjectID: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="">Select Project *</option>
                  {projects.map((p) => (
                    <option key={p.ProjectID} value={p.ProjectID}>{p.ProjectName}</option>
                  ))}
                </select>
                <select
                  value={dealDraft.modelType}
                  onChange={(e) => setDealDraft({ ...dealDraft, modelType: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="PARTNERSHIP">Founding Partnership</option>
                  <option value="ACQUISITION">Turnkey Acquisition</option>
                  <option value="REGIONAL">Regional License</option>
                  <option value="RECURRING">Recurring SaaS</option>
                </select>
                <input
                  type="text"
                  placeholder="Territory"
                  value={dealDraft.territory}
                  onChange={(e) => setDealDraft({ ...dealDraft, territory: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Upfront Amount"
                  value={dealDraft.upfrontAmount || ''}
                  onChange={(e) => setDealDraft({ ...dealDraft, upfrontAmount: Number(e.target.value) })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Recurring Amount"
                  value={dealDraft.recurringAmount || ''}
                  onChange={(e) => setDealDraft({ ...dealDraft, recurringAmount: Number(e.target.value) })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <select
                  value={dealDraft.billingCycle}
                  onChange={(e) => setDealDraft({ ...dealDraft, billingCycle: e.target.value })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                >
                  <option value="MONTHLY">Monthly Billing</option>
                  <option value="QUARTERLY">Quarterly Billing</option>
                  <option value="ANNUAL">Annual Billing</option>
                  <option value="NONE">One-Time / None</option>
                </select>
                <input
                  type="number"
                  min={0}
                  max={100}
                  placeholder="Royalty %"
                  value={dealDraft.royaltyPercent || ''}
                  onChange={(e) => setDealDraft({ ...dealDraft, royaltyPercent: Number(e.target.value) })}
                  className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                />
                <div className="sm:col-span-2">
                  <input
                    type="number"
                    min={0}
                    placeholder="Total Contract Value (leave 0 to auto-compute Upfront + 12mo Recurring)"
                    value={dealDraft.totalContractValue || ''}
                    onChange={(e) => setDealDraft({ ...dealDraft, totalContractValue: Number(e.target.value) })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              </div>
              <button type="submit" className="mt-4 rounded-xl bg-brand-700 px-5 py-2 text-xs font-semibold text-white">
                Create Deal Proposal
              </button>
            </form>

            {isSuperAdmin && (
              <form onSubmit={handleRecordExpense} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold">Record Operational / Dev Expense</h2>
                <div className="mt-4 space-y-3 text-xs">
                  <input
                    required
                    placeholder="Expense Description (e.g., Domain / Legal / Dev)"
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={expenseForm.expenseCategory}
                      onChange={(e) => setExpenseForm({ ...expenseForm, expenseCategory: e.target.value })}
                      className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="INFRA">Infrastructure</option>
                      <option value="DEV">Development</option>
                      <option value="MARKETING">Marketing</option>
                      <option value="LEGAL">Legal</option>
                      <option value="OTHER">Other</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      required
                      placeholder="Amount"
                      value={expenseForm.amount || ''}
                      onChange={(e) => setExpenseForm({ ...expenseForm, amount: Number(e.target.value) })}
                      className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <button type="submit" className="rounded-xl bg-slate-900 px-5 py-2 font-semibold text-white dark:bg-brand-700">
                    Log Expense
                  </button>
                </div>
              </form>
            )}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Deals ({deals.length})</h2>
            <div className="mt-4 space-y-3 text-xs">
              {deals.map((d) => (
                <div key={d.dealId} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-100 p-4 dark:border-slate-800">
                  <div>
                    <div className="font-bold">{d.dealId} — {projectLabel(d.ProjectID)} ({d.modelType})</div>
                    <div className="text-slate-500">
                      Partner: {userLabel(d.userId)} • Value: {formatCurrency(d.totalContractValue, currency)} • Upfront: {formatCurrency(d.upfrontAmount, currency)} • Recurring: {formatCurrency(d.recurringAmount, currency)}/{d.billingCycle}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 font-semibold dark:bg-slate-800">{d.status}</span>
                    {isSuperAdmin && (d.status === 'DRAFT' || d.status === 'PROPOSAL_SENT') && (
                      <button
                        type="button"
                        onClick={() => handleApproveDeal(d.dealId)}
                        className="rounded-lg bg-emerald-600 px-3 py-1.5 font-semibold text-white"
                      >
                        Approve &amp; Activate
                      </button>
                    )}
                    {isSafeHttpUrl(d.partnerFolderUrl) && (
                      <a href={d.partnerFolderUrl} target="_blank" rel="noopener noreferrer" className="text-brand-700">
                        <ExternalLink className="h-4 w-4" />
                      </a>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Full Financial Ledger ({ledger.length})</h2>
            <table className="mt-4 w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2">Category</th>
                  <th className="py-2">Description</th>
                  <th className="py-2">Amount</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {ledger.map((l) => (
                  <tr key={l.ledgerId}>
                    <td className="py-2.5 font-bold">{l.entryCategory} ({l.entryType})</td>
                    <td className="py-2.5">{l.description}</td>
                    <td className="py-2.5 font-bold tabular-nums">{formatCurrency(l.amount, l.currency || currency)}</td>
                    <td className="py-2.5">{l.status}</td>
                    <td className="py-2.5">
                      {isSuperAdmin && l.entryCategory === 'REVENUE' && l.status !== 'PAID' && l.status !== 'CANCELLED' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleVerifyPayment(l.ledgerId, 'PAID')}
                            className="rounded bg-emerald-600 px-2 py-1 font-semibold text-white"
                          >
                            Mark Paid
                          </button>
                          <button
                            type="button"
                            onClick={() => handleVerifyPayment(l.ledgerId, 'OVERDUE')}
                            className="rounded bg-amber-600 px-2 py-1 font-semibold text-white"
                          >
                            Overdue
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. USERS, REFERRALS & REVIEWS */}
      {tab === 'users' && (
        <div className="space-y-8">
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Registered Users ({users.length})</h2>
            <table className="mt-4 w-full min-w-[680px] text-left text-xs">
              <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                <tr>
                  <th className="py-2">Name / Email</th>
                  <th className="py-2">Role</th>
                  <th className="py-2">Status</th>
                  <th className="py-2">Referral Code</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {users.map((u) => (
                  <tr key={u.userId}>
                    <td className="py-2.5">
                      <div className="font-bold">{u.fullName}</div>
                      <div className="text-slate-500">{u.email}</div>
                    </td>
                    <td className="py-2.5">
                      <select
                        disabled={!isSuperAdmin}
                        value={u.role}
                        onChange={(e) => handleUpdateUser(u.userId, { role: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                      >
                        {['PROSPECT', 'PARTNER', 'MANAGER', 'ADMIN'].map((r) => (
                          <option key={r} value={r}>{r}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5">
                      <select
                        disabled={!isSuperAdmin}
                        value={u.status}
                        onChange={(e) => handleUpdateUser(u.userId, { status: e.target.value })}
                        className="rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                      >
                        {['ACTIVE', 'SUSPENDED', 'PENDING'].map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2.5 font-mono">{u.referralCode}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold">Referrals ({referrals.length})</h3>
              <div className="mt-3 space-y-2 text-xs">
                {referrals.map((r) => (
                  <div key={r.referralId} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
                    <span>{r.referredEmail} (Code: {r.referralCode})</span>
                    {isSuperAdmin ? (
                      <select
                        value={r.rewardStatus}
                        onChange={async (e) => {
                          await apiCall('adminUpdateReferralReward', { referralId: r.referralId, rewardStatus: e.target.value });
                          loadAllAdminData();
                        }}
                        className="rounded border border-slate-300 px-2 py-1 dark:border-slate-700 dark:bg-slate-800"
                      >
                        {['NONE', 'PENDING', 'APPROVED', 'PAID'].map((rw) => (
                          <option key={rw} value={rw}>{rw}</option>
                        ))}
                      </select>
                    ) : (
                      <span>{r.rewardStatus}</span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold">Verified Partner Reviews ({reviews.length})</h3>
              <div className="mt-3 space-y-2 text-xs">
                {reviews.map((rev) => (
                  <div key={rev.reviewId} className="flex items-center justify-between rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
                    <div>
                      <div className="font-bold">{rev.headline} ({rev.rating}★)</div>
                      <div className="text-slate-500">{projectLabel(rev.ProjectID)}</div>
                    </div>
                    {isSuperAdmin && (
                      <button
                        type="button"
                        onClick={async () => {
                          await apiCall('adminModerateReview', { reviewId: rev.reviewId, isPublished: !rev.isPublished });
                          loadAllAdminData();
                        }}
                        className={`rounded px-2.5 py-1 font-semibold text-white ${rev.isPublished ? 'bg-slate-600' : 'bg-emerald-600'}`}
                      >
                        {rev.isPublished ? 'Unpublish' : 'Publish'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. SUPPORT DESK */}
      {tab === 'support' && (
        <div className="space-y-4">
          {tickets.map((t) => {
            const draft = ticketEdits[t.ticketId] || { status: t.status, adminNotes: t.adminNotes };
            return (
              <div key={t.ticketId} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-wrap justify-between gap-2 text-xs">
                  <span className="font-bold">{t.ticketId} • {userLabel(t.userId)}</span>
                  <span className="font-semibold text-brand-700">{t.priority} • {t.category}</span>
                </div>
                <h3 className="mt-1 text-base font-bold">{t.subject}</h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t.description}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <select
                    value={draft.status}
                    onChange={(e) => setTicketEdits({ ...ticketEdits, [t.ticketId]: { ...draft, status: e.target.value } })}
                    className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    {['OPEN', 'IN_PROGRESS', 'WAITING_PARTNER', 'RESOLVED', 'CLOSED'].map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="Engineering response notes..."
                    value={draft.adminNotes}
                    onChange={(e) => setTicketEdits({ ...ticketEdits, [t.ticketId]: { ...draft, adminNotes: e.target.value } })}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="button"
                    onClick={() => handleUpdateTicket(t)}
                    className="rounded-lg bg-brand-700 px-4 py-1.5 text-xs font-semibold text-white"
                  >
                    Update &amp; Notify
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 7. CAMPAIGNS */}
      {tab === 'campaigns' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handleSendCampaign} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Segmented Email Campaign</h2>
            <div className="mt-4 space-y-3 text-xs">
              <input
                required
                placeholder="Campaign Name"
                value={campaignForm.name}
                onChange={(e) => setCampaignForm({ ...campaignForm, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <select
                value={campaignForm.targetSegment}
                onChange={(e) => setCampaignForm({ ...campaignForm, targetSegment: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="ALL_PROSPECTS">Registered Prospects (Opt-In)</option>
                <option value="ACTIVE_PARTNERS">Active Partners (Opt-In)</option>
                <option value="ENQUIRY_LEADS">All Enquiry Leads</option>
              </select>
              <input
                required
                placeholder="Email Subject"
                value={campaignForm.subject}
                onChange={(e) => setCampaignForm({ ...campaignForm, subject: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <textarea
                rows={5}
                required
                placeholder="Plain-text message body (automatically formatted in brand HTML)..."
                value={campaignForm.bodyText}
                onChange={(e) => setCampaignForm({ ...campaignForm, bodyText: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
              />
              <label className="flex items-center gap-2 font-semibold">
                <input
                  type="checkbox"
                  checked={campaignForm.sendNow}
                  onChange={(e) => setCampaignForm({ ...campaignForm, sendNow: e.target.checked })}
                />
                Send Immediately (Quota-capped at 25/run)
              </label>
              <button type="submit" disabled={!isSuperAdmin} className="w-full rounded-xl bg-brand-700 py-2.5 font-semibold text-white disabled:opacity-50">
                {campaignForm.sendNow ? 'Send Campaign' : 'Save Draft'}
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Campaign History ({campaigns.length})</h2>
            <div className="mt-4 space-y-2 text-xs">
              {campaigns.map((c) => (
                <div key={c.campaignId} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 dark:border-slate-800">
                  <div>
                    <div className="font-bold">{c.name} — {c.subject}</div>
                    <div className="text-slate-500">Segment: {c.targetSegment} • Sent: {c.sentCount}</div>
                  </div>
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold dark:bg-slate-800">{c.status}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 8. AUTOMATION, QUOTAS, BACKUPS & ERRORS */}
      {tab === 'automation' && health && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Gmail Remaining Daily Quota</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums">{health.quotas.remainingDailyEmailQuota}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Gemini API Key Status</div>
              <div className="mt-1 text-lg font-bold">{health.quotas.geminiConfigured ? 'Configured' : 'Fallback Mode'}</div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="text-xs text-slate-500">Retained Drive Backups</div>
              <div className="mt-1 text-2xl font-extrabold tabular-nums">{health.backups.length}</div>
            </div>
          </div>

          {isSuperAdmin && (
            <div className="flex flex-wrap gap-3 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <button type="button" onClick={() => handleRunAutomationOp('INSTALL_TRIGGERS')} className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-semibold text-white">
                Install / Sync 4 Scheduled Triggers
              </button>
              <button type="button" onClick={() => handleRunAutomationOp('RUN_FOLLOWUPS')} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700">
                Run Follow-Ups Now
              </button>
              <button type="button" onClick={() => handleRunAutomationOp('RUN_BILLING_REMINDERS')} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700">
                Run Billing Reminders
              </button>
              <button type="button" onClick={() => handleRunAutomationOp('RUN_SLA_CHECK')} className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold dark:border-slate-700">
                Run Ticket SLA Check
              </button>
              <button type="button" onClick={handleRunBackup} className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white">
                <Database className="h-3.5 w-3.5" /> Create Drive DB Backup
              </button>
            </div>
          )}

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold">Recent Automation Runs</h3>
              <div className="mt-3 space-y-2 text-xs">
                {health.automationRuns.map((r) => (
                  <div key={r.key} className="flex justify-between rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
                    <span className="font-bold">{r.jobName || r.key}</span>
                    <span className={r.status === 'SUCCESS' ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
                      {r.status} • {String(r.lastRunAt || '').substring(0, 16)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="flex items-center gap-1.5 font-display text-base font-bold text-rose-600">
                <ShieldAlert className="h-4 w-4" /> System Error Log ({health.errors.length})
              </h3>
              <div className="mt-3 max-h-64 space-y-2 overflow-y-auto text-xs">
                {health.errors.length === 0 ? (
                  <p className="text-slate-500">Zero system errors logged.</p>
                ) : (
                  health.errors.map((err) => (
                    <div key={err.key} className="rounded-lg border border-rose-100 bg-rose-50/50 p-2.5 dark:border-rose-900/40 dark:bg-rose-950/20">
                      <div className="font-bold">{err.source || 'System'}</div>
                      <div className="text-slate-700 dark:text-slate-300">{err.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 9. ANALYTICS & 60-90 DAY EXPERIMENTS */}
      {tab === 'analytics' && analytics && (
        <div className="space-y-8">
          <div className="grid gap-4 sm:grid-cols-4">
            {[
              { label: 'Total Enquiries', val: analytics.funnel.totalEnquiries },
              { label: 'Approved NDAs', val: analytics.funnel.approvedNdas },
              { label: 'Converted Deals', val: analytics.funnel.convertedEnquiries },
              { label: 'Enquiry-to-Deal %', val: `${analytics.funnel.enquiryToDealRatePercent}%` },
            ].map((m) => (
              <div key={m.label} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
                <div className="text-xs text-slate-500">{m.label}</div>
                <div className="mt-1 text-2xl font-extrabold tabular-nums">{m.val}</div>
              </div>
            ))}
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold">Enquiries by Participation Model</h3>
              <div className="mt-4 space-y-3 text-xs">
                {Object.entries(analytics.breakdowns.enquiriesByModel).map(([k, v]) => (
                  <div key={k}>
                    <div className="flex justify-between font-semibold">
                      <span>{k}</span>
                      <span>{v}</span>
                    </div>
                    <div className="mt-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800">
                      <div
                        className="h-2 rounded-full bg-brand-700"
                        style={{ width: `${Math.min(100, (v / Math.max(1, analytics.funnel.totalEnquiries)) * 100)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <h3 className="font-display text-base font-bold">60–90 Day Measurable Growth Experiments</h3>
              <div className="mt-4 space-y-3 text-xs">
                <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                  <div className="font-bold">{settings.experiment_1_name || 'AI Matcher Funnel Lift'}</div>
                  <div className="mt-1 text-slate-500">{settings.experiment_1_target}</div>
                </div>
                <div className="rounded-xl bg-slate-50 p-3.5 dark:bg-slate-800/60">
                  <div className="font-bold">{settings.experiment_2_name || 'NDA-to-Discovery Velocity'}</div>
                  <div className="mt-1 text-slate-500">{settings.experiment_2_target}</div>
                </div>
                <div className="text-slate-600 dark:text-slate-300">
                  Live Referral Conversions: <strong>{analytics.growth.convertedReferrals}</strong> / {analytics.growth.totalReferrals}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 10. AI COPILOT */}
      {tab === 'ai' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold">Admin AI Copilot (Human Review Required)</h2>
          <form onSubmit={handleRunAiCopilot} className="mt-4 space-y-4 text-xs">
            <select
              value={aiTask}
              onChange={(e) => setAiTask(e.target.value as typeof aiTask)}
              className="rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="DRAFT_PROPOSAL_EMAIL">Draft Commercial Proposal / Follow-up Email</option>
              <option value="DRAFT_CAMPAIGN">Draft Segmented Portfolio Campaign</option>
              <option value="PORTFOLIO_INSIGHTS">Analyze Live Funnel &amp; Growth Experiments</option>
            </select>
            <textarea
              rows={3}
              placeholder="Optional context (project name, partner profile, or territory)..."
              value={aiContext}
              onChange={(e) => setAiContext(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-800"
            />
            <button type="submit" disabled={aiBusy} className="rounded-xl bg-brand-700 px-5 py-2.5 font-semibold text-white">
              {aiBusy ? 'Generating Draft...' : 'Generate Draft'}
            </button>
          </form>
          {aiOutput && (
            <div className="mt-5">
              <label className="block text-xs font-bold text-slate-500">Editable Draft (Review Before Using)</label>
              <textarea
                rows={8}
                value={aiOutput}
                onChange={(e) => setAiOutput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-slate-50 p-4 text-xs dark:border-slate-700 dark:bg-slate-800"
              />
            </div>
          )}
        </div>
      )}

      {/* 11. AUDIT LOGS & SETTINGS */}
      {tab === 'settings' && (
        <div className="grid gap-8 lg:grid-cols-12">
          <form onSubmit={handleSaveSettings} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-5 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Brand, Socials &amp; Experiments</h2>
            <div className="mt-4 space-y-3 text-xs">
              {Object.keys(settingsForm).map((key) => (
                <div key={key}>
                  <label className="block font-semibold capitalize">{key.replace(/_/g, ' ')}</label>
                  <input
                    value={settingsForm[key]}
                    onChange={(e) => setSettingsForm({ ...settingsForm, [key]: e.target.value })}
                    className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800"
                  />
                </div>
              ))}
              <button type="submit" disabled={!isSuperAdmin} className="mt-2 w-full rounded-xl bg-brand-700 py-2.5 font-semibold text-white disabled:opacity-50">
                Save Configuration
              </button>
            </div>
          </form>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-7 dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold">Immutable Security Audit Logs</h2>
            <div className="mt-4 max-h-[540px] space-y-2 overflow-y-auto text-xs">
              {(health?.auditLogs || []).map((log) => (
                <div key={log.logId} className="rounded-lg border border-slate-100 p-2.5 dark:border-slate-800">
                  <div className="flex justify-between font-bold">
                    <span>{log.action}</span>
                    <span className="text-slate-400">{String(log.timestamp).substring(0, 19)}</span>
                  </div>
                  <div className="text-slate-500">
                    Actor: {log.actorUserId} ({log.actorRole}) • {log.targetEntity} {log.targetId}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
