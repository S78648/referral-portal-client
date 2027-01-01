import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Eye, ShieldCheck, UserPlus } from 'lucide-react';
import { auditApi, usersApi } from '../api/endpoints';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge, formatStatus, statusTone } from '../components/ui/Badge';
import { Card } from '../components/ui/Card';
import { Drawer, Modal } from '../components/ui/Modal';
import { DEMO_AUDIT_LOGS, DEMO_USERS } from '../data/demoData';
import type { AuditLogRow, UserDirectoryRow, UserRole } from '../types';

const DEMO_TOP_ACTIONS = [
  { action: 'UPDATE_CANDIDATE_STATUS', count: 14 },
  { action: 'REFER_CANDIDATE', count: 11 },
  { action: 'CREATE_REFERRAL_OFFER', count: 6 },
  { action: 'CREATE_USER', count: 4 },
];

export function AdminPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [tab, setTab] = useState<'users' | 'audit'>('users');
  const [users, setUsers] = useState<UserDirectoryRow[]>(DEMO_USERS);
  const [logs, setLogs] = useState<AuditLogRow[]>(DEMO_AUDIT_LOGS);
  const [totalLogs, setTotalLogs] = useState<number>(DEMO_AUDIT_LOGS.length);
  const [topActions, setTopActions] = useState<Array<{ action: string; count: number }>>(DEMO_TOP_ACTIONS);

  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('EMPLOYEE');
  const [newCountry, setNewCountry] = useState('India');

  const [inspectLog, setInspectLog] = useState<AuditLogRow | null>(null);

  useEffect(() => {
    if (!user || user.isDemo) return;
    usersApi.list().then((res) => res?.content?.length && setUsers(res.content)).catch(() => {});
    auditApi.list().then((res) => res?.content?.length && setLogs(res.content)).catch(() => {});
    auditApi
      .summary()
      .then((res) => {
        if (typeof res?.totalLogs === 'number') setTotalLogs(res.totalLogs);
        if (res?.topActions?.length) setTopActions(res.topActions);
      })
      .catch(() => {});
  }, [user]);

  const handleProvision = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!user?.isDemo) {
        await usersApi.create({ name: newName, email: newEmail, role: newRole, country: newCountry });
        showToast(`Provisioned ${newEmail}.`, 'success');
      } else {
        showToast(`Provisioned ${newEmail} (Demo Mode).`, 'info');
      }
    } catch {
      showToast('Backend unreachable — added user locally.', 'info');
    }
    setUsers([
      {
        id: Date.now(),
        name: newName,
        email: newEmail,
        role: newRole,
        country: newCountry,
        status: 'ACTIVE',
        provider: 'SSO',
        lastLogin: '—',
      },
      ...users,
    ]);
    setNewName('');
    setNewEmail('');
    setCreateOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-headline text-[28px] font-bold text-ink leading-tight">
            Admin: User Management &amp; Audit Logs
          </h1>
          <p className="text-sm text-ink-muted mt-0.5">
            Provision user accounts, manage roles, and inspect system-wide audit diffs.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded bg-brand hover:bg-brand-hover text-white text-xs font-semibold"
        >
          <UserPlus className="w-4 h-4" /> Create User
        </button>
      </div>

      {/* Tabs + count */}
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex p-1 rounded bg-surface-low border border-surface-border">
          <button
            type="button"
            onClick={() => setTab('users')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold ${
              tab === 'users' ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`}
          >
            User Directory ({users.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('audit')}
            className={`px-3.5 py-1.5 rounded text-xs font-semibold ${
              tab === 'audit' ? 'bg-surface text-ink shadow-card' : 'text-ink-muted hover:text-ink'
            }`}
          >
            Audit Logs ({totalLogs})
          </button>
        </div>
        <Badge tone="blue">
          <ShieldCheck className="w-3 h-3" /> RBAC Enabled
        </Badge>
      </div>

      {tab === 'users' ? (
        <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-low text-ink-muted text-xs">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Name &amp; Email</th>
                  <th className="text-left font-semibold px-5 py-3">Country</th>
                  <th className="text-left font-semibold px-5 py-3">Role</th>
                  <th className="text-left font-semibold px-5 py-3">Status</th>
                  <th className="text-left font-semibold px-5 py-3">SSO Provider</th>
                  <th className="text-right font-semibold px-5 py-3">Last Login</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-canvas">
                    <td className="px-5 py-3.5">
                      <p className="font-semibold text-ink">{u.name}</p>
                      <p className="text-xs text-ink-subtle">{u.email}</p>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-muted">{u.country}</td>
                    <td className="px-5 py-3.5">
                      <Badge tone={u.role === 'ADMIN' ? 'blue' : u.role === 'RECRUITER' ? 'teal' : 'slate'}>
                        {u.role}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5">
                      <Badge tone={statusTone(u.status)} dot>{formatStatus(u.status)}</Badge>
                    </td>
                    <td className="px-5 py-3.5 text-xs font-mono text-ink-muted">{u.provider}</td>
                    <td className="px-5 py-3.5 text-right text-xs text-ink-subtle tabular-nums">{u.lastLogin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-headline text-[18px] font-semibold text-ink">Top 5 Audited Actions</h2>
                <p className="text-xs text-ink-muted">Live breakdown from /audit/dashboard/summary</p>
              </div>
              <Badge tone="slate">{totalLogs} total events</Badge>
            </div>
            <div className="h-[190px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topActions} layout="vertical" margin={{ left: 20, right: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                  <XAxis type="number" tick={{ fontSize: 11, fill: '#64748B' }} axisLine={false} tickLine={false} />
                  <YAxis type="category" dataKey="action" width={190} tick={{ fontSize: 11, fill: '#334155' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="count" fill="#2563EB" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>

          <Card padding={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-surface-low text-ink-muted text-xs">
                <tr>
                  <th className="text-left font-semibold px-5 py-3">Action</th>
                  <th className="text-left font-semibold px-5 py-3">Actor</th>
                  <th className="text-left font-semibold px-5 py-3">Entity</th>
                  <th className="text-left font-semibold px-5 py-3">Timestamp</th>
                  <th className="text-right font-semibold px-5 py-3">Diff</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-canvas">
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-xs font-semibold text-ink">{log.action}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <p className="text-xs font-medium text-ink">{log.actorName || `User #${log.userId}`}</p>
                      <p className="text-[11px] text-ink-subtle font-mono">{log.userRole}</p>
                    </td>
                    <td className="px-5 py-3.5 font-mono text-xs text-ink-muted">
                      {log.entityType}#{log.entityId}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-ink-subtle tabular-nums">{log.timestamp}</td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        type="button"
                        onClick={() => setInspectLog(log)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"
                      >
                        <Eye className="w-3.5 h-3.5" /> Inspect JSON
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          </Card>
        </div>
      )}

      {/* Create User Modal */}
      <Modal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Provision User"
        subtitle="Add an employee, recruiter, or administrator to the workspace."
      >
        <form onSubmit={handleProvision} className="space-y-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink">Full Name</span>
            <input
              type="text"
              required
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-ink">Corporate Email</span>
            <input
              type="email"
              required
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
            />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Role</span>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value as UserRole)}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              >
                <option value="EMPLOYEE">Employee</option>
                <option value="RECRUITER">Recruiter</option>
                <option value="ADMIN">Admin</option>
              </select>
            </label>
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-ink">Country</span>
              <input
                type="text"
                required
                value={newCountry}
                onChange={(e) => setNewCountry(e.target.value)}
                className="w-full px-3 py-2 rounded border border-surface-border bg-canvas text-sm"
              />
            </label>
          </div>
          <div className="flex justify-end gap-2 pt-3 border-t border-surface-border">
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
              Provision User
            </button>
          </div>
        </form>
      </Modal>

      {/* Audit Event Diff Drawer */}
      <Drawer
        open={Boolean(inspectLog)}
        onClose={() => setInspectLog(null)}
        title="Audit Event Diff"
        subtitle={inspectLog ? `${inspectLog.action} · ${inspectLog.requestId}` : ''}
      >
        {inspectLog && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 p-3.5 rounded bg-canvas border border-surface-border text-xs">
              <div>
                <p className="text-ink-subtle">Request ID</p>
                <p className="font-mono text-ink mt-0.5">{inspectLog.requestId}</p>
              </div>
              <div>
                <p className="text-ink-subtle">IP Address</p>
                <p className="font-mono text-ink mt-0.5">{inspectLog.ipAddress}</p>
              </div>
              <div>
                <p className="text-ink-subtle">Actor</p>
                <p className="font-semibold text-ink mt-0.5">{inspectLog.actorName || inspectLog.userRole}</p>
              </div>
              <div>
                <p className="text-ink-subtle">Status</p>
                <Badge tone={statusTone(inspectLog.description)} className="mt-0.5">
                  {inspectLog.description}
                </Badge>
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-ink-muted mb-1.5">Before State</p>
              <pre className="p-3.5 rounded bg-slate-900 text-slate-200 font-mono text-xs overflow-x-auto">
                {inspectLog.beforeData || 'null'}
              </pre>
            </div>
            <div>
              <p className="text-xs font-semibold text-ink-muted mb-1.5">After State</p>
              <pre className="p-3.5 rounded bg-slate-900 text-emerald-300 font-mono text-xs overflow-x-auto">
                {inspectLog.afterData || 'null'}
              </pre>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
