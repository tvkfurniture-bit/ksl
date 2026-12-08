export type UserRole = 'PROSPECT' | 'PARTNER' | 'MANAGER' | 'ADMIN';
export type UserStatus = 'ACTIVE' | 'SUSPENDED' | 'PENDING';

export interface ApiError {
  code: string;
  message: string;
}

export interface ApiEnvelope<T> {
  ok: boolean;
  data: T | null;
  meta: {
    timestamp: string;
    requestId: string;
  };
  error: ApiError | null;
}

export interface UserProfile {
  userId: string;
  email: string;
  fullName: string;
  company: string;
  phone: string;
  role: UserRole;
  status: UserStatus;
  referralCode: string;
  referredBy: string;
  emailOptOut: boolean;
  createdAt: string;
  lastLoginAt: string;
}

export interface ProjectSpecItem {
  label: string;
  value: string;
}

export interface ProjectFaqItem {
  question: string;
  answer: string;
}

export interface ProjectExtension {
  hasDataRoom: boolean;
  DataRoomFolderId?: string;
  TeaserDocURL: string;
  Currency: string;
  NumericAcquisitionPrice: number;
  NumericMonthlyRetainer: number;
  Specs: ProjectSpecItem[] | string[];
  FAQs: ProjectFaqItem[];
  RelatedProjectIDs: string[];
}

/**
 * Exact 31-column Projects record + parsed JSON helpers & extension.
 */
export interface ProjectRecord {
  ProjectID: string;
  ProjectName: string;
  Slug: string;
  Category: string;
  Tagline: string;
  ShortDescription: string;
  FullDescription: string;
  Problem: string;
  Solution: string;
  FeaturesJSON: string;
  Features: string[];
  TargetCustomers: string;
  BusinessModel: string;
  RevenueStreamsJSON: string;
  RevenueStreams: string[];
  DevelopmentStatus: string;
  ReadinessLabel: string;
  TechnologyStack: string;
  FounderContribution: string;
  PartnerContribution: string;
  PartnershipAvailability: string;
  ProfitShare: string;
  LaunchMilestonesJSON: string;
  LaunchMilestones: string[];
  RiskNotes: string;
  ImageURL: string;
  DemoURL: string;
  WebsiteURL: string;
  IsFeatured: boolean;
  IsPublic: boolean;
  DisplayOrder: number;
  LastUpdated: string;
  BuyURL: string;
  Price: string;
  extension: ProjectExtension;
}

export interface PublicSettings {
  brand_name?: string;
  brand_tagline?: string;
  support_email?: string;
  whatsapp_number?: string;
  default_currency?: string;
  social_linkedin?: string;
  social_twitter?: string;
  social_youtube?: string;
  social_github?: string;
  social_whatsapp_channel?: string;
  experiment_1_name?: string;
  experiment_1_target?: string;
  experiment_2_name?: string;
  experiment_2_target?: string;
  [key: string]: string | undefined;
}

export interface VerifiedReview {
  reviewId: string;
  ProjectID: string;
  userId: string;
  dealId: string;
  rating: number;
  headline: string;
  comment: string;
  isVerifiedPartner: boolean;
  isPublished: boolean;
  createdAt: string;
}

export interface EnquiryRecord {
  enquiryId: string;
  userId: string;
  ProjectID: string;
  fullName: string;
  email: string;
  phone: string;
  buyerType: string;
  modelInterest: string;
  budgetRange: string;
  message: string;
  referralCode: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  aiScore: number;
  aiSummary: string;
  status: string;
  calendarEventId: string;
  followUpStep: number;
  lastFollowUpAt: string;
  createdAt: string;
}

export interface NdaRecord {
  ndaId: string;
  userId: string;
  ProjectID: string;
  signerName: string;
  signerEmail: string;
  companyName: string;
  ndaVersion: string;
  acceptedTerms: boolean;
  signedAt: string;
  approvalStatus: 'PENDING' | 'APPROVED' | 'REJECTED';
  approvedBy: string;
  approvedAt: string;
}

export interface AccessGrantRecord {
  grantId: string;
  userId: string;
  ProjectID: string;
  driveFolderId: string;
  status: 'ACTIVE' | 'REVOKED' | 'FAILED';
  grantedBy: string;
  grantedAt: string;
  revokedAt: string;
}

export interface DataRoomLink {
  grantId: string;
  ProjectID: string;
  driveUrl: string;
  grantedAt: string;
}

export interface DealRecord {
  dealId: string;
  userId: string;
  ProjectID: string;
  enquiryId: string;
  modelType: 'ACQUISITION' | 'PARTNERSHIP' | 'REGIONAL' | 'RECURRING';
  territory: string;
  totalContractValue: number;
  upfrontAmount: number;
  recurringAmount: number;
  billingCycle: 'NONE' | 'MONTHLY' | 'QUARTERLY' | 'ANNUAL';
  royaltyPercent: number;
  status: string;
  partnerFolderUrl: string;
  approvedBy: string;
  approvedAt: string;
  createdAt: string;
}

export interface TaskRecord {
  taskId: string;
  dealId: string;
  assignedTo: 'PARTNER' | 'ADMIN';
  title: string;
  description: string;
  dueDate: string;
  status: 'TODO' | 'IN_PROGRESS' | 'DONE';
  completedAt: string;
}

export interface LedgerEntry {
  ledgerId: string;
  dealId: string;
  userId: string;
  entryCategory: 'REVENUE' | 'EXPENSE';
  entryType: string;
  expenseCategory: string;
  description: string;
  amount: number;
  currency: string;
  dueDate: string;
  status: 'SCHEDULED' | 'PENDING_VERIFICATION' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  paymentRef: string;
  verifiedBy: string;
  paidAt: string;
  lastReminderDate: string;
}

export interface FinancialSummary {
  grossRevenuePaid: number;
  pendingRevenue: number;
  overdueRevenue: number;
  totalExpenses: number;
  netProfit: number;
  activeMRR: number;
  activeARR: number;
  activeDealsCount: number;
}

export interface SupportTicket {
  ticketId: string;
  userId: string;
  dealId: string;
  subject: string;
  category: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH';
  description: string;
  status: string;
  adminNotes: string;
  createdAt: string;
  updatedAt: string;
}

export interface ReferralRecord {
  referralId: string;
  referrerUserId: string;
  referralCode: string;
  referredEmail: string;
  referredUserId: string;
  enquiryId: string;
  dealId: string;
  status: string;
  rewardStatus: string;
  createdAt: string;
}

export interface NotificationItem {
  notifId: string;
  userId: string;
  title: string;
  message: string;
  type: 'INFO' | 'ACTION_REQUIRED' | 'SUCCESS' | 'WARNING';
  link: string;
  isRead: boolean;
  createdAt: string;
}

export interface CampaignRecord {
  campaignId: string;
  name: string;
  channel: string;
  targetSegment: string;
  subject: string;
  bodyHtml: string;
  utmTag: string;
  sentCount: number;
  status: string;
  createdBy: string;
  sentAt: string;
}

export interface AiMatchRecommendation {
  ProjectID: string;
  ProjectName: string;
  Slug: string;
  Category: string;
  Price: string;
  ProfitShare: string;
  ReadinessLabel: string;
  matchScore: number;
  rationale: string;
  nextStep?: string;
}

export interface AiMatcherResponse {
  aiPowered: boolean;
  mode: string;
  summary: string;
  fromCache?: boolean;
  recommendations: AiMatchRecommendation[];
}

export interface AdminAnalyticsData {
  funnel: {
    totalProjects: number;
    publishedProjects: number;
    totalUsers: number;
    activePartners: number;
    totalEnquiries: number;
    totalNdas: number;
    approvedNdas: number;
    totalDeals: number;
    convertedEnquiries: number;
    enquiryToDealRatePercent: number;
  };
  breakdowns: {
    enquiriesByProject: Record<string, number>;
    enquiriesByModel: Record<string, number>;
    enquiriesByUtmSource: Record<string, number>;
  };
  support: {
    totalTickets: number;
    openTickets: number;
    highPriorityOpen: number;
  };
  growth: {
    totalReferrals: number;
    convertedReferrals: number;
    campaignsSent: number;
  };
  financials: FinancialSummary;
}

export interface AuditHealthData {
  auditLogs: Array<{
    logId: string;
    actorUserId: string;
    actorRole: string;
    action: string;
    targetEntity: string;
    targetId: string;
    details: string;
    timestamp: string;
  }>;
  errors: Array<{
    key: string;
    source?: string;
    message: string;
    timestamp?: string;
  }>;
  automationRuns: Array<{
    key: string;
    jobName?: string;
    status: string;
    lastRunAt?: string;
    summary?: Record<string, unknown>;
  }>;
  backups: Array<{
    id: string;
    name: string;
    url: string;
    sizeBytes: number;
    createdAt: string;
  }>;
  quotas: {
    remainingDailyEmailQuota: number;
    geminiConfigured: boolean;
  };
}
