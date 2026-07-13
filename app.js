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

function renderShell() {
  const page = document.body.dataset.page || "home";
  const groups = [
    {
      label: "Start",
      links: [["home", "index.html", "", "Overview"]],
    },
    {
      label: "English",
      links: [
        ["past", "past.html", "01", "Past ideas"],
        ["phrases", "phrases.html", "02", "Natural phrases"],
        ["quantity", "quantity.html", "03", "Much or many?"],
      ],
    },
    {
      label: "Hindi · हिन्दी",
      note: "Chapters coming next",
      links: [],
    },
    {
      label: "Russian · Русский",
      note: "Chapters coming next",
      links: [],
    },
  ];

  const progress = readProgress();
  const completed = new Set(progress.completed);
  const chapterIds = ["past", "phrases", "quantity"];
  const completedChapters = chapterIds.filter((id) => completed.has(id)).length;

  document.querySelector("[data-nav]").innerHTML = `
    ${groups.map((group) => `
      <div class="nav-group ${group.links.length ? "" : "nav-group-future"}">
        <p class="nav-group-title">${group.label}</p>
        ${group.links.map(([id, href, number, label]) => `
          <a href="${href}" ${id === page ? 'aria-current="page"' : ""}>
            ${number ? `<span class="nav-index">${number}</span>` : ""}
            <span>${label}</span>
          </a>
        `).join("")}
        ${group.note ? `<p class="nav-empty">${group.note}</p>` : ""}
      </div>
    `).join("")}
    <div class="sidebar-progress" data-sidebar-progress>
      <span>English chapters</span>
      <strong>${completedChapters} / ${chapterIds.length}</strong>
    </div>
  `;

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
    list.innerHTML = items.map((item) => `
      <article class="correction-row">
        <p class="wrong">${item.heard}</p>
        <p class="right">${item.natural}</p>
        <p>${item.rule}</p>
        ${item.ru ? `<p class="russian-note">${item.ru}</p>` : ""}
      </article>
    `).join("");

    const count = list.closest("details")?.querySelector("[data-correction-count]");
    if (count) count.textContent = `${items.length} ${items.length === 1 ? "example" : "examples"}`;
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

document.addEventListener("DOMContentLoaded", () => {
  renderShell();
  renderChapterCorrections();
  setupChecks();
});
