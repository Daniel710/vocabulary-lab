// Only start the learning screens after Supabase verifies the player.
(async () => {
  const account = document.getElementById("account");
  const authKey = "lab-session";
  const lock = () => {
    document.documentElement.hidden = true;
    location.replace("account.html");
  };
  if ("serviceWorker" in navigator && window.isSecureContext)
    navigator.serviceWorker.register("sw.js").catch(() => {});
  const client = supabase.createClient(
    cloudConfig.url,
    cloudConfig.publishableKey,
    {
      auth: {
        storageKey: authKey,
        flowType: "pkce",
        detectSessionInUrl: !!account,
      },
    },
  );
  async function verify(session) {
    if (!session) return null;
    if (!(session.expires_at * 1000 > Date.now()))
      throw Error("Expired session");
    const token = session.access_token;
    let user;
    if (navigator.onLine) {
      const { data, error } = await client.auth.getUser(token);
      if (error) throw error;
      user = data.user;
    } else {
      const { data, error } = await client.auth.getClaims(token, {
        jwks: cloudConfig.jwks,
      });
      if (error) throw error;
      const claims = data.claims;
      if (
        claims.iss !== cloudConfig.url + "/auth/v1" ||
        claims.aud !== "authenticated"
      )
        throw Error("Invalid session");
      user = {
        id: claims.sub,
        email: claims.email,
        is_anonymous: claims.is_anonymous,
      };
    }
    if (
      !user?.id ||
      user.is_anonymous ||
      user.id !== session.user.id ||
      !user.email
    )
      throw Error("Invalid player");
    return user;
  }
  async function currentPlayer() {
    // Never wait on session restoration on the first visit. Keep OAuth and
    // email callbacks on the normal SDK path even with empty storage.
    if (!location.search && !location.hash && !localStorage.getItem(authKey))
      return null;
    const { data, error } = await client.auth.getSession();
    if (error) throw error;
    return verify(data.session);
  }
  let user, timer;
  try {
    user = await Promise.race([
      currentPlayer(),
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(Error("Session timed out")), 8000);
      }),
    ]);
  } catch {
    if (!account) return lock();
    startPlayer(client, null, authKey);
    document.getElementById("status").textContent =
      "We couldn’t verify your session. Reconnect and sign in again.";

    return;
  } finally {
    clearTimeout(timer);
  }
  if (!user && !account) return lock();
  window.playerStore = startPlayer(client, user, authKey);
  if (!user) return;
  let expiry;
  client.auth.onAuthStateChange((event, session) => {
    if (!session || session.user.id !== user.id) return lock();
    clearTimeout(expiry);
    expiry = setTimeout(
      lock,
      Math.max(0, session.expires_at * 1000 - Date.now()),
    );
  });
  // A page restored from the back/forward cache must recheck access.
  addEventListener("pagehide", (event) => {
    if (event.persisted) document.documentElement.hidden = true;
  });
  if (account) return;
  document.documentElement.hidden = false;
  for (const source of document.querySelectorAll("script[data-app]")) {
    const script = document.createElement("script");
    if (source.dataset.app) {
      script.src = source.dataset.app;
      await new Promise((resolve, reject) => {
        script.onload = resolve;
        script.onerror = reject;
        source.replaceWith(script);
      });
    } else {
      script.textContent = source.textContent;
      source.replaceWith(script);
    }
  }
})().catch(() => {
  const status = document.getElementById("status");
  if (document.getElementById("account"))
    status.textContent =
      "Could not load your account. Please reconnect and reload.";
  else location.replace("account.html");
});
