const storageKey = "laima-english-progress-v1";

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
      links: [["home", "index.html", "", "Home"]],
    },
    {
      label: "Learn",
      links: [
        ["past", "past.html", "01", "Past ideas"],
        ["phrases", "phrases.html", "02", "Natural phrases"],
        ["quantity", "quantity.html", "03", "Much or many?"],
      ],
    },
    {
      label: "Review",
      links: [
        ["notebook", "notebook.html", "", "Corrections"],
        ["practice", "practice.html", "", "Practice"],
      ],
    },
  ];

  const progress = readProgress();
  const completed = new Set(progress.completed);
  const lessonIds = ["past", "phrases", "quantity"];
  const completedLessons = lessonIds.filter((id) => completed.has(id)).length;

  document.querySelector("[data-nav]").innerHTML = `
    ${groups.map((group) => `
      <div class="nav-group">
        <p class="nav-group-title">${group.label}</p>
        ${group.links.map(([id, href, number, label]) => `
          <a href="${href}" ${id === page ? 'aria-current="page"' : ""}>
            ${number ? `<span class="nav-index">${number}</span>` : ""}
            <span>${label}</span>
          </a>
        `).join("")}
      </div>
    `).join("")}
    <div class="sidebar-progress" data-sidebar-progress>
      <span>Lesson progress</span>
      <strong>${completedLessons} / ${lessonIds.length}</strong>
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
      const count = lessonIds.filter((lessonId) => next.completed.includes(lessonId)).length;
      const sidebarProgress = document.querySelector("[data-sidebar-progress] strong");
      if (sidebarProgress) sidebarProgress.textContent = `${count} / ${lessonIds.length}`;
    });
  });

  const score = document.querySelector("[data-score]");
  if (score) {
    score.textContent = progress.attempts
      ? `${progress.correct}/${progress.attempts} correct so far`
      : "Your practice score will appear here";
  }
}

function renderMistakeNotebook() {
  const list = document.querySelector("[data-mistake-list]");
  if (!list || !window.LAIMA_MISTAKES) return;

  list.innerHTML = window.LAIMA_MISTAKES.map((item) => `
    <article class="content-card correction-card">
      <p class="eyebrow">${item.category}</p>
      <p class="wrong">${item.heard}</p>
      <p class="right">${item.natural}</p>
      <p>${item.rule}</p>
      ${item.ru ? `<p class="russian-note">${item.ru}</p>` : ""}
    </article>
  `).join("");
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
      }
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderShell();
  renderMistakeNotebook();
  setupChecks();
});
