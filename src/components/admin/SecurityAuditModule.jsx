import React, { useMemo, useState } from 'react';
import {
  Database,
  Download,
  Eye,
  EyeOff,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  Upload,
  UserPlus,
  Users,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminModal, ConfirmDeleteDialog } from './AdminDialog';
import { ROLE_LABELS } from '../../utils/adminSecurity';

export function SecurityAuditModule({ actor, notify }) {
  const {
    auditLog,
    dbStatus,
    dbError,
    isSupabaseConfigured,
    adminProfiles,
    seedSupabaseNow,
    refreshFromSupabase,
    updateOperatorRole,
    createOperatorAccount,
    removeOperatorProfile,
    exportBackupJson,
    importBackupJson,
    resetToFactoryDefaults,
  } = useSiteData();

  const [query, setQuery] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetPhrase, setResetPhrase] = useState('');
  const [syncing, setSyncing] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [deleteUserTarget, setDeleteUserTarget] = useState(null);
  const [userForm, setUserForm] = useState({
    email: '',
    name: '',
    title: '',
    role: 'content_editor',
    password: '',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLog.filter(
      (entry) =>
        !q ||
        entry.actorEmail.toLowerCase().includes(q) ||
        entry.action.toLowerCase().includes(q) ||
        entry.module.toLowerCase().includes(q) ||
        entry.summary.toLowerCase().includes(q)
    );
  }, [auditLog, query]);

  const handleSeedOrPush = async () => {
    setSyncing(true);
    const res = await seedSupabaseNow(actor);
    setSyncing(false);
    if (res.ok) {
      notify('Synchronized CMS state into Supabase PostgreSQL.');
    } else {
      notify(res.error || 'Could not sync to Supabase.', 'error');
    }
  };

  const handleRefresh = async () => {
    setSyncing(true);
    await refreshFromSupabase({ includeProtected: actor?.authSource === 'supabase', role: actor?.role });
    setSyncing(false);
    notify('Refreshed live state from Supabase.');
  };

  const handleCreateUserSubmit = async (e) => {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    const res = await createOperatorAccount(userForm, actor);
    setCreating(false);
    if (res.ok) {
      notify(`Created ${userForm.email} (${ROLE_LABELS[userForm.role]}). They can sign in immediately.`);
      setUserForm({ email: '', name: '', title: '', role: 'content_editor', password: '' });
      setCreateOpen(false);
    } else {
      setCreateError(res.error || 'Could not create operator account.');
    }
  };

  const handleExport = () => {
    const json = exportBackupJson(actor);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `uk-tekhood-cms-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify('Downloaded full CMS JSON backup snapshot.');
  };

  const handleImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      const res = await importBackupJson(String(reader.result || ''), actor);
      if (res.ok) {
        notify('Restored CMS state from JSON backup.');
      } else {
        notify(res.error || 'Failed to restore backup.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handleReset = async (e) => {
    e.preventDefault();
    if (resetPhrase.trim() !== 'RESET UK TEKHOOD') return;
    await resetToFactoryDefaults(actor);
    setConfirmResetOpen(false);
    setResetPhrase('');
    notify('All CMS data reset to verified factory defaults.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#0C131F]">
            Security, Team Roles &amp; Audit Log
          </h2>
          <p className="text-sm text-[#4C5766]">
            Authorize operators with strict department roles, manage database backups, and inspect immutable audit logs.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:flex sm:flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[44px] sm:min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg bg-[#0C131F] px-4 text-xs font-semibold text-white hover:bg-[#1E2B3E] cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#FFD400]" />
            <span>Export JSON Backup</span>
          </button>
          <label className="min-h-[44px] sm:min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#D4CEC3] bg-white px-4 text-xs font-semibold text-[#0C131F] hover:border-[#0C131F] cursor-pointer">
            <Upload className="h-4 w-4" />
            <span>Import Backup</span>
            <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="min-h-[44px] sm:min-h-[42px] inline-flex items-center justify-center gap-2 rounded-lg border border-[#E61626]/40 bg-[#E61626]/8 px-4 text-xs font-semibold text-[#E61626] hover:bg-[#E61626]/15 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Factory Reset</span>
          </button>
        </div>
      </div>

      {/* Team & Role Access Management */}
      {actor?.authSource === 'supabase' && (
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#E61626]" />
              <div>
                <h3 className="font-display text-base font-bold text-[#0C131F]">
                  Authorized Operators &amp; Role Scope
                </h3>
                <p className="text-xs text-[#667385]">
                  Only Super Administrators can add users and set initial passwords. Operators can change their own password once logged in.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setCreateError('');
                setCreateOpen(true);
              }}
              className="min-h-[44px] sm:min-h-[40px] w-full sm:w-auto inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E61626] px-4 text-xs font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
            >
              <UserPlus className="h-4 w-4" />
              <span>Add User &amp; Password</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {adminProfiles.map((prof) => (
              <div
                key={prof.user_id}
                className="rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0C131F] truncate">{prof.name}</p>
                  <p className="text-[11px] text-[#4C5766] truncate">{prof.email}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <select
                    aria-label={`Role for ${prof.email}`}
                    disabled={prof.user_id === actor.operatorId}
                    value={prof.role}
                    onChange={async (e) => {
                      const res = await updateOperatorRole(prof.user_id, e.target.value, actor);
                      if (res.ok) notify(`Updated ${prof.email} role to ${ROLE_LABELS[e.target.value]}.`);
                      else notify(res.error || 'Could not update role.', 'error');
                    }}
                    className="flex-1 sm:flex-initial min-w-0 min-h-[42px] sm:min-h-[34px] rounded-lg border border-[#D4CEC3] bg-white px-2.5 py-1 text-xs font-semibold text-[#0C131F] disabled:opacity-60"
                  >
                    <option value="super_admin">Super Administrator</option>
                    <option value="content_editor">Content &amp; SEO Editor</option>
                    <option value="crm_hr_manager">CRM &amp; Talent Manager</option>
                  </select>
                  {prof.user_id !== actor.operatorId && (
                    <button
                      type="button"
                      onClick={() => setDeleteUserTarget(prof)}
                      aria-label={`Permanently delete ${prof.email}`}
                      title={`Permanently delete ${prof.email}`}
                      className="min-h-[42px] min-w-[42px] sm:min-h-[34px] sm:min-w-[34px] shrink-0 inline-flex items-center justify-center rounded-lg border border-[#E2DDD4] bg-white text-[#E61626] hover:bg-[#E61626]/10 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* Database Sync Panel */}
      {isSupabaseConfigured && (
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C131F] text-[#FFD400] shrink-0">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#0C131F]">
                Database Status: <span className="text-[#E61626] uppercase">{dbStatus}</span>
              </p>
              <p className="text-xs text-[#4C5766] mt-0.5">
                Connected to {import.meta.env.VITE_SUPABASE_URL || 'configured Supabase project'}
              </p>
              {dbError && <p className="mt-1 text-xs font-mono text-[#E61626]">{dbError}</p>}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            <button
              type="button"
              disabled={syncing}
              onClick={handleRefresh}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-[#D4CEC3] px-3.5 text-xs font-semibold text-[#0C131F] hover:border-[#0C131F] cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} />
              <span>Pull Live Data</span>
            </button>
            {actor?.authSource === 'supabase' && dbStatus !== 'schema_missing' && (
              <button
                type="button"
                disabled={syncing}
                onClick={handleSeedOrPush}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#E61626] px-4 text-xs font-semibold text-white hover:bg-[#C4101E] cursor-pointer"
              >
                <Database className="h-3.5 w-3.5" />
                <span>Sync / Seed Database</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Security Posture Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#0C131F]">Database Row-Level Security</p>
            <p className="text-xs text-[#4C5766] mt-0.5">
              PostgreSQL enforces JWT authentication and operator role permissions on every request.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#E61626] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#0C131F]">Strict Role Isolation</p>
            <p className="text-xs text-[#4C5766] mt-0.5">
              Editors and CRM/Talent Managers can only view and modify their own belonging content.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#FF6B00] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#0C131F]">Immutable Audit Stream</p>
            <p className="text-xs text-[#4C5766] mt-0.5">
              Append-only operational trail visible exclusively to Super Administrators.
            </p>
          </div>
        </div>
      </div>

      <search className="rounded-2xl border border-[#E7DEC9] bg-white p-4">
        <div className="relative max-w-md">
          <Search className="h-4 w-4 text-[#667385] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            aria-label="Filter audit logs"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by actor email, action, module, or summary…"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] pl-10 pr-3 text-sm"
          />
        </div>
      </search>

      <div
        tabIndex={0}
        role="region"
        aria-label="Security audit log table"
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white lg:max-h-[520px]"
      >
        <table className="admin-table admin-table--stackable text-left text-sm">
          <thead className="bg-[#FAF8F4] border-b border-[#E7DEC9] text-xs font-bold uppercase tracking-wider text-[#4C5766]">
            <tr>
              <th scope="col" className="px-5 py-3.5">Timestamp</th>
              <th scope="col" className="px-5 py-3.5">Actor</th>
              <th scope="col" className="px-5 py-3.5">Action</th>
              <th scope="col" className="px-5 py-3.5">Module</th>
              <th scope="col" className="px-5 py-3.5">Event Summary</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F2ECE0]">
            {filtered.map((item) => (
              <tr key={item.id} className="hover:bg-[#FFFDF9]">
                <th scope="row" className="px-5 py-3.5 text-xs font-mono text-[#667385] whitespace-nowrap font-normal">
                  {new Date(item.timestamp).toLocaleString()}
                </th>
                <td data-label="Actor" className="px-5 py-3.5 text-xs font-semibold text-[#0C131F]">
                  {item.actorEmail}
                </td>
                <td data-label="Action" className="px-5 py-3.5">
                  <span className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-2 py-0.5 text-[11px] font-bold text-[#E61626]">
                    {item.action}
                  </span>
                </td>
                <td data-label="Module" className="px-5 py-3.5 text-xs text-[#4C5766] font-mono">
                  {item.module}
                </td>
                <td data-label="Summary" className="px-5 py-3.5 text-xs text-[#0C131F]">
                  {item.summary}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add User & Initial Password Modal (Super Admin Only) */}
      <AdminModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Add Operator User"
        subtitle="Create a new user account, assign their department role, and set their initial login password."
        maxWidthClass="max-w-xl"
      >
        <form onSubmit={handleCreateUserSubmit} className="space-y-5">
          {createError && (
            <div
              role="alert"
              className="rounded-xl border border-[#E61626]/30 bg-[#E61626]/8 px-4 py-3 text-xs font-semibold text-[#E61626]"
            >
              {createError}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="usr-email" className="block text-xs font-semibold text-[#0C131F] mb-1.5">
                Work Email <span className="text-[#E61626]">*</span>
              </label>
              <input
                id="usr-email"
                required
                autoFocus
                type="email"
                autoComplete="off"
                value={userForm.email}
                onChange={(e) => setUserForm((p) => ({ ...p, email: e.target.value }))}
                placeholder="operator@uktekhood.in"
                className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="usr-name" className="block text-xs font-semibold text-[#0C131F] mb-1.5">
                Full Name <span className="text-[#E61626]">*</span>
              </label>
              <input
                id="usr-name"
                required
                type="text"
                value={userForm.name}
                onChange={(e) => setUserForm((p) => ({ ...p, name: e.target.value }))}
                placeholder="Kavya Patil"
                className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="usr-title" className="block text-xs font-semibold text-[#0C131F] mb-1.5">
                Designation / Title
              </label>
              <input
                id="usr-title"
                type="text"
                value={userForm.title}
                onChange={(e) => setUserForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Product & SEO Lead"
                className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="usr-role" className="block text-xs font-semibold text-[#0C131F] mb-1.5">
                Assigned Role <span className="text-[#E61626]">*</span>
              </label>
              <select
                id="usr-role"
                value={userForm.role}
                onChange={(e) => setUserForm((p) => ({ ...p, role: e.target.value }))}
                className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm font-medium text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
              >
                <option value="content_editor">Content &amp; SEO Editor</option>
                <option value="crm_hr_manager">CRM &amp; Talent Manager</option>
                <option value="super_admin">Super Administrator</option>
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="usr-pass" className="block text-xs font-semibold text-[#0C131F]">
                Initial Password <span className="text-[#E61626]">*</span>
              </label>
              <button
                type="button"
                aria-pressed={showPass}
                onClick={() => setShowPass((p) => !p)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#4C5766] hover:text-[#0C131F] cursor-pointer"
              >
                {showPass ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                <span>{showPass ? 'Hide' : 'Show'}</span>
              </button>
            </div>
            <input
              id="usr-pass"
              required
              minLength={8}
              maxLength={128}
              type={showPass ? 'text' : 'password'}
              autoComplete="new-password"
              value={userForm.password}
              onChange={(e) => setUserForm((p) => ({ ...p, password: e.target.value }))}
              placeholder="Min 8 chars (upper, lower, number, symbol)"
              className="w-full min-h-[44px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-sm text-[#0C131F] focus:border-[#E61626] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] p-4 space-y-1">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#E61626]">
              Permitted Scope · {ROLE_LABELS[userForm.role]}
            </p>
            <p className="text-xs leading-relaxed text-[#4C5766]">
              {userForm.role === 'content_editor' &&
                'Services, SaaS Products, Digital Platforms, Case Studies, Blogs & Announcements, Website Media, SEO Metadata, and Website Content.'}
              {userForm.role === 'crm_hr_manager' &&
                'Career Opportunities, Candidate Applications, Business Enquiries, and Customer Leads Pipeline.'}
              {userForm.role === 'super_admin' &&
                'Full governance across all 11 modules plus Operator Users, Backups, and Security Audit Logs.'}
            </p>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 pt-3 border-t border-[#E7DEC9]">
            <button
              type="button"
              onClick={() => setCreateOpen(false)}
              className="min-h-[44px] w-full sm:w-auto rounded-lg border border-[#D4CEC3] bg-white px-5 text-sm font-semibold text-[#0C131F] hover:bg-[#FAF8F4] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creating}
              className="min-h-[44px] w-full sm:w-auto rounded-lg bg-[#E61626] px-5 text-sm font-semibold text-white hover:bg-[#C4101E] disabled:opacity-55 cursor-pointer"
            >
              {creating ? 'Creating Account…' : 'Create User'}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDeleteDialog
        open={Boolean(deleteUserTarget)}
        onClose={() => setDeleteUserTarget(null)}
        title="Permanently Delete Operator User"
        message={`Permanently delete ${deleteUserTarget?.email} (${deleteUserTarget?.name}) from Supabase Authentication and Admin Profiles? Their email ID will be permanently removed and freed.`}
        confirmLabel="Delete User Permanently"
        onConfirm={async () => {
          const target = deleteUserTarget;
          if (!target) return;
          const res = await removeOperatorProfile(target.user_id, target.email, actor);
          if (res.ok) {
            notify(`Permanently deleted user ${target.email}.`);
          } else {
            notify(res.error || 'Could not permanently delete user.', 'error');
          }
        }}
      />

      <AdminModal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Confirm Factory Reset"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleReset} className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#E61626]/25 bg-[#E61626]/5 p-4">
            <ShieldAlert className="h-5 w-5 text-[#E61626] shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-[#0C131F]">
              This will restore all Services, Products, Platforms, Case Studies, Blogs, Enquiries, Leads, Media, SEO, and Content to the initial UK TekHood baseline. Type <strong>RESET UK TEKHOOD</strong> below to confirm.
            </p>
          </div>
          <input
            type="text"
            required
            aria-label="Confirmation phrase"
            value={resetPhrase}
            onChange={(e) => setResetPhrase(e.target.value)}
            placeholder="RESET UK TEKHOOD"
            className="w-full min-h-[42px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3 text-sm font-mono"
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 sm:gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirmResetOpen(false)}
              className="min-h-[44px] sm:min-h-[42px] w-full sm:w-auto rounded-lg border border-[#D4CEC3] px-4 text-sm font-semibold text-[#0C131F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetPhrase.trim() !== 'RESET UK TEKHOOD'}
              className="min-h-[44px] sm:min-h-[42px] w-full sm:w-auto rounded-lg bg-[#E61626] px-4 text-sm font-semibold text-white disabled:opacity-45 cursor-pointer"
            >
              Confirm Reset
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
