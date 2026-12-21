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
function pool(name) {
  const local = custom[level.value + "|" + name] || [];
  return [
    ...new Set(
      [...(DATA[level.value][name] || []), ...local]
        .flatMap((w) => [w[3], w[5], w[6]])
        .filter((s) => s && tokens(s).length >= 2),
    ),
  ];
}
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
    if (pool(name).length) topic.add(new Option(name, name));
}
for (let key of Object.keys(DATA)) level.add(new Option(key, key));
if (Object.hasOwn(DATA, location.hash.slice(1)))
  level.value = location.hash.slice(1);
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
    if (!done) hint();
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
      level.value,
      "ROUND " + (round + 1) + "/" + missions.length,
      streak + " STREAK",
    ].join("  ·  ");
  $("sentence").textContent = done
    ? missions[round]
    : [
        ...words.slice(0, position),
        "____",
        ...words.slice(position + 1).map(() => "·"),
      ].join(" ");
  $("sentence").scrollTop = $("sentence").scrollHeight;
}
function hint() {
  if (done || paused) return;
  hinted = true;
  const index = choices.indexOf(label(words[position]));
  field.children[index]?.classList.add("clue");
  hud("Shoot “" + words[position] + "”");
}
function drawTargets() {
  field.replaceChildren();
  choices.forEach((word) => {
    let b = document.createElement("button");
    b.className = "target";
    if (word.length > 10) b.style.fontSize = "16px";
    b.textContent = word;
    b.onclick = (e) => shoot(b, e);
    field.append(b);
  });
}
function shoot(b, event) {
  if (paused || done || !field.contains(b)) return;
  const correct = b.textContent === label(words[position]);
  const box = b.getBoundingClientRect();
  arena.fire(
    event.detail ? event.clientX : box.x + box.width / 2,
    event.detail ? event.clientY : box.y + box.height / 2,
    correct,
  );
  effect(correct);
  if (!correct) {
    streak = 0;
    b.classList.add("wrong");
    hud("Try again · Replay or use a hint");
    setTimeout(() => b.classList.remove("wrong"), 350);
    return;
  }
  score += hinted ? 5 : 10 + Math.min(streak, 5) * 2;
  streak = hinted ? 0 : streak + 1;
  hinted = false;
  speak(words[position], position > 0);
  position++;
  done = position === words.length;
  hud(done ? "Sentence complete  ✓" : null);
  if (done) {
    speak(missions[round], true);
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
  // Refresh the target set. Include the next word exactly once.
  const wanted = label(words[position]);
  const index = choices.indexOf(b.textContent);
  const candidates = shuffle([
    ...new Set(
      words
        .slice(position)
        .map(label)
        .filter((w) => !choices.includes(w)),
    ),
  ]);
  if (!choices.includes(wanted)) choices[index] = wanted;
  else choices[index] = candidates[0] || null;
  choices = shuffle(choices.filter(Boolean));
  drawTargets();
  if (!voice) hint();
}
function loadRound() {
  words = tokens(missions[round]);
  position = 0;
  done = false;
  hinted = false;
  $("hint").hidden = false;
  const first = label(words[0]);
  choices = shuffle([
    first,
    ...shuffle([...new Set(words.map(label))].filter((w) => w !== first)).slice(
      0,
      3,
    ),
  ]);
  drawTargets();
  hud();
  speak(missions[round]);
}
function showMenu(title, message) {
  arena.play(false);
  voice?.cancel();
  $("menu").hidden = false;
  $("pause").hidden = true;
  document.querySelector("main").hidden = true;
  $("tag").textContent = title;
  $("intro").textContent = message;
  $("settings").hidden = paused;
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
    "MISSION COMPLETE",
    missions.length + " sentences completed. You earned " + score + " XP.",
  );
}
$("start").onclick = () => {
  $("menu").hidden = true;
  $("pause").hidden = false;
  document.querySelector("main").hidden = false;
  arena.play(true);
  if (paused) {
    paused = false;
    speak(missions[round]);
    return;
  }
  missions = shuffle(pool(topic.value)).slice(0, 5);
  round = score = streak = 0;
  loadRound();
};
$("restart").onclick = () => {
  paused = false;
  showMenu("NEON DISTRICT", "Choose your level and topic for a new mission.");
};
$("hint").onclick = hint;
$("listen").onclick = () => speak(missions[round]);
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
