// Live dashboard examples. Recovery, access checks and machine reports are simulated in this tab.
"use strict";
(() => {
  // resumed-peers.html
  var resumed_peers_default = '<details class="peer-group" data-source-peer="MC-07"><summary><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network icon" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg><span>Tutti peers · 4</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary><div class="peer-group__content"><p>Reported by <bdi>Studio</bdi> · <span class="mono">MC-07</span></p><p>Tutti chooses execution. These nodes have no board permissions.</p><div data-peer-list="true" role="list" aria-label="Tutti peers reported by Studio · MC-07"><div role="listitem" class="peer-group__row" data-peer-node="00000000-0000-4000-8000-000000000001"><div><bdi class="mono">Orchard</bdi><strong>Online</strong></div><span class="mono peer-group__id">00000000-0000-4000-8000-000000000001</span><div><span>2 of 4 slots free</span><span>CPU 27%</span></div></div><div role="listitem" class="peer-group__row" data-peer-node="00000000-0000-4000-8000-000000000002"><div><bdi class="mono">East lab</bdi><strong>Paused</strong></div><span class="mono peer-group__id">00000000-0000-4000-8000-000000000002</span><div><span>Not accepting jobs</span><span>CPU 0%</span></div></div><div role="listitem" class="peer-group__row" data-peer-node="00000000-0000-4000-8000-000000000003"><div><bdi class="mono">Workshop</bdi><strong>Online</strong></div><span class="mono peer-group__id">00000000-0000-4000-8000-000000000003</span><div><span>0 of 2 slots free</span><span>CPU 88%</span></div></div><div role="listitem" class="peer-group__row" data-peer-node="00000000-0000-4000-8000-000000000004"><div><bdi class="mono">North desk</bdi><strong>Contact uncertain</strong></div><span class="mono peer-group__id">00000000-0000-4000-8000-000000000004</span><div><span>Capacity unavailable</span></div></div></div></div></details>\n<details class="peer-group" data-source-peer="MC-12"><summary><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network icon" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg><span>Tutti peers · 2</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary><div class="peer-group__content"><p>Reported by <bdi>Air</bdi> · <span class="mono">MC-12</span></p><p>Tutti chooses execution. These nodes have no board permissions.</p><div data-peer-list="true" role="list" aria-label="Tutti peers reported by Air · MC-12"><div role="listitem" class="peer-group__row" data-peer-node="00000000-0000-4000-8000-000000000001"><div><bdi class="mono">Orchard</bdi><strong>Online</strong></div><span class="mono peer-group__id">00000000-0000-4000-8000-000000000001</span><div><span>1 of 4 slots free</span><span>CPU 40%</span></div></div><div role="listitem" class="peer-group__row" data-peer-node="00000000-0000-4000-8000-000000000006"><div><bdi class="mono">Side room</bdi><strong>Unreachable</strong></div><span class="mono peer-group__id">00000000-0000-4000-8000-000000000006</span><div><span>Capacity unavailable</span></div></div></div></div></details>\n<details class="peer-group" data-source-peer="MC-18"><summary><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network icon" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg><span>Tutti peers · Unknown</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary><div class="peer-group__content"><p>Reported by <bdi>Mini</bdi> · <span class="mono">MC-18</span></p><div data-peer-list="true" role="list" aria-label="Tutti peers reported by Mini · MC-18"><p role="listitem">Check-in expired. Peer capacity is no longer current.</p></div></div></details>\n<details class="peer-group" data-source-peer="MC-24"><summary><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network icon" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg><span>Tutti peers · Unknown</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary><div class="peer-group__content"><p>Reported by <bdi>Pro</bdi> · <span class="mono">MC-24</span></p><div data-peer-list="true" role="list" aria-label="Tutti peers reported by Pro · MC-24"><p role="listitem">No peer data reported. Discovery may be off or the read may have failed. Commands use the connector independently.</p></div></div></details>';

  // shared/mission/feedViews.ts
  function initialPhase(scene) {
    return {
      "Live · interrupted run view": "paused",
      "Live · interrupted machine view": "paused",
      "Live · connection lost": "offline",
      "Live · local connection lost": "offline",
      "Board · last known snapshot": "offline",
      "Live · interrupted retry": "paused",
      "Live · expired position": "expired",
      "Live · access lost on retry": "paused",
      "Live · sign in on retry": "paused",
      "Live · checking authorization": "authorizing",
      "Live · checking permissions": "targets",
      "Live · requesting first snapshot": "opening",
      "Live · no snapshot available": "unavailable",
      "Live · replacing snapshot": "snapshot",
      "Live · updates caught up": "resumed",
      "Live · new snapshot ready": "replaced",
      "Live · subscribing": "subscribing",
      "Live · duplicate delivery ignored": "duplicate",
      "Live · missing update": "gap",
      "Live · subscription failed": "subscription-error",
      "Live · capabilities unavailable": "target-error",
      "Live · permissions changed": "permissions",
      "Live · starting again": "fresh",
      "Live · replacement failed": "fresh-error",
      "Live · stream not ready": "stream",
      "Live · trusted local access": "paused",
      "Live · filtered recovery": "resumed",
      "Live · owner check failed": "locked",
      "Live · working connection": "resumed",
      "Live · unconfirmed request": "receipt",
      "Connection · verifying targets": "targets",
      "Connection · available": "resumed",
      "Connection · waiting": "paused",
      "Connection · refresh failed": "failed",
      "Connection · interrupted": "offline",
      "Connection · replace snapshot": "expired",
      "Reconnecting": "paused"
    }[scene] || "connected";
  }
  var noSnapshot = (phase) => ["opening", "unavailable"].includes(phase);
  var usable = (phase) => ["resumed", "replaced", "duplicate", "permissions", "connected"].includes(phase);

  // shared/mission/feedFacts.ts
  var stages = {
    connected: ["Connected", "", ""],
    paused: ["Reconnecting", "Commands paused", "Showing the last update. Retry to check access and machine permissions.", "Retry connection"],
    offline: ["Offline", "Last known activity", "Commands paused. Reconnect before sending work or changing machines.", "Retry connection"],
    failed: ["Refresh failed", "Could not resume updates", "The last snapshot is still here. Commands remain paused.", "Retry connection"],
    authorizing: ["Reconnecting", "Checking board access…", "Commands stay paused until this board and its targets are verified."],
    subscribing: ["Reconnecting", "Resuming after update 42…", "Checking for missed updates before enabling work."],
    stream: ["Connecting", "Waiting for live delivery…", "The snapshot is available. Commands stay paused until newer changes arrive."],
    targets: ["Refreshing", "Checking machine permissions…", "Updates are caught up. Commands stay paused until targets are verified."],
    opening: ["Connecting", "Requesting the first snapshot…", "Waiting for a verified update before showing any work."],
    unavailable: ["Unavailable", "The dashboard did not open", "No confirmed snapshot is available. Commands are paused.", "Retry opening"],
    locked: ["Access unverified", "Could not check this session", "Commands remain paused. Retry the owner check before continuing.", "Retry connection"],
    expired: ["Reconnecting", "A fresh snapshot is needed", "The last update is too old to resume. Refresh this board before sending work.", "Refresh snapshot"],
    gap: ["Updates paused", "An update is missing", "Later updates are on hold. Resume from the last complete update.", "Resume updates"],
    snapshot: ["Refreshing", "Replacing the last snapshot…", "The saved position expired. Current work will be read again without replaying commands."],
    fresh: ["Refreshing", "Checking the replacement…", "Waiting for updates after the new snapshot before refreshing targets."],
    "fresh-error": ["Refresh failed", "Replacement snapshot unavailable", "The earlier view is still visible. Commands remain paused.", "Refresh snapshot"],
    "subscription-error": ["Refresh failed", "Live updates could not restart", "Access was verified. Resume delivery before sending work.", "Retry connection"],
    "target-error": ["Refresh failed", "Machine check failed", "Delivery resumed, but target permissions are unknown. Commands remain paused.", "Check machines again"],
    resumed: ["Connected", "Live updates resumed", "Machine permissions refreshed. No work was resubmitted."],
    replaced: ["Connected", "Fresh snapshot loaded", "Showing one copy of each record. Machine permissions refreshed."],
    duplicate: ["Connected", "Already up to date", "The repeated update added no events or jobs."],
    permissions: ["Connected", "Studio stopped accepting prompts", "Its earlier claims remain recorded. Check permissions before choosing a new target."],
    receipt: ["Reconnecting", "Receipt unconfirmed", "An earlier request may have reached the board. Reconnect and check its original receipt before retrying.", "Retry connection"],
    reconciled: ["Connected", "Request still unconfirmed", "Review the original submission before sending anything else."]
  };
  function feedFacts(phase, initial, attempts) {
    const [name, title, body, action] = stages[phase] || stages.connected;
    const active = usable(phase) || phase === "reconciled";
    const waiting = !active && !action;
    const first = noSnapshot(initial) && !active;
    const previous = phase === "replaced" || ["fresh", "snapshot", "fresh-error", "expired"].includes(phase) || initial === "expired" || initial === "fresh-error";
    const current = active && phase !== "connected" && phase !== "duplicate";
    const position = first ? "None yet" : phase === "stream" ? "40" : current ? previous ? "87" : "44" : "42";
    const stamp = first ? "No update yet" : current ? "10:15:20 UTC" : "10:15:00 UTC";
    const tone = active ? "success" : waiting ? "progress" : name === "Refresh failed" || ["locked", "unavailable"].includes(phase) ? "danger" : "warning";
    const delivery = first ? "Waiting for the first complete snapshot." : phase === "stream" ? "Snapshot 40 received. Updates 41 and 42 are waiting for the subscription." : previous ? current ? "New snapshot 85 replaced the earlier view. Updates 86 and 87 applied once." : "Position 42 expired. A replacement will supersede these records." : phase === "duplicate" ? "Update 42 was already applied. The next expected update is 43." : phase === "gap" ? "Update 44 arrived before 43. Only complete batches are displayed." : current ? "Updates 43 and 44 applied once after the last confirmed position." : phase === "targets" || phase === "target-error" ? "Delivery caught up. Last fully verified view remains at 42." : active ? "Snapshot 40 followed by updates 41 and 42, each applied once." : "The last complete update was 42. Resume starts with the next change.";
    const readiness = active ? "Checked · Review individual machine permissions before assigning work." : phase === "target-error" ? "Unavailable · Retry the machine check." : first ? "No target verified yet." : "Previous permissions only · Commands paused.";
    return { name, title, body, action, active, waiting, first, position, stamp, tone, delivery, readiness, attempts };
  }

  // shared/mission/bindFeed.ts
  function bindFeed(shell2, actions) {
    const find2 = (s) => shell2.querySelector(s);
    const root = find2("[data-feed-case]");
    const opener = find2("[data-feed-summary]");
    if (!root || !opener) return;
    const events = new AbortController();
    const options = { signal: events.signal };
    const scene = root.dataset.feedCase || "";
    const initial = initialPhase(scene);
    const details = find2("[data-feed-details]");
    const back = find2("[data-feed-back]");
    const status = find2("[data-feed-status]");
    function scope() {
      const machine = shell2.querySelector('[aria-label="Machine filter"]');
      const trailing = shell2.querySelector('[aria-label="Trailing range"]');
      const id = shell2.querySelector('[aria-label^="Clear run filter"]')?.textContent;
      const filter = machine?.selectedOptions[0]?.textContent || "";
      find2("[data-feed-scope]").textContent = [filter, id, trailing?.selectedOptions[0]?.textContent].filter(Boolean).join(" · ");
    }
    const observer = new IntersectionObserver((entries) => {
      const entry = entries[0];
      back.hidden = entry.isIntersecting || entry.boundingClientRect.top >= 0 || !!shell2.closest("[inert]");
      if (!back.hidden) scope();
    });
    observer.observe(opener);
    const controls = find2(".console__filters");
    const selection = new MutationObserver(scope);
    selection.observe(controls, { childList: true, subtree: true });
    shell2.addEventListener("change", scope, options);
    const message = find2(".live-feed__message");
    const retry = find2("[data-feed-retry]");
    const dismiss = find2("[data-feed-dismiss]");
    const prompt = find2("[data-feed-original]");
    const inspect = find2("[data-feed-permissions]");
    let phase = root.dataset.initial || initial;
    let attempts = 0;
    let timer = 0;
    let active = false;
    let expanded = scene === "Live · delivery details" || scene === "Live · missing update" || scene === "Live · duplicate delivery ignored" || scene === "Live · filtered recovery";
    let dismissed = false;
    const show = (opened, move = false) => {
      expanded = opened;
      details.hidden = !expanded;
      opener.setAttribute("aria-expanded", String(expanded));
      if (move) (expanded ? details : opener).focus({ preventScroll: true });
      if (expanded && move) details.scrollIntoView({ block: "nearest" });
    };
    function repaint() {
      const data = feedFacts(phase, initial, attempts);
      status.dataset.phase = phase;
      back.dataset.tone = opener.dataset.tone = status.dataset.tone = data.tone;
      find2("[data-feed-connection]").textContent = data.name;
      const showSummaryTime = !data.active && !data.first;
      const clock = find2("[data-feed-clock]");
      clock.textContent = data.stamp;
      clock.hidden = !showSummaryTime;
      shell2.dataset.liveFeed = data.active ? "ready" : "paused";
      status.hidden = !data.title || dismissed;
      find2("[data-feed-name]").textContent = data.name;
      const summaryTime = find2("[data-feed-utc]");
      summaryTime.textContent = data.stamp;
      summaryTime.hidden = !showSummaryTime;
      find2("[data-feed-title]").textContent = data.title;
      find2("[data-feed-body]").textContent = data.body;
      find2("[data-feed-full-time]").textContent = (data.first ? "" : "22 Dec 2026 · ") + data.stamp;
      find2("[data-feed-sequence]").textContent = data.position;
      find2("[data-feed-readiness]").textContent = data.readiness;
      find2("[data-feed-delivery]").textContent = data.delivery;
      retry.hidden = !data.action;
      retry.textContent = data.action || "Retry connection";
      dismiss.hidden = !data.active;
      prompt.hidden = phase !== "reconciled";
      inspect.hidden = phase !== "permissions";
      message.setAttribute("role", data.tone === "danger" ? "alert" : "status");
      message.setAttribute("aria-busy", String(data.waiting));
      opener.title = "Live connection details";
      show(expanded);
      const targets = shell2.querySelectorAll(
        '[data-choose-board],.topbar__new-job,.topbar__clients[title="Machines"],.console__filters > button,.console__filters > select,.console__filters [aria-label="Edit layout"],.console__head .btn,.console__row,[data-work],[data-create-issue],.console__filters .segmented button,.console__head .segmented button,[id^="focus-"]'
      );
      for (const el of targets) {
        const name = el.textContent?.trim() || "";
        if (el.closest('[aria-label="View"]') && ["Board", "Live"].includes(name) && !data.first && !data.waiting && !el.hasAttribute("data-feed-blocked")) continue;
        if (!data.active) {
          el.disabled = true;
          el.dataset.feedBlocked = "";
          el.setAttribute("aria-describedby", "feed-description");
        } else if (el.hasAttribute("data-feed-blocked")) {
          el.disabled = false;
          delete el.dataset.feedBlocked;
          el.removeAttribute("aria-describedby");
        }
      }
      for (const el of shell2.querySelectorAll("[data-count-quality]")) {
        if (!el.dataset.quality) el.dataset.quality = el.textContent || "";
        el.textContent = data.active ? el.dataset.quality : "Last known";
      }
      for (const el of shell2.querySelectorAll("[data-feed-age]")) {
        if (!el.dataset.observed) el.dataset.observed = el.textContent || "";
        el.textContent = data.active ? el.dataset.observed : el.dataset.feedAge || el.dataset.observed;
      }
      for (const el of shell2.querySelectorAll("[data-feed-health]")) {
        if (!el.dataset.reading) el.dataset.reading = el.textContent || "";
        el.textContent = (data.active ? "" : "Last known · ") + el.dataset.reading;
      }
      actions.phase(phase, data.active);
    }
    function step(to) {
      phase = to;
      repaint();
    }
    function run() {
      if (active || retry.hidden) return;
      active = true;
      attempts++;
      const prior = phase;
      const replace = ["expired", "fresh-error", "unavailable"].includes(prior);
      const path = prior === "target-error" ? ["targets"] : ["authorizing", ...replace ? ["snapshot", "fresh"] : ["subscribing"], "targets"];
      const outcome = scene === "Live · interrupted retry" && attempts === 1 ? "failed" : initial === "receipt" ? "reconciled" : replace ? "replaced" : "resumed";
      path.push(outcome);
      const advance = () => {
        const next = path.shift();
        if (next !== "authorizing" && scene === "Live · access lost on retry") return actions.exit("Access denied");
        if (next !== "authorizing" && scene === "Live · sign in on retry") return actions.exit("Session expired");
        const watching = retry === document.activeElement || message === document.activeElement;
        step(next);
        if (watching) (path.length ? message : !retry.hidden ? retry : !prompt.hidden ? prompt : dismiss).focus({ preventScroll: true });
        if (path.length) timer = window.setTimeout(advance, 340);
        else active = false;
      };
      advance();
    }
    message.id = "feed-description";
    opener.addEventListener("click", (e) => {
      e.stopPropagation();
      show(!expanded, true);
    }, options);
    root.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      e.stopPropagation();
      if (b === back) {
        find2(".console__header").scrollIntoView({ block: "start" });
        opener.focus({ preventScroll: true });
        return;
      }
      if (b === retry) return run();
      if (b === prompt) return actions.request();
      if (b === inspect) return actions.inspect();
      if (b === dismiss) {
        dismissed = true;
        status.hidden = true;
        opener.focus();
        return;
      }
      if (b.hasAttribute("data-feed-close")) show(false, true);
    }, options);
    shell2.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && expanded) {
        e.preventDefault();
        e.stopPropagation();
        show(false, true);
      }
    }, options);
    repaint();
    return () => {
      selection.disconnect();
      observer.disconnect();
      events.abort();
      window.clearTimeout(timer);
    };
  }

  // shared/mission/bindNotes.ts
  function bindNotes(root, actions) {
    const events = new AbortController();
    root.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      const row = target?.closest("[data-owner-note]");
      if (!target || !row) return;
      e.stopPropagation();
      if (target.dataset.noteAction === "request") return actions.request();
      if (target.dataset.noteAction === "find") return actions.find(Number(row.dataset.ownerNote));
      if (target.hasAttribute("data-note-dismiss")) {
        const candidates = Array.from(root.querySelectorAll("[data-owner-note]:not([hidden])"));
        const index = candidates.indexOf(row);
        const next = candidates[index + 1] || candidates[index - 1];
        row.hidden = true;
        if (next) next.querySelector("[data-note-action]")?.focus();
        else {
          root.hidden = true;
          document.getElementById("work-search")?.focus();
        }
      }
    }, { signal: events.signal });
    return () => events.abort();
  }

  // feed-browser.ts
  var find = (s) => document.querySelector(s);
  var shell = find(".console__shell");
  var feed = find("[data-feed-case]");
  var notes = find("[data-owner-notes]");
  var go = (screen) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen } }));
  var request = () => go("job/lost-response");
  if (feed && shell) {
    const origin = new URLSearchParams(location.search).get("previous") || "";
    const source = feed.dataset.feedCase === "Board · last known snapshot" && /^(live|connection)\/[a-z-]+$/.test(origin) ? origin : "";
    const previous = {
      "live/resume-denied": "Live · access lost on retry",
      "live/resume-expired": "Live · sign in on retry",
      "live/fail-once": "Live · interrupted retry",
      "live/paused-run": "Live · interrupted run view",
      "live/paused-machine": "Live · interrupted machine view",
      "live/lost-receipt": "Live · unconfirmed request",
      "live/expired-cursor": "Live · expired position",
      "live/reconnecting": "Reconnecting",
      "live/behind": "Live · missing update",
      "live/target-error": "Live · capabilities unavailable",
      "live/repeat-snapshot": "Live · replacement failed",
      "live/locked": "Live · owner check failed",
      "live/resume-error": "Live · subscription failed",
      "live/local-offline": "Live · local connection lost",
      "live/local-retry": "Live · trusted local access",
      "connection/warning": "Connection · waiting",
      "connection/danger": "Connection · refresh failed",
      "connection/with-action": "Connection · replace snapshot"
    }[source];
    if (previous) {
      feed.dataset.feedCase = previous;
      feed.dataset.initial = initialPhase(previous);
      if (source === "live/paused-run" || source === "live/paused-machine") {
        const field = find('[aria-label="Machine filter"]');
        field.value = "MC-07";
        field.dispatchEvent(new Event("change", { bubbles: true }));
      }
    }
    const initial = initialPhase(feed.dataset.feedCase);
    if (new URLSearchParams(location.search).get("local") === "1") {
      const label = find("[data-feed-details] dd");
      if (label?.lastChild) label.lastChild.textContent = "Trusted local access";
    }
    bindFeed(shell, {
      phase: (phase, ready) => {
        if (noSnapshot(initial) && ready) go("live/replaced");
        if (ready && !usable(initial)) {
          const after = document.createElement("template");
          after.innerHTML = resumed_peers_default;
          for (const group of shell.querySelectorAll("main [data-source-peer]")) {
            const current = after.content.querySelector('[data-source-peer="' + group.dataset.sourcePeer + '"]');
            if (!current) continue;
            current.open = group.open;
            group.replaceWith(current);
          }
        }
      },
      exit: (kind) => go(kind === "Session expired" ? "login/expired" : "login/forbidden"),
      request,
      inspect: () => go("machine/workflow-only")
    });
    shell.addEventListener("click", (e) => {
      if (shell.dataset.liveFeed !== "paused") return;
      const b = e.target.closest("button");
      if (!b || !b.closest("[aria-label=View]")) return;
      e.stopPropagation();
      if (b.getAttribute("aria-pressed") === "true") return;
      go(b.textContent.trim() === "Board" ? "board/paused" : source || "live/offline");
    });
  }
  if (notes) bindNotes(notes, { request, find: (id) => {
    find("[data-clear-work]")?.click();
    const target = find(id ? '[data-work="' + id + '"]' : "#work-search");
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: "center" });
  } });
})();
