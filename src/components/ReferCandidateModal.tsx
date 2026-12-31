import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, Link2, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { candidatesApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { DEMO_OFFERS } from '../data/demoData';
import { Modal } from './ui/Modal';

export function ReferCandidateModal({
  open,
  onClose,
  initialReqId,
}: {
  open: boolean;
  onClose: () => void;
  initialReqId?: string;
}) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [location, setLocation] = useState('Manila, Philippines');
  const [reqId, setReqId] = useState(initialReqId || DEMO_OFFERS[0].reqId);
  const [submitting, setSubmitting] = useState(false);
  const [generatedLink, setGeneratedLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setReqId(initialReqId || DEMO_OFFERS[0].reqId);
      setGeneratedLink(null);
      setCopied(false);
    }
  }, [open, initialReqId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    const offer = DEMO_OFFERS.find((o) => o.reqId === reqId) || DEMO_OFFERS[0];
    const fallbackCode = `RP-${Math.floor(10000 + Math.random() * 89999)}`;
    let link = `https://maya.referralportal.local/apply?ref=${fallbackCode}&req=${reqId}`;
    try {
      if (!user?.isDemo) {
        const res = await candidatesApi.refer({
          name,
          email,
          phone: phoneNumber,
          referralOfferId: offer.offerId,
          referrerId: user?.userId || 1,
        });
        if (res?.referralLink) link = res.referralLink;
        showToast('Referral registered and Maya Bot link generated.', 'success');
      } else {
        showToast('Demo referral link generated.', 'info');
      }
      setGeneratedLink(link);
    } catch {
      setGeneratedLink(link);
      showToast('Backend unreachable — generated preview link in Demo Mode.', 'info');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopy = () => {
    if (!generatedLink) return;
    navigator.clipboard?.writeText(generatedLink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const selectedOffer = DEMO_OFFERS.find((o) => o.reqId === reqId);

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={generatedLink ? 'Referral Registered' : 'Refer a Candidate'}
      subtitle={
        generatedLink
          ? 'Share this unique Maya Bot link so the application is credited to you.'
          : 'Submit candidate details to generate a tracked application link.'
      }
      maxWidth="max-w-xl"
    >
      {!generatedLink ? (
        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink">Candidate Full Name</span>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mateo Villalobos"
              className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Email Address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="candidate@email.com"
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              />
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Phone Number</span>
              <input
                type="tel"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
                placeholder="+1 555 0100"
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Location</span>
              <select
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              >
                <option>Manila, Philippines</option>
                <option>Bengaluru, India</option>
                <option>Kuala Lumpur, Malaysia</option>
                <option>Bogota, Colombia</option>
                <option>US Remote</option>
              </select>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Job Requisition</span>
              <select
                value={reqId}
                onChange={(e) => setReqId(e.target.value)}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
              >
                {DEMO_OFFERS.map((offer) => (
                  <option key={offer.reqId} value={offer.reqId}>
                    {offer.reqId} — {offer.position}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {selectedOffer && (
            <div className="p-3 rounded bg-surface-low border border-surface-border flex items-center justify-between text-xs">
              <span className="text-ink-muted">
                Reward: <strong className="text-ink">{selectedOffer.incentiveType === 'MERCHANDISE' ? selectedOffer.merchandiseName : `$${selectedOffer.amount.toLocaleString()}`}</strong>
              </span>
              <span className="font-mono text-ink-subtle">{selectedOffer.subType}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-surface-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-surface-border text-sm font-medium text-ink hover:bg-surface-low"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-4 py-2 rounded bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
            >
              <Link2 className="w-4 h-4" />
              {submitting ? 'Generating...' : 'Submit & Generate Link'}
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-badge text-emerald-ink flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-ink">{name || 'Candidate'} added successfully</p>
              <p className="text-xs text-ink-muted mt-0.5">
                Position: <span className="font-mono text-ink">{reqId}</span> · {location}
              </p>
            </div>
          </div>

          <div className="p-4 rounded bg-surface-low border border-surface-border space-y-2">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-subtle">
              Maya Bot Referral Link
            </span>
            <div className="flex items-center gap-2">
              <input
                type="text"
                readOnly
                value={generatedLink}
                className="flex-1 px-3 py-2 rounded border border-surface-border bg-surface font-mono text-xs text-ink"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold shrink-0"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <a
              href={`mailto:${encodeURIComponent(email)}?subject=Referral Link&body=${encodeURIComponent(generatedLink)}`}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-surface-border text-xs font-medium text-ink hover:bg-surface-low"
            >
              <Mail className="w-3.5 h-3.5" /> Email
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(generatedLink)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-surface-border text-xs font-medium text-ink hover:bg-surface-low"
            >
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(generatedLink)}`}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-surface-border text-xs font-medium text-ink hover:bg-surface-low"
            >
              <Smartphone className="w-3.5 h-3.5" /> SMS
            </a>
          </div>

          <div className="flex justify-end pt-2 border-t border-surface-border">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-surface-border text-sm font-medium text-ink hover:bg-surface-low"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </Modal>
  );
}
