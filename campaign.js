const campaignKey = "hunterMeetings1";
let best = {};
try {
  best = JSON.parse(localStorage.getItem(campaignKey)) || {};
} catch {}
const number = (n) => String(n + 1).padStart(2, "0");
const unlocked = (n) => n === 0 || best[n - 1] >= 5;
const pick = (values) => values[Math.floor(Math.random() * values.length)];
const mission = () => plan[round];
const chapterIndex = () => plan[0]?.chapterIndex;
function chapterPlan(n) {
  const { items, cue, reply, final } = chapter[n];
  const [wrong, pair, answers, response] = drills[n];
  const [correct, ...bad] = answers.split("/");
  const make = (idx, mode, sentence, extra = {}) => ({
    item: items[idx],
    mode,
    sentence,
    chapterIndex: n,
    ...extra,
  });
  const choice = (idx, mode, prompt, answer, distractors, sentence) =>
    make(idx, mode, sentence, {
      prompt,
      answer,
      options: shuffle([answer, ...distractors]),
    });
  const gap = items[2].entry[0];
  const build = pick(items[3].examples);
  const distractors = shuffle(chapter.filter((l) => l !== chapter[n]))
    .slice(0, 2)
    .map((l) => l.reply);
  const mixed = items.filter(
    (i) => focusPositions(tokens(final), i.entry[0]).length,
  );
  return [
    make(0, "Listen & build", pick(items[0].examples)),
    choice(
      1,
      "Find the meaning",
      items[1].entry[4],
      items[1].entry[0],
      shuffle(items.filter((i) => i !== items[1]))
        .slice(0, 2)
        .map((i) => i.entry[0]),
      pick(items[1].examples),
    ),
    choice(
      2,
      "Fill the gap",
      gaps[n],
      gap,
      wrong.split("/"),
      gaps[n].replace("___", gap),
    ),
    make(3, "Unscramble", build, {
      chunks: build.split(/\s+/),
      prompt: "Build the sentence. Start with “" + tokens(build)[0] + "”.",
    }),
    choice(
      4,
      "Word partners",
      pair,
      correct,
      bad,
      pair.replace("___", correct),
    ),
    choice(+response, "Respond", cue, reply, distractors, reply),
    make(items.indexOf(mixed[0]), "Final mix", final, { mixed }),
  ];
}
function playPrompt() {
  const m = mission();
  if (!m) return;
  if (done || !m.prompt) speak(m.sentence);
  else speak(m.prompt.replace("___", " blank "));
}
function openMap() {
  voice?.cancel();
  $("menu").hidden = $("report").hidden = true;
  $("campaign").hidden = false;
  $("campaign").scrollTop = 0;
}
function showMap() {
  openMap();
  const box = $("chapterBody");
  const passed = chapter.filter((_, i) => best[i] >= 5).length;
  box.replaceChildren(
    node("div", "B2   /   WORK & BUSINESS   /   CHAPTER 01", "eyebrow"),
    node("h2", meetingName),
    node("p", passed + " of 20 levels complete · 100 words and phrases"),
  );
  const bar = node("progress");
  bar.value = passed;
  bar.max = 20;
  box.append(
    bar,
    node(
      "p",
      "Complete five of seven missions without hints or wrong words to unlock the next level. Missed shots don’t count against you.",
      "rules",
    ),
  );
  const grid = node("div", undefined, "levelGrid");
  chapter.forEach((l, n) => {
    const btn = action("", () => brief(n));
    btn.disabled = !unlocked(n);
    btn.append(
      node("span", number(n)),
      node("b", l.title),
      node(
        "small",
        btn.disabled
          ? "Locked"
          : best[n] !== undefined
            ? best[n] + "/7" + (best[n] >= 5 ? " ✓" : "")
            : "Start",
      ),
    );
    if (n === passed) btn.className = "currentLevel";
    grid.append(btn);
  });
  box.append(grid);
}
function brief(n) {
  if (!unlocked(n)) return;
  openMap();
  const box = $("chapterBody");
  const l = chapter[n];
  const play = action("Skip briefing & play →", () => startLevel(n));
  play.className = "go";
  box.replaceChildren(
    action("‹ Chapter map", showMap),
    node("h2", number(n) + " · " + l.title),
    node(
      "p",
      "Five expressions · Seven missions. Listen, aim and fire. In choice missions, shoot the whole answer. For sentence missions, shoot each word in order.",
    ),
    play,
  );
  for (const item of l.items) {
    const card = wordCard(item, null, true);
    box.append(card);
  }
  const start = action("Start level →", () => startLevel(n));
  start.className = "go";
  box.append(start);
}
function startLevel(n) {
  if (!unlocked(n)) return;
  $("campaign").hidden = true;
  begin(chapterPlan(n));
}
function chapterResult() {
  const n = chapterIndex();
  const panel = $("chapterResult");
  panel.hidden = n === undefined;
  if (panel.hidden) return;
  const total = results.filter((r) => r.status === "Independent").length;
  best[n] = Math.max(best[n] || 0, total);
  renderChapters();
  try {
    localStorage.setItem(campaignKey, JSON.stringify(best));
  } catch {
    storageFailed = true;
  }
  const passed = best[n] >= 5;
  $("reportTitle").textContent = number(n) + " · " + chapter[n].title;
  const last = n === chapter.length - 1;
  const msg = passed
    ? last
      ? "Chapter complete · 20 of 20 levels"
      : "Level " + number(n + 1) + " unlocked"
    : "Get 5/7 independent missions to advance.";
  panel.replaceChildren(node("b", msg), action("Chapter map", showMap));
  if (passed && !last) panel.append(action("Next level →", () => brief(n + 1)));
  $("reportBack").textContent = "Retry level";
  $("reportBack").onclick = () => startLevel(n);
}
function renderChapters() {
  const passed = chapter.filter((_, i) => best[i] >= 5).length;
  const rows = wordChapters.map((title, i) => {
    const row = node("button");
    row.disabled = i !== 0;
    const info = node("span");
    info.append(node("b", title));
    if (i === 0) {
      row.id = "meetings";
      row.onclick = showMap;
      const bar = node("progress");
      bar.max = chapter.length;
      bar.value = passed;
      bar.setAttribute("aria-label", "Levels complete");
      info.append(
        node("small", passed + " of " + chapter.length + " levels complete"),
        bar,
      );
    } else {
      info.append(node("small", "Locked · Coming soon"));
    }
    const icon = node("span", i ? "" : "→", i ? "lock" : "arrow");
    icon.setAttribute("aria-hidden", "true");
    row.append(node("span", number(i), "chapterNumber"), info, icon);
    return row;
  });
  $("chapters").replaceChildren(...rows);
}
renderChapters();
$("leaveChapter").onclick = () => {
  $("campaign").hidden = true;
  closeReport();
};
if (location.hash === "#B2/meetings") showMap();
