// Shared run inspection controls. The static examples never send a command.
"use strict";
(() => {
  // shared/mission/bindInspection.ts
  function bindInspection(view) {
    const find2 = (s) => view.querySelector(s);
    const controller = new AbortController();
    const rows = () => Array.from(view.querySelectorAll("[data-history-row]"));
    const jump = (element) => {
      element?.focus({ preventScroll: true });
      element?.scrollIntoView({ block: "start", inline: "nearest" });
    };
    const filter = (faults) => {
      const all = rows();
      for (const row of all) row.hidden = faults && row.dataset.fault !== "true";
      const n = all.filter((r) => !r.hidden).length;
      find2("[data-history-total]").textContent = faults ? n ? n + " of " + all.length + " reports · Faults" : "No faults in these reports." : all.length + " " + (n === 1 ? "report" : "reports");
      find2("[data-jump-report]").hidden = n < 5;
      for (const b of view.querySelectorAll("[data-history-mode]")) b.setAttribute("aria-pressed", String(faults === (b.dataset.historyMode === "faults")));
    };
    let tied = 0;
    const jobs = (waiting) => {
      const cards = Array.from(view.querySelectorAll("[data-job-ref]"));
      for (const card of cards) card.hidden = waiting && card.dataset.pending !== "true";
      for (const b of view.querySelectorAll("[data-jobs-mode]")) b.setAttribute("aria-pressed", String(waiting === (b.dataset.jobsMode === "waiting")));
      const n = cards.filter((c) => !c.hidden).length;
      find2("[data-jobs-shown]").textContent = waiting ? n + " of " + cards.length + " jobs · Waiting" : cards.length + " jobs shown";
    };
    view.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      if (button.dataset.runJump) jump(find2("#run-" + button.dataset.runJump));
      else if (button.hasAttribute("data-find-waits")) {
        if (find2("[data-jobs-mode]")) jobs(true);
        jump(find2("[data-pending=true]"));
      } else if (button.dataset.jobsMode) jobs(button.dataset.jobsMode === "waiting");
      else if (button.hasAttribute("data-longest")) {
        const options = view.querySelectorAll("[data-oldest=true]");
        const card = options[tied++ % options.length];
        jump(card);
        if (options.length > 1) find2("[data-jobs-shown]").textContent = card.dataset.jobRef + " · " + ((tied - 1) % options.length + 1) + " of " + options.length + " tied. Choose Longest wait again for the next job.";
      } else if (button.dataset.historyMode) filter(button.dataset.historyMode === "faults");
      else if (button.hasAttribute("data-jump-report")) {
        const visible = rows().filter((el) => !el.hidden);
        jump(visible[visible.length - 1]);
      } else if (button.hasAttribute("data-jump-selected")) {
        filter(false);
        jump(find2('[aria-current="step"]'));
      } else return;
      e.stopPropagation();
    }, { signal: controller.signal });
    filter(false);
    return () => controller.abort();
  }

  // run-browser.ts
  var find = (s) => document.querySelector(s);
  var state = find('[name="mock:state"]').content;
  var screen = find('[name="mock:screen"]').content;
  var go = (screen2) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen: screen2 } }));
  var trace = /* @__PURE__ */ new Set(["wait-gap", "requeued", "cancelled-wait", "missing-span", "no-start", "wait-finished", "empty-wait", "wait-split", "finish-cycle", "wait", "missing-queue", "missing-start", "instant", "refused", "permission", "private", "shared", "truncated", "policy", "no-answer", "failed-run", "missing-executor", "remote", "same-time", "repeat", "issues", "translated", "long-id", "scroll", "renamed", "retired"]);
  var originals = [23, 26, 27, 28, 29, 30, 31, 32, 33, 34];
  function mount(area) {
    const root = area.querySelector(".run-inspection");
    if (!root) return;
    bindInspection(root);
  }
  document.addEventListener("inspect-delivery", (e) => {
    const { source, template, current, locate } = e.detail;
    reveal(source, template, current, locate);
  });
  function reveal(source, template, current, locate) {
    const shell = find(".console__shell");
    const view = template.content.firstElementChild.cloneNode(true);
    shell.inert = true;
    shell.after(view);
    mount(view);
    const active = current || source;
    const delivery = active.dataset.eventSequence;
    const stamp = active.querySelector("time")?.textContent;
    view.querySelectorAll("[data-jump-selected],.run-history__selected").forEach((el) => el.remove());
    view.querySelectorAll("[aria-current=step]").forEach((el) => el.removeAttribute("aria-current"));
    const row = delivery ? view.querySelector('[data-history-row][data-delivery="' + delivery + '"]') : null;
    if (row) {
      row.setAttribute("aria-current", "step");
      const marker = document.createElement("strong");
      marker.className = "run-history__selected";
      marker.textContent = "Selected event";
      row.querySelector("p").after(marker);
      const jump = document.createElement("button");
      jump.className = "btn btn--sm";
      jump.dataset.jumpSelected = "";
      jump.textContent = "Locate event · " + stamp + " UTC";
      view.querySelector(".run-inspection__steps").before(jump);
    }
    function close() {
      view.remove();
      shell.inert = false;
      source.focus({ preventScroll: true });
    }
    view.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (b?.hasAttribute("data-open-record") && b.textContent.trim() === "Review telemetry") {
        const run = Number(view.querySelector("[data-record]")?.dataset.record);
        if (run >= 26 && run <= 31) {
          e.stopPropagation();
          go("review/trace-" + run);
          return;
        }
      }
      if (b && (b.matches(".dialog__close") || ["Close", "Show on timeline", "Follow run"].includes(b.textContent.trim()))) {
        e.stopPropagation();
        close();
        if (b.textContent.trim() === "Show on timeline") document.dispatchEvent(new CustomEvent("seek-selection"));
      }
    });
    view.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      const items = [...view.querySelectorAll('button:enabled,summary,[tabindex="0"]')].filter((el) => el.getClientRects().length);
      const [first, last] = [items[0], items[items.length - 1]];
      if (e.shiftKey && e.target === first || !e.shiftKey && e.target === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    });
    view.querySelector(".dialog__close").focus();
    if (locate && row) view.querySelector("[data-jump-selected]").click();
  }
  mount(document);
  document.addEventListener("selected-example", (e) => mount(e.detail));
  var watched = null;
  function watch(dialog, template, id) {
    const shell = find(".console__shell");
    const next = template.content.firstElementChild.cloneNode(true);
    next.querySelector("[data-heading-slot]").replaceWith(shell.querySelector("h1").cloneNode(true));
    const replay = template.dataset.archive === "true";
    const prior = shell.querySelector('[data-work="' + id + '"]');
    const toggle = shell.querySelector("[data-theme-toggle]");
    const original = next.querySelector("[data-theme-toggle]");
    if (toggle && original) original.replaceWith(toggle.cloneNode(true));
    dialog.closest(".console__dialog").remove();
    shell.inert = false;
    shell.replaceWith(next);
    const trigger = [...next.querySelectorAll("button")].find((b) => b.textContent.trim() === "Open timeline");
    trigger?.focus();
    watched = { id, replay, back: () => {
      const button = next.querySelector("[data-theme-toggle]");
      if (toggle && button) toggle.replaceWith(button.cloneNode(true));
      next.replaceWith(shell);
      prior?.focus({ preventScroll: true });
      watched = null;
    } };
  }
  var mode = screen === "review" ? state.split("-").pop() : "";
  document.addEventListener("click", (e) => {
    const b = e.target.closest("button:enabled");
    if (!b) return;
    const label = b.textContent.trim();
    const navigate = (to) => {
      e.stopImmediatePropagation();
      go(to);
    };
    if (watched && (label === "Board" || label === "Return to live" && watched.replay)) {
      e.stopImmediatePropagation();
      return watched.back();
    }
    const template = watched ? find("#watch-item-" + watched.id) : find("#inspect-now");
    if (template && b.closest("main") && (label === "Open timeline" || b.matches(".console__row") && /#\d+/.test(label))) {
      e.stopImmediatePropagation();
      reveal(b, template);
      return;
    }
    if (b.hasAttribute("data-history-retry")) return navigate(screen === "receipt" ? "receipt" : "result");
    if (b.hasAttribute("data-open-record")) {
      if (/^(job|flow)\b/.test(state)) return;
      const dialog = b.closest("[role=dialog]");
      const run = Number(dialog.querySelector("[data-record]")?.dataset.record);
      const retained = find("#watch-" + run);
      if (screen === "board" && retained && !watched) {
        e.stopImmediatePropagation();
        return watch(dialog, retained, run);
      }
      if (label === "Show on timeline") {
        const view = dialog.closest(".console__dialog");
        view.previousElementSibling.inert = false;
        view.remove();
        find("main .console__row[aria-pressed=true]")?.focus();
        e.stopImmediatePropagation();
        return;
      }
      if (label === "Review telemetry") {
        if (trace.has(state)) return navigate("review/inspect-" + state);
        if (run >= 26 && run <= 31) return navigate("review/trace-" + run);
      }
      if (screen === "receipt" && !["claimed", "accepted"].includes(state) || state.startsWith("board-")) {
        if (originals.includes(run)) return navigate("live/follow-" + run);
      }
      if (screen === "receipt" || screen === "result") {
        const view = dialog.closest(".console__dialog");
        view.previousElementSibling.inert = false;
        view.remove();
        find("main .console__row[aria-pressed=true]")?.focus();
        e.stopImmediatePropagation();
        return;
      }
    }
    if (screen === "live" && state.startsWith("follow-") && b.closest("main") && (label === "Open timeline" || label.includes("#" + state.slice(7)))) {
      const selected = Number(state.slice(7));
      return navigate("result/board-" + selected);
    }
    if (screen === "review" && state.startsWith("trace-") && label === "Return to live" && originals.includes(Number(mode))) return navigate("live/follow-" + mode);
  });
})();
