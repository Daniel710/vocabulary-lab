// Keep the vocabulary entry linked to its example, including multi-word phrases.
function entriesFor(name, lvl = level.value) {
  if (lvl === "B2" && name === meetingName)
    return chapter.flatMap((l) => l.items);
  const local = custom[lvl + "|" + name] || [];
  return [...(DATA[lvl]?.[name] || []), ...local]
    .map((entry) => ({
      key: JSON.stringify([lvl, name, entry[0]]),
      lvl,
      name,
      entry,
      examples: [
        ...new Set(
          [entry[3], entry[5], entry[6]].filter(
            (s) => s && tokens(s).length >= 2,
          ),
        ),
      ],
    }))
    .filter((item) => item.examples.length);
}
const historyKey = "hunterVocabularyV3";
let progress = {},
  storageFailed = false;
try {
  progress = JSON.parse(localStorage.getItem(historyKey)) || {};
} catch {
  storageFailed = true;
}
let plan = [],
  results = [],
  focus = [],
  assisted = false,
  incorrect = false;
function schedule(items, practice = false) {
  const priority = (item) => {
    const stats = progress[item.key];
    return !stats
      ? 0
      : stats.status === "Review"
        ? 1
        : stats.status === "Learning"
          ? 2
          : 3;
  };
  const selected = shuffle(items.slice())
    .sort((a, b) => priority(a) - priority(b))
    .slice(0, 5);
  const queues = selected.map((item) => ({
    item,
    examples: shuffle(item.examples.slice()),
  }));
  const rounds = [];
  // Cycle through all available examples before repeating a small custom deck.
  while (rounds.length < 7 && queues.length) {
    for (const queue of queues) {
      if (rounds.length === 7) break;
      const sentence = queue.examples.shift();
      if (sentence) rounds.push({ item: queue.item, sentence });
    }
    if (queues.every((q) => !q.examples.length)) {
      if (practice) break;
      for (const q of queues) q.examples = shuffle(q.item.examples.slice());
    }
  }
  return rounds;
}
function focusPositions(sentence, term) {
  const normalize = (s) => label(s).replace(/’/g, "'").replace(/'s$/, "");
  const parts = tokens(term).map(normalize);
  const input = sentence.map(normalize);
  const start = input.findIndex(
    (_, i) =>
      parts.length &&
      parts.every(
        (part, j) =>
          part === input[i + j] ||
          (term === "keep someone posted" &&
            part === "someone" &&
            ["me", "you", "us", "them"].includes(input[i + j])),
      ),
  );
  return start < 0 ? [] : parts.map((_, i) => start + i);
}
function recordMission() {
  const { item, sentence } = plan[round];
  const status = !focus.length
    ? "Seen"
    : incorrect
      ? "Review"
      : assisted
        ? "Learning"
        : "Independent";
  const covered = plan[round].mixed || [item];
  results.push({ item, covered, sentence, status });
  for (const item of covered) {
    const stats = (progress[item.key] ??= { attempts: 0, clean: 0 });
    stats.attempts++;
    if (status === "Independent") stats.clean++;
    stats.status = status;
    stats.sentence = sentence;
  }
  try {
    localStorage.setItem(historyKey, JSON.stringify(progress));
  } catch {
    storageFailed = true;
  }
}
function node(tag, text, cls) {
  const el = document.createElement(tag);
  if (text !== undefined) el.textContent = text;
  if (cls) el.className = cls;
  return el;
}
function action(text, fn) {
  const b = node("button", text);
  b.onclick = fn;
  return b;
}
function wordCard(item, attempts, briefing = false) {
  const stats = progress[item.key] || { status: "New" };
  const [word, spanish, , , definition] = item.entry;
  const status = attempts?.at(-1).status || stats.status;
  const card = node("details", undefined, "wordcard");
  const title = node("summary");
  title.append(node("b", word), node("span", status, status));
  card.append(
    title,
    node("p", definition || "Custom word · No definition added."),
  );
  if (!attempts && !briefing)
    card.insertBefore(
      node("p", item.lvl + " · " + item.name, "attempt"),
      title.nextSibling,
    );
  const listen = action("▶ Listen", () => speak(word));
  listen.disabled = !voice;
  const actions = node("div", undefined, "wordactions");
  actions.append(listen);
  if (!voice) actions.append(node("span", "Audio unavailable"));
  const gloss = node("details");
  const meaning = node("p", spanish);
  meaning.lang = "es";
  gloss.append(node("summary", "Spanish translation"), meaning);
  const examples = node("details");
  examples.append(node("summary", "Example sentences"));
  const sentences = [
    ...new Set([stats.sentence, ...item.examples].filter(Boolean)),
  ];
  for (const s of sentences) {
    const example = node("p", s);
    examples.append(example);
  }
  card.append(actions, gloss, examples);
  if (item.name === meetingName || (item.lvl === "B2" && item.name === "Work"))
    wordRelations.append(card, word);
  if (attempts)
    for (const attempt of attempts)
      card.append(
        node("p", attempt.status + " · " + attempt.sentence, "attempt"),
      );
  if (!briefing)
    card.append(
      node(
        "p",
        stats.clean +
          " independent out of " +
          stats.attempts +
          " missions overall",
        "attempt",
      ),
    );
  return card;
}
function report(summary) {
  const panel = $("report");
  const list = $("list");
  $("menu").hidden = true;
  panel.hidden = false;
  panel.scrollTop = 0;
  $("filters").hidden = summary;
  $("reportTitle").textContent = summary ? "Session complete" : "My Vocabulary";
  $("reportTitle").focus({ preventScroll: true });
  $("reportTag").textContent = summary
    ? level.value +
      "  /  " +
      (new Set(results.map((r) => r.item.name)).size > 1
        ? "Mixed practice"
        : results[0].item.name) +
      "  ·  " +
      results.length +
      (results.length === 1 ? " mission" : " missions")
    : "WORD HUNTER  /  3.0";
  $("reportBack").textContent = summary ? "Play again" : "Back to game";
  $("reportBack").onclick = summary
    ? () => begin(schedule(entriesFor(topic.value)))
    : closeReport;
  $("allWords").hidden = !summary;
  $("chapterResult").hidden = true;
  if (summary) chapterResult();

  const items = summary
    ? [...new Map(results.map((r) => [r.item.key, r.item])).values()]
    : allItems();
  const seen = items.filter((i) => progress[i.key]);
  const metrics = $("metrics");
  metrics.replaceChildren();
  function metric(value, name) {
    const tile = node("div");
    tile.append(node("b", value), node("span", name));
    metrics.append(tile);
  }
  if (summary) {
    const tracked = results.filter((r) => r.status !== "Seen");
    const clean = tracked.filter((r) => r.status === "Independent").length;
    metric(tracked.length ? clean + "/" + tracked.length : "—", "Independent");
    metric(Math.round((hits / shots) * 100) + "%", "Shot accuracy");
    metric(score, "XP");
    metric(centers, "Bullseyes");
  } else {
    metric(seen.length + "/" + items.length, "Encountered");
    for (const state of ["Independent", "Learning", "Review"])
      metric(
        seen.filter((i) => progress[i.key].status === state).length,
        state,
      );
  }
  $("explain").textContent =
    (summary
      ? chapterIndex() !== undefined
        ? "Independent means you finished the mission without hints or wrong words. Empty shots only affect aim. "
        : "Independent means you chose the focus word without a hint or wrong word. Empty shots only affect aim. "
      : "Each word shows its latest result on this device. ") +
    "Learning means you used a hint. Review means you selected a wrong word." +
    (seen.some((i) => progress[i.key].status === "Seen")
      ? " Seen means the exact term was absent from the example."
      : "");
  $("storageWarning").hidden = !storageFailed;
  const visible = seen.filter(
    (i) =>
      summary ||
      !$("filterState").value ||
      progress[i.key].status === $("filterState").value,
  );
  list.replaceChildren();
  for (const item of visible) {
    const attempts = summary
      ? results.filter((r) => r.covered.some((c) => c.key === item.key))
      : null;
    list.append(wordCard(item, attempts));
  }
  if (!visible.length)
    list.append(
      node(
        "p",
        seen.length
          ? "No words match this filter."
          : "Complete a mission in this topic to collect your first word.",
      ),
    );
  const weak = visible.filter((i) =>
    summary
      ? results.some(
          (r) =>
            r.covered.some((c) => c.key === i.key) &&
            ["Review", "Learning"].includes(r.status),
        )
      : ["Review", "Learning"].includes(progress[i.key].status),
  );
  $("practice").hidden = !weak.length;
  $("practice").textContent = "Practice mistakes & hints (" + weak.length + ")";
  $("practice").onclick = () => {
    level.value = weak[0].lvl;
    options();
    topic.value = weak[0].name === meetingName ? "Work" : weak[0].name;
    begin(schedule(weak, true));
  };
}
function allItems() {
  const lvl = $("filterLevel").value;
  const names = new Set([
    ...Object.keys(DATA[lvl]),
    ...(lvl === "B2" ? [meetingName] : []),
    ...Object.keys(custom)
      .filter((k) => k.startsWith(lvl + "|"))
      .map((k) => k.slice(3)),
  ]);
  const select = $("filterTopic");
  const previous = select.value;
  select.replaceChildren(new Option("All topics", ""));
  for (const name of names)
    if (entriesFor(name, lvl).length) select.add(new Option(name, name));
  if (names.has(previous)) select.value = previous;
  return select.value
    ? entriesFor(select.value, lvl)
    : [...names].flatMap((n) => entriesFor(n, lvl));
}
function closeReport() {
  voice?.cancel();
  $("report").hidden = true;
  $("menu").hidden = false;
  $("menu").scrollTop = 0;
}
function openLibrary() {
  $("filterLevel").value = level.value;
  $("filterTopic").replaceChildren();
  $("filterState").value = "";
  report(false);
}
function initLibrary() {
  for (const lvl of Object.keys(DATA))
    $("filterLevel").add(new Option(lvl, lvl));
  for (const id of ["filterLevel", "filterTopic", "filterState"])
    $(id).onchange = () => report(false);
  $("library").onclick = openLibrary;
  $("allWords").onclick = openLibrary;
  if (location.hash.includes("/collection")) openLibrary();
}
