import { apiRequest, buildQuery } from './client';
import type {
  AuthUser,
  AuditLogRow,
  BalanceSummary,
  CandidateRecord,
  EmployeePayoutRow,
  EmployeeRankingRow,
  FunnelStage,
  JobDetail,
  JourneyActivity,
  JourneyStage,
  MerchandiseItem,
  PagedResponse,
  PayoutStatPoint,
  PayoutSummaryCard,
  ReferralOffer,
  ReferralStatPoint,
  UserDirectoryRow,
} from '../types';

export interface ReferCandidateResponse {
  candidateId: number;
  reqId: string;
  trackingCode: string;
  referralLink: string;
  message: string;
}

export interface AuditSummaryResponse {
  totalLogs: number;
  topActions?: Array<{ action: string; count: number }>;
}

export const authApi = {
  ssoLogin: (email: string) =>
    apiRequest<Omit<AuthUser, 'isDemo'>>('/api/auth/sso-login', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),
};

export const dashboardApi = {
  getOffers: (
    id: number,
    params: {
      role?: string;
      dashboard?: boolean;
      page?: number;
      size?: number;
      offerType?: string;
      location?: string;
      position?: string;
      program?: string;
      search?: string;
    } = {},
  ) => apiRequest<PagedResponse<ReferralOffer>>(`/api/dashboard/offers/v2/${id}${buildQuery(params)}`),

  getLatestReferrals: (referrerId: number, size = 5) =>
    apiRequest<{ content: CandidateRecord[] }>(`/api/dashboard/latest/${referrerId}?size=${size}`),

  getRecentReferrals: (page = 0, size = 5) =>
    apiRequest<Record<string, unknown>[]>(`/api/dashboard/recentReferrals?page=${page}&size=${size}`),

  getReferralStats: (employeeId: number, startDate?: string, endDate?: string) =>
    apiRequest<ReferralStatPoint[]>(
      `/api/dashboard/stats/referrals/${employeeId}${buildQuery({ startDate, endDate })}`,
    ),

  getPayoutStats: (employeeId: number, startDate?: string, endDate?: string) =>
    apiRequest<PayoutStatPoint[]>(
      `/api/dashboard/stats/payouts/${employeeId}${buildQuery({ startDate, endDate })}`,
    ),

  getPayoutSummary: (location?: string, startDate?: string, endDate?: string) =>
    apiRequest<PayoutSummaryCard[]>(
      `/api/dashboard/stats/payoutSummary${buildQuery({ location, startDate, endDate })}`,
    ),

  getOverviewStats: (reqId?: string, location?: string, startDate?: string, endDate?: string) =>
    apiRequest<{ date?: string; totalApplied?: number; applied?: number }[]>(
      `/api/dashboard/stats/overview${buildQuery({ reqId, location, startDate, endDate })}`,
    ),

  getFunnel: (reqId?: string, location?: string) =>
    apiRequest<{ funnel: FunnelStage[] }>(`/api/dashboard/stats/funnel${buildQuery({ reqId, location })}`),
};

export const jobsApi = {
  list: (params: { page?: number; size?: number; reqId?: string; search?: string; location?: string } = {}) =>
    apiRequest<PagedResponse<JobDetail>>(`/jobs${buildQuery(params)}`),
  description: (reqId: string) => apiRequest<string>(`/jobs/description/${encodeURIComponent(reqId)}`),
  create: (payload: Omit<JobDetail, 'id' | 'createdDate'>) =>
    apiRequest<JobDetail>('/jobs', { method: 'POST', body: JSON.stringify(payload) }),
  locations: () => apiRequest<string[]>('/jobs/filter/locations'),
  positions: () => apiRequest<string[]>('/jobs/filter/positions'),
  stages: () => apiRequest<string[]>('/jobs/filter/stages'),
};

export const offersApi = {
  create: (payload: Record<string, unknown>) =>
    apiRequest<unknown>('/offers', { method: 'POST', body: JSON.stringify(payload) }),
  updateEndDate: (offerId: number, endDate: string) =>
    apiRequest<Record<string, unknown>>(`/offers/${offerId}${buildQuery({ endDate })}`, { method: 'PUT' }),
  listMerchandise: () => apiRequest<MerchandiseItem[]>('/offers/merchandise'),
  addMerchandise: (name: string) =>
    apiRequest<MerchandiseItem>(`/offers/merchandise${buildQuery({ name })}`, { method: 'POST' }),
};

export const candidatesApi = {
  refer: (payload: {
    name: string;
    email: string;
    phone: string;
    referralOfferId: number;
    referrerId: number;
    location?: string;
  }) => apiRequest<ReferCandidateResponse>('/candidates/refer', { method: 'POST', body: JSON.stringify(payload) }),

  tracker: (params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<PagedResponse<CandidateRecord>>(`/candidates/tracker${buildQuery(params)}`),

  journey: (candidateId: number) =>
    apiRequest<{ overview: JourneyStage[]; activities: JourneyActivity[] }>(`/candidates/journey/${candidateId}`),

  updateStatus: (params: {
    reqId: string;
    candidateId: number;
    currentMilestoneStage?: string;
    candidateStatus: string;
    creditDate?: string;
  }) => apiRequest<string>(`/candidates/update/status${buildQuery(params)}`, { method: 'POST' }),
};

export const trackApi = {
  count: (employeeId: number) => apiRequest<Record<string, number>>(`/track/count/${employeeId}`),
};

export const payoutsApi = {
  balance: (employeeId: number) => apiRequest<BalanceSummary>(`/payouts/balance/${employeeId}`),
  candidates: (employeeId: number, params: Record<string, string | number | boolean | undefined> = {}) =>
    apiRequest<PagedResponse<CandidateRecord>>(`/payouts/candidates/${employeeId}${buildQuery(params)}`),
  details: (candidateId: number) => apiRequest<Record<string, unknown>>(`/payouts/details/${candidateId}`),
  history: (candidateId: number) => apiRequest<Record<string, unknown>[]>(`/payouts/history/${candidateId}`),
  audit: () => apiRequest<Record<string, unknown>[]>('/payouts/audit'),
};

export const usersApi = {
  list: (params: { page?: number; size?: number; search?: string; status?: string } = {}) =>
    apiRequest<PagedResponse<UserDirectoryRow>>(`/users/list${buildQuery(params)}`),
  create: (params: { name: string; email: string; role: string; country: string }) =>
    apiRequest<unknown>(`/users${buildQuery(params)}`, { method: 'POST' }),
  ranking: (params: { reqId?: string; country?: string; search?: string; page?: number; size?: number } = {}) =>
    apiRequest<{ topThree: EmployeeRankingRow[]; rankings: PagedResponse<EmployeeRankingRow> }>(
      `/users/employee/ranking${buildQuery(params)}`,
    ),
  employeePayout: (params: { payoutStatus?: string; page?: number; pageSize?: number } = {}) =>
    apiRequest<PagedResponse<EmployeePayoutRow>>(`/users/employee/payout${buildQuery(params)}`),
};

export const auditApi = {
  list: (params: { userId?: number; action?: string; page?: number; size?: number } = {}) =>
    apiRequest<{ content: AuditLogRow[]; totalElements: number }>(`/audit${buildQuery(params)}`),
  summary: () => apiRequest<AuditSummaryResponse>('/audit/dashboard/summary'),
};
