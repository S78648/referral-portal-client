import React, { useEffect, useState } from 'react';
import { useOutletContext, useSearchParams } from 'react-router-dom';
import { CheckCircle2, Circle, Clock, Mail, MapPin, Phone, Search } from 'lucide-react';
import { candidatesApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import type { LayoutOutletContext } from '../components/layout/AppLayout';
import { Badge, formatStatus, statusTone } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Drawer } from '../components/ui/Modal';
import { DEMO_CANDIDATES, DEMO_JOURNEY_ACTIVITIES, DEMO_JOURNEY_STAGES } from '../data/demoData';
import type { CandidateRecord, CandidateStatus, JourneyActivity, JourneyStage } from '../types';

const STATUS_OPTIONS: CandidateStatus[] = [
  'REFERRED',
  'APPLIED',
  'PENDING',
  'ON_PROCESS',
  'PASSED',
  'COMPLETED',
  'CREDITED',
  'REJECTED',
  'CANCELLED',
];

export function CandidateTrackerPage() {
  const { user } = useAuth();
  const { globalSearch } = useOutletContext<LayoutOutletContext>();
  const [searchParams, setSearchParams] = useSearchParams();
  const [candidates, setCandidates] = useState<CandidateRecord[]>(DEMO_CANDIDATES);
  const [statusFilter, setStatusFilter] = useState('');
  const [programFilter, setProgramFilter] = useState('');
  const [localSearch, setLocalSearch] = useState('');

  const [selected, setSelected] = useState<CandidateRecord | null>(null);
  const [stages, setStages] = useState<JourneyStage[]>(DEMO_JOURNEY_STAGES);
  const [activities, setActivities] = useState<JourneyActivity[]>(DEMO_JOURNEY_ACTIVITIES);

  // Recruiter status updater
  const [nextStatus, setNextStatus] = useState<CandidateStatus>('ON_PROCESS');
  const [nextStage, setNextStage] = useState('Offer Letter');
  const [creditDate, setCreditDate] = useState('');
  const [updateMsg, setUpdateMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!user || user.isDemo) return;
    candidatesApi
      .tracker({ status: statusFilter || undefined, program: programFilter || undefined })
      .then((res) => res?.content?.length && setCandidates(res.content))
      .catch(() => {});
  }, [user, statusFilter, programFilter]);

  useEffect(() => {
    const idParam = searchParams.get('selected');
    if (idParam) {
      const match = candidates.find((c) => String(c.id) === idParam);
      if (match) openJourney(match);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const openJourney = (candidate: CandidateRecord) => {
    setSelected(candidate);
    setNextStatus(candidate.status);
    setNextStage(candidate.stage);
    setUpdateMsg(null);
    if (!user?.isDemo) {
      candidatesApi
        .journey(candidate.id)
        .then((res) => {
          if (res?.overview?.length) setStages(res.overview);
          if (res?.activities?.length) setActivities(res.activities);
        })
        .catch(() => {});
    }
  };

  const handleUpdateStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    try {
      if (!user?.isDemo) {
        await candidatesApi.updateStatus({
          reqId: selected.reqId,
          candidateId: selected.id,
          currentMilestoneStage: nextStage,
          candidateStatus: nextStatus,
          creditDate: creditDate ? `${creditDate} 00:00:00` : undefined,
        });
      }
    } catch {
      // update local state smoothly in demo/offline mode
    }
    setCandidates((prev) =>
      prev.map((c) => (c.id === selected.id ? { ...c, status: nextStatus, stage: nextStage } : c)),
    );
    setSelected({ ...selected, status: nextStatus, stage: nextStage });
    setUpdateMsg('Candidate status updated.');
  };

  const query = (localSearch || globalSearch).toLowerCase();
  const filtered = candidates.filter((c) => {
    const matchQ =
      !query ||
      c.name.toLowerCase().includes(query) ||
      c.email.toLowerCase().includes(query) ||
      c.reqId.toLowerCase().includes(query) ||
      c.position.toLowerCase().includes(query);
    const matchStatus = !statusFilter || c.status === statusFilter;
    const matchProgram = !programFilter || c.program === programFilter;
    return matchQ && matchStatus && matchProgram;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
          Candidate Tracker &amp; Journey
        </h1>
        <p className="text-sm text-ink-muted mt-0.5">
          Filter referred candidates and click any row to inspect the 10-stage hiring journey and activity feed.
        </p>
      </div>

      {/* Filters */}
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={localSearch}
            onChange={(e) => setLocalSearch(e.target.value)}
            placeholder="Filter by name, email, position, or req ID..."
            className="w-full pl-9 pr-3 py-1.5 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-1.5 rounded border border-surface-border bg-canvas text-xs font-medium text-ink"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{formatStatus(s)}</option>
          ))}
        </select>
        <select
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
          className="px-3 py-1.5 rounded border border-surface-border bg-canvas text-xs font-medium text-ink"
        >
          <option value="">All Programs</option>
          <option value="SPOT_ON">Spot-On</option>
          <option value="MILESTONE">Milestone</option>
        </select>
      </Card>

      {/* Data Table */}
      <Card padding={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-surface-low text-ink-muted text-xs">
              <tr>
                <th className="text-left font-semibold px-5 py-3">Candidate</th>
                <th className="text-left font-semibold px-5 py-3">Position &amp; Req ID</th>
                <th className="text-left font-semibold px-5 py-3">Location</th>
                <th className="text-left font-semibold px-5 py-3">Program</th>
                <th className="text-left font-semibold px-5 py-3">Current Stage</th>
                <th className="text-left font-semibold px-5 py-3">Status</th>
                <th className="text-right font-semibold px-5 py-3">Applied Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-border">
              {filtered.map((c) => (
                <tr
                  key={c.id}
                  onClick={() => openJourney(c)}
                  className="hover:bg-brand-soft/30 cursor-pointer transition-colors"
                >
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-ink">{c.name}</p>
                    <p className="text-xs text-ink-subtle">Referred by {c.referrerName}</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="text-ink font-medium">{c.position}</p>
                    <p className="font-mono text-xs text-ink-subtle">{c.reqId}</p>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-muted">{c.location}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={c.program === 'MILESTONE' ? 'blue' : 'teal'}>
                      {formatStatus(c.program)}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 text-ink-muted text-xs font-medium">{c.stage}</td>
                  <td className="px-5 py-3.5">
                    <Badge tone={statusTone(c.status)} dot>{formatStatus(c.status)}</Badge>
                  </td>
                  <td className="px-5 py-3.5 text-right text-xs text-ink-muted tabular-nums">
                    {c.dateReferred}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Candidate Journey Drawer */}
      <Drawer
        open={Boolean(selected)}
        onClose={() => {
          setSelected(null);
          searchParams.delete('selected');
          setSearchParams(searchParams, { replace: true });
        }}
        title={selected?.name || 'Candidate Journey'}
        subtitle={selected ? `${selected.position} · ${selected.reqId}` : ''}
        width="max-w-2xl"
      >
        {selected && (
          <div className="space-y-6">
            {/* Profile summary */}
            <div className="p-4 rounded bg-canvas border border-surface-border grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <span className="inline-flex items-center gap-2 text-ink">
                <Mail className="w-3.5 h-3.5 text-ink-subtle" /> {selected.email}
              </span>
              <span className="inline-flex items-center gap-2 text-ink">
                <Phone className="w-3.5 h-3.5 text-ink-subtle" /> {selected.phoneNumber || '—'}
              </span>
              <span className="inline-flex items-center gap-2 text-ink">
                <MapPin className="w-3.5 h-3.5 text-ink-subtle" /> {selected.location}
              </span>
              <div className="flex items-center gap-2">
                <Badge tone={statusTone(selected.status)} dot>{formatStatus(selected.status)}</Badge>
                <Badge tone="slate">{formatStatus(selected.program)}</Badge>
              </div>
            </div>

            {/* 10-Stage Timeline */}
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-ink mb-3">
                10-Stage Journey Timeline
              </h3>
              <ol className="space-y-2.5">
                {stages.map((st, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    {st.status === 'Completed' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-main shrink-0 mt-0.5" />
                    ) : st.status === 'On Process' ? (
                      <Clock className="w-4 h-4 text-amber-main shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                    )}
                    <div className="flex-1 flex items-center justify-between gap-2 pb-2 border-b border-surface-border/60">
                      <span className={`text-sm ${st.status === 'Pending' ? 'text-ink-subtle' : 'text-ink font-medium'}`}>
                        {st.stageName}
                      </span>
                      <div className="flex items-center gap-2">
                        {st.completedDate && (
                          <span className="text-[11px] text-ink-subtle tabular-nums">{st.completedDate}</span>
                        )}
                        <Badge tone={statusTone(st.status)}>{st.status}</Badge>
                      </div>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {/* Recruiter Action Panel */}
            {(user?.role === 'RECRUITER' || user?.role === 'ADMIN') && (
              <form
                onSubmit={handleUpdateStatus}
                className="p-4 rounded bg-surface-low border border-surface-border space-y-3"
              >
                <h3 className="font-headline text-[17px] font-semibold text-ink">Recruiter Action Panel</h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={nextStatus}
                    onChange={(e) => setNextStatus(e.target.value as CandidateStatus)}
                    className="px-3 py-2 rounded border border-surface-border bg-surface text-xs font-medium"
                  >
                    {STATUS_OPTIONS.map((s) => (
                      <option key={s} value={s}>{formatStatus(s)}</option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={nextStage}
                    onChange={(e) => setNextStage(e.target.value)}
                    placeholder="Stage name"
                    className="px-3 py-2 rounded border border-surface-border bg-surface text-xs"
                  />
                  <input
                    type="date"
                    value={creditDate}
                    onChange={(e) => setCreditDate(e.target.value)}
                    className="px-3 py-2 rounded border border-surface-border bg-surface text-xs"
                  />
                </div>
                <div className="flex items-center justify-between">
                  {updateMsg ? (
                    <span className="text-xs font-semibold text-emerald-main">{updateMsg}</span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    className="px-4 py-2 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold"
                  >
                    Update Candidate Status
                  </button>
                </div>
              </form>
            )}

            {/* Activity Feed */}
            <div>
              <h3 className="font-headline text-[18px] font-semibold text-ink mb-3">Activity Feed</h3>
              <div className="space-y-2.5">
                {activities.map((a, idx) => (
                  <div key={idx} className="p-3 rounded border border-surface-border bg-surface flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-semibold text-ink">{a.title}</p>
                      <p className="text-[11px] text-ink-subtle mt-0.5 tabular-nums">{a.timestamp}</p>
                    </div>
                    <Badge tone={statusTone(a.status)}>{a.status}</Badge>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
