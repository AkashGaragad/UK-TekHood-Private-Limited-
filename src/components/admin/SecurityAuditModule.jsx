import React, { useMemo, useState } from 'react';
import {
  Database,
  Download,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Upload,
  Users,
} from 'lucide-react';
import { useSiteData } from '../../context/SiteDataContext';
import { AdminModal } from './AdminDialog';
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
    exportBackupJson,
    importBackupJson,
    resetToFactoryDefaults,
  } = useSiteData();

  const [query, setQuery] = useState('');
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [resetPhrase, setResetPhrase] = useState('');
  const [syncing, setSyncing] = useState(false);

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
      notify('Synchronized local CMS state into Supabase PostgreSQL.');
    } else {
      notify(res.error || 'Could not sync to Supabase.', 'error');
    }
  };

  const handleRefresh = async () => {
    setSyncing(true);
    await refreshFromSupabase({ includeProtected: actor?.authSource === 'supabase' });
    setSyncing(false);
    notify('Refreshed live state from Supabase.');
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
            Security, Supabase Sync & Audit Log
          </h2>
          <p className="text-sm text-[#4C5766]">
            Manage Supabase synchronization, RBAC operator roles, JSON backups, and immutable audit events.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-[#0C131F] px-4 text-xs font-semibold text-white hover:bg-[#1E2B3E] cursor-pointer"
          >
            <Download className="h-4 w-4 text-[#F5A623]" />
            <span>Export JSON Backup</span>
          </button>
          <label className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#D4CEC3] bg-white px-4 text-xs font-semibold text-[#0C131F] hover:border-[#0C131F] cursor-pointer">
            <Upload className="h-4 w-4" />
            <span>Import Backup</span>
            <input type="file" accept="application/json" onChange={handleImport} className="sr-only" />
          </label>
          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-[#C8102E]/40 bg-[#C8102E]/8 px-4 text-xs font-semibold text-[#C8102E] hover:bg-[#C8102E]/15 cursor-pointer"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Factory Reset</span>
          </button>
        </div>
      </div>

      {/* Supabase Sync Panel */}
      {isSupabaseConfigured && (
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C131F] text-[#F5A623] shrink-0">
              <Database className="h-5 w-5" />
            </span>
            <div>
              <p className="text-sm font-bold text-[#0C131F]">
                Supabase PostgreSQL & Storage Status:{' '}
                <span className="text-[#C8102E] uppercase">{dbStatus}</span>
              </p>
              <p className="text-xs text-[#4C5766] mt-0.5">
                {dbStatus === 'schema_missing'
                  ? 'Run supabase/schema.sql in your Supabase SQL Editor to create all tables, RLS policies, and the site-media bucket.'
                  : `Connected to ${import.meta.env.VITE_SUPABASE_URL || 'configured Supabase project'}`}
              </p>
              {dbError && <p className="mt-1 text-xs font-mono text-[#C8102E]">{dbError}</p>}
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
              <span>Pull from Supabase</span>
            </button>
            {actor?.authSource === 'supabase' && dbStatus !== 'schema_missing' && (
              <button
                type="button"
                disabled={syncing}
                onClick={handleSeedOrPush}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-[#C8102E] px-4 text-xs font-semibold text-white hover:bg-[#A60D26] cursor-pointer"
              >
                <Database className="h-3.5 w-3.5" />
                <span>Push / Seed to Supabase</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Supabase RBAC Admin Profiles */}
      {actor?.authSource === 'supabase' && adminProfiles.length > 0 && (
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-[#C8102E]" />
            <h3 className="font-display text-base font-bold text-[#0C131F]">
              Supabase Admin Operators (RBAC)
            </h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {adminProfiles.map((prof) => (
              <div
                key={prof.user_id}
                className="rounded-xl border border-[#E7DEC9] bg-[#FAF8F4] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#0C131F] truncate">{prof.name}</p>
                  <p className="text-[11px] text-[#4C5766] truncate">{prof.email}</p>
                </div>
                <select
                  aria-label={`Role for ${prof.email}`}
                  disabled={prof.user_id === actor.operatorId}
                  value={prof.role}
                  onChange={async (e) => {
                    const res = await updateOperatorRole(prof.user_id, e.target.value, actor);
                    if (res.ok) notify(`Updated ${prof.email} role to ${ROLE_LABELS[e.target.value]}.`);
                    else notify(res.error || 'Could not update role.', 'error');
                  }}
                  className="rounded-lg border border-[#D4CEC3] bg-white px-2.5 py-1 text-xs font-semibold text-[#0C131F] disabled:opacity-60"
                >
                  <option value="super_admin">Super Admin</option>
                  <option value="content_editor">Content & SEO Editor</option>
                  <option value="crm_hr_manager">CRM & Talent Manager</option>
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Security Posture Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#0C131F]">Supabase Auth & RLS</p>
            <p className="text-xs text-[#4C5766] mt-0.5">
              PostgreSQL Row-Level Security verifies JWT and admin_profiles role on every mutation.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#C8102E] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#0C131F]">Role-Based Access Control</p>
            <p className="text-xs text-[#4C5766] mt-0.5">
              Module-level permissions isolate Super Admin, Content/SEO Editor, and CRM/Talent roles.
            </p>
          </div>
        </div>
        <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 flex items-start gap-3">
          <ShieldCheck className="h-5 w-5 text-[#FF5A00] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#0C131F]">XSS & CSV Formula Hygiene</p>
            <p className="text-xs text-[#4C5766] mt-0.5">
              URL scheme allowlisting, SVG upload blocking, and CSV formula neutralization active.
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
        className="admin-table-wrap rounded-2xl border border-[#E7DEC9] bg-white max-h-[520px]"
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
                  <span className="rounded-md bg-[#FAF5EC] border border-[#E7DEC9] px-2 py-0.5 text-[11px] font-bold text-[#C8102E]">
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

      <AdminModal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Confirm Factory Reset"
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleReset} className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl border border-[#C8102E]/25 bg-[#C8102E]/5 p-4">
            <ShieldAlert className="h-5 w-5 text-[#C8102E] shrink-0 mt-0.5" />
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
          <div className="flex justify-end gap-3">
            <button
              type="button"
              autoFocus
              onClick={() => setConfirmResetOpen(false)}
              className="min-h-[42px] rounded-lg border border-[#D4CEC3] px-4 text-sm font-semibold text-[#0C131F] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={resetPhrase.trim() !== 'RESET UK TEKHOOD'}
              className="min-h-[42px] rounded-lg bg-[#C8102E] px-4 text-sm font-semibold text-white disabled:opacity-45 cursor-pointer"
            >
              Confirm Reset
            </button>
          </div>
        </form>
      </AdminModal>
    </div>
  );
}
