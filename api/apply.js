import {
  checkRateLimit,
  getClientIp,
  getSupabaseConfig,
  hashIdentifier,
  readJsonBody,
  sanitizeSafeHttpUrl,
  sanitizeText,
  sendJson,
  validateEmail,
  verifyCsrfAndOrigin,
} from './_lib/security.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return sendJson(res, 405, { error: 'Method not allowed.' }, { Allow: 'POST' });
  }

  const contentType = String(req.headers['content-type'] || '').toLowerCase();
  if (!contentType.includes('application/json')) {
    return sendJson(res, 415, { error: 'Content-Type must be application/json.' });
  }

  const parsed = await readJsonBody(req);
  if (!parsed.ok) {
    return sendJson(res, parsed.status, { error: parsed.error });
  }
  const body = parsed.data;

  const csrf = verifyCsrfAndOrigin(req, body);
  if (!csrf.ok) {
    return sendJson(res, 403, { error: csrf.error });
  }

  const ipHash = hashIdentifier(getClientIp(req));
  const rate = checkRateLimit(`apply:${ipHash}`, { maxRequests: 5, windowMs: 15 * 60 * 1000 });
  const rateHeaders = {
    'X-RateLimit-Limit': String(rate.limit),
    'X-RateLimit-Remaining': String(rate.remaining),
  };
  if (!rate.allowed) {
    return sendJson(
      res,
      429,
      { error: `Too many applications submitted. Please wait ${rate.retryAfterSec}s.` },
      { ...rateHeaders, 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  const roleTitle = sanitizeText(body.roleTitle, 140);
  const name = sanitizeText(body.name, 120);
  const email = sanitizeText(body.email, 140).toLowerCase();
  const rawPortfolio = sanitizeText(body.portfolio, 500);
  const portfolio = rawPortfolio ? sanitizeSafeHttpUrl(rawPortfolio) : '';
  const note = sanitizeText(body.note, 1000);

  if (!roleTitle || !name || !validateEmail(email)) {
    return sendJson(res, 400, { error: 'Valid role title, full name, and email are required.' }, rateHeaders);
  }
  if (rawPortfolio && !portfolio) {
    return sendJson(res, 400, { error: 'Portfolio URL must use http:// or https://.' }, rateHeaders);
  }

  const sb = getSupabaseConfig();
  let applicationId = sanitizeText(body.id, 40) || `APP-${Date.now().toString().slice(-4)}`;

  if (sb.configured) {
    try {
      const rpcRes = await fetch(`${sb.url}/rest/v1/rpc/submit_public_application`, {
        method: 'POST',
        headers: {
          apikey: sb.anonKey,
          Authorization: `Bearer ${sb.anonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          p_role_title: roleTitle,
          p_name: name,
          p_email: email,
          p_portfolio: portfolio,
          p_note: note,
        }),
      });

      if (rpcRes.ok) {
        const rpcId = await rpcRes.json().catch(() => null);
        if (typeof rpcId === 'string' && rpcId) {
          applicationId = rpcId;
        }
      } else {
        const errBody = await rpcRes.json().catch(() => ({}));
        if (rpcRes.status === 429 || String(errBody?.message || '').toLowerCase().includes('rate limit')) {
          return sendJson(res, 429, { error: 'Application rate limit exceeded. Please try again later.' }, rateHeaders);
        }
        return sendJson(res, 400, { error: errBody?.message || 'Unable to store application.' }, rateHeaders);
      }
    } catch {
      return sendJson(res, 502, { error: 'Database service temporarily unavailable.' }, rateHeaders);
    }
  }

  return sendJson(res, 200, { ok: true, id: applicationId }, rateHeaders);
}
