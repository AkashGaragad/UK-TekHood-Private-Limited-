const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const REQUEST_TIMEOUT_MS = 12000;

export const WEB3FORMS_ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();

export const isWeb3FormsConfigured = Boolean(
  WEB3FORMS_ACCESS_KEY &&
    !WEB3FORMS_ACCESS_KEY.includes('your-') &&
    !WEB3FORMS_ACCESS_KEY.includes('placeholder')
);

/**
 * Sends a structured business/contact enquiry email via Web3Forms REST API.
 * Never throws; returns { ok, reason?, message? } for resilient UI handling.
 */
export async function sendEnquiryEmail({
  fullName,
  workEmail,
  organization,
  division,
  projectScope,
  referenceId,
  companyName = 'UK TekHood Pvt Ltd',
  botcheck = false,
}) {
  if (botcheck) {
    return { ok: true, reason: 'honeypot' };
  }

  if (!isWeb3FormsConfigured) {
    return {
      ok: false,
      reason: 'unconfigured',
      message: 'Web3Forms access key (VITE_WEB3FORMS_ACCESS_KEY) is not configured yet.',
    };
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const cleanName = String(fullName || '').trim();
    const cleanEmail = String(workEmail || '').trim();
    const cleanOrg = String(organization || '').trim() || 'Direct Prospect';
    const cleanDivision = String(division || '').trim() || 'IT Services';
    const cleanScope = String(projectScope || '').trim();
    const refTag = referenceId ? `[${referenceId}] ` : '';

    const response = await fetch(WEB3FORMS_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      signal: controller.signal,
      body: JSON.stringify({
        access_key: WEB3FORMS_ACCESS_KEY,
        subject: `${refTag}New ${cleanDivision} Enquiry — ${cleanOrg}`,
        from_name: `${cleanName} via ${companyName}`,
        replyto: cleanEmail,
        name: cleanName,
        email: cleanEmail,
        organization: cleanOrg,
        division: cleanDivision,
        reference_id: referenceId || 'N/A',
        message: cleanScope,
        botcheck: '',
      }),
    });

    const data = await response.json().catch(() => null);

    if (!response.ok || !data?.success) {
      return {
        ok: false,
        reason: 'rejected',
        message: data?.message || `Email service returned status ${response.status}.`,
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      reason: 'network',
      message:
        err?.name === 'AbortError'
          ? 'Email request timed out. Please try again or use your mail client.'
          : 'Network error while sending email. Please try again or use your mail client.',
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
