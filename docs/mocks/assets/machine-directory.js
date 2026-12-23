// Machine directory and read-only peer interactions shared with the Magic Patterns source.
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
    view.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button) return;
      if (button.dataset.runJump) jump(find2("#run-" + button.dataset.runJump));
      else if (button.dataset.historyMode) filter(button.dataset.historyMode === "faults");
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

  // shared/mission/bindDirectory.ts
  function bindDirectory(root, actions) {
    const dialog = root.closest("[role=dialog]");
    const find2 = (selector) => dialog.querySelector(selector);
    const panels = [...root.querySelectorAll("[data-machine-detail]")];
    const rows = [...root.querySelectorAll("[data-paired-machine]")];
    const query = find2("#machine-search");
    const filter = find2("#machine-condition");
    const summary = find2("[data-machine-count]");
    const clear = find2("[data-machines-clear]");
    const list = find2("[data-directory-list]");
    const paired = find2("[data-directory-pair]");
    const back = find2("[data-directory-back]");
    const apply = find2("[data-machine-filter]");
    const close = find2("[data-directory-close]");
    const title = find2("#modal-title");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let active = root.dataset.active || "";
    let returnToList = false;
    let pending = root.dataset.phase || "";
    const matches = (q, v) => q.trim().toLowerCase().split(/\s+/).every((w) => v.toLowerCase().includes(w));
    function filterRows() {
      let total = 0;
      for (const row of rows) {
        const shown = matches(query.value, row.dataset.find || "") && (!filter.value || row.dataset.conditions?.split(" ").includes(filter.value));
        row.closest(".machine-directory__row").hidden = !shown;
        if (shown) total++;
      }
      summary.textContent = total + " of " + rows.length + " paired";
      clear.hidden = !query.value && !filter.value;
      find2("[data-no-machines]").hidden = total > 0 || !rows.length;
    }
    function show(selected, focus = true) {
      active = selected;
      root.dataset.active = selected;
      const detail = !!selected;
      const missing = detail && !panels.some((p) => p.dataset.machineDetail === selected);
      title.textContent = detail ? "Machine details" : "Manage machines";
      list.hidden = detail || !!pending;
      paired.hidden = detail || !!pending;
      back.hidden = !detail || !!pending || root.dataset.review === "true";
      apply.hidden = !detail || missing || !!pending || root.dataset.review === "true";
      close.hidden = detail && !back.hidden && !apply.hidden;
      find2("[data-machine-missing]").hidden = !missing || !!pending;
      for (const panel of panels) panel.hidden = !!pending || panel.dataset.machineDetail !== selected;
      if (!focus) return;
      if (detail && !missing) find2('[data-machine-detail="' + selected + '"] h3').focus();
      else if (selected) back.focus();
      else (query?.getClientRects().length ? query : close).focus();
    }
    const previous = () => {
      const id = active;
      returnToList = false;
      show("", false);
      const from = rows.find((row) => row.dataset.pairedMachine === id && !row.closest(".machine-directory__row").hidden);
      (from || query || close).focus();
    };
    const cancel = () => returnToList && active ? previous() : actions.close();
    dialog.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      cancel();
    }, options);
    query.addEventListener("input", filterRows, options);
    filter.addEventListener("change", filterRows, options);
    dialog.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      e.stopPropagation();
      if (b === close || b.matches(".dialog__close")) return cancel();
      if (b === paired) return actions.pair();
      if (b === back) return previous();
      if (b === apply && active) return actions.dashboard(active);
      if (b.dataset.machineRemove === active && active) return actions.remove(active);
      if (b.hasAttribute("data-directory-retry")) return actions.retry();
      if (b.dataset.claimId) return actions.inspect(Number(b.dataset.claimId));
      if (b.dataset.pairedMachine) {
        returnToList = true;
        return show(b.dataset.pairedMachine);
      }
      if (b === clear) {
        query.value = "";
        filter.value = "";
        filterRows();
        query.focus();
      }
    }, options);
    show(active, false);
    filterRows();
    return () => controller.abort();
  }
  function bindPeers(container) {
    const controller = new AbortController();
    container.addEventListener("input", (event) => {
      const field = event.target;
      if (!field.matches("[data-peer-search]")) return;
      const group = field.closest(".peer-group");
      const words = field.value.trim().toLowerCase().split(/\s+/);
      let count = 0;
      for (const peer of group.querySelectorAll("[data-peer-node]")) {
        const name = peer.querySelector("bdi")?.textContent || "";
        peer.hidden = !words.every((w) => (name + " " + peer.dataset.peerNode).toLowerCase().includes(w));
        if (!peer.hidden) count++;
      }
      group.querySelector("[data-peer-count]").textContent = count ? count + (count === 1 ? " peer" : " peers") : "No matching peers. Clear the search to show all.";
    }, { signal: controller.signal });
    return () => controller.abort();
  }

  // fleet-browser.ts
  var find = (s) => document.querySelector(s);
  var state = find('[name="mock:state"]').content;
  var screen = find('[name="mock:screen"]').content;
  var directory = find(".machine-directory");
  var go = (screen2) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen: screen2 } }));
  var first = state === "first" || state === "paired";
  var profile = { "MC-07": "machine", "MC-12": "machine/air", "MC-18": "machine/offline", "MC-24": "machine/unreachable", "MC-46": "machine/first" };
  var filters = { "MC-07": "live/machine", "MC-12": "live/filter-air", "MC-18": "live/filter-mini", "MC-24": "live/filter-pro", "MC-46": "live/paired" };
  var source = directory?.dataset.scene || "";
  bindPeers(document.body);
  if (directory) {
    const shell = find(".console__shell");
    const overlay = directory.closest(".console__dialog");
    const revealRecord = (id, template) => {
      const view = template.content.firstElementChild.cloneNode(true);
      const previous = document.activeElement;
      overlay.replaceWith(view);
      bindInspection(view.querySelector(".run-inspection"));
      const close = () => {
        view.replaceWith(overlay);
        previous?.focus();
      };
      view.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (!b) return;
        if (b.matches(".dialog__close") || b.textContent.trim() === "Close") {
          e.stopPropagation();
          close();
        } else if (b.hasAttribute("data-open-record")) {
          if (directory.dataset.review === "true") {
            e.stopPropagation();
            view.remove();
            shell.inert = false;
            shell.querySelector("main")?.focus();
          } else if (id === 35) {
            e.stopPropagation();
            go(state === "blocked" ? "board/blocked" : "board/accepted");
          } else if (b.textContent.trim() === "Follow run") {
            e.stopPropagation();
            go("live/follow-" + id);
          }
        }
      });
      view.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
          return;
        }
        if (e.key !== "Tab") return;
        const stops = [...view.querySelectorAll('button:enabled,summary,[tabindex="0"]')].filter((el) => el.getClientRects().length);
        if (e.target === stops[e.shiftKey ? 0 : stops.length - 1]) {
          e.preventDefault();
          stops[e.shiftKey ? stops.length - 1 : 0]?.focus();
        }
      });
      view.querySelector(".dialog__close").focus();
    };
    const reveal = (id, template) => {
      const next = template.content.firstElementChild.cloneNode(true);
      next.querySelector("[data-heading-slot]").replaceWith(shell.querySelector("h1").cloneNode(true));
      const toggle = shell.querySelector("[data-theme-toggle]");
      if (toggle) next.querySelector('[aria-label$=" theme"]')?.replaceWith(toggle.cloneNode(true));
      const previous = document.activeElement;
      const back = () => {
        const theme = next.querySelector("[data-theme-toggle]");
        if (theme && toggle) toggle.replaceWith(theme.cloneNode(true));
        next.replaceWith(shell);
        shell.after(overlay);
        previous?.focus();
      };
      overlay.remove();
      shell.replaceWith(next);
      next.querySelector('[aria-label="Machine filter"]').focus();
      next.addEventListener("click", (e) => {
        const b = e.target.closest("button");
        if (b && (b.closest("[data-live-node]") || ["Manage", "Machines"].includes(b.textContent.trim()))) {
          e.stopPropagation();
          back();
        }
      });
      next.querySelector('[aria-label="Machine filter"]').addEventListener("change", (e) => {
        e.stopPropagation();
        if (find("#selected-" + e.target.value)) {
          back();
          reveal(e.target.value, find("#selected-" + e.target.value));
        } else go(filters[e.target.value] || "live");
      });
    };
    bindDirectory(directory, {
      close: () => go(first ? state === "paired" || screen === "machine" ? "live/paired" : "live/empty" : directory.dataset.review === "true" ? "review" : "live"),
      pair: () => go(first ? "pair/first" : "pair"),
      remove: (id) => go("remove"),
      dashboard: (id) => {
        if (find("#selected-" + id)) return reveal(id, find("#selected-" + id));
        if (id === "MC-07") {
          const extra = {
            "renamed": "filter-renamed",
            "unknown": "filter-unknown",
            "expired": "filter-expired",
            "peer-full": "filter-capacity",
            "discovery-missing": "filter-off",
            "retained": "filter-lost",
            "claims": "filter-lost"
          }[state];
          if (extra) return go("live/" + extra);
        }
        if (id === "MC-12" && source.endsWith("same name")) return go("live/filter-duplicate");
        go(filters[id] || "live");
      },
      inspect: (id) => find("#machine-record-" + id) ? revealRecord(id, find("#machine-record-" + id)) : go(directory.dataset.review === "true" ? "result/before-finish" : id === 35 ? "board/" + (state === "blocked" ? "blocked" : "accepted") : "result/board-" + id),
      retry: () => go(screen)
    });
  }
  if (screen === "live") {
    for (const machine of document.querySelectorAll("[data-live-node]")) {
      machine.querySelector(".console__row")?.addEventListener("click", (e) => {
        e.stopPropagation();
        go(profile[machine.dataset.liveNode] || "machines");
      });
    }
    find('[aria-label="Machine filter"]')?.addEventListener("change", (e) => {
      e.stopPropagation();
      go(filters[e.target.value] || "live");
    });
  }
})();
