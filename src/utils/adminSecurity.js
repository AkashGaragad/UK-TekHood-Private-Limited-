/**
 * Security & RBAC utilities for UK TekHood Corporate Platform & Admin Control Plane.
 * Implements OWASP-aligned controls:
 * - Role-Based Access Control (RBAC) permission matrix & actor verification
 * - Ephemeral UI session metadata (never authoritative over backend JWT/RLS)
 * - Persistent brute-force auth lockout & public submission rate limiting
 * - Strict URL, internal path, email, phone, password, and image file (magic-byte) validation
 * - Double-submit / header CSRF token helper
 */

export const SESSION_STORAGE_KEY = 'uk_tekhood_admin_session_v1';
export const LOCKOUT_STORAGE_KEY = 'uk_tekhood_admin_lockout_v1';
export const SUBMISSION_LIMIT_PREFIX = 'uk_tekhood_rate_limit_v1_';
export const CSRF_STORAGE_KEY = 'uk_tekhood_csrf_token_v1';

export const SESSION_TTL_MS = 4 * 60 * 60 * 1000; // 4 hours
export const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000; // 15 minutes
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 60 * 1000; // 60 seconds

export const ALLOWED_ROLES = ['super_admin', 'content_editor', 'crm_hr_manager'];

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

export const ALL_ADMIN_MODULES = ROLE_PERMISSIONS.super_admin;

export function isValidRole(role) {
  return ALLOWED_ROLES.includes(role);
}

export function hasModuleAccess(role, moduleKey) {
  if (!isValidRole(role) || !moduleKey) return false;
  const allowed = ROLE_PERMISSIONS[role] || [];
  return allowed.includes(moduleKey);
}

/**
 * Defense-in-depth verification that an actor object represents an authenticated
 * Supabase operator authorized for the requested RBAC module.
 */
export function isAuthorizedActor(actor, moduleKey) {
  if (!actor || typeof actor !== 'object') return false;
  if (actor.authSource !== 'supabase') return false;
  if (!actor.operatorId || !actor.email) return false;
  return hasModuleAccess(actor.role, moduleKey);
}

function getStorage(preferLocal = false) {
  try {
    return preferLocal ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

/* ============================================================================
 * Brute-Force Login Lockout (persisted across tabs in localStorage + sessionStorage)
 * ==========================================================================*/
export function getLockoutState() {
  const stores = [getStorage(true), getStorage(false)].filter(Boolean);
  let best = { attempts: 0, lockedUntil: 0 };

  for (const store of stores) {
    try {
      const raw = store.getItem(LOCKOUT_STORAGE_KEY);
      if (!raw) continue;
      const parsed = JSON.parse(raw);
      if (parsed.lockedUntil && Date.now() > parsed.lockedUntil) {
        store.removeItem(LOCKOUT_STORAGE_KEY);
        continue;
      }
      const attempts = Number(parsed.attempts) || 0;
      const lockedUntil = Number(parsed.lockedUntil) || 0;
      if (attempts > best.attempts || lockedUntil > best.lockedUntil) {
        best = { attempts, lockedUntil };
      }
    } catch {
      // ignore malformed storage
    }
  }
  return best;
}

export function recordFailedAuthAttempt() {
  const current = getLockoutState();
  const nextAttempts = current.attempts + 1;
  const lockedUntil =
    nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : 0;
  const next = { attempts: nextAttempts, lockedUntil };
  for (const store of [getStorage(true), getStorage(false)].filter(Boolean)) {
    try {
      store.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

export function clearLockoutState() {
  for (const store of [getStorage(true), getStorage(false)].filter(Boolean)) {
    try {
      store.removeItem(LOCKOUT_STORAGE_KEY);
    } catch {
      // ignore
    }
  }
}

/* ============================================================================
 * Client Sliding-Window Rate Limiting for Public Submissions
 * ==========================================================================*/
export function checkSubmissionRateLimit(
  bucketKey,
  { maxAttempts = 4, windowMs = 10 * 60 * 1000, cooldownMs = 15 * 1000 } = {}
) {
  const store = getStorage(true) || getStorage(false);
  const now = Date.now();
  if (!store) return { allowed: true, retryAfterSec: 0 };

  try {
    const raw = store.getItem(`${SUBMISSION_LIMIT_PREFIX}${bucketKey}`);
    const timestamps = raw
      ? JSON.parse(raw).filter((ts) => typeof ts === 'number' && now - ts < windowMs)
      : [];

    if (timestamps.length > 0) {
      const last = timestamps[timestamps.length - 1];
      if (now - last < cooldownMs) {
        return {
          allowed: false,
          retryAfterSec: Math.max(1, Math.ceil((cooldownMs - (now - last)) / 1000)),
          reason: 'cooldown',
        };
      }
    }

    if (timestamps.length >= maxAttempts) {
      const oldest = timestamps[0];
      return {
        allowed: false,
        retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)),
        reason: 'window',
      };
    }

    return { allowed: true, retryAfterSec: 0 };
  } catch {
    return { allowed: true, retryAfterSec: 0 };
  }
}

export function recordSubmissionAttempt(bucketKey, windowMs = 10 * 60 * 1000) {
  const store = getStorage(true) || getStorage(false);
  if (!store) return;
  const now = Date.now();
  try {
    const raw = store.getItem(`${SUBMISSION_LIMIT_PREFIX}${bucketKey}`);
    const timestamps = raw
      ? JSON.parse(raw).filter((ts) => typeof ts === 'number' && now - ts < windowMs)
      : [];
    timestamps.push(now);
    store.setItem(`${SUBMISSION_LIMIT_PREFIX}${bucketKey}`, JSON.stringify(timestamps.slice(-20)));
  } catch {
    // ignore storage errors
  }
}

/* ============================================================================
 * Ephemeral Session Metadata (NEVER authoritative without verified Supabase JWT)
 * ==========================================================================*/
export function loadAdminSession() {
  try {
    const raw = sessionStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const session = JSON.parse(raw);
    if (
      !session?.operatorId ||
      !session?.email ||
      !isValidRole(session?.role) ||
      session?.authSource !== 'supabase' ||
      !session?.expiresAt
    ) {
      clearAdminSession();
      return null;
    }
    if (Date.now() > session.expiresAt) {
      clearAdminSession();
      return null;
    }
    if (
      session.lastActivityAt &&
      Date.now() - session.lastActivityAt > INACTIVITY_TIMEOUT_MS
    ) {
      clearAdminSession();
      return null;
    }
    return session;
  } catch {
    return null;
  }
}

export function saveAdminSession(session) {
  if (!session || session.authSource !== 'supabase' || !isValidRole(session.role)) {
    return;
  }
  // Never store raw JWT access tokens inside custom sessionStorage keys;
  // Supabase SDK manages token lifecycle internally.
  const safeMetadata = {
    operatorId: String(session.operatorId),
    email: String(session.email),
    name: sanitizeText(session.name, 120),
    title: sanitizeText(session.title, 120),
    role: session.role,
    authSource: 'supabase',
    issuedAt: Number(session.issuedAt) || Date.now(),
    expiresAt: Number(session.expiresAt) || Date.now() + SESSION_TTL_MS,
    lastActivityAt: Number(session.lastActivityAt) || Date.now(),
  };
  try {
    sessionStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(safeMetadata));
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

/* ============================================================================
 * CSRF Token Helper for Protected API Requests
 * ==========================================================================*/
export function getClientCsrfToken() {
  try {
    let token = sessionStorage.getItem(CSRF_STORAGE_KEY);
    if (!token || !/^[A-Za-z0-9_-]{32,128}$/.test(token)) {
      const bytes = new Uint8Array(32);
      crypto.getRandomValues(bytes);
      token = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
      sessionStorage.setItem(CSRF_STORAGE_KEY, token);
    }
    return token;
  } catch {
    return '';
  }
}

/* ============================================================================
 * URL, Path, Email, Phone & Input Sanitization / Validation
 * ==========================================================================*/
/**
 * Validates URLs for safe rendering (blocks javascript:, vbscript:, data:text/html, data:image/svg+xml,
 * protocol-relative //evil.com, control-character protocol smuggling, and embedded credentials).
 */
export function sanitizeSafeUrl(url, { allowDataImage = false, httpsOnly = false } = {}) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  // Strip control characters and whitespace before inspecting scheme
  const normalized = raw.replace(/[\u0000-\u0020\u007F]/g, '');
  if (!normalized) return '';

  // Allow safe internal relative paths (/foo/bar) while blocking //evil.com and /\evil.com
  if (/^\/(?![/\\])/.test(raw) && !/[\u0000-\u001F\u007F]/.test(raw)) {
    return raw;
  }

  if (
    allowDataImage &&
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(normalized)
  ) {
    return normalized;
  }

  try {
    const parsed = new URL(raw);
    if (parsed.username || parsed.password) {
      return '';
    }
    const allowedProtocols = httpsOnly ? ['https:'] : ['https:', 'http:'];
    if (allowedProtocols.includes(parsed.protocol)) {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

/**
 * Validates internal React Router paths (blocks //external.com, javascript:, full URLs).
 */
export function sanitizeInternalPath(path, fallback = '/') {
  const trimmed = String(path || '').trim();
  if (!trimmed) return fallback;
  if (/^\/(?![/\\])[^\s<>"{}|\\^`]*$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function validateEmail(email) {
  const clean = sanitizeText(email, 160).toLowerCase();
  if (!clean) return false;
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(clean);
}

export function sanitizeMailto(email, fallback = 'contact@uktekhood.in') {
  const clean = sanitizeText(email, 160).toLowerCase();
  return validateEmail(clean) ? clean : fallback;
}

export function sanitizeTel(phone, fallback = '+918362000000') {
  const digits = String(phone || '').replace(/[^+\d]/g, '');
  if (/^\+?\d{7,15}$/.test(digits)) {
    return digits;
  }
  return fallback;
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

/**
 * Enforces OWASP password strength requirements:
 * 8-128 chars, at least 1 uppercase, 1 lowercase, 1 digit, and 1 special character.
 */
export function validatePasswordStrength(password) {
  const pwd = String(password || '');
  if (pwd.length < 8) {
    return { valid: false, message: 'Password must be at least 8 characters long.' };
  }
  if (pwd.length > 128) {
    return { valid: false, message: 'Password must not exceed 128 characters.' };
  }
  if (!/[a-z]/.test(pwd) || !/[A-Z]/.test(pwd) || !/\d/.test(pwd) || !/[^A-Za-z0-9]/.test(pwd)) {
    return {
      valid: false,
      message:
        'Password must include uppercase, lowercase, a number, and a special character.',
    };
  }
  const common = ['password1!', 'admin@123', 'qwerty123!', 'welcome1!', 'uktekhood@123'];
  if (common.includes(pwd.toLowerCase())) {
    return { valid: false, message: 'Please choose a less predictable password.' };
  }
  return { valid: true, message: '' };
}

/**
 * Validates uploaded image files using both MIME allowlist and binary magic-byte signatures
 * to prevent spoofed HTML/SVG/script uploads.
 */
export async function validateImageFile(file, { maxBytes = 5 * 1024 * 1024 } = {}) {
  if (!file) return { ok: false, error: 'No file selected.' };
  const allowedMimes = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
  if (!allowedMimes.includes(file.type)) {
    return { ok: false, error: 'Only PNG, JPEG, WebP, or GIF images are permitted.' };
  }
  if (file.size <= 0 || file.size > maxBytes) {
    const mb = (maxBytes / (1024 * 1024)).toFixed(1);
    return { ok: false, error: `Image must be under ${mb} MB.` };
  }

  try {
    const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
    const isPng =
      header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
    const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
    const isGif =
      header[0] === 0x47 &&
      header[1] === 0x49 &&
      header[2] === 0x46 &&
      header[3] === 0x38 &&
      (header[4] === 0x37 || header[4] === 0x39) &&
      header[5] === 0x61;
    const isWebp =
      header[0] === 0x52 &&
      header[1] === 0x49 &&
      header[2] === 0x46 &&
      header[3] === 0x46 &&
      header[8] === 0x57 &&
      header[9] === 0x45 &&
      header[10] === 0x42 &&
      header[11] === 0x50;

    if (!isPng && !isJpeg && !isGif && !isWebp) {
      return { ok: false, error: 'File content does not match a valid PNG, JPEG, WebP, or GIF image signature.' };
    }
  } catch {
    return { ok: false, error: 'Unable to verify image file signature.' };
  }

  return { ok: true };
}
