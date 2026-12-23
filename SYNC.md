# Player sync

Sign-in is required on every app screen. Guest keys are only used for one-time import.
Online visits verify the user with Supabase. Offline visits verify an unexpired
access token with the public JWKS in cloud-config.js. Refresh these public keys
when rotating the project signing keys. Reconnect to renew an expired session.
Static learning assets are public. Player records are protected by database RLS.
 The local browser client is
the UMD build from @supabase/supabase-js 2.121.0 (see SUPABASE-LICENSE.txt).

## Enable on a test deployment

1. Run progress.sql once in the selected Supabase project. Confirm Row Level Security is enabled.
2. Enable email and password signup with email confirmation and magic links. Configure custom SMTP before inviting external players. Set the production Site URL and allow the exact
   /account.html callback for each trusted deployment. Open the link in the
   same browser and profile that requested it. For Google, configure the provider
   in Supabase Auth and its Supabase callback in Google Cloud Console. The app checks the enabled providers at login.
3. Fill in url and publishableKey in cloud-config.js. The file is public.
   Keep service role credentials, secret keys and OAuth secrets out of the repository.
   Increment the service worker cache version on subsequent configuration changes.
4. Test two real accounts before releasing. Verify anonymous requests cannot read
   or write rows, and that each account cannot read or change the other's row.
   Verify email delivery, sign out and Google redirects if enabled.

## Save behavior

A new account can copy guest data once before it has cloud progress. The original
guest copy stays on that browser. Signed-in saves use one snapshot per player
with optimistic revision checks. Local updates sync after a short delay, on
page load or reconnection, and from Account. Open Account to load remote changes
during play. Concurrent edits require choosing a complete copy. This can discard
progress on the other device. Use one tab at a time. Sign out before sharing
a browser. Clearing site data discards pending changes.

Run python tests/accounts.py and python tests/sync.py from the repo root with Playwright and Chromium.
It exercises the real browser library with mock sessions and REST responses.
It does not validate production Auth or database policies.
