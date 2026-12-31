import React, { useEffect, useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { Calendar, Gift, MapPin, Plus, Trash2 } from 'lucide-react';
import { dashboardApi, jobsApi, offersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import type { LayoutOutletContext } from '../components/layout/AppLayout';
import { Badge, formatStatus } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Modal } from '../components/ui/Modal';
import { DEMO_JOBS, DEMO_MERCHANDISE, DEMO_OFFERS } from '../data/demoData';
import type { JobDetail, MerchandiseItem, MilestoneStage, ReferralOffer } from '../types';

export function JobsOffersPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const { globalSearch, openReferModal } = useOutletContext<LayoutOutletContext>();
  const [tab, setTab] = useState<'offers' | 'jobs'>('offers');
  const [offers, setOffers] = useState<ReferralOffer[]>(DEMO_OFFERS);
  const [jobs, setJobs] = useState<JobDetail[]>(DEMO_JOBS);
  const [merchandise, setMerchandise] = useState<MerchandiseItem[]>(DEMO_MERCHANDISE);

  useEffect(() => {
    if (!user || user.isDemo) return;
    const id = user.userId || user.id;
    dashboardApi
      .getOffers(id, { role: user.role === 'EMPLOYEE' ? 'employee' : 'recruiter', page: 0, size: 50 })
      .then((res) => res?.content?.length && setOffers(res.content))
      .catch(() => {});
    jobsApi.list({ page: 0, size: 50 }).then((res) => res?.content?.length && setJobs(res.content)).catch(() => {});
    offersApi.listMerchandise().then((res) => res?.length && setMerchandise(res)).catch(() => {});
  }, [user]);

  const [typeFilter, setTypeFilter] = useState('');
  const [programFilter, setProgramFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [merchOpen, setMerchOpen] = useState(false);
  const [newMerchName, setNewMerchName] = useState('');

  // Create offer wizard state
  const [selectedReq, setSelectedReq] = useState(DEMO_JOBS[0].reqId);
  const [offerType, setOfferType] = useState<'NORMAL' | 'PROMOTIONAL'>('PROMOTIONAL');
  const [subType, setSubType] = useState<'SPOT_ON' | 'MILESTONE'>('MILESTONE');
  const [incentiveType, setIncentiveType] = useState<'CASH' | 'MERCHANDISE'>('CASH');
  const [amount, setAmount] = useState('750');
  const [startDate, setStartDate] = useState('2027-01-01');
  const [endDate, setEndDate] = useState('2027-03-31');
  const [stages, setStages] = useState<MilestoneStage[]>([
    { stageOrder: 1, stageName: 'Day 30 Tenure', amount: 250 },
    { stageOrder: 2, stageName: 'Day 90 Tenure', amount: 500 },
  ]);

  const filteredOffers = offers.filter((o) => {
    const q = globalSearch.toLowerCase();
    const matchSearch = !q || o.position.toLowerCase().includes(q) || o.reqId.toLowerCase().includes(q);
    const matchType = !typeFilter || o.offerType === typeFilter;
    const matchProgram = !programFilter || o.subType === programFilter;
    return matchSearch && matchType && matchProgram;
  });

  const filteredJobs = jobs.filter((j) => {
    const q = globalSearch.toLowerCase();
    return !q || j.position.toLowerCase().includes(q) || j.reqId.toLowerCase().includes(q);
  });

  const handlePublishOffer = async (e: React.FormEvent) => {
    e.preventDefault();
    const job = jobs.find((j) => j.reqId === selectedReq) || jobs[0];
    const totalAmount =
      subType === 'MILESTONE'
        ? stages.reduce((sum, s) => sum + Number(s.amount || 0), 0)
        : Number(amount || 0);
    try {
      if (!user?.isDemo) {
        await offersApi.create({
          reqId: job.reqId,
          type: subType,
          offerType,
          amount: totalAmount,
          recruiterId: user?.userId || 1,
          startDate,
          endDate,
          incentiveType,
          merchandiseId: incentiveType === 'MERCHANDISE' ? merchandise[0]?.id : undefined,
          milestones: subType === 'MILESTONE' ? stages : undefined,
        });
        showToast('Referral offer published.', 'success');
      } else {
        showToast('Offer added (Demo Mode).', 'info');
      }
    } catch {
      showToast('Backend unreachable — added offer locally.', 'info');
    }
    const next: ReferralOffer = {
      offerId: Date.now(),
      reqId: job.reqId,
      offerType,
      subType,
      incentiveType,
      merchandiseName: incentiveType === 'MERCHANDISE' ? merchandise[0]?.name : undefined,
      position: job.position,
      location: job.location,
      country: job.country,
      jobMode: job.jobMode,
      jobType: job.jobType,
      amount: totalAmount,
      totalReferrals: 0,
      startDate,
      endDate,
      milestones: subType === 'MILESTONE' ? stages : undefined,
    };
    setOffers([next, ...offers]);
    setCreateOpen(false);
  };

  const handleAddMerchandise = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMerchName.trim()) return;
    let savedItem: MerchandiseItem = { id: Date.now(), name: newMerchName.trim(), category: 'Reward' };
    try {
      if (!user?.isDemo) {
        const res = await offersApi.addMerchandise(newMerchName.trim());
        if (res?.id) savedItem = res;
        showToast(`Added "${savedItem.name}" to catalog.`, 'success');
      } else {
        showToast(`Added "${savedItem.name}" (Demo Mode).`, 'info');
      }
    } catch {
      showToast('Added reward item locally.', 'info');
    }
    setMerchandise([...merchandise, savedItem]);
    setNewMerchName('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Jobs &amp; Referral Offers
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Manage open requisitions, promotional campaigns, milestone schedules, and merchandise rewards.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMerchOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded border border-surface-border bg-surface hover:bg-surface-low text-xs font-semibold text-ink"
          >
            <Gift className="w-4 h-4 text-teal-main" />
            Merchandise Catalog
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold"
          >
            <Plus className="w-4 h-4" />
            Create Referral Offer
          </button>
        </div>
      </div>

      {/* Tabs & Filters */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded bg-surface-low border border-surface-border">
          <button
            type="button"
            onClick={() => setTab('offers')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              tab === 'offers' ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Referral Offers ({filteredOffers.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('jobs')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors ${
              tab === 'jobs' ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Open Jobs ({filteredJobs.length})
          </button>
        </div>

        {tab === 'offers' && (
          <div className="flex items-center gap-2">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-surface-border bg-surface text-xs font-medium text-ink"
            >
              <option value="">All Offer Types</option>
              <option value="NORMAL">Normal</option>
              <option value="PROMOTIONAL">Promotional</option>
            </select>
            <select
              value={programFilter}
              onChange={(e) => setProgramFilter(e.target.value)}
              className="px-3 py-1.5 rounded border border-surface-border bg-surface text-xs font-medium text-ink"
            >
              <option value="">All Programs</option>
              <option value="SPOT_ON">Spot-On</option>
              <option value="MILESTONE">Milestone</option>
            </select>
          </div>
        )}
      </div>

      {tab === 'offers' ? (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-low text-ink-muted text-xs">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Req ID &amp; Position</th>
                  <th className="text-left font-semibold px-5 py-3">Location</th>
                  <th className="text-left font-semibold px-5 py-3">Offer Type</th>
                  <th className="text-left font-semibold px-5 py-3">Program</th>
                  <th className="text-left font-semibold px-5 py-3">Incentive</th>
                  <th className="text-left font-semibold px-5 py-3">End Date</th>
                  <th className="text-right font-semibold px-5 py-3">Candidates</th>
                  <th className="text-right font-semibold px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {filteredOffers.map((o) => (
                  <tr key={o.offerId} className="hover:bg-canvas transition-colors">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{o.position}</p>
                      <p className="font-mono text-xs text-ink-subtle">{o.reqId}</p>
                    </td>
                    <td className="px-5 py-3.5 text-ink-muted text-xs">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" /> {o.location}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={o.offerType === 'PROMOTIONAL' ? 'blue' : 'slate'}>
                        {formatStatus(o.offerType)}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={o.subType === 'MILESTONE' ? 'teal' : 'emerald'}>
                        {formatStatus(String(o.subType))}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-ink tabular-nums">
                      {o.incentiveType === 'MERCHANDISE' ? o.merchandiseName : `$${o.amount.toLocaleString()}`}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-muted tabular-nums">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {o.endDate}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-ink">
                      {o.totalReferrals}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => openReferModal(o.reqId)}
                        className="text-xs font-semibold text-brand hover:underline"
                      >
                        Refer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredJobs.map((job) => (
            <Card key={job.reqId} className="space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-mono text-xs text-brand font-medium">{job.reqId}</p>
                  <h3 className="font-headline text-[19px] font-semibold text-ink mt-0.5">{job.position}</h3>
                </div>
                <Badge tone="slate">{job.jobMode}</Badge>
              </div>
              <p className="text-xs text-ink-muted leading-relaxed">{job.description}</p>
              <div className="flex items-center justify-between pt-3 border-t border-surface-border text-xs">
                <span className="text-ink-muted">{job.location}</span>
                <span className="font-semibold text-ink tabular-nums">
                  ${job.salaryMin.toLocaleString()}–${job.salaryMax.toLocaleString()}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create Referral Offer Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Referral Offer"
        subtitle="Configure bonus rules, eligibility dates, and milestone stages."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handlePublishOffer} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink">Job Requisition</span>
            <select
              value={selectedReq}
              onChange={(e) => setSelectedReq(e.target.value)}
              className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
            >
              {DEMO_JOBS.map((j) => (
                <option key={j.reqId} value={j.reqId}>
                  {j.reqId} — {j.position} ({j.location})
                </option>
              ))}
            </select>
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Offer Type</span>
              <select
                value={offerType}
                onChange={(e) => setOfferType(e.target.value as 'NORMAL' | 'PROMOTIONAL')}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              >
                <option value="NORMAL">Normal</option>
                <option value="PROMOTIONAL">Promotional</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Program</span>
              <select
                value={subType}
                onChange={(e) => setSubType(e.target.value as 'SPOT_ON' | 'MILESTONE')}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              >
                <option value="SPOT_ON">Spot-On</option>
                <option value="MILESTONE">Milestone</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Incentive</span>
              <select
                value={incentiveType}
                onChange={(e) => setIncentiveType(e.target.value as 'CASH' | 'MERCHANDISE')}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              >
                <option value="CASH">Cash</option>
                <option value="MERCHANDISE">Merchandise</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {subType === 'SPOT_ON' && incentiveType === 'CASH' && (
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink">Bonus Amount ($)</span>
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm tabular-nums"
                />
              </label>
            )}
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Start Date</span>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">End Date</span>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              />
            </label>
          </div>

          {subType === 'MILESTONE' && (
            <div className="space-y-2 p-4 rounded bg-surface-low border border-surface-border">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-ink">Milestone Stages</span>
                <button
                  type="button"
                  onClick={() =>
                    setStages([
                      ...stages,
                      { stageOrder: stages.length + 1, stageName: `Stage ${stages.length + 1}`, amount: 250 },
                    ])
                  }
                  className="text-xs font-semibold text-brand hover:underline"
                >
                  + Add Stage
                </button>
              </div>
              {stages.map((st, idx) => (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={st.stageName}
                    onChange={(e) => {
                      const next = [...stages];
                      next[idx] = { ...st, stageName: e.target.value };
                      setStages(next);
                    }}
                    className="col-span-7 px-3 py-1.5 rounded border border-surface-border bg-surface text-xs"
                  />
                  <input
                    type="number"
                    value={st.amount}
                    onChange={(e) => {
                      const next = [...stages];
                      next[idx] = { ...st, amount: Number(e.target.value) };
                      setStages(next);
                    }}
                    className="col-span-4 px-3 py-1.5 rounded border border-surface-border bg-surface text-xs tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => setStages(stages.filter((_, i) => i !== idx))}
                    className="col-span-1 p-1.5 text-ink-subtle hover:text-rose-main"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end gap-2.5 pt-3 border-t border-surface-border">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="px-4 py-2 rounded border border-surface-border text-sm font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded bg-brand hover:bg-brand-hover text-white text-sm font-semibold"
            >
              Publish Offer
            </button>
          </div>
        </form>
      </Modal>

      {/* Merchandise Catalog Modal */}
      <Modal
        open={merchOpen}
        onClose={() => setMerchOpen(false)}
        title="Merchandise Catalog"
        subtitle="Non-cash rewards assignable to promotional offers and milestones."
      >
        <div className="space-y-4">
          <form onSubmit={handleAddMerchandise} className="flex gap-2">
            <input
              type="text"
              value={newMerchName}
              onChange={(e) => setNewMerchName(e.target.value)}
              placeholder="Add reward item (e.g. Tablet Pro 11)"
              className="flex-1 px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold"
            >
              Add Item
            </button>
          </form>
          <div className="divide-y divide-surface-border border border-surface-border rounded">
            {merchandise.map((item) => (
              <div key={item.id} className="px-4 py-3 flex items-center justify-between text-sm">
                <div>
                  <p className="font-semibold text-ink">{item.name}</p>
                  <p className="text-xs text-ink-subtle">{item.category || 'Merchandise'}</p>
                </div>
                {item.estimatedValue && (
                  <span className="text-xs font-semibold text-ink-muted tabular-nums">
                    ~${item.estimatedValue}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      </Modal>
    </div>
  );
}
