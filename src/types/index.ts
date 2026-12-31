export type UserRole = 'EMPLOYEE' | 'RECRUITER' | 'ADMIN';

export type OfferType = 'NORMAL' | 'PROMOTIONAL';
export type OfferSubType = 'SPOT_ON' | 'MILESTONE' | 'NONE';
export type CandidateStatus =
  | 'REFERRED'
  | 'APPLIED'
  | 'PENDING'
  | 'ON_PROCESS'
  | 'PASSED'
  | 'COMPLETED'
  | 'CREDITED'
  | 'REJECTED'
  | 'CANCELLED';

export interface AuthUser {
  id: number;
  userId: number;
  name: string;
  email: string;
  role: UserRole;
  status: string;
  country?: string;
  token: string;
  isDemo?: boolean;
}

export interface PagedResponse<T> {
  content: T[];
  page: number;
  totalPages: number;
  totalElements: number;
  sortBy?: string;
  sortDirection?: string;
}

export interface MilestoneStage {
  stageOrder: number;
  stageName: string;
  amount: number;
  incentiveType?: 'CASH' | 'MERCHANDISE';
  merchandiseId?: number;
  eligibilityPeriod?: number;
  status?: 'PAID' | 'COMPLETED' | 'PENDING' | 'CANCELLED';
  payoutDate?: string | null;
}

export interface ReferralOffer {
  offerId: number;
  reqId: string;
  offerType: OfferType;
  subType: OfferSubType | string;
  incentiveType: 'CASH' | 'MERCHANDISE';
  merchandiseName?: string;
  position: string;
  location: string;
  country: string;
  jobMode: string;
  jobType: string;
  amount: number;
  description?: string;
  totalReferrals: number;
  startDate: string;
  endDate: string;
  jobPositions?: string;
  salaryMin?: number;
  salaryMax?: number;
  milestones?: MilestoneStage[];
}

export interface JobDetail {
  id: number;
  reqId: string;
  jobName: string;
  position: string;
  location: string;
  country: string;
  jobMode: string;
  jobType: string;
  jobPositions: string;
  salaryMin: number;
  salaryMax: number;
  description?: string;
  createdDate?: string;
}

export interface MerchandiseItem {
  id: number;
  name: string;
  category?: string;
  estimatedValue?: number;
}

export interface CandidateRecord {
  id: number;
  name: string;
  email: string;
  phoneNumber?: string;
  reqId: string;
  position: string;
  location: string;
  program: string;
  stage: string;
  status: CandidateStatus;
  referrerName: string;
  dateReferred: string;
  amount?: number;
  creditStatus?: string;
  payoutDate?: string | null;
  milestones?: MilestoneStage[];
}

export interface JourneyStage {
  stageName: string;
  completedDate: string | null;
  status: 'Completed' | 'On Process' | 'Pending';
}

export interface JourneyActivity {
  title: string;
  timestamp: string;
  status: string;
}

export interface ReferralStatPoint {
  date: string;
  completed: number;
  pending: number;
  rejected: number;
  total: number;
}

export interface PayoutStatPoint {
  date: string;
  overall: number;
  credited: number;
  pending: number;
  potential: number;
}

export interface FunnelStage {
  stage: string;
  count: number;
  percentage: number;
}

export interface PayoutSummaryCard {
  type: 'SPOT_ON' | 'MILESTONE';
  typeCandidates: number;
  typePercentage: number;
  hiredCandidates: number;
  hiredPercentage: number;
  totalReferralAmount: number;
  pendingAmount: number;
  totalPercentage: number;
}

export interface BalanceSummary {
  creditBalance: number;
  pendingBalance: number;
  totalRevenueBalance: number;
  lastTransaction: number;
}

export interface EmployeePayoutRow {
  employeeId: number;
  name: string;
  email: string;
  country: string;
  role: string;
  payout: number;
  pendingPayout: number;
  totalReferrals: number;
  totalHired: number;
  declined: number;
  pending: number;
  incentiveEarned: number;
  status: 'CREDITED' | 'PENDING' | 'PROCESSING';
  invoiceFile?: string;
}

export interface EmployeeRankingRow {
  rank: number;
  reqId?: string;
  employeeName: string;
  country: string;
  email: string;
  referralsMade: number;
  referralsHired: number;
  incentiveEarned: number;
}

export interface UserDirectoryRow {
  id: number;
  userId?: number;
  name: string;
  email: string;
  country: string;
  role: UserRole;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING';
  provider: 'OUTLOOK' | 'GOOGLE' | 'SSO';
  lastLogin: string;
}

export interface AuditLogRow {
  id: number;
  timestamp: string;
  userId: number | null;
  actorName?: string;
  userRole: string;
  action: string;
  entityType: string;
  entityId: string;
  beforeData: string | null;
  afterData: string | null;
  description: string;
  ipAddress: string;
  requestId: string;
}
