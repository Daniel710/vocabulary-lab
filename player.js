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
  let id;
  try {
    if (enabled) id = JSON.parse(localStorage.getItem(authKey))?.user?.id;
  } catch {}
  const key = "lab-player-" + id;
  const read = () =>
    JSON.parse(localStorage.getItem(key)) || { revision: 0, saves: {} };
  const write = (state) => localStorage.setItem(key, JSON.stringify(state));
  let running = false,
    again = false,
    timer;
  const status = (message) => {
    if (link) link.textContent = "Account · " + message;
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
  if (!enabled) return store;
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
    get("login").onsubmit = run(async () => {
      check(
        await client.auth.signInWithOtp({
          email: get("email").value.trim(),
          options: { emailRedirectTo: redirectTo },
        }),
      );
      status("Open the sign-in link in this browser on this device.");
    });
    get("google").hidden = !cloudConfig.google;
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
      get("status").textContent = id
        ? "Loading…"
        : "Sign in to sync progress across devices.";
      if (id) {
        get("identity").textContent = session.user.email;
        await sync();
      }
    })();
  } else sync();
  return store;
})();
