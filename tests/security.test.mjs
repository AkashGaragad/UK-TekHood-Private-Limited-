import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  ALL_ADMIN_MODULES,
  clearAdminSession,
  hasModuleAccess,
  isAuthorizedActor,
  loadAdminSession,
  saveAdminSession,
  sanitizeInternalPath,
  sanitizeMailto,
  sanitizeSafeUrl,
  sanitizeTel,
  sanitizeText,
  validateEmail,
  validateImageFile,
  validatePasswordStrength,
} from '../src/utils/adminSecurity.js';

import {
  checkRateLimit,
  sendJson,
  verifyCsrfAndOrigin,
} from '../api/_lib/security.js';
import enquiryHandler from '../api/enquiry.js';
import applyHandler from '../api/apply.js';
import healthHandler from '../api/health.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

function createMockSessionStorage() {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
    clear: () => map.clear(),
  };
}

function createMockRes() {
  const headers = {};
  let body = '';
  return {
    statusCode: 200,
    headers,
    setHeader(k, v) {
      headers[k.toLowerCase()] = String(v);
    },
    end(chunk = '') {
      body += String(chunk);
    },
    json() {
      return body ? JSON.parse(body) : null;
    },
  };
}

test('XSS & URL sanitization blocks dangerous schemes and smuggling', () => {
  assert.equal(sanitizeSafeUrl('javascript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('  java\nscript:alert(1)'), '');
  assert.equal(sanitizeSafeUrl('vbscript:msgbox(1)'), '');
  assert.equal(sanitizeSafeUrl('data:text/html,<script>alert(1)</script>'), '');
  assert.equal(
    sanitizeSafeUrl('data:image/svg+xml;base64,PHN2Zz4=', { allowDataImage: true }),
    ''
  );
  assert.equal(sanitizeSafeUrl('//evil.com/phish'), '');
  assert.equal(sanitizeSafeUrl('/\\evil.com'), '');
  assert.equal(sanitizeSafeUrl('https://user:pass@evil.com/path'), '');

  assert.equal(sanitizeSafeUrl('/products/uk-rentserve'), '/products/uk-rentserve');
  assert.equal(sanitizeSafeUrl('https://ukrentserve.com'), 'https://ukrentserve.com/');
  assert.ok(
    sanitizeSafeUrl('data:image/png;base64,iVBORw0KGgo=', { allowDataImage: true }).startsWith(
      'data:image/png;base64,'
    )
  );
});

test('Internal path, email, and tel sanitizers prevent open redirects and header injection', () => {
  assert.equal(sanitizeInternalPath('/insights/my-post'), '/insights/my-post');
  assert.equal(sanitizeInternalPath('//evil.com', '/'), '/');
  assert.equal(sanitizeInternalPath('https://evil.com', '/'), '/');
  assert.equal(sanitizeInternalPath('javascript:alert(1)', '/'), '/');

  assert.equal(validateEmail('admin@uktekhood.in'), true);
  assert.equal(validateEmail('bad email@uktekhood.in'), false);
  assert.equal(sanitizeMailto('evil@a.com?subject=x', 'contact@uktekhood.in'), 'contact@uktekhood.in');
  assert.equal(sanitizeTel('+91 836 200 0000'), '+918362000000');
  assert.equal(sanitizeTel('javascript:alert(1)'), '+918362000000');
  assert.equal(sanitizeText('ok\u0000text'), 'oktext');
});

test('RBAC permission matrix and actor verification isolate privileges', () => {
  assert.equal(hasModuleAccess('super_admin', 'security-audit'), true);
  assert.equal(hasModuleAccess('content_editor', 'blogs-announcements'), true);
  assert.equal(hasModuleAccess('content_editor', 'leads'), false);
  assert.equal(hasModuleAccess('content_editor', 'enquiries'), false);
  assert.equal(hasModuleAccess('content_editor', 'security-audit'), false);
  assert.equal(hasModuleAccess('crm_hr_manager', 'enquiries'), true);
  assert.equal(hasModuleAccess('crm_hr_manager', 'leads'), true);
  assert.equal(hasModuleAccess('crm_hr_manager', 'careers'), true);
  assert.equal(hasModuleAccess('crm_hr_manager', 'services'), false);
  assert.equal(hasModuleAccess('crm_hr_manager', 'security-audit'), false);
  assert.equal(hasModuleAccess('unknown_role', 'overview'), false);
  assert.ok(ALL_ADMIN_MODULES.includes('security-audit'));

  assert.equal(
    isAuthorizedActor(
      { authSource: 'local', operatorId: '1', email: 'a@b.com', role: 'super_admin' },
      'security-audit'
    ),
    false
  );
  assert.equal(
    isAuthorizedActor(
      { authSource: 'supabase', operatorId: 'uuid-1', email: 'ed@uk.in', role: 'content_editor' },
      'leads'
    ),
    false
  );
  assert.equal(
    isAuthorizedActor(
      { authSource: 'supabase', operatorId: 'uuid-1', email: 'ed@uk.in', role: 'content_editor' },
      'seo'
    ),
    true
  );
});

test('Session storage refuses forged local sessions and strips raw JWT tokens', () => {
  const prevStorage = globalThis.sessionStorage;
  globalThis.sessionStorage = createMockSessionStorage();
  try {
    globalThis.sessionStorage.setItem(
      'uk_tekhood_admin_session_v1',
      JSON.stringify({
        token: 'forged',
        operatorId: '1',
        email: 'x@y.com',
        role: 'super_admin',
        authSource: 'local',
        expiresAt: Date.now() + 60_000,
      })
    );
    assert.equal(loadAdminSession(), null);

    saveAdminSession({
      token: 'secret-jwt-should-not-persist',
      operatorId: 'uuid-123',
      email: 'admin@uktekhood.in',
      name: 'Admin',
      title: 'Principal',
      role: 'super_admin',
      authSource: 'supabase',
      expiresAt: Date.now() + 60_000,
      lastActivityAt: Date.now(),
    });
    const loaded = loadAdminSession();
    assert.equal(loaded.operatorId, 'uuid-123');
    assert.equal(loaded.token, undefined);
    clearAdminSession();
    assert.equal(loadAdminSession(), null);
  } finally {
    globalThis.sessionStorage = prevStorage;
  }
});

test('Password policy rejects weak passwords and enforces complexity', () => {
  assert.equal(validatePasswordStrength('short1!').valid, false);
  assert.equal(validatePasswordStrength('alllowercase1!').valid, false);
  assert.equal(validatePasswordStrength('ALLUPPERCASE1!').valid, false);
  assert.equal(validatePasswordStrength('NoNumbers!Aa').valid, false);
  assert.equal(validatePasswordStrength('NoSpecial123Aa').valid, false);
  assert.equal(validatePasswordStrength('Admin@123').valid, false);
  assert.equal(validatePasswordStrength('UkTekHood#2026!').valid, true);
});

test('Image file upload validator checks binary magic bytes, not just MIME type', async () => {
  const fakeHtmlAsPng = new Blob(['<html><script>alert(1)</script></html>'], {
    type: 'image/png',
  });
  Object.defineProperty(fakeHtmlAsPng, 'name', { value: 'evil.png' });
  const badRes = await validateImageFile(fakeHtmlAsPng);
  assert.equal(badRes.ok, false);

  const realPngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
  const realPng = new Blob([realPngBytes], { type: 'image/png' });
  Object.defineProperty(realPng, 'name', { value: 'logo.png' });
  const goodRes = await validateImageFile(realPng);
  assert.equal(goodRes.ok, true);
});

test('API security middleware enforces Origin/CSRF, HTTP methods, validation & rate limits', async () => {
  const csrfToken = 'a'.repeat(48);

  // Cross-origin CSRF blocked
  const crossOrigin = verifyCsrfAndOrigin(
    {
      headers: {
        host: 'www.uktekhood.in',
        origin: 'https://evil-attacker.com',
        'x-requested-with': 'XMLHttpRequest',
        'x-csrf-token': csrfToken,
      },
    },
    { csrfToken }
  );
  assert.equal(crossOrigin.ok, false);

  // Missing custom header blocked
  const missingHeader = verifyCsrfAndOrigin(
    {
      headers: {
        host: 'www.uktekhood.in',
        origin: 'https://www.uktekhood.in',
        'x-csrf-token': csrfToken,
      },
    },
    { csrfToken }
  );
  assert.equal(missingHeader.ok, false);

  // Health endpoint sets no-store & nosniff
  const healthRes = createMockRes();
  healthHandler({ method: 'GET', headers: {} }, healthRes);
  assert.equal(healthRes.statusCode, 200);
  assert.equal(healthRes.headers['x-content-type-options'], 'nosniff');
  assert.match(healthRes.headers['cache-control'], /no-store/);
  assert.deepEqual(healthRes.json(), { status: 'ok', service: 'uk-tekhood-api' });

  // Wrong method on /api/enquiry -> 405
  const methodRes = createMockRes();
  await enquiryHandler({ method: 'GET', headers: {} }, methodRes);
  assert.equal(methodRes.statusCode, 405);

  // Invalid portfolio URL on /api/apply -> 400
  const applyRes = createMockRes();
  await applyHandler(
    {
      method: 'POST',
      headers: {
        host: 'www.uktekhood.in',
        origin: 'https://www.uktekhood.in',
        'content-type': 'application/json',
        'x-requested-with': 'XMLHttpRequest',
        'x-csrf-token': csrfToken,
      },
      socket: { remoteAddress: '198.51.100.42' },
      body: {
        roleTitle: 'Frontend Engineer',
        name: 'Aarav',
        email: 'aarav@example.com',
        portfolio: 'javascript:alert(1)',
        csrfToken,
      },
    },
    applyRes
  );
  assert.equal(applyRes.statusCode, 400);

  // Sliding-window rate limiter blocks 6th attempt
  for (let i = 0; i < 5; i += 1) {
    assert.equal(checkRateLimit('test-ip-bucket', { maxRequests: 5 }).allowed, true);
  }
  const sixth = checkRateLimit('test-ip-bucket', { maxRequests: 5 });
  assert.equal(sixth.allowed, false);
  assert.ok(sixth.retryAfterSec >= 1);

  const jsonRes = createMockRes();
  sendJson(jsonRes, 200, { ok: true });
  assert.equal(jsonRes.headers['x-frame-options'], 'DENY');
});

test('Deployment headers, CSP, and Supabase RLS schema meet hardening standards', () => {
  const vercelCfg = JSON.parse(fs.readFileSync(path.join(ROOT, 'vercel.json'), 'utf8'));
  const headersFile = fs.readFileSync(path.join(ROOT, 'public/_headers'), 'utf8');
  const schemaSql = fs.readFileSync(path.join(ROOT, 'supabase/schema.sql'), 'utf8');
  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');

  // Rewrites do not swallow /api/ or static asset files
  assert.equal(
    vercelCfg.rewrites[0].source,
    '/((?!api/|assets/|images/|.*\\.[a-zA-Z0-9]+$).*)'
  );

  // Inline onload handler removed for strict CSP
  assert.equal(/onload=/i.test(indexHtml), false);

  const globalHeaders = vercelCfg.headers.find((h) => h.source === '/(.*)')?.headers || [];
  const csp = globalHeaders.find((h) => h.key === 'Content-Security-Policy')?.value || '';
  assert.ok(csp.includes("script-src 'self'"));
  assert.equal(csp.includes("'unsafe-eval'"), false);
  assert.ok(csp.includes("frame-ancestors 'none'"));
  assert.ok(globalHeaders.some((h) => h.key === 'Strict-Transport-Security'));
  assert.ok(globalHeaders.some((h) => h.key === 'Cross-Origin-Opener-Policy'));
  assert.ok(headersFile.includes('Content-Security-Policy:'));
  assert.ok(headersFile.includes('Strict-Transport-Security:'));

  // Supabase schema hardening checks
  assert.equal(/with check\s*\(\s*true\s*\)/i.test(schemaSql), false);
  assert.equal(/to\s+anon[^;]*has_admin_role/i.test(schemaSql), false);
  assert.ok(schemaSql.includes('trg_audit_logs_insert_integrity'));
  assert.ok(schemaSql.includes('trg_audit_logs_immutable'));
  assert.ok(schemaSql.includes('trg_guard_admin_profiles'));
  assert.ok(schemaSql.includes('submission_rate_limits'));
  assert.ok(schemaSql.includes('submit_public_enquiry'));
  assert.ok(schemaSql.includes('submit_public_application'));
  assert.ok(schemaSql.includes('pg_advisory_xact_lock'));
});
