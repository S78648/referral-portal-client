import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Briefcase, Clock, DollarSign, TrendingUp, UserCheck, Users } from 'lucide-react';
import { dashboardApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { Badge, formatStatus, statusTone } from '../components/ui/Badge';
import { Card, KpiCard } from '../components/ui/Card';
import {
  DEMO_CANDIDATES,
  DEMO_DAILY_APPLICATIONS,
  DEMO_FUNNEL,
  DEMO_OFFERS,
  DEMO_PAYOUT_SUMMARY,
} from '../data/demoData';
import type { FunnelStage, PayoutSummaryCard } from '../types';

export function RecruiterDashboard() {
  const { user } = useAuth();
  const [funnel, setFunnel] = useState<FunnelStage[]>(DEMO_FUNNEL);
  const [payoutSummary, setPayoutSummary] = useState<PayoutSummaryCard[]>(DEMO_PAYOUT_SUMMARY);
  const [dailyApps, setDailyApps] = useState(DEMO_DAILY_APPLICATIONS);
  const [locationFilter, setLocationFilter] = useState('');

  useEffect(() => {
    if (!user || user.isDemo) return;
    dashboardApi
      .getFunnel(undefined, locationFilter || undefined)
      .then((res) => res?.funnel?.length && setFunnel(res.funnel))
      .catch(() => {});
    dashboardApi
      .getPayoutSummary(locationFilter || undefined)
      .then((res) => res?.length && setPayoutSummary(res))
      .catch(() => {});
    dashboardApi
      .getOverviewStats(undefined, locationFilter || undefined)
      .then((res) => {
        if (!res?.length) return;
        setDailyApps(
          res.map((p) => ({
            date: String(p.date || ''),
            applied: Number(p.totalApplied ?? p.applied ?? 0),
          })),
        );
      })
      .catch(() => {});
  }, [user, locationFilter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Recruiter &amp; Admin Dashboard
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Pipeline conversion, daily applications, and program payout commitments.
          </p>
        </div>
        <select
          value={locationFilter}
          onChange={(e) => setLocationFilter(e.target.value)}
          className="px-3 py-2 rounded border border-surface-border bg-surface text-xs font-medium text-ink"
        >
          <option value="">All Locations</option>
          <option value="Manila, Philippines">Manila, Philippines</option>
          <option value="Bengaluru, India">Bengaluru, India</option>
          <option value="Kuala Lumpur, Malaysia">Kuala Lumpur, Malaysia</option>
          <option value="US Remote">US Remote</option>
        </select>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <KpiCard label="Total Referrals" value={905} icon={<Users className="w-5 h-5" />} tone="blue" delta="+12.4%" subtext="vs last month" />
        <KpiCard label="Total Applied" value={451} icon={<Briefcase className="w-5 h-5" />} tone="teal" delta="49.8%" subtext="conversion" />
        <KpiCard label="Total Hired" value={321} icon={<UserCheck className="w-5 h-5" />} tone="emerald" delta="35.5%" subtext="hire rate" />
        <KpiCard label="Total Referral Payout" value="$208.4K" icon={<DollarSign className="w-5 h-5" />} tone="blue" />
        <KpiCard label="Pending Payout" value="$52.7K" icon={<Clock className="w-5 h-5" />} tone="amber" />
      </div>

      {/* Conversion Funnel + Daily Apps */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-7">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-headline text-[19px] font-semibold text-ink">Conversion Funnel</h2>
              <p className="text-xs text-ink-muted">11-stage referral hiring progression</p>
            </div>
            <Badge tone="blue">
              <TrendingUp className="w-3 h-3" /> 35% end-to-end
            </Badge>
          </div>
          <div className="h-[360px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnel} layout="vertical" margin={{ left: 20, right: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="stage" width={155} tick={{ fontSize: 11.5, fill: '#334155' }} axisLine={false} tickLine={false} />
                <Tooltip
                  formatter={(v: number, _name, item) => [`${v} candidates (${item.payload.percentage}%)`, 'Count']}
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {funnel.map((entry, idx) => (
                    <Cell key={entry.stage} fill={idx < 2 ? '#2563EB' : idx < 7 ? '#3B82F6' : '#059669'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="lg:col-span-5 flex flex-col">
          <div className="mb-4">
            <h2 className="font-headline text-[19px] font-semibold text-ink">Daily Applications</h2>
            <p className="text-xs text-ink-muted">Referred candidates completing applications</p>
          </div>
          <div className="h-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyApps}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                <Bar dataKey="applied" name="Applications" fill="#2563EB" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Payout summary cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-auto pt-4 border-t border-surface-border">
            {payoutSummary.map((card) => (
              <div key={card.type} className="p-3.5 rounded bg-canvas border border-surface-border">
                <Badge tone={card.type === 'SPOT_ON' ? 'teal' : 'blue'}>{formatStatus(card.type)}</Badge>
                <p className="font-headline text-[22px] font-bold text-ink tabular-nums mt-2">
                  ${card.totalReferralAmount.toLocaleString()}
                </p>
                <p className="text-[11px] text-ink-muted mt-0.5 tabular-nums">
                  {card.hiredCandidates} hired / {card.typeCandidates} referrals
                </p>
                <p className="text-[11px] font-semibold text-amber-main tabular-nums mt-1">
                  Pending: ${card.pendingAmount.toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Bottom split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-6">
          <h2 className="font-headline text-[19px] font-semibold text-ink mb-3">Active Regional Offers</h2>
          <div className="space-y-2.5">
            {DEMO_OFFERS.slice(0, 4).map((o) => (
              <div
                key={o.offerId}
                className="flex items-center justify-between gap-3 p-3 rounded border border-surface-border hover:bg-canvas"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{o.position}</p>
                  <p className="text-xs text-ink-subtle font-mono">{o.reqId} · {o.country}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-bold text-ink tabular-nums">
                    {o.incentiveType === 'MERCHANDISE' ? o.merchandiseName : `$${o.amount}`}
                  </p>
                  <p className="text-[11px] text-ink-subtle tabular-nums">{o.totalReferrals} referrals</p>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="lg:col-span-6">
          <h2 className="font-headline text-[19px] font-semibold text-ink mb-3">Recent Referrals Feed</h2>
          <div className="space-y-2.5">
            {DEMO_CANDIDATES.slice(0, 4).map((c) => (
              <div
                key={c.id}
                className="flex items-center justify-between gap-3 p-3 rounded border border-surface-border hover:bg-canvas"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-ink truncate">{c.name}</p>
                  <p className="text-xs text-ink-muted truncate">
                    Referred by <strong className="text-ink">{c.referrerName}</strong> · {c.position}
                  </p>
                </div>
                <Badge tone={statusTone(c.status)} dot>{formatStatus(c.status)}</Badge>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
