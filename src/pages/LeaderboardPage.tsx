import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Trophy } from 'lucide-react';
import { usersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import type { LayoutOutletContext } from '../components/layout/AppLayout';
import { Badge } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { DEMO_RANKING } from '../data/demoData';
import type { EmployeeRankingRow } from '../types';

export function LeaderboardPage() {
  const { user } = useAuth();
  const { globalSearch, country } = useOutletContext<LayoutOutletContext>();
  const [rows, setRows] = useState<EmployeeRankingRow[]>(DEMO_RANKING);
  const [countryFilter, setCountryFilter] = useState(country);

  useEffect(() => {
    setCountryFilter(country);
  }, [country]);

  useEffect(() => {
    if (!user || user.isDemo) return;
    usersApi
      .ranking({ country: countryFilter || undefined, search: globalSearch || undefined })
      .then((res) => {
        if (res?.rankings?.content?.length) setRows(res.rankings.content);
      })
      .catch(() => {});
  }, [user, countryFilter, globalSearch]);

  const filtered = rows.filter((r) => {
    const q = globalSearch.toLowerCase();
    const matchQ = !q || r.employeeName.toLowerCase().includes(q) || r.email.toLowerCase().includes(q);
    const matchCountry = !countryFilter || r.country.toLowerCase() === countryFilter.toLowerCase();
    return matchQ && matchCountry;
  });

  const top3 = filtered.slice(0, 3);
  const medalTone = ['amber', 'slate', 'teal'] as const;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Employee Leaderboard
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Top referrers ranked by completed hires and total incentive earned.
          </p>
        </div>
        <select
          value={countryFilter}
          onChange={(e) => setCountryFilter(e.target.value)}
          className="px-3 py-2 rounded border border-surface-border bg-surface text-xs font-medium text-ink"
        >
          <option value="">All Countries</option>
          <option value="India">India</option>
          <option value="Colombia">Colombia</option>
          <option value="United States">United States</option>
          <option value="Philippines">Philippines</option>
          <option value="Malaysia">Malaysia</option>
        </select>
      </div>

      {/* Top 3 podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {top3.map((emp, idx) => (
          <Card
            key={emp.email}
            className={`relative overflow-hidden ${idx === 0 ? 'border-amber-300 bg-gradient-to-b from-amber-badge/30 to-surface' : ''}`}
          >
            <div className="flex items-start justify-between mb-4">
              <Badge tone={medalTone[idx]}>
                <Trophy className="w-3 h-3" /> Rank #{emp.rank}
              </Badge>
              <span className="text-xs text-ink-subtle font-medium">{emp.country}</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-full bg-slate-900 text-white font-semibold text-sm flex items-center justify-center shrink-0">
                {emp.employeeName
                  .split(' ')
                  .map((p) => p[0])
                  .join('')
                  .slice(0, 2)
                  .toUpperCase()}
              </div>
              <div className="min-w-0">
                <h2 className="font-headline text-[20px] font-bold text-ink leading-tight truncate">
                  {emp.employeeName}
                </h2>
                <p className="text-xs text-ink-subtle truncate">{emp.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2 mt-5 pt-4 border-t border-surface-border text-center">
              <div>
                <p className="font-headline text-[20px] font-bold text-ink tabular-nums">{emp.referralsMade}</p>
                <p className="text-[11px] text-ink-subtle">Referrals</p>
              </div>
              <div>
                <p className="font-headline text-[20px] font-bold text-emerald-main tabular-nums">{emp.referralsHired}</p>
                <p className="text-[11px] text-ink-subtle">Hired</p>
              </div>
              <div>
                <p className="font-headline text-[20px] font-bold text-brand tabular-nums">
                  ${emp.incentiveEarned.toLocaleString()}
                </p>
                <p className="text-[11px] text-ink-subtle">Earned</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Full Ranking Table */}
      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-low text-ink-muted text-xs">
              <tr>
                <th className="text-left font-semibold px-5 py-3 w-20">Rank</th>
                <th className="text-left font-semibold px-5 py-3">Employee</th>
                <th className="text-left font-semibold px-5 py-3">Country</th>
                <th className="text-right font-semibold px-5 py-3">Referrals Made</th>
                <th className="text-right font-semibold px-5 py-3">Hired</th>
                <th className="text-right font-semibold px-5 py-3">Incentive Earned</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filtered.map((r) => (
                <tr key={r.email} className="hover:bg-canvas">
                  <td className="px-5 py-3.5 font-mono font-semibold text-ink tabular-nums">#{r.rank}</td>
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{r.employeeName}</p>
                    <p className="text-xs text-ink-subtle">{r.email}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-muted">{r.country}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums text-ink">{r.referralsMade}</td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-semibold text-emerald-main">
                    {r.referralsHired}
                  </td>
                  <td className="px-5 py-3.5 text-right tabular-nums font-bold text-ink">
                    ${r.incentiveEarned.toLocaleString()}.00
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
