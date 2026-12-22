// Each entry represents one business sense. Keep the family of a component
// separate from the meaning of the full expression.
const wordRelations = (() => {
  const normalize = (s) => s.toLowerCase().replaceAll("’", "'").trim();
  const byWord = new Map(wordData.map((row) => [normalize(row.term), row]));
  function make(tag, text, cls) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (cls) el.className = cls;
    return el;
  }
  const groups = [
    "Noun",
    "Verb",
    "Adjective",
    "Adverb",
    "Similar meaning",
    "Opposites",
    "Contrasts",
    "Related ideas",
    "Similar to innovative",
    "Opposites of innovative",
  ];
  function spoken(text, feedback) {
    const btn = make("button", text, "sayWord");
    btn.type = "button";
    btn.setAttribute("aria-label", "Listen to " + text);
    btn.lang = "en";
    btn.onclick = () => {
      const synth = window.speechSynthesis;
      feedback.textContent = "";
      if (!synth || !window.SpeechSynthesisUtterance) {
        feedback.textContent = "Speech unavailable on this device.";
        return;
      }
      synth.cancel();
      const voice = new SpeechSynthesisUtterance(text);
      voice.lang = "en-US";
      voice.rate = 0.88;
      voice.onerror = (e) => {
        if (!["canceled", "interrupted"].includes(e.error))
          feedback.textContent =
            "Audio unavailable. Check your English voice settings.";
      };
      synth.speak(voice);
    };
    return btn;
  }
  function meaning(label, sense, feedback, primary = false) {
    const box = make(
      "div",
      null,
      primary ? "meaning currentMeaning" : "meaning",
    );
    box.append(
      make("strong", label + " · " + sense.type),
      make("p", sense.definition),
    );
    if (sense.example) box.append(spoken(sense.example, feedback));
    return box;
  }
  function content(row, includeTerm = false) {
    const root = make("div", null, "wordLinks");
    const feedback = make("div", null, "voiceFeedback");
    feedback.setAttribute("role", "status");
    root.append(feedback);
    if (includeTerm) {
      root.append(spoken(row.term, feedback));
      root.append(
        meaning(
          row.senses ? "1 · In this context" : "In this context",
          row,
          feedback,
          true,
        ),
      );
    }
    if (row.base)
      root.append(make("p", "Word family of “" + row.base + "”", "baseLabel"));
    for (const key of groups) {
      const values = row[key];
      if (!values?.length) continue;
      const line = make("div", null, "linkLine");
      line.append(make("strong", key));
      const controls = make("div");
      for (const word of values) controls.append(spoken(word, feedback));
      line.append(controls);
      root.append(line);
    }
    if (row.senses?.length) {
      const other = make("div", null, "otherMeanings");
      other.append(make("strong", "Other common uses of “" + row.term + "”"));
      row.senses.forEach((sense, index) =>
        other.append(meaning(String(index + 2), sense, feedback)),
      );
      root.append(other);
    }
    return root;
  }
  function append(holder, word) {
    const row = byWord.get(normalize(word));
    if (!row) return;
    const details = make("details", null, "familyPanel");
    details.append(make("summary", "Word connections · " + row.type));
    details.addEventListener("toggle", () => {
      if (details.open && details.children.length === 1)
        details.append(content(row));
    });
    holder.append(details);
  }
  return { append, content, normalize, groups };
})();
