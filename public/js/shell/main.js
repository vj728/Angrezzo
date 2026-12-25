// Angrezzo web entry point — faithfully brings mobile/App.tsx, mobile/src/data/lessons.ts,
// and the repo's real packs/starter-hi.json + audio effects into the browser shell.

const STORAGE_KEY = "angrezzo.progress.v1";

const LESSONS = [
  {
    id: "lesson-1-everyday",
    number: 1,
    titleHi: "रोज़मर्रा के शब्द",
    titleEn: "Everyday Words",
    descriptionHi: "6 आसान शब्द सीखें — चित्र, हिंदी अर्थ और आवाज़ के साथ।",
    unlocked: true,
    words: [
      {
        concept: "w:water",
        english: "Water",
        hindi: "पानी",
        pronunciationHi: "वॉटर",
        exampleEn: "I drink water.",
        exampleHi: "मैं पानी पीता/पीती हूँ।",
        image: "/assets/words/water.png",
      },
      {
        concept: "w:tea",
        english: "Tea",
        hindi: "चाय",
        pronunciationHi: "टी",
        exampleEn: "This is hot tea.",
        exampleHi: "यह गरम चाय है।",
        image: "/assets/words/tea.png",
      },
      {
        concept: "w:milk",
        english: "Milk",
        hindi: "दूध",
        pronunciationHi: "मिल्क",
        exampleEn: "Give me some milk.",
        exampleHi: "मुझे थोड़ा दूध दो।",
        image: "/assets/words/milk.png",
      },
      {
        concept: "w:apple",
        english: "Apple",
        hindi: "सेब",
        pronunciationHi: "ऐपल",
        exampleEn: "I eat an apple.",
        exampleHi: "मैं एक सेब खाता/खाती हूँ।",
        image: "/assets/words/apple.png",
      },
      {
        concept: "w:book",
        english: "Book",
        hindi: "किताब",
        pronunciationHi: "बुक",
        exampleEn: "This is my book.",
        exampleHi: "यह मेरी किताब है।",
        image: "/assets/words/book.png",
      },
      {
        concept: "w:house",
        english: "House",
        hindi: "घर",
        pronunciationHi: "हाउस",
        exampleEn: "That is a big house.",
        exampleHi: "वह एक बड़ा घर है।",
        image: "/assets/words/house.png",
      },
    ],
  },
  {
    id: "lesson-2-greetings",
    number: 2,
    titleHi: "अभिवादन और परिचय",
    titleEn: "Greetings & Introductions",
    descriptionHi: "जल्द आ रहा है — नमस्ते, धन्यवाद और परिचय।",
    unlocked: false,
    words: [],
  },
  {
    id: "lesson-3-numbers",
    number: 3,
    titleHi: "गिनती और समय",
    titleEn: "Numbers & Time",
    descriptionHi: "जल्द आ रहा है — 1 से 10 और रोज़ के वाक्य।",
    unlocked: false,
    words: [],
  },
];

const SAMPLE_LESSON = LESSONS[0];

const state = {
  tab: "words", // "words" | "practice" | "starter"
  speakingKey: null,
  progress: loadProgress(),
  quiz: null,
  starterPack: null,
  starterLoading: false,
  starterError: null,
  starterLessonIdx: 0,
};

const fxCache = new Map();

function el(tag, attrs = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === null || value === undefined || value === false) continue;
    if (key === "class") {
      node.className = value;
    } else if (key.startsWith("on") && typeof value === "function") {
      node.addEventListener(key.slice(2).toLowerCase(), value);
    } else {
      node.setAttribute(key, value === true ? "" : String(value));
    }
  }
  const list = Array.isArray(children) ? children : [children];
  for (const child of list) {
    if (child === null || child === undefined || child === false) continue;
    node.appendChild(
      typeof child === "string" || typeof child === "number"
        ? document.createTextNode(String(child))
        : child
    );
  }
  return node;
}

function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { version: 1, evidence: [], completedLessons: {} };
    const parsed = JSON.parse(raw);
    if (parsed && parsed.version === 1 && Array.isArray(parsed.evidence)) {
      return {
        version: 1,
        evidence: parsed.evidence,
        completedLessons:
          parsed.completedLessons && typeof parsed.completedLessons === "object"
            ? parsed.completedLessons
            : {},
      };
    }
  } catch {
    // Ignore storage read errors in restricted environments.
  }
  return { version: 1, evidence: [], completedLessons: {} };
}

function saveProgress() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.progress));
  } catch {
    // Ignore storage quota errors.
  }
}

function recordEvidence(rows) {
  state.progress.evidence.push(...rows);
  saveProgress();
}

function playFx(name) {
  try {
    let audio = fxCache.get(name);
    if (!audio) {
      audio = new Audio(`/audio/fx/${name}.mp3`);
      audio.preload = "auto";
      fxCache.set(name, audio);
    }
    audio.currentTime = 0;
    const result = audio.play();
    if (result && typeof result.catch === "function") {
      result.catch(() => {});
    }
  } catch {
    // Ignore autoplay errors.
  }
}

function resolveEnglishVoice() {
  if (!("speechSynthesis" in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  return (
    voices.find((v) => (v.lang || "").toLowerCase() === "en-in") ||
    voices.find((v) => (v.lang || "").toLowerCase().startsWith("en-in")) ||
    voices.find((v) => (v.lang || "").toLowerCase() === "en-us") ||
    voices.find((v) => (v.lang || "").toLowerCase().startsWith("en")) ||
    null
  );
}

function speakEnglish(key, text, slow = false) {
  if (!("speechSynthesis" in window)) {
    state.speakingKey = null;
    render();
    return;
  }
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore cancel errors.
  }
  state.speakingKey = key;
  render();

  const utter = new SpeechSynthesisUtterance(text);
  const voice = resolveEnglishVoice();
  if (voice) {
    utter.voice = voice;
    utter.lang = voice.lang;
  } else {
    utter.lang = "en-IN";
  }
  utter.rate = slow ? 0.65 : 0.95;
  utter.pitch = 1.0;

  const done = () => {
    if (state.speakingKey === key) {
      state.speakingKey = null;
      render();
    }
  };
  utter.onend = done;
  utter.onerror = done;
  try {
    window.speechSynthesis.speak(utter);
  } catch {
    done();
  }
}

function shuffle(arr) {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function startQuiz() {
  const words = shuffle(SAMPLE_LESSON.words);
  const questions = words.map((target, idx) => {
    const distractors = shuffle(
      SAMPLE_LESSON.words.filter((w) => w.concept !== target.concept)
    ).slice(0, 3);
    const mode = idx % 2 === 0 ? "hi-to-en" : "en-to-hi";
    return {
      target,
      mode,
      options: shuffle([target, ...distractors]),
    };
  });
  state.quiz = {
    questions,
    index: 0,
    score: 0,
    selected: null,
    finished: false,
  };
  render();
}

function answerQuiz(option) {
  const qz = state.quiz;
  if (!qz || qz.selected || qz.finished) return;
  const current = qz.questions[qz.index];
  const isRight = option.concept === current.target.concept;
  qz.selected = option;
  if (isRight) {
    qz.score += 1;
    playFx("right");
  } else {
    playFx("wrong");
  }
  recordEvidence([
    {
      at: Date.now(),
      lang: "en",
      concept: current.target.concept,
      skill: current.mode === "hi-to-en" ? "read" : "hear",
      outcome: isRight ? "right" : "wrong",
      test: "pick",
      help: "none",
      lessonId: SAMPLE_LESSON.id,
    },
  ]);
  render();
}

function nextQuizStep() {
  const qz = state.quiz;
  if (!qz) return;
  if (qz.index + 1 >= qz.questions.length) {
    qz.finished = true;
    state.progress.completedLessons[SAMPLE_LESSON.id] = {
      lessonId: SAMPLE_LESSON.id,
      completedAt: Date.now(),
      score: qz.score,
      total: qz.questions.length,
    };
    saveProgress();
    playFx("session-done");
  } else {
    qz.index += 1;
    qz.selected = null;
  }
  render();
}

async function ensureStarterPack() {
  if (state.starterPack || state.starterLoading) return;
  state.starterLoading = true;
  state.starterError = null;
  render();
  try {
    const res = await fetch("/api/packs/starter-hi");
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    state.starterPack = await res.json();
  } catch {
    state.starterError = "Could not load Starter: Hindi pack right now.";
  } finally {
    state.starterLoading = false;
    render();
  }
}

function getKnownCount() {
  const rightConcepts = new Set();
  for (const row of state.progress.evidence) {
    if (row.outcome === "right") rightConcepts.add(row.concept);
  }
  return rightConcepts.size;
}

function renderWordsView() {
  const cards = SAMPLE_LESSON.words.map((word) => {
    const normalKey = `${word.concept}:normal`;
    const slowKey = `${word.concept}:slow`;
    const sentKey = `${word.concept}:sent`;

    return el("article", { class: "az-card" }, [
      el("div", { class: "az-card-top" }, [
        el("img", {
          class: "az-picture",
          src: word.image,
          alt: word.english,
          width: 88,
          height: 88,
        }),
        el("div", { class: "az-word-info" }, [
          el("h2", { class: "az-english" }, word.english),
          el("p", { class: "az-pron" }, `(${word.pronunciationHi})`),
          el("p", { class: "az-hindi" }, word.hindi),
        ]),
      ]),
      el("div", { class: "az-audio-row" }, [
        el(
          "button",
          {
            type: "button",
            class: `az-btn az-btn-primary${state.speakingKey === normalKey ? " az-btn-active" : ""}`,
            onClick: () => speakEnglish(normalKey, word.english, false),
          },
          state.speakingKey === normalKey ? "बोल रहा है…" : "🔊 सुनें"
        ),
        el(
          "button",
          {
            type: "button",
            class: `az-btn az-btn-secondary${state.speakingKey === slowKey ? " az-btn-active" : ""}`,
            onClick: () => speakEnglish(slowKey, word.english, true),
          },
          "🐢 धीरे"
        ),
      ]),
      el(
        "button",
        {
          type: "button",
          class: `az-example${state.speakingKey === sentKey ? " az-example-active" : ""}`,
          onClick: () => speakEnglish(sentKey, word.exampleEn, false),
        },
        [
          el("p", { class: "az-example-en" }, `🔊 ${word.exampleEn}`),
          el("p", { class: "az-example-hi" }, word.exampleHi),
        ]
      ),
    ]);
  });

  const upcoming = LESSONS.filter((l) => !l.unlocked).map((lesson) =>
    el("div", { class: "az-upcoming-card" }, [
      el("p", { class: "az-upcoming-title" }, `पाठ ${lesson.number}: ${lesson.titleHi}`),
      el("p", { class: "az-upcoming-desc" }, lesson.descriptionHi),
    ])
  );

  return el("div", {}, [
    el("div", { class: "az-list" }, cards),
    el("div", { class: "az-upcoming-row" }, upcoming),
  ]);
}

function renderPracticeView() {
  if (!state.quiz) {
    startQuiz();
  }
  const qz = state.quiz;

  if (qz.finished) {
    const pct = Math.round((qz.score / qz.questions.length) * 100);
    return el("section", { class: "az-card az-summary" }, [
      el("p", { class: "az-quiz-label" }, "अभ्यास पूरा हुआ!"),
      el("p", { class: "az-summary-score" }, `${qz.score} / ${qz.questions.length}`),
      el(
        "p",
        { class: "az-subtitle" },
        `${pct}% सही उत्तर — आपकी प्रगति इस डिवाइस पर सहेज ली गई है।`
      ),
      el("div", { class: "az-summary-actions" }, [
        el(
          "button",
          { type: "button", class: "az-btn az-btn-primary", onClick: () => startQuiz() },
          "फिर से अभ्यास करें"
        ),
        el(
          "button",
          {
            type: "button",
            class: "az-btn az-btn-ghost",
            onClick: () => {
              state.tab = "words";
              render();
            },
          },
          "शब्द देखें"
        ),
      ]),
    ]);
  }

  const current = qz.questions[qz.index];
  const pct = Math.round((qz.index / qz.questions.length) * 100);
  const isHiToEn = current.mode === "hi-to-en";
  const selected = qz.selected;
  const isRight = selected && selected.concept === current.target.concept;

  const optionButtons = current.options.map((opt) => {
    let cls = "az-option";
    if (selected) {
      if (opt.concept === current.target.concept) cls += " az-option-correct";
      else if (opt.concept === selected.concept) cls += " az-option-wrong";
    }
    return el(
      "button",
      {
        type: "button",
        class: cls,
        disabled: Boolean(selected),
        onClick: () => answerQuiz(opt),
      },
      isHiToEn ? opt.english : opt.hindi
    );
  });

  const feedback = selected
    ? el(
        "div",
        {
          class: `az-feedback ${isRight ? "az-feedback-correct" : "az-feedback-wrong"}`,
          role: "status",
        },
        [
          el(
            "span",
            {},
            isRight
              ? `सही! ${current.target.english} = ${current.target.hindi}`
              : `सही उत्तर: ${current.target.english} = ${current.target.hindi}`
          ),
          el(
            "button",
            { type: "button", class: "az-btn az-btn-primary", onClick: nextQuizStep },
            qz.index + 1 >= qz.questions.length ? "परिणाम देखें" : "अगला →"
          ),
        ]
      )
    : null;

  return el("section", { class: "az-card" }, [
    el("div", { class: "az-quiz-meta" }, [
      el("span", {}, `प्रश्न ${qz.index + 1} / ${qz.questions.length}`),
      el("span", {}, `स्कोर: ${qz.score}`),
    ]),
    el("div", { class: "az-quiz-bar" }, [
      el("div", { class: "az-quiz-bar-fill", style: `width: ${pct}%` }),
    ]),
    el("div", { class: "az-quiz-prompt" }, [
      el("img", {
        class: "az-quiz-picture",
        src: current.target.image,
        alt: isHiToEn ? current.target.hindi : current.target.english,
      }),
      el(
        "p",
        { class: "az-quiz-label" },
        isHiToEn ? "इसका अंग्रेज़ी शब्द चुनें:" : "इसका हिंदी अर्थ चुनें:"
      ),
      el(
        "p",
        { class: "az-quiz-word" },
        isHiToEn ? current.target.hindi : current.target.english
      ),
      !isHiToEn
        ? el(
            "button",
            {
              type: "button",
              class: "az-btn az-btn-secondary",
              onClick: () => speakEnglish("quiz:hear", current.target.english, false),
            },
            "🔊 सुनें"
          )
        : null,
    ]),
    el("div", { class: "az-options" }, optionButtons),
    feedback,
  ]);
}

function renderStarterView() {
  if (state.starterLoading) {
    return el("div", { class: "az-card" }, [
      el("p", { class: "az-muted" }, "Starter: Hindi पैक लोड हो रहा है…"),
    ]);
  }
  if (state.starterError) {
    return el("div", { class: "az-card" }, [
      el("p", { class: "az-muted" }, state.starterError),
    ]);
  }
  const pack = state.starterPack;
  if (!pack || !Array.isArray(pack.lessons)) {
    return el("div", { class: "az-card" }, [
      el("p", { class: "az-muted" }, "कोई डेटा उपलब्ध नहीं।"),
    ]);
  }

  const lesson = pack.lessons[state.starterLessonIdx] || pack.lessons[0];
  const chips = pack.lessons.map((l, idx) =>
    el(
      "button",
      {
        type: "button",
        class: "az-lesson-chip",
        "aria-pressed": idx === state.starterLessonIdx ? "true" : "false",
        onClick: () => {
          state.starterLessonIdx = idx;
          render();
        },
      },
      `${idx + 1}. ${l.title}`
    )
  );

  const wordCards = (lesson.words || []).map((w) =>
    el("div", { class: "az-mini-word" }, [
      el("p", { class: "az-mini-word-hi" }, w.lemma || ""),
      el("p", { class: "az-mini-word-en" }, w.means || pack.words?.[w.lemma] || ""),
    ])
  );

  const lessonLemmas = new Set((lesson.words || []).map((w) => w.lemma).filter(Boolean));
  let sampleItems = (pack.items || []).filter(
    (item) => lesson.theme && item.topic === lesson.theme
  );
  if (!sampleItems.length && lessonLemmas.size) {
    sampleItems = (pack.items || []).filter((item) =>
      Array.isArray(item.words) && item.words.some((pair) => lessonLemmas.has(pair[1] || pair[0]))
    );
  }
  sampleItems = sampleItems.slice(0, 4);

  const itemCards = sampleItems.map((item, idx) => {
    const key = `starter:${lesson.id}:${idx}`;
    return el(
      "button",
      {
        type: "button",
        class: `az-example${state.speakingKey === key ? " az-example-active" : ""}`,
        onClick: () => speakEnglish(key, item.means || "", false),
      },
      [
        el("p", { class: "az-example-en" }, item.text || ""),
        el("p", { class: "az-example-hi" }, `🔊 ${item.means || ""}`),
      ]
    );
  });

  return el("div", { class: "az-list" }, [
    el("div", { class: "az-card" }, [
      el("p", { class: "az-brand" }, pack.name || "Starter: Hindi"),
      el("p", { class: "az-subtitle" }, pack.about || ""),
      el("div", { class: "az-lesson-strip" }, chips),
      el("h2", { class: "az-starter-heading" }, lesson.title),
      lesson.concept && lesson.concept.line
        ? el("p", { class: "az-concept-note" }, lesson.concept.line)
        : null,
      wordCards.length ? el("div", { class: "az-word-grid" }, wordCards) : null,
      itemCards.length ? el("div", { class: "az-example-list" }, itemCards) : null,
    ]),
  ]);
}

function render() {
  const root = document.getElementById("root");
  if (!root) return;

  const known = getKnownCount();
  const body =
    state.tab === "practice"
      ? renderPracticeView()
      : state.tab === "starter"
      ? renderStarterView()
      : renderWordsView();

  const shell = el("div", { class: "az-shell" }, [
    el("header", { class: "az-header" }, [
      el("img", {
        class: "az-logo",
        src: "/icons/angrezzo-kite-transparent.svg",
        alt: "Angrezzo kite logo",
        width: 54,
        height: 54,
      }),
      el("div", { class: "az-header-text" }, [
        el("p", { class: "az-brand" }, "Angrezzo"),
        el("h1", { class: "az-title" }, `पाठ ${SAMPLE_LESSON.number}: ${SAMPLE_LESSON.titleHi}`),
        el("p", { class: "az-subtitle" }, SAMPLE_LESSON.descriptionHi),
      ]),
      el("div", { class: "az-progress-pill" }, `${known} / ${SAMPLE_LESSON.words.length} सीखे`),
    ]),
    el("nav", { class: "az-tabs", role: "tablist", "aria-label": "Sections" }, [
      el(
        "button",
        {
          type: "button",
          class: "az-tab",
          role: "tab",
          "aria-selected": state.tab === "words" ? "true" : "false",
          onClick: () => {
            state.tab = "words";
            render();
          },
        },
        "शब्द (6)"
      ),
      el(
        "button",
        {
          type: "button",
          class: "az-tab",
          role: "tab",
          "aria-selected": state.tab === "practice" ? "true" : "false",
          onClick: () => {
            state.tab = "practice";
            if (!state.quiz) startQuiz();
            else render();
          },
        },
        "अभ्यास"
      ),
      el(
        "button",
        {
          type: "button",
          class: "az-tab",
          role: "tab",
          "aria-selected": state.tab === "starter" ? "true" : "false",
          onClick: () => {
            state.tab = "starter";
            void ensureStarterPack();
            render();
          },
        },
        "वाक्य (12)"
      ),
    ]),
    el("main", { class: "az-content" }, body),
    el("footer", { class: "az-footer" }, [
      "चित्र स्रोत: Lexicommons (CC BY-SA 4.0) · ",
      el("a", { href: "/design/" }, "Design system"),
    ]),
  ]);

  root.replaceChildren(shell);
}

render();
