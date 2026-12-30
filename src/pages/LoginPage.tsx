import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Layers, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { UserRole } from '../types';

export function LoginPage() {
  const { loginWithSso, loginDemo } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSsoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError(null);
    const res = await loginWithSso(email.trim());
    setLoading(false);
    if (res.ok) {
      navigate('/dashboard');
    } else {
      setError(res.error || 'Login failed');
    }
  };

  const enterDemo = (role: UserRole) => {
    loginDemo(role);
    navigate(role === 'RECRUITER' ? '/recruiter' : role === 'ADMIN' ? '/admin' : '/dashboard');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-canvas">
      {/* Left dark brand panel */}
      <aside className="lg:col-span-5 bg-slate-900 text-white p-10 lg:p-14 flex flex-col justify-between min-h-[360px] lg:min-h-screen">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-brand flex items-center justify-center">
            <Layers className="w-6 h-6 text-white" />
          </div>
          <div>
            <span className="font-headline text-[22px] font-bold leading-none block">Portal</span>
            <span className="text-xs text-slate-400 mt-0.5 block">Employee Referral Portal</span>
          </div>
        </div>

        <div className="my-12 max-w-md">
          <span className="inline-flex items-center px-3 py-1 rounded-full bg-brand/20 text-blue-300 text-xs font-semibold mb-5">
            Global Talent Network
          </span>
          <h1 className="font-headline text-[36px] leading-[1.12] font-bold text-white mb-4">
            Refer great talent. Track every milestone.
          </h1>
          <p className="text-sm text-slate-300 leading-relaxed">
            Share tracked referral links for open engineering, customer experience, and corporate roles across global hubs with transparent milestone payouts.
          </p>

          <div className="grid grid-cols-3 gap-4 mt-10 pt-8 border-t border-slate-700/80">
            <div>
              <p className="font-headline text-[24px] font-bold tabular-nums">$1.42M</p>
              <p className="text-xs text-slate-400 mt-0.5">Payouts credited</p>
            </div>
            <div>
              <p className="font-headline text-[24px] font-bold tabular-nums">3,840</p>
              <p className="text-xs text-slate-400 mt-0.5">Referred hires</p>
            </div>
            <div>
              <p className="font-headline text-[24px] font-bold tabular-nums">10-Stage</p>
              <p className="text-xs text-slate-400 mt-0.5">Live tracking</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Referral Portal Platform</span>
          <span>v1.0 Enterprise</span>
        </div>
      </aside>

      {/* Right SSO card */}
      <main className="lg:col-span-7 flex flex-col items-center justify-center p-8 lg:p-16">
        <div className="w-full max-w-md bg-surface border border-surface-border rounded-md p-8 shadow-card">
          <div className="mb-7">
            <h2 className="font-headline text-[28px] font-bold text-ink leading-tight mb-1.5">
              Sign in to your workspace
            </h2>
            <p className="text-sm text-ink-muted">
              Use your corporate identity provider to access Employee, Recruiter, or Admin tools.
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={() => enterDemo('EMPLOYEE')}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded border border-surface-border bg-surface hover:bg-surface-low text-sm font-medium text-ink transition-colors"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 21 21" aria-hidden="true">
                <rect x="1" y="1" width="9" height="9" fill="#F25022" />
                <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
                <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
                <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
              </svg>
              Sign in with Microsoft Outlook
            </button>

            <button
              type="button"
              onClick={() => enterDemo('EMPLOYEE')}
              className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded border border-surface-border bg-surface hover:bg-surface-low text-sm font-medium text-ink transition-colors"
            >
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z" />
                <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z" />
                <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z" />
                <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96z" />
              </svg>
              Sign in with Google
            </button>
          </div>

          <div className="my-5 flex items-center gap-3">
            <div className="h-px flex-1 bg-surface-border" />
            <span className="text-[11px] font-medium uppercase tracking-wider text-ink-subtle">
              Or corporate email (Backend SSO)
            </span>
            <div className="h-px flex-1 bg-surface-border" />
          </div>

          <form onSubmit={handleSsoSubmit} className="space-y-3">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@portal.local"
              className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
            />
            {error && <p className="text-xs text-rose-ink bg-rose-badge px-3 py-2 rounded">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded bg-brand hover:bg-brand-hover text-white text-sm font-semibold disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Continue with SSO'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Role Switcher */}
          <div className="mt-6 pt-5 border-t border-surface-border">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-subtle mb-2.5">
              Quick Preview (Demo Mode)
            </p>
            <div className="grid grid-cols-3 gap-2">
              {(['EMPLOYEE', 'RECRUITER', 'ADMIN'] as UserRole[]).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => enterDemo(role)}
                  className="px-2.5 py-2 rounded border border-surface-border bg-surface-low hover:bg-brand-soft hover:text-brand-text hover:border-blue-200 text-xs font-semibold text-ink transition-colors"
                >
                  {role[0] + role.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 rounded bg-surface-low border border-surface-border p-3.5 flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-brand shrink-0 mt-0.5" />
            <p className="text-xs text-ink-muted leading-relaxed">
              Protected by SAML 2.0 &amp; OIDC. Access is provisioned based on your employee profile and role permissions.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
