import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowLeft,
  Building2,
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

const ROLE_SCOPES = [
  {
    role: 'Super Administrator',
    scope: 'Full control over Services, Products, Platforms, Editorial, CRM, Media, SEO, Content & Team Access.',
  },
  {
    role: 'Content & SEO Editor',
    scope: 'Manages Services, SaaS Products, Digital Platforms, Case Studies, Blogs, Media, SEO & Website Copy.',
  },
  {
    role: 'CRM & Talent Manager',
    scope: 'Manages Business Enquiries, Customer Leads Pipeline, Career Opportunities & Candidate Applications.',
  },
];

export default function AdminLogin({ onAuthenticated }) {
  const { dbStatus, websiteContent } = useSiteData();
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'activate'
  const [hasExistingAdmin, setHasExistingAdmin] = useState(true);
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
  const company = websiteContent?.company || {};

  useEffect(() => {
    if (!schemaReady || !supabase) return;
    supabase
      .rpc('has_any_admin')
      .then(({ data, error: rpcErr }) => {
        if (!rpcErr && typeof data === 'boolean') {
          setHasExistingAdmin(data);
        }
      })
      .catch(() => {});
  }, [schemaReady]);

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
    // 1. Check existing profile first
    const { data: existing } = await supabase
      .from('admin_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) return existing;

    // 2. Claim via RPC (handles first super_admin OR pre-authorized admin_invites role)
    const { data: claimed, error: rpcErr } = await supabase.rpc('claim_admin_profile', {
      fallback_name: fallbackName || user.user_metadata?.name || null,
    });

    if (!rpcErr && claimed) {
      return claimed;
    }

    // 3. Backwards-compatible fallback if schema.sql hasn't been updated with claim_admin_profile RPC yet
    if (rpcErr && String(rpcErr.message || '').toLowerCase().includes('claim_admin_profile')) {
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
      if (!insertErr && created) return created;
    }

    throw new Error(
      rpcErr?.message ||
        'Access denied: your account is not assigned an authorized operator role. Ask a Super Administrator to authorize your email.'
    );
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

    if (!isSupabaseConfigured || !supabase || !schemaReady) {
      setError('Administration service is currently unavailable. Please contact the system administrator.');
      return;
    }

    if (!email.trim() || !password) {
      setError('Please enter both your operator email and password.');
      return;
    }

    setSubmitting(true);
    try {
      if (authTab === 'activate') {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
            data: { name: fullName.trim() || 'UK TekHood Operator' },
          },
        });
        if (signUpErr) {
          setError(signUpErr.message);
          return;
        }
        if (!data.session) {
          setInfoMsg(
            'Verification link sent to your email. Confirm your address, then sign in on the Operator Sign In tab.'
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FAF5EC] to-[#FFFDF9] bg-arch-grid-light flex flex-col justify-between p-4 sm:p-8">
      <div className="mx-auto w-full max-w-5xl flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#4C5766] hover:text-[#C8102E]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {company.shortName || 'UK TekHood'} Website</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DEC9] bg-white px-3 py-1 text-xs font-semibold text-[#0C131F]">
            <Building2 className="h-3.5 w-3.5 text-[#FF5A00]" />
            {company.hqSummary || 'Hubballi–Dharwad & Bengaluru, Karnataka'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7DEC9] bg-white px-3 py-1 text-xs font-semibold text-[#0C131F]">
            <Lock className="h-3.5 w-3.5 text-[#C8102E]" />
            Role-Restricted Access
          </span>
        </div>
      </div>

      <div className="mx-auto w-full max-w-5xl my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Corporate Control Plane Information */}
        <div className="lg:col-span-5 space-y-6 pt-2">
          <TekHoodLogo variant="light" size="lg" />
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#C8102E]">
              {company.legalName || 'UK TekHood Pvt Ltd'} · Corporate Governance
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0C131F]">
              UK TekHood Control Plane
            </h1>
            <p className="text-sm leading-relaxed text-[#4C5766]">
              Centralized operations portal for {company.legalName || 'UK TekHood Pvt Ltd'} — governing enterprise ERP services, SaaS products, regional digital platforms including UK RentServe, editorial publishing, and customer intake.
            </p>
          </div>

          <div className="rounded-2xl border border-[#E7DEC9] bg-white p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0C131F]">
              <ShieldCheck className="h-4 w-4 text-[#C8102E]" />
              <span>Authorized Department Portals</span>
            </div>
            <div className="space-y-3 divide-y divide-[#F2ECE0]">
              {ROLE_SCOPES.map((item) => (
                <div key={item.role} className="pt-2.5 first:pt-0">
                  <p className="text-xs font-bold text-[#0C131F]">{item.role}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-[#4C5766]">{item.scope}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div className="lg:col-span-7 space-y-4">
          {!schemaReady && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex items-start gap-3 text-xs text-amber-950">
              <AlertTriangle className="h-4 w-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Administration Database Offline</p>
                <p className="mt-0.5">
                  Database tables or environment credentials are not yet active for this deployment.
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
                    {authTab === 'activate'
                      ? hasExistingAdmin
                        ? 'Activate Invited Operator'
                        : 'Initialize Super Admin'
                      : 'Operator Sign In'}
                  </h2>
                  <p className="text-xs text-[#667385]">
                    {authTab === 'activate'
                      ? hasExistingAdmin
                        ? 'Set a password for an email authorized by your Super Administrator'
                        : 'Create the primary Super Administrator account'
                      : 'Sign in to access your role-assigned workspace'}
                  </p>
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
                      setAuthTab('activate');
                      setError('');
                    }}
                    className={`rounded-md px-3 py-1.5 cursor-pointer ${
                      authTab === 'activate' ? 'bg-[#0C131F] text-white' : 'text-[#4C5766]'
                    }`}
                  >
                    {hasExistingAdmin ? 'Accept Invite' : 'First-Time Setup'}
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
              {authTab === 'activate' && schemaReady && (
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
                  Work Email{' '}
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
                  placeholder="name@uktekhood.in"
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
                  autoComplete={authTab === 'activate' ? 'new-password' : 'current-password'}
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={
                    authTab === 'activate' ? 'Minimum 6 characters' : 'Enter password'
                  }
                  className="w-full min-h-[48px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-base text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#C8102E] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || lockSeconds > 0 || !schemaReady}
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-lg bg-[#C8102E] px-6 text-sm font-semibold text-white hover:bg-[#A60D26] disabled:opacity-55 transition-colors cursor-pointer"
              >
                {authTab === 'activate' ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                <span>
                  {lockSeconds > 0
                    ? `Locked (${lockSeconds}s)`
                    : submitting
                    ? 'Verifying…'
                    : authTab === 'activate'
                    ? hasExistingAdmin
                      ? 'Activate Operator Access'
                      : 'Create Super Admin Account'
                    : 'Sign In to Workspace'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <p className="mx-auto text-center text-xs text-[#667385]">
        © {new Date().getFullYear()} {company.legalName || 'UK TekHood Pvt Ltd'} · Restricted Corporate Portal
      </p>
    </div>
  );
}
