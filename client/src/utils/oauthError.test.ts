import assert from 'node:assert/strict';
import { test } from 'node:test';

import { describeOAuthError } from './oauthError.ts';

test('a missing PKCE verifier explains the different-browser/address case', () => {
  for (const raw of ['invalid flow state, no valid flow state found', 'Code verifier missing', 'both auth code and code verifier should be non-empty']) {
    assert.match(describeOAuthError(raw), /same browser/i);
  }
});

test('a redirect/consent error from Google or Supabase is passed through readably', () => {
  assert.equal(describeOAuthError('access_denied'), 'Google sign-in was cancelled.');
  assert.match(describeOAuthError('Unable to exchange external code: 4/0Ab'), /Google didn.t accept/i);
});

test('anything else keeps its message', () => {
  assert.equal(describeOAuthError('Network request failed'), 'Network request failed');
});
