import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Database,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { TekHoodLogo } from '../brand/BrandLogo';
import { useSiteData } from '../../context/SiteDataContext';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import {
  MAX_FAILED_ATTEMPTS,
  SESSION_TTL_MS,
  clearLockoutState,
  getLockoutState,
  recordFailedAuthAttempt,
  saveAdminSession,
} from '../../utils/adminSecurity';

export default function AdminLogin({ onAuthenticated }) {
  const { dbStatus } = useSiteData();
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'setup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [lockSeconds, setLockSeconds] = useState(0);

  const schemaReady =
    isSupabaseConfigured && (dbStatus === 'connected_seeded' || dbStatus === 'connected_empty');

  useEffect(() => {
    const checkLock = () => {
      const state = getLockoutState();
      if (state.lockedUntil && state.lockedUntil > Date.now()) {
        setLockSeconds(Math.ceil((state.lockedUntil - Date.now()) / 1000));
      } else {
        setLockSeconds(0);
      }
    };
    checkLock();
    const timer = setInterval(checkLock, 1000);
    return () => clearInterval(timer);
  }, []);

  const resolveSupabaseProfile = async (user, fallbackName) => {
    const { data: existing } = await supabase
      .from('admin_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) return existing;

    const { data: created, error: insertErr } = await supabase
      .from('admin_profiles')
      .insert({
        user_id: user.id,
        email: user.email,
        name: fallbackName || user.user_metadata?.name || user.email.split('@')[0],
        title: 'Principal Systems Admin',
        role: 'super_admin',
      })
      .select('*')
      .single();

    if (insertErr) {
      throw new Error(
        'Signed in, but no admin_profiles role exists for this account. Contact a Super Administrator.'
      );
    }
    return created;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMsg('');

    const lockout = getLockoutState();
    if (lockout.lockedUntil && Date.now() < lockout.lockedUntil) {
      const secs = Math.ceil((lockout.lockedUntil - Date.now()) / 1000);
      setLockSeconds(secs);
      setError(`Too many failed attempts. Please wait ${secs}s before retrying.`);
      return;
    }

    if (!isSupabaseConfigured || !supabase) {
      setError(
        'Supabase environment variables (VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY) are not configured.'
      );
      return;
    }

    if (!schemaReady) {
      setError(
        'Database schema not initialized. Run supabase/schema.sql in your Supabase SQL Editor first.'
      );
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both your operator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      if (authTab === 'setup') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
            data: { name: fullName.trim() || 'UK TekHood Admin' },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (!data.session) {
          setInfoMsg(
            'Account created. Confirm your email address via the verification link, then sign in.'
          );
          setAuthTab('signin');
          return;
        }
        const profile = await resolveSupabaseProfile(data.user, fullName.trim());
        clearLockoutState();
        const sessionObj = {
          token: data.session.access_token,
          operatorId: profile.user_id,
          email: profile.email,
          name: profile.name,
          title: profile.title,
          role: profile.role,
          authSource: 'supabase',
          issuedAt: Date.now(),
          expiresAt: Date.now() + SESSION_TTL_MS,
          lastActivityAt: Date.now(),
        };
        saveAdminSession(sessionObj);
        onAuthenticated(sessionObj);
        return;
      }

      const { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInErr) {
        const next = recordFailedAuthAttempt();
        if (next.lockedUntil) {
          setLockSeconds(Math.ceil((next.lockedUntil - Date.now()) / 1000));
          setError('Too many failed sign-in attempts. Locked for 30 seconds.');
        } else {
          setError(
            `${signInErr.message} (${MAX_FAILED_ATTEMPTS - next.attempts} attempts remaining)`
          );
        }
        return;
      }

      const profile = await resolveSupabaseProfile(data.user);
      clearLockoutState();
      const sessionObj = {
        token: data.session.access_token,
        operatorId: profile.user_id,
        email: profile.email,
        name: profile.name,
        title: profile.title,
        role: profile.role,
        authSource: 'supabase',
        issuedAt: Date.now(),
        expiresAt: Date.now() + SESSION_TTL_MS,
        lastActivityAt: Date.now(),
      };
      saveAdminSession(sessionObj);
      onAuthenticated(sessionObj);
    } catch (err) {
      setError(err?.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  };

  const dbBadge = (() => {
    if (!isSupabaseConfigured)
      return { text: 'Supabase Not Configured', tone: 'bg-[#C8102E]/10 text-[#C8102E]' };
    if (dbStatus === 'connected_seeded')
      return { text: 'Supabase Connected (Live)', tone: 'bg-emerald-100 text-emerald-800' };
    if (dbStatus === 'connected_empty')
      return { text: 'Supabase Ready (Unseeded)', tone: 'bg-amber-100 text-amber-800' };
    if (dbStatus === 'schema_missing')
      return { text: 'Schema Pending (Run schema.sql)', tone: 'bg-amber-100 text-amber-800' };
    if (dbStatus === 'checking')
      return { text: 'Checking Supabase…', tone: 'bg-slate-100 text-slate-700' };
    return { text: 'Connection Issue', tone: 'bg-[#C8102E]/10 text-[#C8102E]' };
  })();

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] bg-arch-grid-light flex flex-col justify-between p-4 sm:p-8">
      <div className="mx-auto w-full max-w-5xl flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4C5766] hover:text-[#C8102E]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Public Website</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${dbBadge.tone}`}
          >
            <Database className="h-3.5 w-3.5" />
            {dbBadge.text}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DEC9] bg-white px-3 py-1 text-xs font-semibold text-[#0C131F]">
            <Lock className="h-3.5 w-3.5 text-[#C8102E]" />
            RBAC Protected
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6 pt-2">
          <TekHoodLogo variant="light" size="lg" />
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
              Dynamic Administration Console
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C131F]">
              UK TekHood Control Plane
            </h1>
            <p className="text-sm leading-relaxed text-[#4C5766]">
              Authorized administration portal powered by Supabase Auth, PostgreSQL Row-Level
              Security, and Storage for managing all 11 site &amp; CRM modules.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0C131F]">
              <ShieldCheck className="h-4 w-4 text-[#C8102E]" />
              <span>Production Security Controls</span>
            </div>
            <ul className="space-y-2 text-xs text-[#4C5766]">
              <li>• Supabase JWT authentication + PostgreSQL RLS role verification</li>
              <li>• Role-Based Access Control (Super Admin, Editor, CRM/HR)</li>
              <li>• 5-attempt rate limiting &amp; 15-minute idle session auto-lock</li>
              <li>• Immutable audit trail &amp; no-index SEO protection</li>
            </ul>
          </div>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {!schemaReady && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-950">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Supabase Setup Required Before Sign-In</p>
                <p className="mt-0.5">
                  {!isSupabaseConfigured
                    ? 'Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in your environment variables.'
                    : 'Run supabase/schema.sql in your Supabase Dashboard SQL Editor to initialize tables, RLS policies, and storage.'}
                </p>
              </div>
            </div>
          )}

          <div className="rounded-2xl border border-[#E2DDD4] bg-white p-6 sm:p-8 shadow-md">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0C131F] text-[#F5A623]">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0C131F]">
                    {authTab === 'setup' ? 'First-Time Admin Setup' : 'Operator Sign In'}
                  </h2>
                  <p className="text-xs text-[#667385]">Authenticated via Supabase Auth</p>
                </div>
              </div>

              {schemaReady && (
                <div className="flex rounded-lg border border-[#E2DDD4] bg-[#FAF8F4] p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('signin');
                      setError('');
                    }}
                    className={`rounded-md px-3 py-1.5 cursor-pointer ${
                      authTab === 'signin' ? 'bg-[#0C131F] text-white' : 'text-[#4C5766]'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('setup');
                      setError('');
                    }}
                    className={`rounded-md px-3 py-1.5 cursor-pointer ${
                      authTab === 'setup' ? 'bg-[#0C131F] text-white' : 'text-[#4C5766]'
                    }`}
                  >
                    Create First Admin
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-5 rounded-xl border border-[#C8102E]/30 bg-[#C8102E]/8 px-4 py-3 text-xs font-semibold text-[#C8102E]"
              >
                {error}
              </div>
            )}

            {infoMsg && (
              <div
                role="status"
                className="mb-5 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900"
              >
                {infoMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {authTab === 'setup' && schemaReady && (
                <div>
                  <label
                    htmlFor="admin-fullname"
                    className="block text-sm font-semibold text-[#0C131F] mb-1.5"
                  >
                    Full Name
                  </label>
                  <input
                    id="admin-fullname"
                    name="name"
                    type="text"
                    autoComplete="name"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Full Name"
                    className="w-full min-h-[48px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-base text-[#0C131F]"
                  />
                </div>
              )}

              <div>
                <label
                  htmlFor="admin-email"
                  className="block text-sm font-semibold text-[#0C131F] mb-1.5"
                >
                  Operator Email{' '}
                  <span aria-hidden="true" className="text-[#C8102E]">
                    *
                  </span>
                </label>
                <input
                  id="admin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="username"
                  spellCheck="false"
                  autoCorrect="off"
                  autoCapitalize="none"
                  enterKeyHint="next"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder="operator@uktekhood.in"
                  className="w-full min-h-[48px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-base text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#C8102E] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-semibold text-[#0C131F]"
                  >
                    Password{' '}
                    <span aria-hidden="true" className="text-[#C8102E]">
                      *
                    </span>
                  </label>
                  <button
                    type="button"
                    aria-pressed={showPassword}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4C5766] hover:text-[#0C131F] cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="h-3.5 w-3.5" />
                    ) : (
                      <Eye className="h-3.5 w-3.5" />
                    )}
                    <span>{showPassword ? 'Hide' : 'Show'}</span>
                  </button>
                </div>
                <input
                  id="admin-password"
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  autoComplete={authTab === 'setup' ? 'new-password' : 'current-password'}
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={
                    authTab === 'setup' ? 'Minimum 6 characters' : 'Enter operator password'
                  }
                  className="w-full min-h-[48px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-base text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#C8102E] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || lockSeconds > 0 || !schemaReady}
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C8102E] px-6 text-sm font-semibold text-white hover:bg-[#A60D26] disabled:opacity-55 transition-colors cursor-pointer"
              >
                {authTab === 'setup' ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                <span>
                  {lockSeconds > 0
                    ? `Locked (${lockSeconds}s)`
                    : submitting
                    ? 'Authenticating…'
                    : authTab === 'setup'
                    ? 'Register & Bootstrap Super Admin'
                    : 'Sign In to Admin Console'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <p className="mx-auto text-center text-xs text-[#667385]">
        UK TekHood Pvt Ltd · Supabase-Backed Administration Environment · All actions are
        audit-logged.
      </p>
    </div>
  );
}
