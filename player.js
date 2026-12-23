// Guest keys remain untouched. A signed-in profile is one atomic local snapshot.
const playerStore = (() => {
  const keys = [
    "vocabLab2",
    "hunterMeetings1",
    "hunterBest",
    "hunterVocabularyV3",
  ];
  const authKey = "lab-session";
  const enabled = !!(cloudConfig.url && cloudConfig.publishableKey);
  const account = document.getElementById("account");
  const link = document.getElementById("profile");
  let id, email;
  try {
    if (enabled)
      ({ id, email } = JSON.parse(localStorage.getItem(authKey))?.user || {});
  } catch {}
  const key = "lab-player-" + id;
  const read = () =>
    JSON.parse(localStorage.getItem(key)) || { revision: 0, saves: {} };
  const write = (state) => localStorage.setItem(key, JSON.stringify(state));
  let running = false,
    again = false,
    timer;
  const status = (message) => {
    if (link) link.textContent = (email || "Account") + " · " + message;
    if (account && id) showProgress();
    if (account) document.getElementById("status").textContent = message;
  };
  function queue() {
    clearTimeout(timer);
    timer = setTimeout(sync, 350);
  }
  const store = {
    getItem(name) {
      return id ? read().saves[name] : localStorage.getItem(name);
    },
    setItem(name, value) {
      if (!id) return localStorage.setItem(name, value);
      const state = read();
      state.saves[name] = String(value);
      state.dirty = true;
      write(state);
      status("Saved on device");
      queue();
    },
  };
  function showProgress() {
    const lab = JSON.parse(store.getItem("vocabLab2") || "{}");
    const best = JSON.parse(store.getItem("hunterMeetings1") || "{}");
    document.getElementById("levels").textContent = Object.values(best).filter(
      (n) => n >= 5,
    ).length;
    document.getElementById("saved").textContent = Object.keys(
      lab.known || {},
    ).length;
    document.getElementById("xp").textContent =
      Number(store.getItem("hunterBest")) || 0;
  }
  if (!enabled) {
    if (account)
      status("Accounts are unavailable. You can still play as a guest.");
    return store;
  }
  if (link) link.hidden = false;
  let interacting = false;
  for (const event of ["pointerdown", "keydown", "input"])
    addEventListener(
      event,
      () => {
        interacting = true;
      },
      { once: true },
    );
  addEventListener("storage", (event) => {
    if (event.key === authKey && JSON.parse(event.newValue)?.user?.id !== id)
      location.reload();
    if (id && event.key === key) location.reload();
  });
  addEventListener("pageshow", (event) => {
    if (event.persisted) location.reload();
  });
  if (!account && !id) return store;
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
  const table = () => client.from("player_progress");
  const get = (name) => document.getElementById(name);
  function check(result) {
    if (result.error) throw result.error;
    return result.data;
  }
  let conflict;
  async function sync() {
    if (!id) return;
    if (running) {
      again = true;
      return;
    }
    running = true;
    clearTimeout(timer);
    try {
      if (!navigator.onLine) throw Error();
      status("Syncing…");
      const session = check(await client.auth.getSession()).session;
      if (session?.user.id !== id) {
        status("Sign in again");
        return;
      }
      const remote = check(
        await table().select("revision,saves").eq("player", id).maybeSingle(),
      );
      const state = read();
      if ((remote?.revision || 0) !== state.revision) {
        if (
          remote &&
          state.dirty &&
          remote.revision === state.revision + 1 &&
          keys.every((k) => remote.saves[k] === state.saves[k])
        ) {
          write(remote);
          status("Synced");
          return;
        }
        if (!remote || state.dirty) {
          conflict = remote;
          status("Changes on two devices. Choose a copy in Account.");
          if (account && remote) get("conflict").hidden = false;
          return;
        }
        if (!account && interacting) {
          status("New progress available. Open Account to load.");
          return;
        }
        write(remote);
        if (!account) {
          location.reload();
          return;
        }
        Object.assign(state, remote);
      }
      if (state.dirty) {
        const next = { revision: state.revision + 1, saves: state.saves };
        const query = state.revision
          ? table().update(next).eq("player", id).eq("revision", state.revision)
          : table().insert({ ...next, player: id });
        check(await query.select("revision").single());
        const latest = read();
        if (latest.revision !== state.revision) {
          again = true;
          return;
        }
        latest.revision = next.revision;
        latest.dirty =
          JSON.stringify(latest.saves) !== JSON.stringify(next.saves);
        write(latest);
        if (latest.dirty) {
          again = true;
          return;
        }
      }
      status("Synced");
      if (account) {
        get("conflict").hidden = true;
        get("import").hidden =
          !!read().revision || !keys.some((k) => localStorage.getItem(k));
      }
    } catch {
      status("Sync pending. Check connection or sign in again.");
    } finally {
      running = false;
      if (again) {
        again = false;
        queue();
      }
    }
  }
  addEventListener("online", queue);
  if (account) {
    const run = (fn) => async (event) => {
      event?.preventDefault();
      try {
        await fn();
      } catch {
        status(
          "Could not complete this action. Check your connection and try again.",
        );
      }
    };
    const redirectTo = location.origin + location.pathname;
    let signup = false;
    const pass = get("password");
    function mode(create) {
      signup = create;
      get("signin").setAttribute("aria-pressed", String(!signup));
      get("signup").setAttribute("aria-pressed", String(signup));
      get("heading").textContent = signup ? "Join the Lab" : "Welcome back";
      get("subtitle").textContent = signup
        ? "Save your words, levels and best scores."
        : "Pick up where you left off on any device.";
      get("submitAuth").textContent = signup ? "Create account →" : "Sign in →";
      pass.autocomplete = signup ? "new-password" : "current-password";
      pass.minLength = signup ? 8 : 1;
      pass.value = "";
      pass.type = "password";
      get("show").textContent = "Show";
      get("hint").hidden = !signup;
      get("magic").hidden = signup;
      status("");
    }
    get("signup").onclick = () => mode(true);
    get("signin").onclick = () => mode(false);
    get("show").onclick = () => {
      pass.type = pass.type === "password" ? "text" : "password";
      get("show").textContent = pass.type === "password" ? "Show" : "Hide";
    };
    async function authenticate(magic) {
      const email = get("email").value.trim();
      if (!get("email").reportValidity()) return;
      const controls = get("login").querySelectorAll("button,input");
      controls.forEach((el) => (el.disabled = true));
      status("Please wait…");
      try {
        const auth = client.auth;
        const options = { emailRedirectTo: redirectTo };
        const data = check(
          await (magic
            ? auth.signInWithOtp({
                email,
                options: { ...options, shouldCreateUser: false },
              })
            : signup
              ? auth.signUp({ email, password: pass.value, options })
              : auth.signInWithPassword({ email, password: pass.value })),
        );
        pass.value = "";
        if (data.session) {
          location.replace(redirectTo);
          return;
        }
        if (signup) mode(false);
        status(
          magic
            ? "Open the sign-in link in this browser on this device."
            : "Check your inbox to confirm your email, then sign in here.",
        );
      } catch (error) {
        status(
          !navigator.onLine
            ? "You’re offline. Reconnect to sign in."
            : error.status === 429
              ? "Too many attempts. Wait a minute and try again."
              : error.code === "email_not_confirmed"
                ? "Confirm your email before signing in."
                : error.code === "invalid_credentials" ||
                    (!signup && !magic && error.status === 400)
                  ? "Check your email and password and try again."
                  : signup
                    ? "Could not create an account. Try a stronger password or sign in."
                    : "Could not sign in. Check your connection and try again.",
        );
      } finally {
        controls.forEach((el) => (el.disabled = false));
      }
    }
    get("login").onsubmit = run(() => authenticate(false));
    get("magic").onclick = () => authenticate(true);
    async function checkGoogle() {
      try {
        const response = await fetch(cloudConfig.url + "/auth/v1/settings", {
          headers: { apikey: cloudConfig.publishableKey },
          cache: "no-store",
        });
        if (response.ok) {
          const settings = await response.json();
          get("google").hidden = settings.external?.google !== true;
        }
      } catch {
        // Email sign-in remains available if provider discovery fails.
        get("google").hidden = true;
      }
    }
    if (!id) addEventListener("online", checkGoogle);
    get("google").onclick = run(async () =>
      check(
        await client.auth.signInWithOAuth({
          provider: "google",
          options: { redirectTo },
        }),
      ),
    );
    get("logout").onclick = run(async () => {
      if (read().dirty || running) {
        status("Finish syncing before signing out.");
        return;
      }
      check(await client.auth.signOut({ scope: "local" }));
      localStorage.removeItem(key);
      location.replace(redirectTo);
    });
    get("retry").onclick = sync;
    get("import").onclick = run(async () => {
      const state = read();
      if (state.revision || state.dirty || running) return;
      const saves = Object.fromEntries(
        keys
          .map((k) => [k, localStorage.getItem(k)])
          .filter(([, v]) => v !== null),
      );
      write({ ...state, saves, dirty: true });
      get("import").hidden = true;
      await sync();
    });
    function choose(local) {
      if (
        running ||
        !conflict ||
        !confirm("Replace the other copy? This cannot be undone.")
      )
        return;
      write(local ? { ...read(), revision: conflict.revision } : conflict);
      get("conflict").hidden = true;
      sync();
    }
    get("local").onclick = () => choose(true);
    get("cloud").onclick = () => choose(false);
    run(async () => {
      const session = check(await client.auth.getSession()).session;
      if (session?.user.id !== id) {
        location.replace(redirectTo);
        return;
      }
      get("login").hidden = !!id;
      get("signed").hidden = !id;
      if (!id) checkGoogle();
      status(id ? "Loading…" : "");
      if (id) {
        get("heading").textContent = "Your progress";
        get("subtitle").textContent = "Your personal Vocabulary Lab record.";
      }
      if (id) {
        get("identity").textContent = session.user.email;
        await sync();
      }
    })();
  } else sync();
  return store;
})();
