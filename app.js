const storageKey = "language-notes-progress-v1";
const languageKey = "language-notes-language";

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

function renderShell() {
  const page = document.body.dataset.page || "home";
  const languages = {
    en: {
      label: "English",
      short: "EN",
      progressLabel: "English chapters",
      chapterIds: ["past", "phrases", "quantity", "pronunciation"],
      links: [
        ["past", "past.html", "01", "Past ideas"],
        ["phrases", "phrases.html", "02", "Natural phrases"],
        ["quantity", "quantity.html", "03", "Much or many?"],
        ["pronunciation", "pronunciation.html", "04", "Pronunciation notebook", [
          ["word-list", "4.1", "Word list"],
          ["practice-routine", "4.2", "Practice routine"],
          ["reflexive-pronouns", "4.3", "Myself or herself?"],
        ]],
      ],
    },
    hi: {
      label: "Hindi · हिन्दी",
      short: "HI",
      progressLabel: "Hindi chapters",
      chapterIds: ["hindi-bazaar", "hindi-plurals", "hindi-reading"],
      links: [
        ["hindi-bazaar", "hindi-bazaar.html", "01", "बाज़ार · Bazaar", [
          ["word-order", "1.1", "Word order"],
          ["questions", "1.2", "क्या, कहाँ"],
          ["negation", "1.3", "Negation"],
          ["articles", "1.4", "Articles"],
        ]],
        ["hindi-plurals", "hindi-plurals.html", "02", "बहुवचन · Plurals", [
          ["masculine-aa", "2.1", "Masculine -aa"],
          ["feminine-ee", "2.2", "Feminine -ee"],
          ["feminine-other", "2.3", "Other feminine nouns"],
          ["unchanged", "2.4", "Unchanged plurals"],
        ]],
        ["hindi-reading", "hindi-reading.html", "03", "पढ़ना · Reading", [
          ["vowels", "3.1", "Vowels"],
          ["vowel-marks", "3.2", "Vowel marks"],
          ["consonants", "3.3", "Consonants"],
          ["build-words", "3.4", "Build words"],
          ["reading-passage", "3.5", "Reading passage"],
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
  };

  const requestedLanguage = new URLSearchParams(window.location.search).get("lang");
  let savedLanguage = "en";
  try {
    savedLanguage = localStorage.getItem(languageKey) || "en";
  } catch {
    savedLanguage = "en";
  }
  const pageLanguage = document.body.dataset.language || "en";
  const selectedLanguage = page === "home" && languages[requestedLanguage || savedLanguage]
    ? requestedLanguage || savedLanguage
    : pageLanguage;
  const language = languages[selectedLanguage];

  const groups = [
    {
      label: "Start",
      links: [["home", "index.html", "", "Overview"]],
    },
    {
      label: language.label,
      note: language.note,
      links: language.links,
    },
  ];

  const progress = readProgress();
  const completed = new Set(progress.completed);
  const chapterIds = language.chapterIds;
  const completedChapters = chapterIds.filter((id) => completed.has(id)).length;

  document.querySelector("[data-nav]").innerHTML = `
    <div class="language-toggle" role="group" aria-label="Choose language">
      ${Object.entries(languages).map(([code, item]) => `
        <button type="button" data-language-choice="${code}" aria-pressed="${code === selectedLanguage}" title="${item.label}">${item.short}</button>
      `).join("")}
    </div>
    ${groups.map((group) => `
      <div class="nav-group ${group.links.length ? "" : "nav-group-future"}">
        <p class="nav-group-title">${group.label}</p>
        ${group.links.map(([id, href, number, label, sections]) => sections?.length ? `
          <div class="nav-chapter">
            <div class="nav-chapter-row">
              <a href="${href}" ${id === page ? 'aria-current="page"' : ""}>
                ${number ? `<span class="nav-index">${number}</span>` : ""}
                <span>${label}</span>
              </a>
              <button class="nav-expand" type="button" data-nav-expand aria-expanded="${id === page}" aria-controls="subnav-${id}" aria-label="Show sections in ${label}">⌄</button>
            </div>
            <div class="nav-subnav" id="subnav-${id}" ${id === page ? "" : "hidden"}>
              ${sections.map(([anchor, sectionNumber, sectionLabel]) => `<a href="${href}#${anchor}"><span>${sectionNumber}</span> ${sectionLabel}</a>`).join("")}
            </div>
          </div>
        ` : `
          <a href="${href}" ${id === page ? 'aria-current="page"' : ""}>
            ${number ? `<span class="nav-index">${number}</span>` : ""}
            <span>${label}</span>
          </a>
        `).join("")}
        ${group.note ? `<p class="nav-empty">${group.note}</p>` : ""}
      </div>
    `).join("")}
    <div class="sidebar-progress" data-sidebar-progress>
      <span>${language.progressLabel}</span>
      <strong>${chapterIds.length ? `${completedChapters} / ${chapterIds.length}` : "Soon"}</strong>
    </div>
  `;

  document.querySelectorAll("[data-language-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.languageChoice;
      try {
        localStorage.setItem(languageKey, choice);
      } catch {
        // The URL still carries the choice if browser storage is unavailable.
      }
      window.location.href = choice === "en" ? "index.html" : `index.html?lang=${choice}`;
    });
  });

  document.querySelectorAll("[data-nav-expand]").forEach((button) => {
    button.addEventListener("click", () => {
      const panel = document.getElementById(button.getAttribute("aria-controls"));
      const isOpen = button.getAttribute("aria-expanded") === "true";
      button.setAttribute("aria-expanded", String(!isOpen));
      panel.hidden = isOpen;
    });
  });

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
      utterance.lang = button.dataset.speakLang || (document.body.dataset.language === "hi" ? "hi-IN" : "ru-RU");
      utterance.rate = 0.72;
      window.speechSynthesis.speak(utterance);
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderShell();
  renderChapterCorrections();
  setupChecks();
  setupSpeech();
});
