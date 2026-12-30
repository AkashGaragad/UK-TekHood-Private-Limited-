/**
 * Client-side security utilities for UK TekHood Admin Dashboard:
 * - Role-Based Access Control (RBAC) permission matrix
 * - Session management with expiry & inactivity tracking
 * - Brute-force login attempt rate limiting
 * - Safe URL / text sanitization helpers
 */

export const SESSION_STORAGE_KEY = 'uk_tekhood_admin_session_v1';
export const LOCKOUT_STORAGE_KEY = 'uk_tekhood_admin_lockout_v1';
export const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
export const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 30 * 1000; // 30 seconds

export const ROLE_LABELS = {
  super_admin: 'Super Administrator',
  content_editor: 'Content & SEO Editor',
  crm_hr_manager: 'CRM & Talent Manager',
};

export const ROLE_PERMISSIONS = {
  super_admin: [
    'overview',
    'services',
    'saas-products',
    'digital-platforms',
    'case-studies',
    'blogs-announcements',
    'careers',
    'enquiries',
    'leads',
    'media',
    'seo',
    'content',
    'security-audit',
  ],
  content_editor: [
    'overview',
    'services',
    'saas-products',
    'digital-platforms',
    'case-studies',
    'blogs-announcements',
    'media',
    'seo',
    'content',
  ],
  crm_hr_manager: ['overview', 'careers', 'enquiries', 'leads'],
};

export function getLockoutState() {
  try {
    const raw = sessionStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { attempts: 0, lockedUntil: 0 };
    const parsed = JSON.parse(raw);
    if (parsed.lockedUntil && Date.now() > parsed.lockedUntil) {
      sessionStorage.removeItem(LOCKOUT_STORAGE_KEY);
      return { attempts: 0, lockedUntil: 0 };
    }
    return {
      attempts: Number(parsed.attempts) || 0,
      lockedUntil: Number(parsed.lockedUntil) || 0,
    };
  } catch {
    return { attempts: 0, lockedUntil: 0 };
  }
}

export function recordFailedAuthAttempt() {
  const current = getLockoutState();
  const nextAttempts = current.attempts + 1;
  const lockedUntil = nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0;
  const next = { attempts: nextAttempts, lockedUntil };
  try {
    sessionStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  return next;
}

export function clearLockoutState() {
  try {
    sessionStorage.removeItem(LOCKOUT_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function loadAdminSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (!session?.token || !session?.role || !session?.expiresAt) return null;
    if (Date.now() > session.expiresAt) {
      clearAdminSession();
      return null;
    }
    if (session.lastActivityAt && Date.now() - session.lastActivityAt > INACTIVITY_TIMEOUT_MS) {
      clearAdminSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveAdminSession(session) {
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch {
    // ignore
  }
}

export function touchAdminSession() {
  const current = loadAdminSession();
  if (!current) return null;
  const updated = { ...current, lastActivityAt: Date.now() };
  saveAdminSession(updated);
  return updated;
}

export function clearAdminSession() {
  try {
    sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function hasModuleAccess(role, moduleKey) {
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(moduleKey);
}

/**
 * Validates URLs for safe rendering (blocks javascript:, vbscript:, data:text/html, data:image/svg+xml).
 */
export function sanitizeSafeUrl(url, { allowDataImage = false } = {}) {
  const trimmed = String(url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (
    allowDataImage &&
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)
  ) {
    return trimmed;
  }
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function sanitizeText(value, maxLen = 2000) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function slugify(text) {
  return (
    String(text || '')
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now().toString(36)}`
  );
}
