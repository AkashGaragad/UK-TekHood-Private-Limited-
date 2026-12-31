import { sendJson } from './_lib/security.js';

export default function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return sendJson(res, 405, { error: 'Method not allowed.' }, { Allow: 'GET, HEAD' });
  }
  return sendJson(res, 200, { status: 'ok', service: 'uk-tekhood-api' });
}
