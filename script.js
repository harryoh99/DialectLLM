"use strict";

// Add public URLs here when the releases are ready. Empty strings keep Pending.
const RELEASE_LINKS = {
  code: "",
  data: "",
};

const variantContent = {
  ol: {
    label: "DIALECTLLM-OL · RESPONSE EXCERPT",
    text: 'Look for places with <mark class="lexical">chockers car parks</mark> - that’s usually a good sign that locals eat there regularly. Many of these establishments are family-owned diners or cafes that have been serving <mark class="orthographic">travellers</mark> and community members for decades.',
    note: "Changes vocabulary and spelling while preserving the source’s morphosyntactic structure.",
  },
  user: {
    label: "DIALECTLLM-USER · RESPONSE EXCERPT",
    text: 'Look for places with <mark class="lexical">chockers car parks</mark> - that’s usually a good sign that locals eat there regularly. Many of these establishments <mark class="morphosyntactic">here</mark> are, <mark class="morphosyntactic">like</mark>, family-owned diners or cafes that have been serving <mark class="orthographic">travellers</mark> and community members for decades.',
    note: "Adds grammatical features used by speakers, including features that native linguists said an assistant should understand but avoid mirroring.",
  },
  model: {
    label: "DIALECTLLM-MODEL · RESPONSE EXCERPT",
    text: 'Look for places with <mark class="lexical">chockers car parks</mark> - that’s usually a good sign that locals eat there regularly. Many of these establishments <mark class="morphosyntactic">here</mark> are family-owned diners or cafes that have been serving <mark class="orthographic">travellers</mark> and community members for decades.',
    note: "Adds the subset of grammatical features that native linguists marked as appropriate for model responses.",
  },
};

document.documentElement.classList.add("js");
document.querySelectorAll("[data-enhanced]").forEach((element) => {
  element.hidden = false;
});

// Mobile navigation remains visible when JavaScript is unavailable.
const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#main-nav");
menuButton.hidden = false;
function closeMenu() {
  navigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
}
menuButton.addEventListener("click", () => {
  const expanded = menuButton.getAttribute("aria-expanded") === "true";
  navigation.classList.toggle("is-open", !expanded);
  menuButton.setAttribute("aria-expanded", String(!expanded));
});
navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && navigation.classList.contains("is-open")) {
    closeMenu();
    menuButton.focus();
  }
});

const sectionLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        sectionLinks.forEach((link) => {
          if (link.hash === `#${entry.target.id}`)
            link.setAttribute("aria-current", "location");
          else link.removeAttribute("aria-current");
        });
      }
    },
    { rootMargin: "-15% 0px -65% 0px", threshold: 0 },
  );
  sectionLinks.forEach((link) => {
    const section = document.querySelector(link.hash);
    if (section) observer.observe(section);
  });
}

// All example passages are excerpts from Table 6 of the supplied paper.
document.querySelectorAll("[data-variant]").forEach((button) => {
  button.addEventListener("click", () => {
    const selected = variantContent[button.dataset.variant];
    document.querySelectorAll("[data-variant]").forEach((other) => {
      other.setAttribute("aria-pressed", String(other === button));
    });
    document.querySelector("#variant-name").textContent = selected.label;
    document.querySelector("#variant-text").innerHTML = selected.text;
    document.querySelector("#variant-note").textContent = selected.note;
  });
});

const taskSelect = document.querySelector("#task-select");
const turnSelect = document.querySelector("#turn-select");
const sortSelect = document.querySelector("#sort-select");
const scoreColors = ["#7e9d55", "#aa83a6", "#3e8068"];
function renderResults() {
  if (!window.DIALECT_BENCHMARK) return;
  const task = taskSelect.value;
  const turn = turnSelect.value;
  const rows = [...window.DIALECT_BENCHMARK[task]];
  const sortColumn = { ol: 0, user: 1, model: 2 }[sortSelect.value];
  if (sortColumn !== undefined)
    rows.sort(
      (a, b) => b.scores[turn][sortColumn] - a.scores[turn][sortColumn],
    );
  const best = [0, 1, 2].map((index) =>
    Math.max(...rows.map((row) => row.scores[turn][index])),
  );
  const fragment = document.createDocumentFragment();
  for (const row of rows) {
    const tr = document.createElement("tr");
    const heading = document.createElement("th");
    heading.scope = "row";
    heading.textContent = row.model;
    tr.append(heading);
    row.scores[turn].forEach((value, index) => {
      const td = document.createElement("td");
      const score = document.createElement("div");
      score.className = "score";
      const track = document.createElement("span");
      track.className = "score-track";
      track.setAttribute("aria-hidden", "true");
      const fill = document.createElement("span");
      fill.className = "score-fill";
      fill.style.setProperty("--score", `${value * 100}%`);
      fill.style.setProperty("--bar-color", scoreColors[index]);
      track.append(fill);
      const label = document.createElement("span");
      label.className = "score-value";
      if (value === best[index]) label.classList.add("best-score");
      label.textContent = `${Math.round(value * 100)}%`;
      score.append(track, label);
      td.append(score);
      tr.append(td);
    });
    fragment.append(tr);
  }
  document.querySelector("#results-body").replaceChildren(fragment);
  const taskLabel =
    task === "identification"
      ? "Dialect identification"
      : "Response completion";
  const turnLabel = `${turn} ${turn === "1" ? "turn" : "turns"}`;
  document.querySelector("#result-summary").textContent =
    `${taskLabel} · ${turnLabel} · 17 models, 18 configurations (including Sonnet with reasoning).`;
  document.querySelector("#results-caption").textContent =
    `${taskLabel} accuracy, ${turnLabel}. Higher is better.`;
  const source = document.querySelector("#results-source");
  source.href = `assets/paper.pdf#page=${task === "identification" ? 26 : 27}`;
  source.textContent = `Source: Figure ${task === "identification" ? 10 : 11} ↗`;
}
[taskSelect, turnSelect, sortSelect].forEach((select) =>
  select.addEventListener("change", renderResults),
);
renderResults();

// Clipboard API on HTTPS/localhost, with a fallback for local file previews.
const copyButton = document.querySelector("#copy-citation");
copyButton.addEventListener("click", async () => {
  const text = document.querySelector("#bibtex").textContent;
  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      copied = true;
    } catch {
      /* Try local fallback. */
    }
  }
  if (!copied) {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.style.cssText = "position:fixed;left:-9999px;top:0";
    document.body.append(textarea);
    textarea.select();
    try {
      copied = document.execCommand("copy");
    } catch {
      copied = false;
    }
    textarea.remove();
    copyButton.focus({ preventScroll: true });
  }
  if (copied) {
    copyButton.textContent = "Copied!";
    document.querySelector("#copy-status").textContent =
      "Citation copied to clipboard.";
    window.setTimeout(() => {
      copyButton.textContent = "Copy citation";
    }, 2200);
  } else {
    const range = document.createRange();
    range.selectNodeContents(document.querySelector("#bibtex"));
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    document.querySelector("#copy-status").textContent =
      "Citation selected. Copy it with your keyboard, or use Download .bib.";
    copyButton.textContent = "Select and copy";
  }
});

for (const [resource, url] of Object.entries(RELEASE_LINKS)) {
  if (!/^https:\/\//.test(url)) continue;
  document.querySelectorAll(`[data-${resource}-link]`).forEach((link) => {
    link.href = url;
    link.textContent = `${resource === "code" ? "Code" : "Dataset"} ↗`;
  });
  document.querySelectorAll(`[data-${resource}-status]`).forEach((badge) => {
    const link = document.createElement("a");
    link.href = url;
    link.textContent = "Available ↗";
    badge.replaceWith(link);
  });
}
if (RELEASE_LINKS.data.startsWith("https://")) {
  document.querySelector(".availability h3").textContent =
    "Explore the project resources.";
  document.querySelector(".availability p").textContent =
    "The public dataset is available through the link below. See the release for its contents and terms of use.";
}
