/**
 * Turns a raw Supabase/Google OAuth failure into something a person can act on. Pure, for
 * tests. The common real-world failure is the PKCE "code verifier" missing: sign-in was
 * started on one address/browser (or tab with cleared storage) and the redirect landed on
 * another, so this browser can't finish it.
 */
export function describeOAuthError(raw: string): string {
  const msg = raw.toLowerCase();
  if (msg.includes('flow state') || msg.includes('code verifier') || msg.includes('code_verifier')) {
    return 'This sign-in was started in a different browser, tab or address. Please try again from this page — and finish it in the same browser.';
  }
  if (msg.includes('access_denied') || msg.includes('cancel')) return 'Google sign-in was cancelled.';
  if (msg.includes('unable to exchange external code') || msg.includes('invalid_grant')) {
    return "Google didn't accept that sign-in (it may have expired). Please try again.";
  }
  return raw;
}
