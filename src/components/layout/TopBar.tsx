import React from 'react';
import { Bell, LogOut, MapPin, Search, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';
import { Badge } from '../ui/Badge';

export function TopBar({
  globalSearch,
  onSearchChange,
  country,
  onCountryChange,
  onOpenRefer,
}: {
  globalSearch: string;
  onSearchChange: (val: string) => void;
  country: string;
  onCountryChange: (val: string) => void;
  onOpenRefer: () => void;
}) {
  const { user, switchRole, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 h-16 bg-surface/95 backdrop-blur border-b border-surface-border px-6 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1 min-w-0">
        {/* Global search */}
        <div className="relative w-full max-w-sm">
          <Search className="w-4 h-4 text-ink-subtle absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={globalSearch}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search candidates, req IDs, offers..."
            className="w-full pl-9 pr-3 py-1.5 rounded bg-canvas border border-surface-border text-sm text-ink placeholder:text-ink-subtle focus:outline-none focus:border-brand focus:ring-1 focus:ring-brand"
          />
        </div>

        {/* Country filter */}
        <div className="hidden md:flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-canvas border border-surface-border">
          <MapPin className="w-3.5 h-3.5 text-ink-subtle" />
          <select
            value={country}
            onChange={(e) => onCountryChange(e.target.value)}
            className="bg-transparent text-xs font-medium text-ink focus:outline-none"
          >
            <option value="">All Regions</option>
            <option value="Philippines">Philippines</option>
            <option value="India">India</option>
            <option value="Malaysia">Malaysia</option>
            <option value="Colombia">Colombia</option>
            <option value="United States">United States</option>
          </select>
        </div>

        {user?.isDemo && (
          <Badge tone="amber" dot className="hidden lg:inline-flex">
            Demo Mode
          </Badge>
        )}
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onOpenRefer}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold transition-colors"
        >
          <UserPlus className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refer Candidate</span>
        </button>

        {/* Role switcher */}
        {user && (
          <select
            value={user.role}
            onChange={(e) => switchRole(e.target.value as UserRole)}
            aria-label="Switch role"
            className="hidden sm:block px-2.5 py-1.5 rounded-full bg-brand-soft text-brand-text border border-blue-200 text-xs font-semibold focus:outline-none cursor-pointer"
          >
            <option value="EMPLOYEE">Employee</option>
            <option value="RECRUITER">Recruiter</option>
            <option value="ADMIN">Admin</option>
          </select>
        )}

        <button
          type="button"
          className="relative p-2 rounded hover:bg-surface-low text-ink-muted hover:text-ink transition-colors"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4" />
          <span className="w-2 h-2 rounded-full bg-brand absolute top-1.5 right-1.5" />
        </button>

        {/* Profile */}
        {user && (
          <div className="flex items-center gap-2.5 pl-2 border-l border-surface-border">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white text-xs font-semibold flex items-center justify-center">
              {user.name
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="hidden xl:block leading-tight">
              <p className="text-xs font-semibold text-ink">{user.name}</p>
              <p className="text-[11px] text-ink-subtle">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={logout}
              title="Sign out"
              className="p-1.5 rounded hover:bg-rose-badge hover:text-rose-ink text-ink-subtle transition-colors"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
