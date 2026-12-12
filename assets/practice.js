const presets = [
  {
    name: "Local LM Studio",
    url: "http://localhost:1234/v1/chat/completions",
    model: "qwen3.8-27b",
    key: "lm-studio",
  },
  {
    name: "OpenRouter",
    url: "https://openrouter.ai/api/v1/chat/completions",
    model: "openai/gpt-4o-mini",
    key: "",
  },
  {
    name: "OpenAI",
    url: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o-mini",
    key: "",
  },
];
const modules = [
  {
    id: "read",
    name: "Read & Complete",
    sub: "Reconstruct missing words",
    kind: "C-Test",
    icon: "book",
    bg: "#dce6ff",
    color: "#254bd4",
    tip: "Type the missing letters directly in each word. Backspace moves back from an empty box.",
  },
  {
    id: "write",
    name: "Interactive Writing",
    sub: "Develop a two-part response",
    kind: "Writing",
    icon: "pen",
    bg: "#eae2fb",
    color: "#7350bd",
    tip: "Write for five minutes, then extend your argument in a three-minute follow-up.",
  },
  {
    id: "speak",
    name: "Read Then Speak",
    sub: "Plan and speak on a topic",
    kind: "Speaking",
    icon: "mic",
    bg: "#d8f3eb",
    color: "#237c67",
    tip:
      "Prepare for 20 seconds, then speak for 90. Use live transcription when available, or enter your transcript manually.",
  },
  {
    id: "lex",
    name: "C1/C2 Lexical Drill",
    sub: "Practice advanced collocations",
    kind: "Vocabulary",
    icon: "layers",
    bg: "#fff0cd",
    color: "#986720",
    tip: "Fill each gap with a collocation from the word bank. Load a PDF to generate a new drill.",
  },
];
const paragraph =
  "Public libraries are often described as repositories of knowledge, yet their most consequential contribution may be less tangible. By providing spaces where strangers encounter unfamiliar perspectives, libraries cultivate the habits of deliberation on which democratic institutions depend. This function becomes especially significant when commercial platforms reward immediate agreement rather than sustained inquiry. A reader who follows an unexpected reference through several disciplines rehearses a form of intellectual independence that cannot easily be measured. Assessments of library provision should therefore consider not only the circulation of books but also the opportunities for reflection that accessible public spaces afford.";
function ctest(text) {
  let n = 0,
    key = [];
  const task = text.replace(/\p{L}+(?:['’-]\p{L}+)*/gu, (w) => {
    if (++n % 2) return w;
    key.push(w);
    return w.slice(0, Math.floor(w.length / 2)) + "____";
  });
  return { task, key: key.join(", ") };
}
const initialDrill = [
  ["empirical evidence", "The claim rests on ____ rather than intuition."],
  ["causal inference", "Random assignment strengthens ____ by reducing confounding."],
  ["methodological rigor", "Transparent sampling procedures demonstrate ____."],
  ["conceptual framework", "The authors use institutional theory as their ____."],
  ["underlying assumption", "An ____ of the model is that demand remains stable."],
  ["systemic bias", "Persistent disparities across all sites suggest ____."],
  ["tentative conclusion", "With only six observations, we can draw only a ____."],
  ["policy implications", "The final section examines the ____ of the findings."],
];
function drill(items) {
  return {
    task:
      "Word bank: " +
      items
        .map((a) => a[0])
        .sort()
        .join(" · ") +
      "\n\n" +
      items.map((a, i) => i + 1 + ". " + a[1]).join("\n"),
    key: items.map((a) => a[0]).join(", "),
  };
}
function fresh() {
  const base = {
    task: "",
    key: "",
    follow: "",
    answer: "",
    second: "",
    evaluation: null,
    phase: "ready",
    end: 0,
  };
  return {
    settings: {
      apiUrl: presets[0].url,
      apiKey: "lm-studio",
      modelName: presets[0].model,
      bionicEnabled: true,
      darkMode: window.matchMedia("(prefers-color-scheme: dark)").matches,
      // optional project identifier for LLM‑side context
      projectId: "",
    },
    cachedPdfContext: { filename: "", text: "" },
    currentSession: {
      active: "read",
      tasks: {
        read: { ...base, letters: "", ...ctest(paragraph) },
        write: {
          ...base,
          task:
            "Should public institutions prioritize access to information over the preservation of rare materials? Develop a reasoned argument with a concrete example.",
          follow:
            "How would your proposal affect a community with limited digital access? Address one objection.",
        },
        speak: {
          ...base,
          task:
            "When does convenience become a barrier to independent thought?\n• Describe a familiar trade-off.\n• Consider a competing perspective.\n• Propose a way to preserve individual judgment.",
        },
        lex: { ...base, ...drill(initialDrill) },
      },
    },
    scoreHistory: [],
    // New: library info – array of {name,url,extracted,text,uploaded}
    library: [],
    // "urls" means we rely on model‑side fetching, "extracted" means we send raw text.
    libraryContext: "",
    installSeen: false,
    dismissed: "",
  };
}
function validState(data) {
  const fail = () => {
      throw Error("Invalid DET-forge backup.");
    },
    str = (x) => typeof x === "string",
    score = (x) => Number.isInteger(x) && x >= 10 && x <= 160;
  const d = fresh(),
    cs = data?.currentSession,
    p = data?.cachedPdfContext,
    a = data?.settings;
  if (
    !a ||
    !["apiUrl", "apiKey", "modelName"].every((k) => str(a[k])) ||
    typeof a.bionicEnabled !== "boolean" ||
    !str(p?.filename) ||
    !str(p.text) ||
    !modules.some((m) => m.id === cs?.active) ||
    !Array.isArray(data.scoreHistory) ||
    // New library validation – optional
    (data.library && !Array.isArray(data.library)) ||
    (data.libraryContext && !["", "urls", "extracted"].includes(data.libraryContext))
  )
    fail();
  for (const k of ["apiUrl", "apiKey", "modelName", "bionicEnabled"]) d.settings[k] = a[k];
  if (a.darkMode !== undefined) {
    if (typeof a.darkMode !== "boolean") fail();
    d.settings.darkMode = a.darkMode;
  }
  d.cachedPdfContext = { filename: p.filename, text: p.text.slice(0, 18000) };
  d.installSeen = data.installSeen === true;
  d.dismissed = str(data.dismissed) ? data.dismissed : "";
  d.currentSession.active = cs.active;
  // Preserve library state if present
  if (Array.isArray(data.library)) d.library = data.library.map((l) => ({
    name: l.name || "",
    url: l.url || "",
    extracted: !!l.extracted,
    uploaded: !!l.uploaded,
    text: typeof l.text === "string" ? l.text : "",
  }));
  d.libraryContext = data.libraryContext || "";

  for (const { id } of modules) {
    const t = cs.tasks?.[id],
      out = d.currentSession.tasks[id],
      phases =
        id === "write"
          ? ["ready", "p1", "break", "p2", "done"]
          : id === "speak"
          ? ["ready", "prep", "talk", "done"]
          : ["ready"];
    if (
      !t ||
      !["task", "key", "follow", "answer", "second"].every((k) => str(t[k])) ||
      !phases.includes(t.phase) ||
      !Number.isFinite(t.end)
    )
      fail();
    if (
      t.evaluation !== null &&
      (!score(t.evaluation?.score) ||
        !["summary", "weaknesses", "rewrite"].every((k) => str(t.evaluation[k])))
    )
      fail();
    for (const k of Object.keys(out)) out[k] = t[k];
    if (id === "read") out.letters = typeof t.letters === "string" ? t.letters : "";
  }
  d.scoreHistory = data.scoreHistory.map((h) => {
    if (
      !str(h?.id) ||
      !str(h.date) ||
      !Number.isFinite(Date.parse(h.date)) ||
      !str(h.taskType) ||
      !score(h.score) ||
      !str(h.summary)
    )
      fail();
    return { id: h.id, date: h.date, taskType: h.taskType, score: h.score, summary: h.summary };
  });
  return d;
}

export { presets, modules, ctest, drill, fresh, validState };

