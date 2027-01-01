import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, CheckCircle2, Clock, DollarSign, FileText, Wallet } from 'lucide-react';
import { payoutsApi, usersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { Badge, formatStatus, statusTone } from '../components/ui/Badge';
import { Card, KpiCard } from '../components/ui/Card';
import { DEMO_BALANCE, DEMO_CANDIDATES, DEMO_EMPLOYEE_PAYOUTS } from '../data/demoData';
import type { BalanceSummary, CandidateRecord, EmployeePayoutRow } from '../types';

export function PayoutsPage() {
  const { user } = useAuth();
  const [balance, setBalance] = useState<BalanceSummary>(DEMO_BALANCE);
  const [candidates, setCandidates] = useState<CandidateRecord[]>(DEMO_CANDIDATES);
  const [employeePayouts, setEmployeePayouts] = useState<EmployeePayoutRow[]>(DEMO_EMPLOYEE_PAYOUTS);
  const [expandedId, setExpandedId] = useState<number | null>(1);
  const [payoutFilter, setPayoutFilter] = useState('');

  useEffect(() => {
    if (!user || user.isDemo) return;
    const empId = user.userId || user.id;
    payoutsApi.balance(empId).then(setBalance).catch(() => {});
    payoutsApi
      .candidates(empId, { PayoutStatus: payoutFilter || undefined })
      .then((res) => res?.content?.length && setCandidates(res.content))
      .catch(() => {});
    if (user.role === 'RECRUITER' || user.role === 'ADMIN') {
      usersApi
        .employeePayout({ payoutStatus: payoutFilter || undefined })
        .then((res) => res?.content?.length && setEmployeePayouts(res.content))
        .catch(() => {});
    }
  }, [user, payoutFilter]);

  const filteredCandidates = candidates.filter((c) => {
    return !payoutFilter || (c.creditStatus || '').toUpperCase() === payoutFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Payouts &amp; Earnings
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Track credited bonuses, upcoming milestone disbursements, and payout audit invoices.
          </p>
        </div>
        <select
          value={payoutFilter}
          onChange={(e) => setPayoutFilter(e.target.value)}
          className="px-3 py-2 rounded border border-surface-border bg-surface text-xs font-medium text-ink"
        >
          <option value="">All Payout Statuses</option>
          <option value="CREDITED">Credited</option>
          <option value="PENDING">Pending</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Balance banner */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard label="Current Balance" value={`$${Number(balance.creditBalance ?? 0).toLocaleString()}.00`} icon={<Wallet className="w-5 h-5" />} tone="emerald" subtext="Credited to date" />
        <KpiCard label="Pending Balance" value={`$${Number(balance.pendingBalance ?? 0).toLocaleString()}.00`} icon={<Clock className="w-5 h-5" />} tone="amber" subtext="Awaiting milestone" />
        <KpiCard label="Total Balance" value={`$${Number(balance.totalRevenueBalance ?? 0).toLocaleString()}.00`} icon={<DollarSign className="w-5 h-5" />} tone="blue" subtext="Lifetime earnings" />
        <KpiCard label="Last Paid Amount" value={`$${Number(balance.lastTransaction ?? 0).toLocaleString()}.00`} icon={<CheckCircle2 className="w-5 h-5" />} tone="teal" subtext="Latest disbursement" />
      </div>

      {/* Payout Breakdown with expandable Milestone rows */}
      <Card padding={false}>
        <div className="px-5 py-4 border-b border-surface-border">
          <h2 className="font-headline text-[19px] font-semibold text-ink">
            Payout Breakdown (Spot-On &amp; Milestone)
          </h2>
          <p className="text-xs text-ink-muted">Expand milestone entries to view stage-by-stage release status</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-low text-ink-muted text-xs">
              <tr>
                <th className="w-10 px-4 py-3" />
                <th className="text-left font-semibold px-4 py-3">Candidate &amp; Req</th>
                <th className="text-left font-semibold px-4 py-3">Program</th>
                <th className="text-right font-semibold px-4 py-3">Total Reward</th>
                <th className="text-left font-semibold px-4 py-3">Status</th>
                <th className="text-right font-semibold px-4 py-3">Next / Paid Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filteredCandidates.map((c) => {
                const hasMilestones = Boolean(c.milestones?.length);
                const isOpen = expandedId === c.id && hasMilestones;
                return (
                  <React.Fragment key={c.id}>
                    <tr
                      onClick={() => hasMilestones && setExpandedId(isOpen ? null : c.id)}
                      className={`hover:bg-canvas transition-colors ${hasMilestones ? 'cursor-pointer' : ''}`}
                    >
                      <td className="px-4 py-3.5 text-ink-subtle">
                        {hasMilestones && (
                          isOpen ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />
                        )}
                      </td>
                      <td className="px-4 py-3.5">
                        <p className="font-semibold text-ink">{c.name}</p>
                        <p className="font-mono text-xs text-ink-subtle">{c.reqId} · {c.position}</p>
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={c.program === 'MILESTONE' ? 'blue' : 'teal'}>
                          {formatStatus(c.program)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-ink tabular-nums">
                        ${(c.amount || 0).toLocaleString()}.00
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge tone={statusTone(c.creditStatus || c.status)} dot>
                          {formatStatus(c.creditStatus || c.status)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs text-ink-muted tabular-nums">
                        {c.payoutDate || 'Scheduled'}
                      </td>
                    </tr>
                    {isOpen && (
                      <tr className="bg-canvas">
                        <td />
                        <td colSpan={5} className="px-4 py-3">
                          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {c.milestones?.map((m) => (
                              <div
                                key={m.stageOrder}
                                className="p-3 rounded border border-surface-border bg-surface flex items-center justify-between gap-2"
                              >
                                <div>
                                  <p className="text-xs font-semibold text-ink">{m.stageName}</p>
                                  <p className="text-[11px] text-ink-subtle tabular-nums mt-0.5">
                                    {m.payoutDate || 'Upcoming'}
                                  </p>
                                </div>
                                <div className="text-right">
                                  <p className="text-xs font-bold text-ink tabular-nums">${m.amount}</p>
                                  <Badge tone={statusTone(m.status || 'PENDING')} className="mt-1">
                                    {formatStatus(m.status || 'PENDING')}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Recruiter / Admin Employee Payout List */}
      {(user?.role === 'RECRUITER' || user?.role === 'ADMIN') && (
        <Card padding={false}>
          <div className="px-5 py-4 border-b border-surface-border">
            <h2 className="font-headline text-[19px] font-semibold text-ink">
              Recruiter View: Employee Payouts
            </h2>
            <p className="text-xs text-ink-muted">Aggregate referral disbursements and invoice audit links</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-low text-ink-muted text-xs">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Employee</th>
                  <th className="text-left font-semibold px-5 py-3">Country</th>
                  <th className="text-right font-semibold px-5 py-3">Amount</th>
                  <th className="text-left font-semibold px-5 py-3">Status</th>
                  <th className="text-right font-semibold px-5 py-3">Invoice / Audit File</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {employeePayouts.map((row) => (
                  <tr key={row.employeeId} className="hover:bg-canvas">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{row.name}</p>
                      <p className="text-xs text-ink-subtle">{row.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-muted">{row.country}</td>
                    <td className="px-5 py-3.5 text-right font-semibold text-ink tabular-nums">
                      ${row.incentiveEarned.toLocaleString()}.00
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={statusTone(row.status)} dot>{formatStatus(row.status)}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <span className="inline-flex items-center gap-1.5 text-xs font-mono text-brand hover:underline cursor-pointer">
                        <FileText className="w-3.5 h-3.5" /> {row.invoiceFile}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
