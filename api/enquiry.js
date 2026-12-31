import {
  checkRateLimit,
  getClientIp,
  getSupabaseConfig,
  hashIdentifier,
  readJsonBody,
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

  // Honeypot check
  if (body.botcheck) {
    return sendJson(res, 200, { ok: true, id: 'UKT-RECEIVED', emailSent: true });
  }

  const ipHash = hashIdentifier(getClientIp(req));
  const rate = checkRateLimit(`enquiry:${ipHash}`, { maxRequests: 5, windowMs: 15 * 60 * 1000 });
  const rateHeaders = {
    'X-RateLimit-Limit': String(rate.limit),
    'X-RateLimit-Remaining': String(rate.remaining),
  };
  if (!rate.allowed) {
    return sendJson(
      res,
      429,
      { error: `Too many requests. Please wait ${rate.retryAfterSec}s before submitting again.` },
      { ...rateHeaders, 'Retry-After': String(rate.retryAfterSec) }
    );
  }

  const fullName = sanitizeText(body.fullName, 120);
  const workEmail = sanitizeText(body.workEmail, 140).toLowerCase();
  const organization = sanitizeText(body.organization || 'Direct Prospect', 140);
  const division = sanitizeText(body.division || 'IT Services', 80);
  const projectScope = sanitizeText(body.projectScope, 2000);

  if (!fullName || !validateEmail(workEmail) || projectScope.length < 15) {
    return sendJson(
      res,
      400,
      { error: 'Please provide a valid name, email address, and project scope (15+ characters).' },
      rateHeaders
    );
  }

  const sb = getSupabaseConfig();
  let referenceId = sanitizeText(body.id, 40) || `UKT-${Date.now().toString().slice(-6)}`;

  if (sb.configured) {
    try {
      const rpcRes = await fetch(`${sb.url}/rest/v1/rpc/submit_public_enquiry`, {
        method: 'POST',
        headers: {
          apikey: sb.anonKey,
          Authorization: `Bearer ${sb.anonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          p_full_name: fullName,
          p_work_email: workEmail,
          p_organization: organization,
          p_division: division,
          p_project_scope: projectScope,
        }),
      });

      if (rpcRes.ok) {
        const rpcId = await rpcRes.json().catch(() => null);
        if (typeof rpcId === 'string' && rpcId) {
          referenceId = rpcId;
        }
      } else {
        const errBody = await rpcRes.json().catch(() => ({}));
        if (rpcRes.status === 429 || String(errBody?.message || '').toLowerCase().includes('rate limit')) {
          return sendJson(res, 429, { error: 'Submission rate limit exceeded. Please try again later.' }, rateHeaders);
        }
        return sendJson(res, 400, { error: errBody?.message || 'Unable to store enquiry.' }, rateHeaders);
      }
    } catch {
      return sendJson(res, 502, { error: 'Database service temporarily unavailable.' }, rateHeaders);
    }
  }

  // Optional server-side Web3Forms relay (keeps key off client when WEB3FORMS_ACCESS_KEY is set)
  let emailSent = false;
  const web3Key = (process.env.WEB3FORMS_ACCESS_KEY || '').trim();
  if (web3Key && !web3Key.includes('placeholder')) {
    try {
      const emailRes = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: web3Key,
          subject: `[${referenceId}] New ${division} Enquiry — ${organization}`,
          from_name: `${fullName} via UK TekHood Pvt Ltd`,
          replyto: workEmail,
          name: fullName,
          email: workEmail,
          organization,
          division,
          reference_id: referenceId,
          message: projectScope,
          botcheck: '',
        }),
      });
      const emailJson = await emailRes.json().catch(() => null);
      emailSent = Boolean(emailRes.ok && emailJson?.success);
    } catch {
      emailSent = false;
    }
  }

  return sendJson(res, 200, { ok: true, id: referenceId, emailSent }, rateHeaders);
}
