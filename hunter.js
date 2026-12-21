const $ = (id) => document.getElementById(id);
const level = $("level"),
  topic = $("topic"),
  field = $("field");
let custom = {},
  record = 0;
try {
  custom = JSON.parse(localStorage.getItem("vocabLab2") || "{}").custom || {};
  record = Number(localStorage.getItem("hunterBest")) || 0;
} catch {}
const shuffle = (list) => {
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
};
const tokens = (s) => s.split(/\s+/).filter((w) => /[a-z0-9]/i.test(w));
const label = (w) => w.replace(/^[“"‘(]+|[.,!?;:”")]+$/g, "").toLowerCase();
function options() {
  $("exit").href = "index.html#" + level.value;
  const names = new Set([
    ...Object.keys(DATA[level.value]),
    ...Object.keys(custom)
      .filter((k) => k.startsWith(level.value + "|"))
      .map((k) => k.slice(3)),
  ]);
  topic.replaceChildren();
  for (let name of names)
    if (entriesFor(name).length) topic.add(new Option(name, name));
}
for (let key of Object.keys(DATA)) level.add(new Option(key, key));
if (Object.hasOwn(DATA, location.hash.slice(1).split("/")[0]))
  level.value = location.hash.slice(1).split("/")[0];
level.onchange = options;
options();
$("record").textContent = "PERSONAL BEST  ·  " + record + " XP";
let missions,
  round,
  words,
  position,
  score,
  streak,
  choices,
  done,
  paused = false,
  hinted,
  audio;
const voice = window.speechSynthesis;
function speak(text, queue = false) {
  if (!voice) {
    if (active() && !plan[round]?.prompt) hint();
    return;
  }
  if (!queue) voice.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "en-US";
  utterance.rate = 0.88;
  const current = round;
  utterance.onerror = (e) => {
    if (
      !["canceled", "interrupted"].includes(e.error) &&
      active() &&
      !plan[round]?.prompt &&
      current === round &&
      !done &&
      !paused
    )
      hint();
  };
  voice.speak(utterance);
}
function effect(ok) {
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume();
    const osc = audio.createOscillator(),
      gain = audio.createGain(),
      t = audio.currentTime;
    osc.frequency.setValueAtTime(ok ? 1100 : 230, t);
    osc.frequency.exponentialRampToValueAtTime(ok ? 330 : 65, t + 0.115);
    gain.gain.setValueAtTime(0.07, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.13);
    osc.connect(gain).connect(audio.destination);
    osc.start();
    osc.stop(t + 0.14);
  } catch {}
}
function hud(msg) {
  $("score").textContent = String(score).padStart(5, "0");
  $("status").textContent =
    msg ||
    [
      plan[round]?.mode || level.value,
      (plan[round]?.mode ? "" : "MISSION ") +
        (round + 1) +
        "/" +
        missions.length,
      streak + " STREAK",
    ].join("  ·  ");
  $("sentence").textContent = done
    ? missions[round]
    : plan[round]?.answer
      ? plan[round].prompt
      : plan[round]?.chunks && !position
        ? plan[round].prompt
        : [
            ...words.slice(0, position),
            "____",
            ...words.slice(position + 1).map(() => "·"),
          ].join(" ");
  $("sentence").scrollTop = plan[round]?.prompt
    ? 0
    : $("sentence").scrollHeight;
}
function hint() {
  if (done || paused) return;
  if (focus.includes(position)) assisted = true;
  hinted = true;
  const index = choices.indexOf(label(words[position]));
  field.children[index]?.classList.add("clue");
  hud("Shoot “" + words[position] + "”");
}
// Rank real English alternatives by spelling similarity.
const lexicon = [
  ...new Set(
    Object.values(DATA).flatMap((level) =>
      Object.values(level).flatMap((entries) =>
        entries.flatMap((entry) =>
          [entry[0], entry[3], entry[5], entry[6]].flatMap((text) =>
            tokens(text).map(label),
          ),
        ),
      ),
    ),
  ),
].filter((word) => /^[a-z]+$/.test(word));
const nearWords = new Map();
function distance(a, b) {
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let previous = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const old = row[j];
      row[j] = Math.min(
        old + 1,
        row[j - 1] + 1,
        previous + Number(a[i - 1] !== b[j - 1]),
      );
      previous = old;
    }
  }
  return row[b.length];
}
function buildChoices() {
  const wanted = label(words[position]);
  if (!nearWords.has(wanted)) {
    const key = wanted.slice(0, 24);
    const ranked = lexicon
      .map((word) => ({
        word,
        cost:
          distance(key, word) -
          (key[0] === word[0] ? 0.35 : 0) -
          (key.at(-1) === word.at(-1) ? 0.2 : 0),
      }))
      .sort((a, b) => a.cost - b.cost);
    nearWords.set(
      wanted,
      ranked.slice(0, 32).map((item) => item.word),
    );
  }
  const sentence = new Set(words.map(label));
  let similar = nearWords
    .get(wanted)
    .filter((w) => !sentence.has(w))
    .slice(0, 9);
  if (similar.length < 5)
    similar = lexicon.filter((w) => !sentence.has(w)).slice(0, 9);
  // Always include the nearest alternative and up to two other sentence words.
  const options = new Set([wanted, similar.shift()]);
  for (const word of shuffle([...sentence])) {
    if (options.size >= 4) break;
    options.add(word);
  }
  // One near miss for longer words. Never use a fabricated spelling in speech.
  if (/^[a-z]{5,}$/.test(wanted)) {
    const swaps = [];
    for (let i = 1; i < wanted.length - 2; i++) {
      const variant =
        wanted.slice(0, i) + wanted[i + 1] + wanted[i] + wanted.slice(i + 2);
      if (!sentence.has(variant)) swaps.push(variant);
    }
    if (swaps.length) options.add(shuffle(swaps)[0]);
  }
  for (const word of shuffle(similar)) {
    if (options.size === 6) break;
    options.add(word);
  }
  return shuffle([...options]);
}
function drawTargets() {
  const task = plan[round];
  field.classList.toggle("answers", !!task?.options);
  if (task?.options) choices = task.options.map(label);
  else if (task?.chunks) {
    const remaining = [...new Set(words.slice(position).map(label))];
    choices = shuffle(remaining.slice(0, 6));
  } else choices = buildChoices();
  field.replaceChildren();
  choices.forEach((word) => {
    let b = document.createElement("div");
    b.className = "target";
    if (word.length > 9) b.style.fontSize = "clamp(12px, 2.6vmin, 17px)";
    b.style.animationDelay = -(Math.random() * 3) + "s";
    b.style.animationDuration =
      (task?.options ? 5 : 3.8) +
      Math.random() * 1.4 -
      round * 0.27 -
      (task?.chapterIndex || 0) * 0.035 +
      "s";
    b.textContent = task?.options?.find((s) => label(s) === word) || word;

    field.append(b);
  });
}
// Only the sight determines a hit. A second pointer can fire while the first aims.
const main = document.querySelector("main"),
  pad = $("pad"),
  sight = $("sight");
let x = innerWidth / 2,
  y = innerHeight / 2,
  drag = null,
  dx = 0,
  dy = 0,
  frameId,
  previous,
  shots,
  hits,
  centers;
function active() {
  return !main.hidden && !done && !paused;
}
function aimAt(a, b) {
  x = Math.min(innerWidth - 8, Math.max(8, a));
  y = Math.min(innerHeight - 8, Math.max(8, b));
  sight.style.left = x + "px";
  sight.style.top = y + "px";
}
function track() {
  let target = null;
  for (const node of field.children) {
    const box = node.getBoundingClientRect();
    const inside =
      x >= box.left && x <= box.right && y >= box.top && y <= box.bottom;
    node.classList.toggle("locked", inside);
    if (inside) target = node;
  }
  sight.classList.toggle("locked", !!target);
  arena.aim(x, y, true, !!target);
  return target;
}
function tick(now) {
  if (!active()) return;
  const dt = Math.min(40, now - previous) / 1000;
  previous = now;
  if (dx || dy) aimAt(x + dx * dt, y + dy * dt);
  track();
  frameId = requestAnimationFrame(tick);
}
function release() {
  drag = null;
  dx = dy = 0;
  pad.firstElementChild.style.transform = "";
}
function controls(on) {
  cancelAnimationFrame(frameId);
  release();
  sight.hidden = pad.hidden = $("fire").disabled = !on;
  arena.aim(x, y, on, false);
  if (on) {
    previous = performance.now();
    frameId = requestAnimationFrame(tick);
  }
}
function moveStick(e) {
  const rect = pad.getBoundingClientRect();
  const a = e.clientX - rect.left - rect.width / 2,
    b = e.clientY - rect.top - rect.height / 2;
  const distance = Math.hypot(a, b) || 1;
  const travel = Math.min(1, distance / (rect.width * 0.43));
  const speed = Math.max(innerWidth, innerHeight) * 0.85 * travel * travel;
  dx = (a / distance) * speed;
  dy = (b / distance) * speed;
  const r = (travel * rect.width * 0.33) / distance;
  pad.firstElementChild.style.transform =
    "translate(" + a * r + "px," + b * r + "px)";
}
main.onpointerdown = (e) => {
  if (!active() || drag || e.target.closest("button") || e.button !== 0) return;
  const stick = pad.contains(e.target);
  if (!stick && e.pointerType === "mouse") return;
  drag = { id: e.pointerId, a: e.clientX, b: e.clientY, stick };
  main.setPointerCapture(e.pointerId);
  if (stick) moveStick(e);
};
main.onpointermove = (e) => {
  if (!active()) return;
  if (!drag) {
    if (e.pointerType === "mouse" && !e.target.closest("footer"))
      aimAt(e.clientX, e.clientY);
    return;
  }
  if (e.pointerId !== drag.id) return;
  if (drag.stick) return moveStick(e);
  aimAt(x + (e.clientX - drag.a) * 1.45, y + (e.clientY - drag.b) * 1.45);
  drag.a = e.clientX;
  drag.b = e.clientY;
};
main.onlostpointercapture = (e) => {
  if (e.pointerId === drag?.id) release();
};
window.addEventListener("resize", () => {
  release();
  aimAt(innerWidth / 2, innerHeight / 2);
});
window.addEventListener("keydown", (e) => {
  if (!active()) return;
  if (
    e.code === "Space" &&
    !e.target.matches("button:focus-visible,a:focus-visible")
  ) {
    e.preventDefault();
    if (!e.repeat) shoot();
  }
  if (e.key.startsWith("Arrow")) {
    e.preventDefault();
    const n = e.shiftKey ? 5 : 18;
    aimAt(
      x + n * ((e.key === "ArrowRight") - (e.key === "ArrowLeft")),
      y + n * ((e.key === "ArrowDown") - (e.key === "ArrowUp")),
    );
  }
});
$("fire").onpointerdown = (e) => {
  if (e.button === 0) shoot();
};
$("fire").onclick = (e) => {
  if (e.detail === 0) shoot();
};
function impact(text, ok) {
  const el = $("impact");
  el.textContent = text;
  el.style.color = ok ? "#b6ff89" : "#ff89b0";
  el.style.left = Math.max(80, Math.min(innerWidth - 80, x)) + "px";
  el.style.top = Math.max(65, y - 40) + "px";
  el.getAnimations().forEach((a) => a.cancel());
  el.animate(
    [{ opacity: 1 }, { opacity: 1, offset: 0.6 }, { opacity: 0 }],
    650,
  );
  if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
    sight.animate([{ scale: 1.28 }, { scale: 1 }], 160);
  }
}
function shoot() {
  if (!active()) return;
  const b = track();
  const correct = b && label(b.textContent) === label(words[position]);
  shots++;
  arena.fire(x, y, correct);
  effect(correct);
  if (!correct) {
    if (b && focus.includes(position)) incorrect = true;
    streak = 0;
    impact(b ? "WRONG WORD" : "MISS", false);
    b?.classList.add("wrong");
    hud(
      b
        ? "Try again · Replay or use a hint"
        : "Aim until the sight turns green",
    );
    setTimeout(() => b?.classList.remove("wrong"), 350);
    return;
  }
  hits++;
  const rect = b.getBoundingClientRect();
  const precise =
    Math.hypot(x - rect.x - rect.width / 2, y - rect.y - rect.height / 2) <
    Math.min(24, rect.height * 0.38);
  if (precise) centers++;
  const points = hinted ? 5 : 10 + Math.min(streak, 5) * 2 + (precise ? 5 : 0);
  impact((precise ? "BULLSEYE  " : "HIT  ") + "+" + points + " XP", true);
  score += points;
  streak = hinted ? 0 : streak + 1;
  hinted = false;
  if (!plan[round].answer) speak(words[position], position > 0);
  position++;
  done = position === words.length;
  hud(done ? "Sentence complete  ✓" : null);
  if (done) {
    recordMission();
    controls(false);
    speak(missions[round], !plan[round].answer);
    field.classList.remove("answers");
    field.replaceChildren();
    $("hint").hidden = true;
    const next = document.createElement("button");
    next.className = "go";
    next.id = "next";
    next.textContent =
      round + 1 === missions.length ? "See results →" : "Next sentence →";
    next.onclick = () => {
      if (++round === missions.length) finish();
      else loadRound();
    };
    field.append(next);
    return;
  }
  drawTargets();
  if (!voice && !plan[round]?.prompt) hint();
}
function loadRound() {
  words = plan[round].answer ? [plan[round].answer] : tokens(missions[round]);
  focus = plan[round].mode
    ? words.map((_, i) => i)
    : focusPositions(words, plan[round].item.entry[0]);
  assisted = incorrect = false;
  position = 0;
  done = false;
  hinted = false;
  aimAt(innerWidth / 2, innerHeight / 2);
  controls(true);
  $("hint").hidden = false;
  drawTargets();
  hud();
  playPrompt();
}
function showMenu(title, message) {
  controls(false);
  arena.play(false);
  voice?.cancel();
  $("menu").hidden = false;
  $("menu").scrollTop = 0;
  $("pause").hidden = true;
  document.querySelector("main").hidden = true;
  $("tag").textContent = title;
  $("intro").textContent = message;
  $("settings").hidden = paused;
  $("library").hidden = paused;
  $("meetings").hidden = paused;
  $("restart").hidden = !paused;
  $("start").textContent = paused ? "Resume →" : "Play again →";
}
function pause() {
  if ($("pause").hidden) return;
  paused = true;
  showMenu("MISSION PAUSED", topic.value + " · " + score + " XP");
}
function finish() {
  paused = false;
  record = Math.max(record, score);
  try {
    localStorage.setItem("hunterBest", record);
  } catch {}
  $("record").textContent = "PERSONAL BEST  ·  " + record + " XP";
  showMenu(
    "WORD HUNTER  /  3.0",
    "Choose a topic for your next seven missions.",
  );
  report(true);
}
function begin(nextPlan) {
  $("report").hidden = true;
  $("menu").hidden = true;
  $("pause").hidden = false;
  document.querySelector("main").hidden = false;
  arena.play(true);
  if (paused) {
    paused = false;
    controls(!done);
    playPrompt();
    return;
  }
  results = [];
  plan = nextPlan;
  missions = plan.map((r) => r.sentence);
  shots = hits = centers = round = score = streak = 0;
  loadRound();
}
$("start").onclick = () =>
  begin(paused ? plan : schedule(entriesFor(topic.value)));
initLibrary();
$("restart").onclick = () => {
  paused = false;
  showMenu("NEON DISTRICT", "Choose your level and topic for a new mission.");
};
$("hint").onclick = hint;
$("listen").onclick = () => playPrompt();
$("pause").onclick = pause;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pause();
});
window.addEventListener("pagehide", () => {
  pause();
  voice?.cancel();
});
window.addEventListener("keydown", (e) => {
  if (e.key === "Escape") pause();
});
