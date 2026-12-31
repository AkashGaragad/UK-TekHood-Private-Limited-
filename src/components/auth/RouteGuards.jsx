import React from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import {
  ALL_ADMIN_MODULES,
  ALLOWED_ROLES,
  hasModuleAccess,
  isValidRole,
} from '../../utils/adminSecurity';

/**
 * Central route authorization manifest documenting public vs. protected route policies.
 */
export const ROUTE_ACCESS_POLICY = {
  public: [
    '/',
    '/about',
    '/it-services',
    '/saas-products',
    '/digital-platforms',
    '/products',
    '/products/:slug',
    '/case-studies',
    '/insights',
    '/insights/:slug',
    '/careers',
    '/contact',
    '/legal',
    '/privacy-policy',
    '/terms-of-service',
  ],
  protected: {
    '/admin': ALLOWED_ROLES,
    '/admin/:module': ALLOWED_ROLES,
  },
};

/**
 * Public route wrapper ensuring consistent safe rendering of public corporate views.
 */
export function PublicRoute({ children }) {
  return children;
}

/**
 * Protected route guard for the Admin Control Plane.
 * Never trusts client storage alone: requires `authStatus === 'authenticated'`
 * backed by a verified Supabase Auth JWT and valid operator profile role.
 */
export function ProtectedRoute({ authStatus, session, fallback, children }) {
  const location = useLocation();

  if (authStatus === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF8F4] px-4">
        <div className="rounded-2xl border border-[#E7DEC9] bg-white px-6 py-5 flex items-center gap-3 shadow-sm">
          <ShieldCheck className="h-5 w-5 text-[#E61626] animate-pulse" />
          <div className="text-left">
            <p className="text-sm font-bold text-[#0C131F]">Verifying Operator Session…</p>
            <p className="text-xs text-[#667385]">Validating backend credentials and RBAC scope</p>
          </div>
        </div>
      </div>
    );
  }

  const isVerified =
    authStatus === 'authenticated' &&
    session &&
    session.authSource === 'supabase' &&
    Boolean(session.operatorId) &&
    isValidRole(session.role);

  if (!isVerified) {
    if (fallback) {
      return fallback;
    }
    return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

/**
 * Role-Based Access Control (RBAC) route guard for Admin modules.
 * Prevents horizontal/vertical URL tampering (e.g. content_editor navigating to /admin/leads or /admin/security-audit).
 */
export function RoleRoute({ session, moduleKey, onUnauthorized, children }) {
  if (!session || !isValidRole(session.role)) {
    return <Navigate to="/admin/login" replace />;
  }

  if (!moduleKey || !ALL_ADMIN_MODULES.includes(moduleKey)) {
    return <Navigate to="/admin/overview" replace />;
  }

  if (!hasModuleAccess(session.role, moduleKey)) {
    onUnauthorized?.(moduleKey);
    return (
      <div className="rounded-2xl border border-[#E61626]/30 bg-white p-8 text-center space-y-4 max-w-lg mx-auto my-8 shadow-sm">
        <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#E61626]/10 text-[#E61626]">
          <ShieldAlert className="h-6 w-6" />
        </span>
        <h2 className="font-display text-xl font-bold text-[#0C131F]">
          403 · Insufficient Role Permissions
        </h2>
        <p className="text-sm text-[#4C5766]">
          Your operator role does not have access to the <strong className="font-mono">{moduleKey}</strong> module. This access attempt has been logged.
        </p>
        <div>
          <Link
            to="/admin/overview"
            className="min-h-[42px] inline-flex items-center justify-center rounded-lg bg-[#0C131F] px-5 text-xs font-semibold text-white hover:bg-[#1E2B3E]"
          >
            Return to Permitted Overview
          </Link>
        </div>
      </div>
    );
  }

  return children;
}
