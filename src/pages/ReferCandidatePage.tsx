import React, { useState } from 'react';
import { Check, CheckCircle2, Copy, Link2, Mail, MessageSquare, Smartphone } from 'lucide-react';
import { candidatesApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { DEMO_OFFERS } from '../data/demoData';

export function ReferCandidatePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [name, setName] = useState('Mateo Villalobos');
  const [email, setEmail] = useState('mateo.villalobos@email.com');
  const [phoneNumber, setPhoneNumber] = useState('+63 917 555 0194');
  const [location, setLocation] = useState('Manila, Philippines');
  const [reqId, setReqId] = useState(DEMO_OFFERS[0].reqId);
  const [mayaLink, setMayaLink] = useState(
    `https://maya.referralportal.local/apply?ref=RP-88412&req=${DEMO_OFFERS[0].reqId}`,
  );
  const [copied, setCopied] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const offer = DEMO_OFFERS.find((o) => o.reqId === reqId) || DEMO_OFFERS[0];
    const code = `RP-${Math.floor(10000 + Math.random() * 89999)}`;
    let nextLink = `https://maya.referralportal.local/apply?ref=${code}&req=${reqId}`;
    try {
      if (!user?.isDemo) {
        const res = await candidatesApi.refer({
          name,
          email,
          phone: phoneNumber,
          referralOfferId: offer.offerId,
          referrerId: user?.userId || 1,
        });
        if (res?.referralLink) nextLink = res.referralLink;
        showToast('Referral registered and Maya Bot link generated.', 'success');
      } else {
        showToast('Demo referral link generated.', 'info');
      }
    } catch {
      showToast('Backend unreachable — generated preview link.', 'info');
    }
    setMayaLink(nextLink);
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(mayaLink).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const selectedOffer = DEMO_OFFERS.find((o) => o.reqId === reqId) || DEMO_OFFERS[0];

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Refer a Candidate
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Register a referral and generate a tracked Maya Bot application link.
          </p>
        </div>
        <Badge tone="blue">Maya Bot Link Generator</Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <Card className="lg:col-span-7">
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Candidate Full Name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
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
                  className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
                />
              </label>
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink">Phone Number</span>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
                />
              </label>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="block space-y-1.5">
                <span className="text-xs font-medium text-ink">Location</span>
                <select
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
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
                  className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
                >
                  {DEMO_OFFERS.map((o) => (
                    <option key={o.reqId} value={o.reqId}>
                      {o.reqId} — {o.position} (${o.amount})
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="flex justify-end pt-3 border-t border-surface-border">
              <button
                type="submit"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded bg-brand hover:bg-brand-hover text-white text-sm font-semibold"
              >
                <Link2 className="w-4 h-4" />
                Submit &amp; Generate Maya Link
              </button>
            </div>
          </form>
        </Card>

        <Card className="lg:col-span-5 space-y-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-badge text-emerald-ink flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-headline text-[19px] font-semibold text-ink">Referral Link Ready</h2>
              <p className="text-xs text-ink-muted mt-0.5">
                Share this link with {name || 'your candidate'} so the hire is credited to your account.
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
                value={mayaLink}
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
              href={`mailto:${encodeURIComponent(email)}?subject=Referral Link&body=${encodeURIComponent(mayaLink)}`}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-surface-border text-xs font-medium hover:bg-surface-low"
            >
              <Mail className="w-3.5 h-3.5" /> Email
            </a>
            <a
              href={`https://wa.me/?text=${encodeURIComponent(mayaLink)}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-surface-border text-xs font-medium hover:bg-surface-low"
            >
              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp
            </a>
            <a
              href={`sms:?body=${encodeURIComponent(mayaLink)}`}
              className="flex items-center justify-center gap-1.5 px-3 py-2 rounded border border-surface-border text-xs font-medium hover:bg-surface-low"
            >
              <Smartphone className="w-3.5 h-3.5" /> SMS
            </a>
          </div>

          <div className="pt-4 border-t border-surface-border flex items-center justify-between text-xs text-ink-muted">
            <span>Offer Window: 30 Days</span>
            <span className="font-semibold text-ink tabular-nums">
              {selectedOffer.incentiveType === 'MERCHANDISE'
                ? selectedOffer.merchandiseName
                : `$${selectedOffer.amount.toLocaleString()}.00`}
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}
