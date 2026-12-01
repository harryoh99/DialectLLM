"use strict";
{
  // Fill these in when the release is public; the buttons switch on by themselves.
  const RELEASE_LINKS = { code: "", data: "" };

  document.querySelectorAll("[data-js]").forEach((el) => (el.hidden = false));

  // One reply, three datasets (Table 6)
  const VARIANTS = {
    ol: {
      text: '…Look for places with <mark class="v">chockers car parks</mark> - that’s usually a good sign that locals eat there regularly. Many of these establishments are family-owned diners or cafes that have been serving <mark class="s">travellers</mark> and community members for decades.…',
      note: "DialectLLM-OL changes vocabulary and spelling only; the grammar stays as in SAE.",
    },
    user: {
      text: '…Look for places with <mark class="v">chockers car parks</mark> - that’s usually a good sign that locals eat there regularly. Many of these establishments <mark class="g">here</mark> are, <mark class="g">like</mark>, family-owned diners or cafes that have been serving <mark class="s">travellers</mark> and community members for decades.…',
      note: "DialectLLM-User adds every attested grammar feature, including ones linguists said an assistant should not use.",
    },
    model: {
      text: '…Look for places with <mark class="v">chockers car parks</mark> - that’s usually a good sign that locals eat there regularly. Many of these establishments <mark class="g">here</mark> are family-owned diners or cafes that have been serving <mark class="s">travellers</mark> and community members for decades.…',
      note: "DialectLLM-Model keeps only the grammar features linguists marked as fine for an assistant.",
    },
  };
  const variantButtons = document.querySelectorAll("[data-variant]");
  variantButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      const v = VARIANTS[btn.dataset.variant];
      variantButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      document.getElementById("variant-text").innerHTML = v.text;
      document.getElementById("variant-note").textContent = v.note;
    }),
  );

  // Results explorer (Figures 10 and 11)
  const state = { task: "completion", turn: "8" };
  const family = (name) => name.split("-")[0];
  const pct = (v) => Math.round(v * 100);

  function render() {
    const data = window.DIALECT_BENCHMARK;
    if (!data) return;
    let prev = null;
    const dots = [];
    const rows = [];
    for (const r of data[state.task]) {
      const [ol, us, mo] = r.scores[state.turn].map(pct);
      const lo = Math.min(ol, us, mo);
      const hi = Math.max(ol, us, mo);
      const gap = prev && family(r.model) !== prev ? " gap" : "";
      prev = family(r.model);
      dots.push(
        `<div class="dp-row${gap}" role="listitem" aria-label="${r.model}: OL ${ol}%, Model ${mo}%, User ${us}%">` +
          `<span class="dp-name">${r.model}</span><span class="dp-track" aria-hidden="true">` +
          `<span class="dp-range" style="left:${lo}%;width:${hi - lo}%"></span>` +
          `<span class="dot ol" style="left:${ol}%" title="OL ${ol}%"></span>` +
          `<span class="dot model" style="left:${mo}%" title="Model ${mo}%"></span>` +
          `<span class="dot user" style="left:${us}%" title="User ${us}%"></span></span></div>`,
      );
      rows.push(`<tr><th scope="row">${r.model}</th><td>${ol}</td><td>${mo}</td><td>${us}</td></tr>`);
    }
    document.getElementById("dp").innerHTML = dots.join("");
    document.getElementById("dp-table").innerHTML = rows.join("");
    const name = state.task === "identification" ? "Dialect identification" : "Response completion";
    document.getElementById("res-sub").textContent =
      `${name} accuracy, ${state.turn}-turn dialog${state.turn === "1" ? "" : "s"}`;
  }

  const taskTabs = document.querySelectorAll("[data-task]");
  taskTabs.forEach((tab) =>
    tab.addEventListener("click", () => {
      state.task = tab.dataset.task;
      taskTabs.forEach((t) => t.setAttribute("aria-selected", String(t === tab)));
      render();
    }),
  );
  const turnButtons = document.querySelectorAll("[data-turn]");
  turnButtons.forEach((btn) =>
    btn.addEventListener("click", () => {
      state.turn = btn.dataset.turn;
      turnButtons.forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
    }),
  );

  // BibTeX copy
  const copyBtn = document.getElementById("copy");
  copyBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(document.getElementById("bib").textContent);
      copyBtn.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(document.getElementById("bib"));
      const sel = window.getSelection();
      sel.removeAllRanges();
      sel.addRange(range);
      copyBtn.textContent = "Selected";
    }
    setTimeout(() => (copyBtn.textContent = "Copy"), 2000);
  });

  // Release links
  for (const [key, url] of Object.entries(RELEASE_LINKS)) {
    if (!/^https:\/\//.test(url)) continue;
    document.querySelectorAll(`[data-release="${key}"]`).forEach((a) => {
      a.href = url;
      a.classList.remove("off");
      a.removeAttribute("aria-disabled");
      a.textContent = key === "code" ? "Code" : "Dataset";
    });
  }
}
