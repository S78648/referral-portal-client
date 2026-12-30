import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  BarChart3,
  Briefcase,
  UserPlus,
  Users,
  Wallet,
  Trophy,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavItem {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  roles?: Array<'EMPLOYEE' | 'RECRUITER' | 'ADMIN'>;
}

const NAV_ITEMS: NavItem[] = [
  { to: '/dashboard', label: 'Employee Dashboard', icon: LayoutDashboard },
  { to: '/recruiter', label: 'Recruiter Overview', icon: BarChart3, roles: ['RECRUITER', 'ADMIN'] },
  { to: '/jobs-offers', label: 'Jobs & Offers', icon: Briefcase },
  { to: '/refer', label: 'Refer Candidate', icon: UserPlus },
  { to: '/candidates', label: 'Candidate Tracker', icon: Users },
  { to: '/payouts', label: 'Payouts & Earnings', icon: Wallet },
  { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  { to: '/admin', label: 'Admin & Audit', icon: ShieldCheck, roles: ['ADMIN'] },
];

export function Sidebar({
  collapsed,
  onToggle,
}: {
  collapsed: boolean;
  onToggle: () => void;
}) {
  const { user } = useAuth();
  const visible = NAV_ITEMS.filter((item) => !item.roles || (user && item.roles.includes(user.role)));

  return (
    <aside
      className={`sticky top-0 h-screen bg-surface border-r border-surface-border flex flex-col shrink-0 transition-all duration-state ${
        collapsed ? 'w-[68px]' : 'w-[244px]'
      }`}
    >
      {/* Brand header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-surface-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
            <Layers className="w-5 h-5" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-headline text-[19px] font-bold text-ink leading-none block truncate">
                Portal
              </span>
              <span className="text-[11px] font-medium text-ink-subtle block mt-0.5 truncate">
                Referral Workspace
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {!collapsed && (
          <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-ink-subtle">
            Workspace
          </p>
        )}
        {visible.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-2.5 px-3 py-2 rounded text-[13.5px] font-medium transition-colors duration-state ${
                isActive
                  ? 'bg-brand-soft text-brand-text'
                  : 'text-ink-muted hover:bg-surface-low hover:text-ink'
              } ${collapsed ? 'justify-center px-0' : ''}`
            }
          >
            <Icon className="w-[18px] h-[18px] shrink-0" />
            {!collapsed && <span className="truncate">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Collapse toggle */}
      <div className="p-3 border-t border-surface-border">
        <button
          type="button"
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded text-xs font-medium text-ink-muted hover:bg-surface-low hover:text-ink transition-colors"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          {!collapsed && <span>Collapse sidebar</span>}
        </button>
      </div>
    </aside>
  );
}
