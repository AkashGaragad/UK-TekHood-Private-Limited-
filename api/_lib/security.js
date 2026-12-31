import crypto from 'node:crypto';

const RATE_BUCKETS = new Map();
const MAX_BUCKETS = 5000;

export function sendJson(res, status, payload, extraHeaders = {}) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  for (const [key, val] of Object.entries(extraHeaders)) {
    res.setHeader(key, val);
  }
  res.end(JSON.stringify(payload));
}

export function getClientIp(req) {
  const xff = req.headers['x-forwarded-for'];
  if (typeof xff === 'string' && xff.trim()) {
    return xff.split(',')[0].trim();
  }
  const realIp = req.headers['x-real-ip'];
  if (typeof realIp === 'string' && realIp.trim()) {
    return realIp.trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export function hashIdentifier(value) {
  return crypto.createHash('sha256').update(String(value || '')).digest('hex').slice(0, 24);
}

/**
 * Sliding-window rate limiter per IP/bucket.
 */
export function checkRateLimit(bucketKey, { maxRequests = 5, windowMs = 15 * 60 * 1000 } = {}) {
  const now = Date.now();
  if (RATE_BUCKETS.size > MAX_BUCKETS) {
    for (const [key, list] of RATE_BUCKETS.entries()) {
      const fresh = list.filter((ts) => now - ts < windowMs);
      if (fresh.length === 0) RATE_BUCKETS.delete(key);
      else RATE_BUCKETS.set(key, fresh);
    }
  }

  const existing = (RATE_BUCKETS.get(bucketKey) || []).filter((ts) => now - ts < windowMs);
  if (existing.length >= maxRequests) {
    const oldest = existing[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    RATE_BUCKETS.set(bucketKey, existing);
    return {
      allowed: false,
      remaining: 0,
      limit: maxRequests,
      retryAfterSec,
    };
  }

  existing.push(now);
  RATE_BUCKETS.set(bucketKey, existing);
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - existing.length),
    limit: maxRequests,
    retryAfterSec: 0,
  };
}

/**
 * Verifies same-origin / allowed origin and custom CSRF headers on state-changing requests.
 */
export function verifyCsrfAndOrigin(req, body = {}) {
  const host = String(req.headers.host || '').toLowerCase();
  const origin = req.headers.origin;
  const referer = req.headers.referer;

  const allowedExtras = String(process.env.ALLOWED_ORIGINS || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const isAllowedOrigin = (candidateUrl) => {
    try {
      const parsed = new URL(candidateUrl);
      if (parsed.host.toLowerCase() === host) return true;
      if (allowedExtras.includes(parsed.origin.toLowerCase())) return true;
      return false;
    } catch {
      return false;
    }
  };

  if (origin) {
    if (!isAllowedOrigin(origin)) {
      return { ok: false, error: 'Cross-origin request blocked by CSRF policy.' };
    }
  } else if (referer) {
    if (!isAllowedOrigin(referer)) {
      return { ok: false, error: 'Cross-origin referer blocked by CSRF policy.' };
    }
  }

  const xRequestedWith = String(req.headers['x-requested-with'] || '');
  const headerToken = String(req.headers['x-csrf-token'] || '');
  const bodyToken = String(body?.csrfToken || '');

  if (xRequestedWith !== 'XMLHttpRequest') {
    return { ok: false, error: 'Missing required X-Requested-With security header.' };
  }
  if (!/^[A-Za-z0-9_-]{32,128}$/.test(headerToken) || headerToken !== bodyToken) {
    return { ok: false, error: 'Invalid or missing CSRF token.' };
  }

  return { ok: true };
}

export async function readJsonBody(req, maxBytes = 32 * 1024) {
  if (req.body && typeof req.body === 'object') {
    const approxSize = Buffer.byteLength(JSON.stringify(req.body), 'utf8');
    if (approxSize > maxBytes) {
      return { ok: false, status: 413, error: 'Request payload too large.' };
    }
    return { ok: true, data: req.body };
  }

  return new Promise((resolve) => {
    let total = 0;
    const chunks = [];
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        resolve({ ok: false, status: 413, error: 'Request payload too large.' });
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        const parsed = raw ? JSON.parse(raw) : {};
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
          resolve({ ok: false, status: 400, error: 'Invalid JSON request body.' });
          return;
        }
        resolve({ ok: true, data: parsed });
      } catch {
        resolve({ ok: false, status: 400, error: 'Malformed JSON payload.' });
      }
    });
    req.on('error', () => {
      resolve({ ok: false, status: 400, error: 'Unable to read request body.' });
    });
  });
}

export function sanitizeText(value, maxLen = 2000) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function validateEmail(email) {
  const clean = sanitizeText(email, 160).toLowerCase();
  return /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/.test(clean);
}

export function sanitizeSafeHttpUrl(url) {
  const raw = String(url || '').trim();
  if (!raw) return '';
  try {
    const parsed = new URL(raw);
    if (parsed.username || parsed.password) return '';
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
  } catch {
    return '';
  }
  return '';
}

export function getSupabaseConfig() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const anonKey = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
  return {
    url,
    anonKey,
    configured: Boolean(url && anonKey && url.startsWith('https://')),
  };
}
