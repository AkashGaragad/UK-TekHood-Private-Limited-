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
import { getSupabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import {
  MAX_FAILED_ATTEMPTS,
  SESSION_TTL_MS,
  clearLockoutState,
  getLockoutState,
  isValidRole,
  recordFailedAuthAttempt,
  saveAdminSession,
  validateEmail,
  validatePasswordStrength,
} from '../../utils/adminSecurity';

const ROLE_SCOPES = [
  {
    role: 'Super Administrator',
    scope: 'Full control over Website, Mobile, ERP & SaaS Services, Products, Editorial, CRM, Media, SEO, Content & Team Access.',
  },
  {
    role: 'Content & SEO Editor',
    scope: 'Manages Services, SaaS Applications, Digital Platforms, Case Studies, Blogs, Media, SEO & Website Copy.',
  },
  {
    role: 'CRM & Talent Manager',
    scope: 'Manages Business Enquiries, Customer Leads Pipeline, Career Opportunities & Candidate Applications.',
  },
];

export default function AdminLogin({ onAuthenticated }) {
  const { dbStatus, websiteContent } = useSiteData();
  const [authTab, setAuthTab] = useState('signin'); // 'signin' | 'setup' (setup only shown when no super_admin exists)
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
    if (!schemaReady) return;
    getSupabase()
      .then((supabase) => supabase?.rpc('has_any_admin'))
      .then((res) => {
        if (res && !res.error && typeof res.data === 'boolean') {
          setHasExistingAdmin(res.data);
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

  const resolveSupabaseProfile = async (supabase, user, fallbackName) => {
    // 1. Check existing profile first
    const { data: existing } = await supabase
      .from('admin_profiles')
      .select('*')
      .eq('user_id', user.id)
      .maybeSingle();

    if (existing) return existing;

    // 2. Claim via SECURITY DEFINER RPC (handles first super_admin OR pre-authorized admin_invites role)
    const { data: claimed, error: rpcErr } = await supabase.rpc('claim_admin_profile', {
      fallback_name: fallbackName || user.user_metadata?.name || null,
    });

    if (!rpcErr && claimed && isValidRole(claimed.role)) {
      return claimed;
    }

    throw new Error(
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

    const supabase = await getSupabase();
    if (!isSupabaseConfigured || !supabase || !schemaReady) {
      setError('Administration service is currently unavailable. Please contact the system administrator.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Please enter a valid work email address.');
      return;
    }
    if (!password) {
      setError('Please enter your operator password.');
      return;
    }

    if (authTab === 'setup' && !hasExistingAdmin) {
      const strength = validatePasswordStrength(password);
      if (!strength.valid) {
        setError(strength.message);
        return;
      }
    }

    setSubmitting(true);
    try {
      if (authTab === 'setup' && !hasExistingAdmin) {
        const { data, error: signUpErr } = await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/admin`,
            data: { name: fullName.trim() || 'UK TekHood Admin' },
          },
        });
        if (signUpErr) {
          setError('Unable to initialize operator account. Please verify your details and password policy.');
          return;
        }
        if (!data.session) {
          setInfoMsg(
            'Verification link sent to your email. Confirm your address, then sign in on the Operator Sign In tab.'
          );
          setAuthTab('signin');
          return;
        }
        const profile = await resolveSupabaseProfile(supabase, data.user, fullName.trim());
        clearLockoutState();
        const sessionObj = {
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
        email: email.trim().toLowerCase(),
        password,
      });

      if (signInErr) {
        const next = recordFailedAuthAttempt();
        if (next.lockedUntil) {
          setLockSeconds(Math.ceil((next.lockedUntil - Date.now()) / 1000));
          setError('Too many failed sign-in attempts. Locked for 60 seconds.');
        } else {
          const remaining = Math.max(0, MAX_FAILED_ATTEMPTS - next.attempts);
          setError(
            `Invalid work email or password. (${remaining} attempt${remaining === 1 ? '' : 's'} remaining)`
          );
        }
        return;
      }

      const profile = await resolveSupabaseProfile(supabase, data.user);
      clearLockoutState();
      const sessionObj = {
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
    <div className="min-h-screen bg-[#0B1324] text-white flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(245,158,11,0.14),transparent_48%)]"
      />
      <div className="relative mx-auto w-full max-w-5xl flex flex-wrap items-center justify-between gap-3">
        <Link
          to="/"
          className="min-h-[44px] inline-flex items-center gap-2 text-sm font-semibold text-slate-300 hover:text-amber-300 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to {company.shortName || 'UK TekHood'} Website</span>
        </Link>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold text-slate-200">
            <Building2 className="h-3.5 w-3.5 text-amber-400" />
            {company.hqSummary || 'Bengaluru & Hubballi–Dharwad, Karnataka'}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/8 px-3 py-1 text-xs font-semibold text-slate-200">
            <Lock className="h-3.5 w-3.5 text-amber-400" />
            Role-Restricted Access
          </span>
        </div>
      </div>

      <div className="relative mx-auto w-full max-w-5xl my-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Corporate Control Plane Information */}
        <div className="lg:col-span-5 space-y-6 pt-2">
          <TekHoodLogo variant="dark" size="lg" />
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
              {company.legalName || 'UK TekHood Private Limited'} · Corporate Governance
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
              UK TekHood Control Plane
            </h1>
            <p className="text-sm leading-relaxed text-slate-300">
              Centralized operations portal for {company.legalName || 'UK TekHood Private Limited'} — governing Website Development, Mobile Application Development, ERPs Development, SaaS Application Development, digital products like UK RentServe, and customer intake.
            </p>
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

          <div className="rounded-3xl border border-slate-200/80 bg-white text-[#0F172A] p-6 sm:p-8 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1324] text-amber-400">
                  <KeyRound className="h-5 w-5" />
                </span>
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0F172A]">
                    {authTab === 'setup' && !hasExistingAdmin
                      ? 'Initialize Super Admin'
                      : 'Operator Sign In'}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {authTab === 'setup' && !hasExistingAdmin
                      ? 'Create the primary Super Administrator account'
                      : 'Sign in with credentials issued by your Super Administrator'}
                  </p>
                </div>
              </div>

              {schemaReady && !hasExistingAdmin && (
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
                    First-Time Setup
                  </button>
                </div>
              )}
            </div>

            {error && (
              <div
                role="alert"
                aria-live="assertive"
                className="mb-5 rounded-xl border border-[#E61626]/30 bg-[#E61626]/8 px-4 py-3 text-xs font-semibold text-[#E61626]"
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
              {authTab === 'setup' && !hasExistingAdmin && schemaReady && (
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
                  <span aria-hidden="true" className="text-[#E61626]">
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
                  className="w-full min-h-[48px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-base text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#E61626] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label
                    htmlFor="admin-password"
                    className="block text-sm font-semibold text-[#0C131F]"
                  >
                    Password{' '}
                    <span aria-hidden="true" className="text-[#E61626]">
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
                  minLength={8}
                  maxLength={128}
                  autoComplete={authTab === 'setup' ? 'new-password' : 'current-password'}
                  enterKeyHint="done"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError('');
                  }}
                  placeholder={
                    authTab === 'setup'
                      ? 'Min 8 chars (upper, lower, number, symbol)'
                      : 'Enter password'
                  }
                  className="w-full min-h-[48px] rounded-lg border border-[#D4CEC3] bg-[#FAF8F4] px-3.5 text-base text-[#0C131F] placeholder:text-[#8D99A8] focus:border-[#E61626] focus:bg-white focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting || lockSeconds > 0 || !schemaReady}
                className="min-h-[48px] w-full inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#F59E0B] to-[#FBBF24] px-6 text-sm font-bold text-[#0B1324] shadow-sm hover:brightness-105 disabled:opacity-55 transition-all cursor-pointer"
              >
                {authTab === 'setup' && !hasExistingAdmin ? (
                  <UserPlus className="h-4 w-4" />
                ) : (
                  <Lock className="h-4 w-4" />
                )}
                <span>
                  {lockSeconds > 0
                    ? `Locked (${lockSeconds}s)`
                    : submitting
                    ? 'Verifying…'
                    : authTab === 'setup' && !hasExistingAdmin
                    ? 'Create Super Admin Account'
                    : 'Sign In to Workspace'}
                </span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <p className="relative mx-auto text-center text-xs text-slate-400">
        © {new Date().getFullYear()} {company.legalName || 'UK TekHood Private Limited'} · Restricted Corporate Portal
      </p>
    </div>
  );
}
