import React, { useEffect, useState } from 'react';
import { Link, useOutletContext } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowUpRight,
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Gift,
  MapPin,
  UserCheck,
  Users,
  XCircle,
} from 'lucide-react';
import { dashboardApi, payoutsApi, trackApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import type { LayoutOutletContext } from '../components/layout/AppLayout';
import { Badge, formatStatus, statusTone } from '../components/ui/Badge';
import { Card, KpiCard } from '../components/ui/Card';
import {
  DEMO_BALANCE,
  DEMO_CANDIDATES,
  DEMO_OFFERS,
  DEMO_PAYOUT_STATS,
  DEMO_REFERRAL_STATS,
} from '../data/demoData';
import type { BalanceSummary, CandidateRecord, PayoutStatPoint, ReferralOffer, ReferralStatPoint } from '../types';

export function EmployeeDashboard() {
  const { user } = useAuth();
  const { globalSearch, country, openReferModal } = useOutletContext<LayoutOutletContext>();
  const [balance, setBalance] = useState<BalanceSummary>(DEMO_BALANCE);
  const [referralStats, setReferralStats] = useState<ReferralStatPoint[]>(DEMO_REFERRAL_STATS);
  const [payoutStats, setPayoutStats] = useState<PayoutStatPoint[]>(DEMO_PAYOUT_STATS);
  const [offers, setOffers] = useState<ReferralOffer[]>(DEMO_OFFERS);
  const [latest, setLatest] = useState<CandidateRecord[]>(DEMO_CANDIDATES);
  const [counts, setCounts] = useState({ total: 24, pending: 8, completed: 14, rejected: 2 });

  useEffect(() => {
    if (!user || user.isDemo) return;
    const empId = user.userId || user.id;
    payoutsApi.balance(empId).then(setBalance).catch(() => {});
    trackApi
      .count(empId)
      .then((map) => {
        if (!map) return;
        const total = map.total ?? map.TOTAL ?? Object.values(map).reduce((a, b) => a + b, 0);
        setCounts({
          total,
          pending: map.PENDING ?? map.pending ?? 0,
          completed: map.COMPLETED ?? map.completed ?? 0,
          rejected: map.REJECTED ?? map.rejected ?? 0,
        });
      })
      .catch(() => {});
    dashboardApi.getReferralStats(empId).then((d) => d?.length && setReferralStats(d)).catch(() => {});
    dashboardApi.getPayoutStats(empId).then((d) => d?.length && setPayoutStats(d)).catch(() => {});
    dashboardApi
      .getOffers(empId, { role: 'employee', dashboard: true })
      .then((d) => d?.content?.length && setOffers(d.content))
      .catch(() => {});
    dashboardApi
      .getLatestReferrals(empId, 5)
      .then((d) => d?.content?.length && setLatest(d.content))
      .catch(() => {});
  }, [user]);

  const filteredOffers = offers.filter((o) => {
    const matchesCountry = !country || o.country.toLowerCase() === country.toLowerCase();
    const matchesSearch =
      !globalSearch ||
      o.position.toLowerCase().includes(globalSearch.toLowerCase()) ||
      o.reqId.toLowerCase().includes(globalSearch.toLowerCase());
    return matchesCountry && matchesSearch;
  });

  const filteredLatest = latest.filter((c) => {
    if (!globalSearch) return true;
    const q = globalSearch.toLowerCase();
    return (
      c.name.toLowerCase().includes(q) ||
      c.position.toLowerCase().includes(q) ||
      c.reqId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Employee Dashboard
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Welcome back, {user?.name?.split(' ')[0] || 'there'}. Track your referrals, active bonuses, and payout progress.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openReferModal()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded bg-brand hover:bg-brand-hover text-white text-sm font-semibold self-start sm:self-auto"
        >
          Refer Candidate
          <ArrowUpRight className="w-4 h-4" />
        </button>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7 gap-4">
        <KpiCard label="Total Referrals" value={counts.total} icon={<Users className="w-5 h-5" />} tone="blue" />
        <KpiCard label="Pending" value={counts.pending} icon={<Clock className="w-5 h-5" />} tone="amber" />
        <KpiCard
          label="Hired / Completed"
          value={counts.completed}
          icon={<UserCheck className="w-5 h-5" />}
          tone="emerald"
          delta={counts.total > 0 ? `${Math.round((counts.completed * 100) / counts.total)}%` : undefined}
        />
        <KpiCard label="Rejected" value={counts.rejected} icon={<XCircle className="w-5 h-5" />} tone="rose" />
        <KpiCard label="Current Balance" value={`$${Number(balance.creditBalance ?? 0).toLocaleString()}`} icon={<CheckCircle2 className="w-5 h-5" />} tone="emerald" />
        <KpiCard label="Pending Balance" value={`$${Number(balance.pendingBalance ?? 0).toLocaleString()}`} icon={<Clock className="w-5 h-5" />} tone="amber" />
        <KpiCard label="Total Earned" value={`$${Number(balance.totalRevenueBalance ?? 0).toLocaleString()}`} icon={<DollarSign className="w-5 h-5" />} tone="teal" />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-headline text-[19px] font-semibold text-ink">Referrals Over Time</h2>
              <p className="text-xs text-ink-muted">Monthly completed, pending, and rejected referrals</p>
            </div>
            <Badge tone="slate">Last 6 months</Badge>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={referralStats}>
                <defs>
                  <linearGradient id="completedFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#059669" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#059669" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="totalFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.18} />
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" dataKey="total" name="Total" stroke="#2563EB" fill="url(#totalFill)" strokeWidth={2} />
                <Area type="monotone" dataKey="completed" name="Completed" stroke="#059669" fill="url(#completedFill)" strokeWidth={2} />
                <Area type="monotone" dataKey="pending" name="Pending" stroke="#B45309" fill="none" strokeWidth={2} strokeDasharray="4 4" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-headline text-[19px] font-semibold text-ink">Earnings Over Time</h2>
              <p className="text-xs text-ink-muted">Credited, pending, and potential referral payouts</p>
            </div>
            <Badge tone="emerald">USD ($)</Badge>
          </div>
          <div className="h-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={payoutStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar dataKey="credited" name="Credited" stackId="a" fill="#059669" radius={[0, 0, 0, 0]} />
                <Bar dataKey="pending" name="Pending" stackId="a" fill="#F59E0B" />
                <Bar dataKey="potential" name="Potential" stackId="a" fill="#93C5FD" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Active Referral Offers Strip */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-headline text-[20px] font-semibold text-ink">Active Referral Offers</h2>
            <p className="text-xs text-ink-muted">Bonus programs open for immediate candidate referral</p>
          </div>
          <Link to="/jobs-offers" className="text-xs font-semibold text-brand hover:underline">
            View all offers →
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOffers.slice(0, 3).map((offer) => (
            <Card key={offer.offerId} className="flex flex-col justify-between gap-4 hover:border-brand/50 transition-colors">
              <div>
                <div className="flex flex-wrap items-center gap-1.5 mb-3">
                  <Badge tone={offer.offerType === 'PROMOTIONAL' ? 'blue' : 'slate'}>
                    {formatStatus(offer.offerType)}
                  </Badge>
                  <Badge tone={offer.subType === 'MILESTONE' ? 'teal' : 'emerald'}>
                    {formatStatus(String(offer.subType))}
                  </Badge>
                  {offer.incentiveType === 'MERCHANDISE' && (
                    <Badge tone="amber">
                      <Gift className="w-3 h-3" /> Merchandise
                    </Badge>
                  )}
                </div>
                <h3 className="font-headline text-[19px] font-semibold text-ink leading-snug">
                  {offer.position}
                </h3>
                <p className="font-mono text-xs text-ink-subtle mt-0.5">{offer.reqId}</p>

                <div className="flex flex-wrap items-center gap-3 mt-3 text-xs text-ink-muted">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {offer.location}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-surface-low text-ink font-medium">
                    {offer.jobMode}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-surface-border flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-medium text-ink-subtle">Referral Bonus</p>
                  <p className="font-headline text-[22px] font-bold text-ink tabular-nums leading-tight">
                    {offer.incentiveType === 'MERCHANDISE'
                      ? offer.merchandiseName
                      : `$${offer.amount.toLocaleString()}`}
                  </p>
                  <p className="inline-flex items-center gap-1 text-[11px] text-ink-subtle mt-0.5">
                    <Calendar className="w-3 h-3" /> Ends {offer.endDate}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => openReferModal(offer.reqId)}
                  className="px-3.5 py-2 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold shrink-0"
                >
                  Refer Candidate
                </button>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Latest Referrals Table */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-surface-border flex items-center justify-between">
          <div>
            <h2 className="font-headline text-[19px] font-semibold text-ink">Latest Referrals</h2>
            <p className="text-xs text-ink-muted">Recent candidates you referred and their live stage</p>
          </div>
          <Link to="/candidates" className="text-xs font-semibold text-brand hover:underline">
            Open tracker →
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-low text-ink-muted text-xs">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Candidate</th>
                <th className="text-left font-semibold px-5 py-3">Position</th>
                <th className="text-left font-semibold px-5 py-3">Req ID</th>
                <th className="text-left font-semibold px-5 py-3">Stage</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-right font-semibold px-5 py-3">Journey</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filteredLatest.slice(0, 5).map((c) => (
                <tr key={c.id} className="hover:bg-canvas transition-colors">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-subtle">{c.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-ink">{c.position}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-ink-muted">{c.reqId}</td>
                  <td className="px-5 py-3.5 text-ink-muted">{c.stage}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={statusTone(c.status)} dot>
                      {formatStatus(c.status)}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right">
                    <Link
                      to={`/candidates?selected=${c.id}`}
                      className="text-xs font-semibold text-brand hover:underline"
                    >
                      View Journey
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
