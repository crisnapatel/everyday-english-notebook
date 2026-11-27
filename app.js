const storageKey = "language-notes-progress-v1";

function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || { completed: [], attempts: 0, correct: 0 };
  } catch {
    return { completed: [], attempts: 0, correct: 0 };
  }
}

function writeProgress(progress) {
  localStorage.setItem(storageKey, JSON.stringify(progress));
}

/** Shows the data-tip of a highlighted edit: on hover with a mouse, on tap on a phone, on focus with a keyboard. */
function setupEditTips() {
  const targets = [...document.querySelectorAll("[data-tip]")];
  if (!targets.length) return;
  const pop = document.createElement("div");
  pop.className = "tipPop";
  pop.id = "edit-tip";
  pop.setAttribute("role", "tooltip");
  pop.hidden = true;
  document.body.append(pop);
  let current = null;
  let lastPointer = { type: "", time: 0 };

  const labelFor = (el) => (el.classList.contains("gap") ? ["is-gap", "Missing"] : el.tagName === "DEL" ? ["is-del", "Change this"] : ["is-ins", "Better"]);
  const hide = () => {
    if (!current) return;
    current.classList.remove("is-open");
    current.removeAttribute("aria-describedby");
    current = null;
    pop.hidden = true;
  };
  const show = (el) => {
    if (current === el) return;
    hide();
    const [kind, label] = labelFor(el);
    pop.className = `tipPop ${kind}`;
    pop.replaceChildren(Object.assign(document.createElement("b"), { textContent: label }), document.createTextNode(el.dataset.tip));
    pop.hidden = false;
    const box = el.getBoundingClientRect();
    const width = pop.offsetWidth;
    const height = pop.offsetHeight;
    const left = Math.max(8, Math.min(box.left + box.width / 2 - width / 2, document.documentElement.clientWidth - width - 8));
    const above = box.top - height - 8;
    const top = above >= 8 ? above : box.bottom + 8;
    pop.style.left = `${left + window.scrollX}px`;
    pop.style.top = `${top + window.scrollY}px`;
    el.classList.add("is-open");
    el.setAttribute("aria-describedby", pop.id);
    current = el;
  };

  targets.forEach((el) => {
    el.tabIndex = 0;
    el.addEventListener("pointerdown", (event) => { lastPointer = { type: event.pointerType, time: Date.now() }; });
    el.addEventListener("mouseenter", () => { if (lastPointer.type !== "touch" || Date.now() - lastPointer.time > 800) show(el); });
    el.addEventListener("mouseleave", () => { if (lastPointer.type !== "touch" && current === el) hide(); });
    el.addEventListener("focus", () => { if (Date.now() - lastPointer.time > 500) show(el); });
    el.addEventListener("blur", () => { if (current === el) hide(); });
    el.addEventListener("click", (event) => {
      if (lastPointer.type === "mouse") return;
      event.preventDefault();
      if (current === el) hide(); else show(el);
    });
  });
  document.addEventListener("pointerdown", (event) => { if (current && !event.target.closest("[data-tip]")) hide(); });
  document.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
  window.addEventListener("scroll", hide, { passive: true });
  window.addEventListener("resize", hide);
}

function renderShell() {
  const page = document.body.dataset.page || "home";
  const languages = {
    en: {
      label: "English",
      short: "EN",
      progressLabel: "English chapters",
      chapterIds: ["past", "phrases", "quantity", "pronunciation", "present-tenses", "english-reading-monkey", "tense-system", "words-precise", "speaking-gaps", "money-meeting"],
      links: [
        ["past", "past.html", "01", "Past ideas"],
        ["phrases", "phrases.html", "02", "Natural phrases"],
        ["quantity", "quantity.html", "03", "Much or many?"],
        ["pronunciation", "pronunciation.html", "04", "Pronunciation notebook", [
          ["word-list", "4.1", "Word list"],
          ["practice-routine", "4.2", "Practice routine"],
          ["reflexive-pronouns", "4.3", "Myself or herself?"],
        ]],
        ["present-tenses", "present-tenses.html", "05", "Present simple or continuous?", [
          ["quick-choice", "5.1", "Habit or around now?"],
          ["forms", "5.2", "Build both forms"],
          ["time-clues", "5.3", "Time clues"],
          ["state-verbs", "5.4", "State verbs"],
          ["meaning-changes", "5.5", "Meaning changes"],
        ]],
        ["english-reading-monkey", "english-reading-monkey.html", "06", "The Monkey on the Balcony", [
          ["read-story", "6.1", "Read the story"],
          ["story-map", "6.2", "Story map"],
          ["useful-phrases", "6.3", "Useful phrases"],
          ["vocabulary", "6.4", "Vocabulary"],
          ["grammar-story", "6.5", "Grammar in the story"],
        ]],
        ["tense-system", "tense-system.html", "07", "The tense system", [
          ["two-choices", "7.1", "Time + viewpoint"],
          ["verb-forms", "7.2", "Main-verb forms"],
          ["helper-map", "7.3", "Helping-verb map"],
          ["sentence-shapes", "7.4", "Sentence shapes"],
          ["timeline-meaning", "7.5", "Read the timeline"],
          ["board-notes", "7.6", "Visual recap"],
        ]],
        ["words-precise", "words-precise.html", "08", "Five precise words", [
          ["accurate", "8.1", "Accurate"],
          ["alternative", "8.2", "Alternative"],
          ["appropriate", "8.3", "Appropriate"],
          ["in-opposites", "8.4", "Opposites with in-"],
          ["convince", "8.5", "Convince"],
          ["receipt-recipe", "8.6", "Receipt or recipe?"],
          ["own-words", "8.7", "In your own words"],
        ]],
        ["speaking-gaps", "speaking-gaps.html", "09", "Small words, big difference", [
          ["be-verb", "9.1", "Don't drop is"],
          ["do-verb", "9.2", "Don't, doesn't, didn't"],
          ["need-to", "9.3", "Need to, want me to"],
          ["past-story", "9.4", "Tell it in the past"],
          ["questions", "9.5", "Questions"],
          ["ed-ing", "9.6", "Tired or tiring?"],
          ["phrases-upgrade", "9.7", "Everyday phrases"],
          ["well-not-no", "9.8", "Well, not No"],
          ["retell", "9.9", "Say it again, better"],
        ]],
        ["money-meeting", "money-meeting.html", "10", "Money, meetings and shopping", [
          ["said-well", "10.1", "Said perfectly"],
          ["money", "10.2", "Money and spending"],
          ["meeting", "10.3", "The work meeting"],
          ["vitamins", "10.4", "Health and vitamins"],
          ["small-talk", "10.5", "Questions and small talk"],
          ["words-found", "10.6", "Words you looked for"],
          ["mixed-up", "10.7", "Easy to mix up"],
        ]],
      ],
    },
    hi: {
      label: "Hindi",
      short: "HI",
      progressLabel: "Hindi chapters",
      chapterIds: ["hindi-greetings", "hindi-plurals", "hindi-reading", "hindi-numbers"],
      links: [
        ["hindi-greetings", "hindi-greetings.html", "01", "Namaste · Greetings", [
          ["greetings", "1.1", "Greet & introduce"],
          ["to-be", "1.2", "Am, is & are"],
          ["yes-no", "1.3", "Yes/no questions"],
          ["this-that", "1.4", "This, that & they"],
          ["what-who", "1.5", "What & who"],
          ["names", "1.6", "Names & possession"],
        ]],
        ["hindi-plurals", "hindi-plurals.html", "02", "Bahuvachan · Plurals", [
          ["masculine-aa", "2.1", "Masculine -aa"],
          ["feminine-ee", "2.2", "Feminine -ee"],
          ["feminine-other", "2.3", "Other feminine nouns"],
          ["unchanged", "2.4", "Unchanged plurals"],
        ]],
        ["hindi-reading", "hindi-reading.html", "03", "Parhna · Reading", [
          ["vowels", "3.1", "Vowels"],
          ["vowel-marks", "3.2", "Vowel marks"],
          ["consonants", "3.3", "Consonants"],
          ["build-words", "3.4", "Build words"],
          ["reading-passage", "3.5", "Reading passage"],
        ]],
        ["hindi-numbers", "hindi-numbers.html", "04", "Ginti · Numbers", [
          ["zero-to-twenty", "4.1", "Zero to twenty"],
          ["twenty-one-to-hundred", "4.2", "Twenty-one to one hundred"],
          ["large-numbers", "4.3", "Larger numbers"],
          ["real-life", "4.4", "Prices & ages"],
        ]],
      ],
    },
    ru: {
      label: "Russian · Русский",
      short: "РУ",
      progressLabel: "Russian chapters",
      chapterIds: ["russian-alphabet", "russian-introductions", "russian-nouns", "russian-adjectives", "russian-numbers"],
      links: [
        ["russian-alphabet", "russian-alphabet.html", "01", "Алфавит · Alphabet", [
          ["familiar", "1.1", "Familiar letters"],
          ["false-friends", "1.2", "False friends"],
          ["new-letters", "1.3", "New consonants"],
          ["vowels-signs", "1.4", "Vowels & signs"],
        ]],
        ["russian-introductions", "russian-introductions.html", "02", "Знакомство · Meeting", [
          ["greetings", "2.1", "Greetings"],
          ["names", "2.2", "Names"],
          ["pronouns", "2.3", "Pronouns & ‘to be’"],
          ["where-from", "2.4", "Where are you from?"],
        ]],
        ["russian-nouns", "russian-nouns.html", "03", "Существительные · Nouns", [
          ["sound-traps", "3.1", "Sound traps"],
          ["noun-gender", "3.2", "Noun gender"],
          ["noun-plurals", "3.3", "Plural patterns"],
          ["vocabulary", "3.4", "Vocabulary bank"],
        ]],
        ["russian-adjectives", "russian-adjectives.html", "04", "Прилагательные · Adjectives", [
          ["agreement", "4.1", "Match the noun"],
          ["descriptions", "4.2", "Useful descriptions"],
          ["questions", "4.3", "Ask what kind"],
          ["mini-dialogues", "4.4", "Mini-dialogues"],
        ]],
        ["russian-numbers", "russian-numbers.html", "05", "Числа · Numbers", [
          ["zero-to-twenty", "5.1", "Zero to twenty"],
          ["tens-hundreds", "5.2", "Tens to one thousand"],
          ["build-numbers", "5.3", "Build any number"],
          ["count-nouns", "5.4", "Count nouns"],
          ["real-life", "5.5", "Prices & ages"],
        ]],
      ],
    },
    ne: {
      label: "Native-like English",
      short: "EN+",
      progressLabel: "Native-like chapters",
      chapterIds: ["ne-precision-moves"],
      links: [
        ["ne-precision-moves", "ne-precision-moves.html", "01", "Precision moves"],
      ],
    },
  };

  // The home page follows the address: index.html is English, ?lang=hi is Hindi, ?lang=ru is Russian.
  const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
  const pageLanguage = document.body.dataset.language || "en";
  const selectedLanguage = page === "home" && languages[requestedLanguage] ? requestedLanguage : pageLanguage;
  const language = languages[selectedLanguage];

  const progress = readProgress();
  const completed = new Set(progress.completed);
  const chapterIds = language.chapterIds;
  const completedChapters = chapterIds.filter((id) => completed.has(id)).length;

  if (page === "home") {
    applyHomeLanguage(languages, selectedLanguage);
    upgradeHomeCards(languages);
  }
  renderLeftRail(languages, selectedLanguage, page, completed);
  renderRightRail(page);

  setupLanguageDoors(languages, completed);
  addNextChapterLink(language, page);

  document.querySelectorAll("[data-lesson-id]").forEach((element) => {
    const id = element.dataset.lessonId;
    if (completed.has(id)) {
      element.classList.add("is-complete");
      const badge = element.querySelector("[data-status]");
      if (badge) badge.textContent = "Completed";
    }
  });

  document.querySelectorAll("[data-complete]").forEach((button) => {
    const id = button.dataset.complete;
    if (completed.has(id)) button.textContent = "Completed ✓";
    button.addEventListener("click", () => {
      const next = readProgress();
      if (!next.completed.includes(id)) next.completed.push(id);
      writeProgress(next);
      button.textContent = "Completed ✓";
      button.closest("[data-lesson-id]")?.classList.add("is-complete");
      const count = chapterIds.filter((chapterId) => next.completed.includes(chapterId)).length;
      const sidebarProgress = document.querySelector("[data-sidebar-progress] strong");
      if (sidebarProgress) sidebarProgress.textContent = `${count} / ${chapterIds.length}`;
    });
  });

  document.querySelectorAll("[data-score]").forEach((score) => {
    score.textContent = progress.attempts
      ? `${progress.correct}/${progress.attempts} correct so far`
      : "Your practice score will appear here";
  });
}

const homeCopy = {
  en: ["English notebook", "Natural phrases, tenses, reading and pronunciation. Each chapter contains a short lesson, saved corrections and optional practice."],
  hi: ["Hindi · हिन्दी notebook", "Greetings, plurals, reading Devanagari and numbers, in everyday spoken Hindi. Each chapter contains a short lesson, saved corrections and optional practice."],
  ru: ["Russian · Русский notebook", "Cyrillic, meeting people, nouns, adjectives and numbers. Each chapter contains a short lesson, saved corrections and optional practice."],
  ne: ["Native-like English notebook", "Precise, idiomatic moves that make English sound natural and exact. Each chapter contains a short lesson, IPA pronunciation, traps to avoid and practice."],
};

/** Shows only the chosen language's chapters, progress and latest-chapter card. */
function applyHomeLanguage(languages, selectedLanguage) {
  document.querySelectorAll("[data-for]").forEach((element) => { element.hidden = element.dataset.for !== selectedLanguage; });
  document.querySelectorAll("[data-tab]").forEach((tab) => {
    if (tab.dataset.tab === selectedLanguage) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  const [eyebrow, lead] = homeCopy[selectedLanguage];
  const eyebrowElement = document.querySelector("[data-home-eyebrow]");
  const leadElement = document.querySelector("[data-home-lead]");
  if (eyebrowElement) eyebrowElement.textContent = eyebrow;
  if (leadElement) leadElement.textContent = lead;
  if (selectedLanguage !== "en") document.title = `${languages[selectedLanguage].label} · Language Notes`;
}

const railGlyphs = { en: "Aa", hi: "अ", ru: "Я", ne: "N" };

/** Opens on mouse hover, on click or tap, and closes on Escape, outside clicks or when focus leaves. */
function makeRail(root, trigger, panel) {
  const setOpen = (open) => {
    trigger.setAttribute("aria-expanded", String(open));
    panel.hidden = !open;
    root.classList.toggle("isOpen", open);
  };
  let hoverOpenedAt = -Infinity;
  root.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "mouse") return;
    hoverOpenedAt = performance.now();
    setOpen(true);
  });
  root.addEventListener("pointerleave", (event) => {
    if (event.pointerType === "mouse" && !root.contains(document.activeElement)) setOpen(false);
  });
  root.addEventListener("focusout", (event) => { if (!root.contains(event.relatedTarget)) setOpen(false); });
  // A click that follows the hover which just opened the panel should keep it open, not close it again.
  trigger.addEventListener("click", () => {
    if (performance.now() - hoverOpenedAt < 700) return;
    setOpen(panel.hidden);
  });
  panel.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => setOpen(false)));
  document.addEventListener("pointerdown", (event) => { if (!panel.hidden && !root.contains(event.target)) setOpen(false); });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !panel.hidden) {
      setOpen(false);
      trigger.focus();
    }
  });
}

function renderLeftRail(languages, selectedLanguage, page, completed) {
  const language = languages[selectedLanguage];
  const homeHref = selectedLanguage === "en" ? "index.html" : `index.html?lang=${selectedLanguage}`;
  const done = language.chapterIds.filter((id) => completed.has(id)).length;
  const bars = [`<span class="outlineBar${page === "home" ? " isCurrent" : ""}"></span>`]
    .concat(language.links.map(([id]) => `<span class="outlineBar${id === page ? " isCurrent" : completed.has(id) ? " isDone" : ""}"></span>`));
  const rail = document.createElement("aside");
  rail.className = "lessonSwitcher";
  rail.setAttribute("aria-label", "Chapter navigation");
  rail.innerHTML = `
    <button class="lessonSwitcherTrigger" type="button" aria-label="Chapter navigation" aria-expanded="false" aria-controls="chapter-panel">
      <span class="lessonSwitcherBars" aria-hidden="true">${bars.join("")}</span>
      <span class="lessonSwitcherMobileLabel">Chapters</span>
    </button>
    <div class="lessonSwitcherPanel" id="chapter-panel" hidden>
      <div class="studentIdentity">
        <span aria-hidden="true">${railGlyphs[selectedLanguage]}</span>
        <div><small>Your notebook</small><strong>${language.label}</strong></div>
      </div>
      <div class="language-toggle" role="group" aria-label="Choose language">
        ${Object.entries(languages).map(([code, item]) => `<button type="button" data-language-choice="${code}" aria-pressed="${code === selectedLanguage}" title="${item.label}">${item.short}</button>`).join("")}
      </div>
      <div class="lessonSwitcherLinks" role="navigation" aria-label="Choose a chapter">
        <a href="${homeHref}" ${page === "home" ? 'aria-current="page"' : ""}><span>⌂</span>Overview</a>
        <p>${language.progressLabel}</p>
        ${language.links.map(([id, href, number, label]) => `<a href="${href}" ${id === page ? 'aria-current="page"' : ""}><span>${number}</span>${label}${completed.has(id) ? '<em class="doneMark" aria-label="completed">✓</em>' : ""}</a>`).join("")}
      </div>
      <div class="sidebar-progress" data-sidebar-progress><span>${language.progressLabel}</span><strong>${done} / ${language.chapterIds.length}</strong></div>
    </div>`;
  document.body.append(rail);
  makeRail(rail, rail.querySelector(".lessonSwitcherTrigger"), rail.querySelector(".lessonSwitcherPanel"));

  rail.querySelectorAll("[data-language-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.languageChoice;
      window.location.href = choice === "en" ? "index.html" : `index.html?lang=${choice}`;
    });
  });
}

function renderRightRail(page) {
  if (page === "home") return;
  const headings = [...document.querySelectorAll("main h2")];
  if (headings.length < 2) return;
  const entries = headings.map((element, index) => {
    let id = element.closest("section[id]")?.id || element.id;
    if (!id) {
      id = `section-${index + 1}`;
      element.id = id;
    }
    return { id, element, title: element.textContent.replace(/\s+/g, " ").trim() || "Section" };
  });
  const rail = document.createElement("div");
  rail.className = "pageOutline";
  rail.innerHTML = `
    <button class="pageOutlineTrigger" type="button" aria-label="Page outline" aria-expanded="false" aria-controls="outline-panel">
      <span class="pageOutlineBars" aria-hidden="true" style="gap:${Math.min(6, 120 / entries.length)}px">${entries.map((entry) => `<span class="outlineBar" data-outline-bar="${entry.id}"></span>`).join("")}</span>
      <span class="pageOutlineMobileLabel">On this page</span>
    </button>
    <div class="pageOutlinePanel" id="outline-panel" role="navigation" aria-label="On this page" hidden>
      <p>On this page</p>
      <div class="pageOutlineLinks">${entries.map((entry) => `<a href="#${entry.id}" data-outline-link="${entry.id}">${entry.title}</a>`).join("")}</div>
    </div>`;
  document.body.append(rail);
  makeRail(rail, rail.querySelector(".pageOutlineTrigger"), rail.querySelector(".pageOutlinePanel"));

  let frame = 0;
  const update = () => {
    const atBottom = window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let current = entries[0].id;
    for (const entry of entries) if (entry.element.getBoundingClientRect().top <= 120) current = entry.id;
    if (atBottom) current = entries[entries.length - 1].id;
    rail.querySelectorAll("[data-outline-bar]").forEach((bar) => bar.classList.toggle("isCurrent", bar.dataset.outlineBar === current));
    rail.querySelectorAll("[data-outline-link]").forEach((link) => {
      if (link.dataset.outlineLink === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  };
  const schedule = () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(update);
  };
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  update();
}

function setupLanguageDoors(languages, completed) {
  document.querySelectorAll("[data-language-door]").forEach((door) => {
    const language = languages[door.dataset.languageDoor];
    if (!language) return;
    const ids = language.chapterIds;
    const done = ids.filter((id) => completed.has(id)).length;
    const next = language.links.find(([id]) => !completed.has(id));
    const meta = door.querySelector("[data-door-meta]");
    const track = door.querySelector("[data-door-track]");
    const bar = door.querySelector("[data-door-bar]");
    const cta = door.querySelector("[data-door-cta]");
    if (meta) meta.textContent = `${done} of ${ids.length} chapters complete`;
    if (bar) bar.style.width = `${ids.length ? (done / ids.length) * 100 : 0}%`;
    if (track) {
      track.setAttribute("aria-valuemax", String(ids.length));
      track.setAttribute("aria-valuenow", String(done));
    }
    if (cta) {
      const target = next || language.links[0];
      cta.href = target[1];
      cta.textContent = !next ? "Review from chapter 01" : done === 0 ? `Start chapter ${target[2]}` : `Continue with chapter ${target[2]}`;
    }
  });
}

function addNextChapterLink(language, page) {
  const end = document.querySelector(".chapter-end");
  const index = language.links.findIndex(([id]) => id === page);
  const next = index >= 0 ? language.links[index + 1] : null;
  const button = end?.querySelector("button");
  if (!end || !next || !button) return;
  const link = document.createElement("a");
  link.className = "button button-ghost";
  link.href = next[1];
  link.textContent = `Next: ${next[3]} →`;
  const actions = document.createElement("div");
  actions.className = "chapter-end-actions";
  end.appendChild(actions);
  actions.append(button, link);
}

function setupChapterMap() {
  const hero = document.querySelector(".lesson-hero");
  const cards = [...document.querySelectorAll(".content-card[id]")];
  const numbered = cards.filter((card) => {
    const first = card.firstElementChild;
    const isNumber = first?.classList.contains("eyebrow") && /^\d+(\.\d+)?$/.test(first.textContent.trim());
    if (isNumber) first.classList.add("section-number");
    return isNumber;
  });
  if (!hero || numbered.length < 2) return;
  const map = document.createElement("div");
  map.className = "chapter-map";
  map.setAttribute("role", "navigation");
  map.setAttribute("aria-label", "In this chapter");
  const items = numbered.map((card) => {
    const number = card.querySelector(".section-number").textContent.trim();
    const title = (card.querySelector("h2")?.textContent || "").replace(/\s+/g, " ").trim();
    return `<li><a href="#${card.id}"><span class="map-number">${number}</span><span class="map-title">${title}</span></a></li>`;
  });
  map.innerHTML = `<ol>${items.join("")}</ol>`;
  hero.insertAdjacentElement("afterend", map);
}

function renderChapterCorrections() {
  const corrections = window.LANGUAGE_CORRECTIONS || [];

  document.querySelectorAll("[data-corrections-topic]").forEach((list) => {
    const items = corrections.filter((item) => item.topic === list.dataset.correctionsTopic);
    list.innerHTML = items.length ? items.map((item) => `
      <article class="correction-row">
        <p class="wrong">${item.heard}</p>
        <p class="right">${item.natural}</p>
        <p>${item.rule}</p>
        ${item.ru ? `<p class="russian-note">${item.ru}</p>` : ""}
      </article>
    `).join("") : `<p class="empty-state">No saved corrections for this chapter yet. Add them after a real study session.</p>`;

    const count = list.closest("details")?.querySelector("[data-correction-count]");
    if (count) count.textContent = items.length ? `${items.length} ${items.length === 1 ? "example" : "examples"}` : "None yet";
  });
}

function updateScores() {
  const progress = readProgress();
  document.querySelectorAll("[data-score]").forEach((score) => {
    score.textContent = `${progress.correct}/${progress.attempts} correct so far`;
  });
}

function setupChecks() {
  document.querySelectorAll("[data-question]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const chosen = form.querySelector("input:checked");
      const feedback = form.querySelector("[data-feedback]");
      if (!chosen) {
        feedback.textContent = "Choose an answer first.";
        feedback.className = "feedback";
        return;
      }

      const correct = chosen.value === form.dataset.answer;
      feedback.textContent = correct ? `Yes — ${form.dataset.success}` : `Not quite. ${form.dataset.hint}`;
      feedback.className = `feedback ${correct ? "correct" : "incorrect"}`;

      if (!form.dataset.attempted) {
        const progress = readProgress();
        progress.attempts += 1;
        if (correct) progress.correct += 1;
        writeProgress(progress);
        form.dataset.attempted = "true";
        updateScores();
      }
    });
  });
}

function setupSpeech() {
  document.querySelectorAll("[data-speak]").forEach((button) => {
    if (!("speechSynthesis" in window)) {
      button.disabled = true;
      button.title = "Speech is not available in this browser";
      return;
    }

    button.addEventListener("click", () => {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(button.dataset.speak);
      const pageLanguage = document.body.dataset.language || "en";
      const speechLanguages = { en: "en-GB", ne: "en-GB", hi: "hi-IN", ru: "ru-RU" };
      utterance.lang = button.dataset.speakLang || speechLanguages[pageLanguage] || "en-GB";
      utterance.rate = 0.72;
      window.speechSynthesis.speak(utterance);
    });
  });
}

/* ---------- Lesson layout: the same structure as the italki lesson pages ---------- */

const squash = (element) => (element?.textContent || "").replace(/\s+/g, " ").trim();

const sectionKindRules = [
  [".fix-pairs", "Corrections"],
  [".word-finds", "Words"],
  [".reading-passage, .story, .story-text, .reading-text", "Reading"],
  [".letter-grid, .alphabet-strip", "Letters"],
  [".dialogue", "Dialogue"],
  [".pattern-grid, .grammar-formula, .formula-line", "Pattern"],
  [".comparison, .pronoun-card", "Compare"],
  [".vocab-grid, .vocab-scroll, .vocab-table, .requested-vocab", "Words"],
  [".timeline, .board-figure, .tense-map", "Visual"],
];

function sectionKindOf(card) {
  const found = sectionKindRules.find(([selector]) => card.querySelector(selector));
  return found ? found[1] : "Lesson";
}

function readSaved(key) {
  try { return JSON.parse(localStorage.getItem(key) || "{}"); } catch { return {}; }
}

function writeSaved(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: answers simply are not remembered */ }
}

/** Turns a folded set of radio-button questions into an inline, tap-to-answer quiz. */
function buildChoiceQuiz(details, storageKey) {
  const forms = [...details.querySelectorAll("form[data-question]")];
  const questions = forms.map((form) => {
    const legend = form.querySelector("legend");
    const options = [...form.querySelectorAll("label.option")].map((label) => {
      const value = label.querySelector("input")?.value || "";
      const clone = label.cloneNode(true);
      clone.querySelector("input")?.remove();
      const plain = clone.cloneNode(true);
      plain.querySelectorAll(".option-roman").forEach((roman) => roman.remove());
      return { value, html: clone.innerHTML.trim(), text: squash(plain) };
    });
    return { legend: legend ? legend.innerHTML : "", options, answer: form.dataset.answer, success: form.dataset.success || "", hint: form.dataset.hint || "" };
  });

  const quiz = document.createElement("div");
  quiz.className = `choiceQuiz${questions.length > 1 ? " choiceGrid" : ""}`;
  quiz.innerHTML = `<h3 class="choiceTitle">Check yourself</h3><ol></ol><p class="choiceScore" hidden></p>`;
  const list = quiz.querySelector("ol");
  const score = quiz.querySelector(".choiceScore");
  let picked = readSaved(storageKey);

  const items = questions.map((question, index) => {
    const item = document.createElement("li");
    const sentence = question.legend.includes("___")
      ? question.legend.replace("___", '<span class="choiceGap">&nbsp;</span>')
      : question.legend;
    item.innerHTML = `
      <p class="choiceSentence">${sentence}</p>
      <div class="choiceOptions" role="group" aria-label="Choose an answer">
        ${question.options.map((option) => `<button type="button" data-value="${option.value}">${option.html}</button>`).join("")}
      </div>
      <p class="choiceWhy" role="status" hidden></p>`;
    list.append(item);

    const show = (value) => {
      const right = value === question.answer;
      const answer = question.options.find((option) => option.value === question.answer);
      const gap = item.querySelector(".choiceGap");
      if (gap) {
        gap.textContent = answer ? answer.text : "";
        gap.className = `choiceGap ${right ? "isRight" : "isWrong"}`;
      }
      item.querySelectorAll("button").forEach((button) => {
        button.disabled = true;
        button.classList.toggle("isAnswer", button.dataset.value === question.answer);
        button.classList.toggle("isMiss", !right && button.dataset.value === value);
        button.setAttribute("aria-pressed", String(button.dataset.value === value));
      });
      const why = item.querySelector(".choiceWhy");
      why.innerHTML = right
        ? `<strong>Yes.</strong> ${question.success}`
        : `<strong>Not quite.</strong> ${question.hint ? `${question.hint} ` : ""}${question.success}`;
      why.hidden = false;
    };

    const clear = () => {
      const gap = item.querySelector(".choiceGap");
      if (gap) { gap.innerHTML = "&nbsp;"; gap.className = "choiceGap"; }
      item.querySelectorAll("button").forEach((button) => {
        button.disabled = false;
        button.classList.remove("isAnswer", "isMiss");
        button.removeAttribute("aria-pressed");
      });
      item.querySelector(".choiceWhy").hidden = true;
    };

    item.querySelectorAll("button").forEach((button) => {
      button.addEventListener("click", () => {
        if (picked[index] === undefined) {
          const progress = readProgress();
          progress.attempts += 1;
          if (button.dataset.value === question.answer) progress.correct += 1;
          writeProgress(progress);
        }
        picked = { ...picked, [index]: button.dataset.value };
        writeSaved(storageKey, picked);
        show(button.dataset.value);
        updateScore();
      });
    });
    return { question, show, clear };
  });

  function updateScore() {
    const answered = Object.keys(picked).length;
    const correct = items.filter((item, index) => picked[index] === item.question.answer).length;
    score.hidden = answered === 0;
    score.innerHTML = `${correct} of ${items.length} right${answered < items.length ? " so far" : ""}. <button type="button">Try again</button>`;
    score.querySelector("button").addEventListener("click", () => {
      picked = {};
      writeSaved(storageKey, picked);
      items.forEach((item) => item.clear());
      updateScore();
    });
  }

  items.forEach((item, index) => { if (picked[index] !== undefined) item.show(picked[index]); });
  updateScore();
  return { element: quiz, count: questions.length };
}

function makeLessonSection(id, number, kind, title) {
  const section = document.createElement("section");
  section.className = "lessonSection";
  section.id = id;
  section.innerHTML = `
    <div class="sectionHead${number ? "" : " noNumber"}">
      ${number ? `<span class="sectionNumber" aria-hidden="true">${number}</span>` : ""}
      <div><p class="sectionKind"></p></div>
    </div>`;
  section.querySelector(".sectionKind").textContent = kind;
  if (title !== undefined) {
    const heading = document.createElement("h2");
    heading.textContent = title;
    section.querySelector(".sectionHead > div").append(heading);
  }
  return section;
}

/** Rebuilds a chapter page as header + start card, lesson map, numbered sections, inline quizzes and a closing card. */
function upgradeChapter() {
  const main = document.querySelector("main[data-lesson-id]");
  const hero = main?.querySelector(".lesson-hero");
  const stack = main?.querySelector(".content-stack");
  if (!main || !hero || !stack) return false;
  main.classList.add("chapterV2");
  const pageId = main.dataset.lessonId;
  const steps = [];
  let number = 0;
  let questionCount = 0;

  // Content cards become numbered sections. Chapters without written section numbers get every card numbered.
  const cards = [...stack.querySelectorAll(":scope > section.content-card")];
  const isCode = (eyebrow) => eyebrow && /^\d+(\.\d+)?$/.test(squash(eyebrow));
  const numberAll = !cards.some((card) => isCode(card.querySelector(":scope > .eyebrow")));
  const sections = cards.map((card, index) => {
    const eyebrow = card.querySelector(":scope > .eyebrow");
    const code = isCode(eyebrow) ? squash(eyebrow) : numberAll ? String(index + 1) : null;
    const heading = card.querySelector(":scope > h2");
    if (code) number += 1;
    const kind = eyebrow && !isCode(eyebrow) ? squash(eyebrow) : sectionKindOf(card);
    const id = card.id || `section-${index + 1}`;
    card.removeAttribute("id");
    const section = makeLessonSection(id, code ? number : null, kind);
    if (heading) section.querySelector(".sectionHead > div").append(heading);
    if (isCode(eyebrow) || (eyebrow && kind === squash(eyebrow))) eyebrow.remove();
    card.classList.add("sectionBody");
    card.before(section);
    if (card.children.length) section.append(card);
    else card.remove();
    const entry = { id, number: code ? number : null, title: squash(heading), kind, section, code };
    if (code) steps.push(entry);
    return entry;
  });

  // Practice sets: "Practice 5.4–5.5 · …" goes under section 5.5; the rest become their own sections.
  const looseQuizzes = [];
  const looseReviews = [];
  let sourceNotes = [];
  [...stack.querySelectorAll(":scope > details.chapter-review")].forEach((details, setIndex) => {
    const label = squash(details.querySelector("summary span")) || "Practice";
    if (details.querySelector("form[data-question]")) {
      const quiz = buildChoiceQuiz(details, `language-notes-quiz-${pageId}-${setIndex}`);
      questionCount += quiz.count;
      const match = label.match(/^Practice\s+(\d+\.\d+)(?:\s*[–-]\s*(\d+\.\d+))?/);
      const target = match && sections.find((entry) => entry.code === (match[2] || match[1]));
      if (target) {
        target.section.append(quiz.element);
        if (!/quiz/.test(target.kind)) {
          target.kind += " · quiz";
          target.section.querySelector(".sectionKind").textContent = target.kind;
        }
      } else {
        looseQuizzes.push({ label, quiz });
      }
      details.remove();
    } else if (details.querySelector("[data-corrections-topic]")) {
      const topic = details.querySelector("[data-corrections-topic]").dataset.correctionsTopic;
      const corrections = (window.LANGUAGE_CORRECTIONS || []).filter((item) => item.topic === topic);
      details.remove();
      if (corrections.length) looseReviews.unshift({ corrections });
    } else if (details.classList.contains("source-note")) {
      sourceNotes.push(details);
    } else {
      looseReviews.push({ label, details });
    }
  });

  const close = stack.querySelector(":scope > .chapter-end");

  looseReviews.forEach((review) => {
    number += 1;
    if (review.corrections) {
      const section = makeLessonSection("corrections", number, "Fix it", "Your corrections");
      const lead = document.createElement("p");
      lead.className = "sectionLead";
      lead.textContent = "Sentences from real conversations. Say your own correction before you open it.";
      section.querySelector(".sectionHead > div").append(lead);
      const list = document.createElement("ul");
      list.className = "fixList fixGrid";
      list.innerHTML = review.corrections.map((item) => `
        <li>
          <p class="fixSaid">${item.heard}</p>
          <details><summary>Say it naturally</summary>
            <p class="fixNatural">${item.natural}</p>
            <p class="fixWhy">${item.rule}</p>
            ${item.ru ? `<p class="russian-note">${item.ru}</p>` : ""}
          </details>
        </li>`).join("");
      section.append(list);
      stack.insertBefore(section, close);
      steps.push({ id: section.id, number, title: "Your corrections", kind: "Fix it" });
    } else {
      const id = review.details.id || `review-${number}`;
      const section = makeLessonSection(id, number, "Review", review.label);
      const body = review.details.querySelector(".review-content") || review.details;
      body.classList.add("content-card", "sectionBody");
      section.append(body);
      review.details.replaceWith(section);
      stack.insertBefore(section, close);
      steps.push({ id, number, title: review.label, kind: "Review" });
    }
  });

  looseQuizzes.forEach(({ label, quiz }, index) => {
    number += 1;
    const title = label === "Practice" ? "Practise what you learned" : label.replace(/^Practice\s*·?\s*/, "");
    const id = `practice${looseQuizzes.length > 1 ? `-${index + 1}` : ""}`;
    const kind = `Practice · ${quiz.count} questions`;
    const section = makeLessonSection(id, number, kind, title);
    section.append(quiz.element);
    stack.insertBefore(section, close);
    steps.push({ id, number, title, kind });
  });

  if (close) {
    close.classList.add("lessonClose");
    const text = close.querySelector("p");
    if (text) text.textContent = questionCount ? "That is the whole chapter. Do the questions, then mark it complete." : "That is the whole chapter. Mark it complete when you are ready.";
    close.querySelector("button")?.classList.add("completeButton");
    stack.append(close);
  }
  sourceNotes.forEach((note) => stack.append(note));

  // Header beside a Start-here card.
  const top = document.createElement("div");
  top.className = "lessonTop";
  hero.classList.add("lessonHeader");
  hero.querySelector(":scope > .eyebrow")?.classList.add("lessonLabel");
  const sectionCount = steps.filter((step) => step.kind !== "Fix it").length;
  const minutes = Math.max(5, Math.round((sectionCount * 2 + questionCount * 0.5) / 5) * 5);
  const first = steps[0];
  const start = document.createElement("aside");
  start.className = "startHere";
  start.setAttribute("aria-label", "Start here");
  start.innerHTML = `
    <p class="startHereLabel">Start here <span>about ${minutes} minutes</span></p>
    ${first ? `<p><b></b> Read step 1 first.</p>` : ""}
    <p>${questionCount ? `Then answer the ${questionCount} questions. You see the answer as soon as you choose.` : "Then work through the steps in order."}</p>`;
  if (first) start.querySelector("b").textContent = /[.?!]$/.test(first.title) ? first.title : `${first.title}.`;
  hero.replaceWith(top);
  top.append(hero, start);

  // Lesson map: every numbered step, with what kind of activity it is.
  if (steps.length > 1) {
    const map = document.createElement("nav");
    map.className = "lessonMap";
    map.setAttribute("aria-label", "Lesson path");
    map.innerHTML = `<ol>${steps.map((step) => `<li><a href="#${step.id}"><span class="mapNumber">${step.number}</span><span class="mapTitle"></span><span class="mapKind"></span></a></li>`).join("")}</ol>`;
    map.querySelectorAll("li").forEach((item, index) => {
      item.querySelector(".mapTitle").textContent = steps[index].title;
      item.querySelector(".mapKind").textContent = steps[index].kind;
    });
    top.after(map);
  }
  return true;
}

/** Home page chapter cards: a numbered circle, the summary and the chapter's steps as small pills. */
function upgradeHomeCards(languages) {
  const subsections = {};
  Object.values(languages).forEach((language) => language.links.forEach(([id, , , , subs]) => { subsections[id] = subs || []; }));
  document.querySelectorAll(".lesson-card").forEach((card) => {
    if (card.querySelector(".lessonCardNumber")) return;
    const label = card.querySelector(".lesson-number");
    const number = (squash(label).match(/\d+/) || [""])[0];
    const body = document.createElement("div");
    body.className = "lessonCardBody";
    [...card.childNodes].forEach((node) => { if (node !== label) body.append(node); });
    if (label) label.remove();
    const circle = document.createElement("span");
    circle.className = "lessonCardNumber";
    circle.setAttribute("aria-hidden", "true");
    circle.textContent = number;
    const steps = subsections[card.dataset.lessonId] || [];
    if (steps.length) {
      const pills = document.createElement("ul");
      pills.className = "lessonCardSteps";
      steps.forEach(([, , title]) => {
        const pill = document.createElement("li");
        pill.textContent = title;
        pills.append(pill);
      });
      body.querySelector(".status")?.before(pills);
    }
    card.classList.add("lessonCardV2");
    card.append(circle, body);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const upgraded = upgradeChapter();
  renderShell();
  if (!upgraded) setupChapterMap();
  setupEditTips();
  renderChapterCorrections();
  setupChecks();
  setupSpeech();
});
