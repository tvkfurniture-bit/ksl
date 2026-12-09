import React, { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  FolderLock,
  LayoutDashboard,
  LifeBuoy,
  Send,
  Star,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import {
  DataRoomLink,
  DealRecord,
  EnquiryRecord,
  LedgerEntry,
  NdaRecord,
  NotificationItem,
  ReferralRecord,
  SupportTicket,
  TaskRecord,
  UserProfile,
} from '../types';
import { apiCall, formatCurrency, isSafeHttpUrl, setStoredToken } from '../services/api';

type PortalTab = 'overview' | 'deals' | 'documents' | 'support' | 'notifications' | 'profile';

function tabFromPath(pathname: string): PortalTab {
  if (pathname.includes('/portal/deals')) return 'deals';
  if (pathname.includes('/portal/documents')) return 'documents';
  if (pathname.includes('/portal/support')) return 'support';
  if (pathname.includes('/portal/notifications')) return 'notifications';
  if (pathname.includes('/portal/profile')) return 'profile';
  return 'overview';
}

export const PartnerPortalPage: React.FC = () => {
  const { user, projects, settings, notify, refreshUser } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const activeTab = tabFromPath(location.pathname);

  const [loading, setLoading] = useState(true);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [ndas, setNdas] = useState<NdaRecord[]>([]);
  const [dataRooms, setDataRooms] = useState<DataRoomLink[]>([]);
  const [deals, setDeals] = useState<DealRecord[]>([]);
  const [tasks, setTasks] = useState<TaskRecord[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [referrals, setReferrals] = useState<ReferralRecord[]>([]);

  // Form states
  const [callSlotMap, setCallSlotMap] = useState<Record<string, string>>({});
  const [ndaForm, setNdaForm] = useState({ ProjectID: '', companyName: user?.company || '', acceptedTerms: false });
  const [paymentRefs, setPaymentRefs] = useState<Record<string, string>>({});
  const [ticketForm, setTicketForm] = useState({
    subject: '',
    category: 'DEPLOYMENT',
    priority: 'NORMAL',
    dealId: '',
    description: '',
  });
  const [reviewForm, setReviewForm] = useState({ ProjectID: '', rating: 5, headline: '', comment: '' });
  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    company: user?.company || '',
    phone: user?.phone || '',
    emailOptOut: Boolean(user?.emailOptOut),
    currentPassword: '',
    newPassword: '',
  });

  const loadPortalData = useCallback(async () => {
    setLoading(true);
    try {
      const [enqRes, dealRes, supRes] = await Promise.all([
        apiCall<{ enquiries: EnquiryRecord[]; ndas: NdaRecord[]; dataRooms: DataRoomLink[] }>('getMyEnquiriesAndAccess'),
        apiCall<{ deals: DealRecord[]; tasks: TaskRecord[]; ledger: LedgerEntry[] }>('getMyDealsAndFinance'),
        apiCall<{
          tickets: SupportTicket[];
          notifications: NotificationItem[];
          unreadCount: number;
          referrals: ReferralRecord[];
        }>('getMySupportAndNotifications'),
      ]);
      setEnquiries(enqRes.enquiries || []);
      setNdas(enqRes.ndas || []);
      setDataRooms(enqRes.dataRooms || []);
      setDeals(dealRes.deals || []);
      setTasks(dealRes.tasks || []);
      setLedger(dealRes.ledger || []);
      setTickets(supRes.tickets || []);
      setNotifications(supRes.notifications || []);
      setUnreadCount(supRes.unreadCount || 0);
      setReferrals(supRes.referrals || []);
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to load portal data.');
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    loadPortalData();
  }, [loadPortalData]);

  useEffect(() => {
    if (user) {
      setProfileForm((prev) => ({
        ...prev,
        fullName: user.fullName,
        company: user.company,
        phone: user.phone,
        emailOptOut: user.emailOptOut,
      }));
    }
  }, [user]);

  const projectNameById = (pid: string) => {
    const found = projects.find((p) => p.ProjectID === pid);
    return found ? found.ProjectName : pid;
  };

  const handleBookCall = async (enquiry: EnquiryRecord) => {
    const slot = callSlotMap[enquiry.enquiryId];
    if (!slot) {
      notify('info', 'Please select a date & time first.');
      return;
    }
    try {
      await apiCall('bookDiscoveryCall', {
        enquiryId: enquiry.enquiryId,
        ProjectID: enquiry.ProjectID,
        preferredSlotIso: new Date(slot).toISOString(),
      });
      notify('success', 'Discovery call scheduled! Calendar invite sent.');
      loadPortalData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to book slot.');
    }
  };

  const handleSubmitNda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ndaForm.ProjectID || !user) return;
    try {
      await apiCall('submitNda', {
        ProjectID: ndaForm.ProjectID,
        signerName: user.fullName,
        companyName: ndaForm.companyName,
        acceptedTerms: ndaForm.acceptedTerms,
      });
      notify('success', 'Digital NDA submitted for approval.');
      setNdaForm({ ProjectID: '', companyName: user.company || '', acceptedTerms: false });
      loadPortalData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'NDA submission failed.');
    }
  };

  const handleTaskToggle = async (task: TaskRecord) => {
    const nextStatus = task.status === 'DONE' ? 'TODO' : 'DONE';
    try {
      await apiCall('updateTaskStatus', { taskId: task.taskId, status: nextStatus });
      notify('success', `Task marked ${nextStatus}.`);
      loadPortalData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Cannot update task.');
    }
  };

  const handleSubmitPaymentRef = async (ledgerId: string) => {
    const ref = (paymentRefs[ledgerId] || '').trim();
    if (!ref) {
      notify('info', 'Enter a payment transaction or wire reference.');
      return;
    }
    try {
      await apiCall('partnerSubmitPaymentRef', { ledgerId, paymentRef: ref });
      notify('success', 'Payment reference submitted for verification.');
      loadPortalData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to submit payment reference.');
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('createSupportTicket', ticketForm);
      notify('success', 'Support ticket created.');
      setTicketForm({ subject: '', category: 'DEPLOYMENT', priority: 'NORMAL', dealId: '', description: '' });
      loadPortalData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to submit ticket.');
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiCall('submitVerifiedReview', reviewForm);
      notify('success', 'Thank you! Your verified review has been submitted for moderation.');
      setReviewForm({ ProjectID: '', rating: 5, headline: '', comment: '' });
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Unable to submit review.');
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await apiCall('markNotificationRead', { markAll: true });
      loadPortalData();
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update notifications.');
    }
  };

  const handleMarkOneRead = async (notif: NotificationItem) => {
    if (notif.isRead) return;
    try {
      await apiCall('markNotificationRead', { notifId: notif.notifId });
      loadPortalData();
    } catch {
      // Ignore transient error
    }
  };

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiCall<{ user: UserProfile; token?: string }>('updateProfile', profileForm);
      if (res.token) {
        setStoredToken(res.token);
      }
      await refreshUser();
      setProfileForm((prev) => ({ ...prev, currentPassword: '', newPassword: '' }));
      notify('success', res.token ? 'Profile & password updated safely.' : 'Profile updated.');
    } catch (err) {
      notify('error', err instanceof Error ? err.message : 'Failed to update profile.');
    }
  };

  const referralShareUrl = `${window.location.origin}${window.location.pathname}#/register?ref=${encodeURIComponent(
    user?.referralCode || ''
  )}`;

  const navTabs: Array<{ id: PortalTab; label: string; path: string; icon: React.FC<{ className?: string }> }> = [
    { id: 'overview', label: 'Overview', path: '/portal', icon: LayoutDashboard },
    { id: 'deals', label: 'Deals & Billing', path: '/portal/deals', icon: Briefcase },
    { id: 'documents', label: 'NDAs & Data Rooms', path: '/portal/documents', icon: FolderLock },
    { id: 'support', label: 'Support Desk', path: '/portal/support', icon: LifeBuoy },
    { id: 'notifications', label: `Notifications (${unreadCount})`, path: '/portal/notifications', icon: Bell },
    { id: 'profile', label: 'Profile & Referrals', path: '/portal/profile', icon: UserCheck },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-brand-700 dark:text-brand-400">
            Role: {user?.role}
          </span>
          <h1 className="font-display text-2xl font-extrabold sm:text-3xl">
            Partner &amp; Evaluation Portal
          </h1>
        </div>
        <Link
          to="/opportunities"
          className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800"
        >
          Browse Opportunities
        </Link>
      </div>

      {/* Horizontal Responsive Tabs */}
      <div className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {navTabs.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => navigate(t.path)}
              className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition ${
                active
                  ? 'bg-brand-700 text-white shadow-soft'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ))}
        </div>
      ) : (
        <>
          {/* OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  { label: 'Submitted Enquiries', value: enquiries.length },
                  { label: 'Unlocked Data Rooms', value: dataRooms.length },
                  { label: 'Active / Draft Deals', value: deals.length },
                  { label: 'Open Support Tickets', value: tickets.filter((t) => t.status === 'OPEN').length },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="text-xs font-medium text-slate-500">{kpi.label}</div>
                    <div className="mt-2 font-display text-3xl font-extrabold tabular-nums">{kpi.value}</div>
                  </div>
                ))}
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold">My Enquiries &amp; Discovery Calls</h2>
                {enquiries.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    You have not submitted any enquiries yet. Explore the portfolio to get started.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    {enquiries.map((enq) => (
                      <div
                        key={enq.enquiryId}
                        className="flex flex-col justify-between gap-4 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:flex-row sm:items-center dark:border-slate-800 dark:bg-slate-800/50"
                      >
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-slate-900 dark:text-white">
                              {projectNameById(enq.ProjectID)}
                            </span>
                            <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                              {enq.status}
                            </span>
                          </div>
                          <div className="mt-1 text-xs text-slate-500">
                            Model: {enq.modelInterest} • Ref: {enq.enquiryId}
                          </div>
                        </div>

                        {enq.calendarEventId ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600">
                            <CheckCircle2 className="h-4 w-4" /> Call Scheduled
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            <input
                              type="datetime-local"
                              value={callSlotMap[enq.enquiryId] || ''}
                              onChange={(e) => setCallSlotMap({ ...callSlotMap, [enq.enquiryId]: e.target.value })}
                              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-900"
                            />
                            <button
                              type="button"
                              onClick={() => handleBookCall(enq)}
                              className="inline-flex items-center gap-1 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-brand-800"
                            >
                              <Calendar className="h-3.5 w-3.5" /> Book Call
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DEALS, ONBOARDING & BILLING */}
          {activeTab === 'deals' && (
            <div className="space-y-8">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold">My Participation Deals &amp; Onboarding</h2>
                {deals.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">
                    No active deals yet. Once a proposal is structured and approved by an Admin, your onboarding checklist and workspace appear here.
                  </p>
                ) : (
                  <div className="mt-4 space-y-6">
                    {deals.map((deal) => {
                      const dealTasks = tasks.filter((t) => t.dealId === deal.dealId);
                      return (
                        <div key={deal.dealId} className="rounded-xl border border-slate-200 p-5 dark:border-slate-800">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <span className="text-xs font-bold text-brand-700 dark:text-brand-400">
                                {deal.dealId} • {deal.modelType}
                              </span>
                              <h3 className="text-lg font-bold">{projectNameById(deal.ProjectID)}</h3>
                              <p className="text-xs text-slate-500">
                                Territory: {deal.territory} • Billing: {deal.billingCycle}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                                {deal.status}
                              </span>
                              {isSafeHttpUrl(deal.partnerFolderUrl) && (
                                <a
                                  href={deal.partnerFolderUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white dark:bg-brand-700"
                                >
                                  Workspace Folder <ExternalLink className="h-3.5 w-3.5" />
                                </a>
                              )}
                            </div>
                          </div>

                          {dealTasks.length > 0 && (
                            <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                              <div className="text-xs font-bold uppercase text-slate-500">Onboarding Checklist</div>
                              {dealTasks.map((t) => (
                                <div
                                  key={t.taskId}
                                  className="flex items-center justify-between gap-3 rounded-lg bg-slate-50 px-3.5 py-2.5 text-xs dark:bg-slate-800/60"
                                >
                                  <div>
                                    <div className={`font-semibold ${t.status === 'DONE' ? 'line-through opacity-60' : ''}`}>
                                      {t.title}
                                    </div>
                                    <div className="text-[11px] text-slate-500">
                                      Owner: {t.assignedTo} • Due: {String(t.dueDate).substring(0, 10)}
                                    </div>
                                  </div>
                                  {t.assignedTo === 'PARTNER' ? (
                                    <button
                                      type="button"
                                      onClick={() => handleTaskToggle(t)}
                                      className={`rounded-lg px-3 py-1 font-semibold ${
                                        t.status === 'DONE'
                                          ? 'bg-emerald-100 text-emerald-800'
                                          : 'bg-brand-700 text-white'
                                      }`}
                                    >
                                      {t.status === 'DONE' ? 'Completed' : 'Mark Done'}
                                    </button>
                                  ) : (
                                    <span className="rounded-md bg-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                                      {t.status}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Billing & Retainer Ledger */}
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold">Billing &amp; Renewal Schedule</h2>
                {ledger.length === 0 ? (
                  <p className="mt-2 text-sm text-slate-500">No billing entries scheduled yet.</p>
                ) : (
                  <div className="mt-4 overflow-x-auto">
                    <table className="w-full min-w-[640px] text-left text-xs">
                      <thead className="border-b border-slate-200 text-slate-500 dark:border-slate-800">
                        <tr>
                          <th className="py-3">Description</th>
                          <th className="py-3">Due Date</th>
                          <th className="py-3">Amount</th>
                          <th className="py-3">Status</th>
                          <th className="py-3">Remittance Reference</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {ledger.map((l) => (
                          <tr key={l.ledgerId}>
                            <td className="py-3 font-semibold">{l.description}</td>
                            <td className="py-3 tabular-nums">{String(l.dueDate).substring(0, 10)}</td>
                            <td className="py-3 font-bold tabular-nums">
                              {formatCurrency(l.amount, l.currency || settings.default_currency)}
                            </td>
                            <td className="py-3">
                              <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold dark:bg-slate-800">
                                {l.status}
                              </span>
                            </td>
                            <td className="py-3">
                              {l.status === 'SCHEDULED' || l.status === 'OVERDUE' ? (
                                <div className="flex items-center gap-2">
                                  <input
                                    type="text"
                                    placeholder="Wire / UPI Ref"
                                    value={paymentRefs[l.ledgerId] || ''}
                                    onChange={(e) => setPaymentRefs({ ...paymentRefs, [l.ledgerId]: e.target.value })}
                                    className="w-36 rounded border border-slate-300 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => handleSubmitPaymentRef(l.ledgerId)}
                                    className="rounded bg-brand-700 px-2.5 py-1 font-semibold text-white"
                                  >
                                    Submit
                                  </button>
                                </div>
                              ) : (
                                <span className="text-slate-500">{l.paymentRef || '—'}</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Verified Partner Review Submission */}
              {deals.length > 0 && (
                <form
                  onSubmit={handleSubmitReview}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                >
                  <h2 className="flex items-center gap-2 font-display text-lg font-bold">
                    <Star className="h-5 w-5 text-amber-500" /> Submit Verified Partner Review
                  </h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-3">
                    <select
                      required
                      value={reviewForm.ProjectID}
                      onChange={(e) => setReviewForm({ ...reviewForm, ProjectID: e.target.value })}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">Select Project</option>
                      {deals.map((d) => (
                        <option key={d.dealId} value={d.ProjectID}>
                          {projectNameById(d.ProjectID)}
                        </option>
                      ))}
                    </select>
                    <select
                      value={reviewForm.rating}
                      onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      {[5, 4, 3, 2, 1].map((r) => (
                        <option key={r} value={r}>{r} Stars</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Headline"
                      value={reviewForm.headline}
                      onChange={(e) => setReviewForm({ ...reviewForm, headline: e.target.value })}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <textarea
                    rows={2}
                    required
                    placeholder="Share your authentic partner onboarding and operating experience..."
                    value={reviewForm.comment}
                    onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                    className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="mt-3 rounded-lg bg-brand-700 px-4 py-2 text-xs font-semibold text-white"
                  >
                    Submit Review
                  </button>
                </form>
              )}
            </div>
          )}

          {/* NDAs & DATA ROOMS */}
          {activeTab === 'documents' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="space-y-6 lg:col-span-7">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold">Unlocked Google Drive Data Rooms</h2>
                  {dataRooms.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                      No Data Rooms unlocked yet. Submit an NDA to request gated access.
                    </p>
                  ) : (
                    <div className="mt-4 space-y-3">
                      {dataRooms.map((dr) => (
                        <div
                          key={dr.grantId}
                          className="flex items-center justify-between rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 dark:border-emerald-900 dark:bg-emerald-950/30"
                        >
                          <div>
                            <div className="font-bold">{projectNameById(dr.ProjectID)}</div>
                            <div className="text-xs text-slate-500">Granted: {String(dr.grantedAt).substring(0, 10)}</div>
                          </div>
                          <a
                            href={dr.driveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
                          >
                            Open Drive <ExternalLink className="h-3.5 w-3.5" />
                          </a>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="font-display text-lg font-bold">My Digital NDAs</h2>
                  {ndas.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">No NDAs signed yet.</p>
                  ) : (
                    <div className="mt-4 space-y-2">
                      {ndas.map((n) => (
                        <div
                          key={n.ndaId}
                          className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-xs dark:border-slate-800"
                        >
                          <div>
                            <span className="font-bold">{projectNameById(n.ProjectID)}</span>{' '}
                            <span className="text-slate-500">({n.ndaVersion})</span>
                          </div>
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-semibold dark:bg-slate-800">
                            {n.approvalStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <form
                onSubmit={handleSubmitNda}
                className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-display text-lg font-bold">Request New Data Room NDA</h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold">Select Project *</label>
                    <select
                      required
                      value={ndaForm.ProjectID}
                      onChange={(e) => setNdaForm({ ...ndaForm, ProjectID: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">Choose a project...</option>
                      {projects.map((p) => (
                        <option key={p.ProjectID} value={p.ProjectID}>{p.ProjectName}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold">Company / Entity</label>
                    <input
                      type="text"
                      value={ndaForm.companyName}
                      onChange={(e) => setNdaForm({ ...ndaForm, companyName: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <label className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      required
                      checked={ndaForm.acceptedTerms}
                      onChange={(e) => setNdaForm({ ...ndaForm, acceptedTerms: e.target.checked })}
                      className="mt-0.5 accent-brand-700"
                    />
                    <span>
                      I agree to keep all technical documentation and commercial Data Room files strictly confidential.
                    </span>
                  </label>
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    Submit Digital NDA
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* SUPPORT DESK */}
          {activeTab === 'support' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleCreateTicket}
                className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-5 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-display text-lg font-bold">Open Support Ticket</h2>
                <div className="mt-4 space-y-3">
                  <input
                    type="text"
                    required
                    placeholder="Subject *"
                    value={ticketForm.subject}
                    onChange={(e) => setTicketForm({ ...ticketForm, subject: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <select
                      value={ticketForm.category}
                      onChange={(e) => setTicketForm({ ...ticketForm, category: e.target.value })}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="DEPLOYMENT">Deployment</option>
                      <option value="BUG">Bug Report</option>
                      <option value="ENHANCEMENT">Enhancement</option>
                      <option value="BILLING">Billing</option>
                      <option value="GENERAL">General</option>
                    </select>
                    <select
                      value={ticketForm.priority}
                      onChange={(e) => setTicketForm({ ...ticketForm, priority: e.target.value })}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="LOW">Low</option>
                      <option value="NORMAL">Normal</option>
                      <option value="HIGH">High</option>
                    </select>
                  </div>
                  {deals.length > 0 && (
                    <select
                      value={ticketForm.dealId}
                      onChange={(e) => setTicketForm({ ...ticketForm, dealId: e.target.value })}
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    >
                      <option value="">General (Not linked to specific deal)</option>
                      {deals.map((d) => (
                        <option key={d.dealId} value={d.dealId}>{d.dealId} — {projectNameById(d.ProjectID)}</option>
                      ))}
                    </select>
                  )}
                  <textarea
                    rows={4}
                    required
                    placeholder="Describe your request or issue..."
                    value={ticketForm.description}
                    onChange={(e) => setTicketForm({ ...ticketForm, description: e.target.value })}
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                  />
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-700 px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    <Send className="h-4 w-4" /> Submit Ticket
                  </button>
                </div>
              </form>

              <div className="space-y-3 lg:col-span-7">
                {tickets.length === 0 ? (
                  <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
                    No support tickets submitted yet.
                  </div>
                ) : (
                  tickets.map((t) => (
                    <div
                      key={t.ticketId}
                      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-500">
                          {t.ticketId} • {t.category} • {t.priority}
                        </span>
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-brand-700 dark:bg-indigo-950 dark:text-indigo-300">
                          {t.status}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold">{t.subject}</h3>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">{t.description}</p>
                      {t.adminNotes && (
                        <div className="mt-3 rounded-lg bg-slate-50 p-3 text-xs dark:bg-slate-800">
                          <span className="font-bold">Engineering Response: </span>
                          {t.adminNotes}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* NOTIFICATIONS */}
          {activeTab === 'notifications' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-lg font-bold">Notifications</h2>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={handleMarkAllRead}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold dark:border-slate-700"
                  >
                    <Check className="h-3.5 w-3.5" /> Mark All Read
                  </button>
                )}
              </div>
              <div className="mt-4 space-y-2">
                {notifications.length === 0 ? (
                  <p className="text-sm text-slate-500">You are all caught up.</p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.notifId}
                      onClick={() => handleMarkOneRead(n)}
                      className={`cursor-pointer rounded-xl border p-4 text-xs transition ${
                        n.isRead
                          ? 'border-slate-100 bg-white dark:border-slate-800 dark:bg-slate-900'
                          : 'border-indigo-200 bg-indigo-50/50 dark:border-indigo-900 dark:bg-indigo-950/30'
                      }`}
                    >
                      <div className="flex justify-between font-bold">
                        <span>{n.title}</span>
                        <span className="text-slate-400">{String(n.createdAt).substring(0, 10)}</span>
                      </div>
                      <p className="mt-1 text-slate-600 dark:text-slate-300">{n.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* PROFILE & REFERRALS */}
          {activeTab === 'profile' && (
            <div className="grid gap-8 lg:grid-cols-12">
              <form
                onSubmit={handleProfileSave}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="font-display text-lg font-bold">Account Profile &amp; Preferences</h2>
                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold">Full Name</label>
                    <input
                      type="text"
                      required
                      value={profileForm.fullName}
                      onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                    />
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label className="block text-xs font-semibold">Company</label>
                      <input
                        type="text"
                        value={profileForm.company}
                        onChange={(e) => setProfileForm({ ...profileForm, company: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold">Phone</label>
                      <input
                        type="text"
                        value={profileForm.phone}
                        onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                        className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                    <input
                      type="checkbox"
                      checked={profileForm.emailOptOut}
                      onChange={(e) => setProfileForm({ ...profileForm, emailOptOut: e.target.checked })}
                      className="accent-brand-700"
                    />
                    Opt out of automated marketing follow-up &amp; campaign emails
                  </label>
                  <div className="border-t border-slate-100 pt-3 dark:border-slate-800">
                    <div className="text-xs font-bold text-slate-500">Change Password (Optional)</div>
                    <div className="mt-2 grid gap-3 sm:grid-cols-2">
                      <input
                        type="password"
                        placeholder="Current password"
                        value={profileForm.currentPassword}
                        onChange={(e) => setProfileForm({ ...profileForm, currentPassword: e.target.value })}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      />
                      <input
                        type="password"
                        placeholder="New password (8+ chars)"
                        value={profileForm.newPassword}
                        onChange={(e) => setProfileForm({ ...profileForm, newPassword: e.target.value })}
                        className="rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-800"
                  >
                    Save Changes
                  </button>
                </div>
              </form>

              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-soft lg:col-span-6 dark:border-slate-800 dark:bg-slate-900">
                <h2 className="font-display text-lg font-bold">Partner Referral Program</h2>
                <p className="mt-1 text-xs text-slate-500">
                  Share your unique partner referral link with entrepreneurs, agencies, or investors.
                </p>
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                  <input
                    type="text"
                    readOnly
                    value={referralShareUrl}
                    className="w-full bg-transparent text-xs font-mono"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard.writeText(referralShareUrl);
                      notify('success', 'Referral link copied!');
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-semibold text-white"
                  >
                    <Copy className="h-3.5 w-3.5" /> Copy
                  </button>
                </div>

                <div className="mt-6">
                  <h3 className="text-xs font-bold uppercase text-slate-500">
                    Tracked Referrals ({referrals.length})
                  </h3>
                  {referrals.length === 0 ? (
                    <p className="mt-2 text-xs text-slate-500">No referred signups recorded yet.</p>
                  ) : (
                    <div className="mt-3 space-y-2">
                      {referrals.map((r) => (
                        <div
                          key={r.referralId}
                          className="flex items-center justify-between rounded-lg border border-slate-100 px-3 py-2 text-xs dark:border-slate-800"
                        >
                          <span>{r.referredEmail}</span>
                          <span className="font-semibold">
                            {r.status} • Reward: {r.rewardStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};
