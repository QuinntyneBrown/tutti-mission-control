// Local anonymous factory reports and dated inspection. No network reads or command dispatch.
"use strict";
(() => {
  // shared/mission/factoryData.ts
  var outcomes = ["Succeeded", "Failed", "Cancelled", "Running", "Queued", "Blocked"];
  var glyphs = ["✓", "×", "−", "▶", "…", "!"];
  var sources = [
    { id: "MC-07", name: "Studio", age: 3, counts: [112, 9, 3, 2, 1, 1] },
    { id: "MC-12", name: "Air", age: 8, counts: [79, 3, 2, 1, 1, 0] }
  ];
  var clockAt = (s) => new Date(Date.UTC(2026, 11, 22, 10, 0, s)).toISOString().slice(11, 19);
  var elapsed = (seconds) => seconds < 60 ? seconds + "s" : Math.floor(seconds / 60) + "m " + seconds % 60 + "s";
  var factoryMode = (scene) => scene.startsWith("Factory · ") ? scene.slice("Factory · ".length) : "";
  function measurements(mode, id, revision, age) {
    const air = id === "MC-12";
    const all = mode === "at capacity";
    const empty = mode === "no history";
    const source = sources[air ? 1 : 0];
    const delays = mode === "ten pending starts";
    const full = !air && [
      "full history",
      "five recent failures",
      "failure within type",
      "longest failed job",
      "first failure",
      "latest failure",
      "larger marks",
      "holding a report",
      "new report available",
      "matching public fields",
      "inspected position",
      "new job approaching",
      "latest sample",
      "sixty seconds",
      "holding at the deadline",
      "access ends on refresh",
      "connection lost during inspection",
      "late response"
    ].includes(mode);
    const size = empty || mode === "counters without a sample" ? 0 : mode === "one recent job" ? 1 : air ? 20 : full ? 100 : 40;
    const counts = empty ? outcomes.map(() => 0) : size === 1 ? [1, 0, 0, 0, 0, 0] : all ? [108, 8, 3, 6, 2, 1] : delays ? [112, 9, 3, 2, 7, 3] : [...source.counts];
    if (revision && size > 1) {
      counts[4] += 1;
      counts[0] += revision - 1;
    }
    const pending = counts.slice(3).flatMap((n, i) => Array(n).fill(i + 3));
    const total = size - pending.length;
    const when = 900 - age + revision * (full ? 12 : 21);
    const jobs = Array.from({ length: size }, (_, i) => {
      const absolute = i + revision;
      const base = mode === "matching public fields" && absolute === 49 ? 48 : absolute;
      const failed = full ? [4, 23, 47, 72, 90] : air ? [4] : [4, 15];
      const cancelled = full ? [7, 26, 63] : [7, 26];
      const state = i >= total ? pending[i - total] : failed.includes(base) ? 1 : cancelled.includes(base) ? 2 : 0;
      const span = full ? 12 : 21;
      const at = when - 10 - (size - i - 1) * span + (base - absolute) * span;
      const wait = mode === "delay before execution" && base === 3 ? 128 : 3;
      const start = state >= 4 || state === 2 && base === 7 ? null : at + wait;
      const seconds = Math.max(1, Math.min(when - 1 - (start ?? at), base === 90 ? 45 : 6 + base * 11 % 85));
      const end = state === 2 && start === null ? at + 1 : start !== null && state < 3 ? start + seconds : null;
      const kind = base === 90 ? "Review" : base === 91 ? "Test" : ["Build", "Test", "Package", "Check", "Test"][base % 5];
      return {
        i,
        kind,
        status: outcomes[state],
        glyph: glyphs[state],
        at,
        created: clockAt(at),
        start,
        end,
        seconds: end === null || start === null ? -1 : end - start,
        duration: start === null ? "Not started" : end === null ? "In progress" : elapsed(end - start)
      };
    });
    return { source, counts, jobs, when };
  }

  // shared/mission/countDrawing.ts
  function part(tag, cls, label = "") {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (label) el.textContent = label;
    return el;
  }

  // shared/mission/factoryLedger.ts
  function factoryLedger(root2, counts, paused) {
    const get = (key) => root2.querySelector("[data-" + key + "]");
    const total = counts.reduce((a, b) => a + b, 0), finished = counts[0] + counts[1] + counts[2];
    const summary = get("factory-summary"), results = get("outcome-counts");
    const values = [total, finished, ...counts.slice(3), counts[1]];
    const labels = ["Total jobs", "Finished", "Running", "Queued", "Blocked", "Failed"];
    summary.replaceChildren(...labels.map((label, i) => {
      const cell = part("div", "");
      const value = part("dd", "mono", String(values[i]));
      if (!i) value.dataset.testid = "ledger-total";
      if (i > 1) value.dataset.status = label;
      cell.append(part("dt", "", label), value);
      return cell;
    }));
    summary.setAttribute("aria-label", paused ? "Last known ledger" : "Factory ledger totals");
    get("finished").textContent = String(finished);
    results.replaceChildren(...outcomes.slice(0, 3).map((name, i) => {
      const arc = get('arc="' + name + '"');
      arc.setAttribute("stroke-dasharray", (finished ? counts[i] * 100 / finished : 0) + " 100");
      arc.setAttribute("stroke-dashoffset", String(finished ? -counts.slice(0, i).reduce((a, b) => a + b, 0) * 100 / finished : 0));
      const entry = part("div", ""), label = part("dt", ""), key = part("i", "");
      key.dataset.status = name;
      label.append(key, name);
      entry.append(label, part("dd", "mono", String(counts[i])));
      return entry;
    }));
    get("ledger-outcome").textContent = finished ? counts[1] + " of " + finished + " finished jobs failed. " + (100 * counts[0] / finished).toFixed(1) + "% succeeded." : "No finished jobs yet.";
  }

  // shared/mission/factoryCapacity.ts
  function factoryCapacity(root2, mode, name, id, when, up) {
    const get = (s) => root2.querySelector(s);
    const capacity = get("[data-capacity]"), list = get("[data-computers]"), hint = get("[data-capacity-note]");
    const empty = ["discovery disabled", "discovery failed"].includes(mode);
    const missing = mode === "missing readings";
    const all = mode === "at capacity";
    const paused = mode === "all computers paused";
    const unreachable = mode === "local service unreachable";
    const uncertain = mode === "Tutti check unknown";
    const alt = id === "MC-12";
    const peerFree = all || mode === "zero peer openings" ? 0 : mode === "free slots not reported" ? null : alt ? 0 : 1;
    const nodes = [
      { name, id, local: true, paused, slots: 2, free: null, cpu: missing ? null : all ? 98 : alt ? 21 : 13, online: true, age: 0 },
      { name: "Loft", id: "N-03", local: false, paused, slots: 1, free: peerFree, cpu: missing ? 0 : all ? 94 : alt ? 37 : 72, online: true, age: 2 },
      { name: "Desk", id: "N-05", local: false, paused: true, slots: 2, free: 2, cpu: 0, online: true, age: 5 },
      { name: "Spare", id: "N-08", local: false, paused: false, slots: 0, free: null, cpu: null, online: false, age: 84 }
    ].slice(0, !up ? 0 : empty ? 1 : missing ? 4 : 3);
    const available = nodes.filter((n) => n.online && !n.paused && (!n.local || !unreachable && !uncertain));
    const sum = (items) => items.reduce((count, n) => count + n.slots, 0);
    const known = available.filter((n) => n.free !== null);
    const openings = known.reduce((count, n) => count + (n.free || 0), 0);
    capacity.replaceChildren();
    const previous = new Map(Array.from(list.querySelectorAll("[data-computer]")).map((row) => [row.dataset.computer, row]));
    if (list.dataset.by !== id) previous.clear();
    list.dataset.by = id;
    const reports = [];
    const unit = (key, n, title) => {
      const slot = part("div", "");
      const value = part("dd", "mono", n);
      value.dataset.slots = key;
      slot.append(part("dt", "", title), value);
      return slot;
    };
    if (up && !empty) {
      const knownFree = !available.length ? "0" : known.length ? String(openings) : "—";
      const strip = part("dl", "factory-review__counts");
      strip.append(unit("configured", String(sum(nodes)), "Configured"), unit("accepting", String(sum(available)), "Accepting"), unit("free", knownFree, "Reported free"));
      const reason = !available.length ? "No computers are accepting work." : known.length === available.length ? "Only accepting computers contribute openings." : !known.length ? "Total free is unknown. No accepting computer reported free slots." : "Total free is unknown. " + (openings === 1 ? "One opening reported" : "No openings reported") + " by an accepting peer. " + name + " did not report free slots.";
      const online = nodes.filter((n) => n.online).length;
      capacity.append(strip, part("p", "activity__hint", online + " online · " + available.length + " accepting work. " + reason));
    }
    for (const n of nodes) {
      const row = previous.get(n.id) || part("div", "activity__computer");
      row.dataset.computer = n.id;
      const primary = part("div", "factory-review__machine");
      const identity = part("div", "factory-review__identity");
      identity.append(part("strong", "", n.name), part("span", "activity__id", (n.local ? "Source" : "Peer") + " · " + n.id));
      const off = n.local && (unreachable || uncertain);
      const availability = n.paused ? "Paused · " + n.slots + " slots · " + (n.free === null ? "free unreported" : n.free + " free") + ", excluded" : !n.online ? "Offline · capacity unavailable" : off ? "Acceptance unconfirmed · " + n.slots + " slots" : "Accepting · " + n.slots + (n.slots === 1 ? " slot" : " slots") + " · " + (n.free === null ? "free unreported" : n.free + " free");
      primary.append(identity, part("small", "", availability));
      const status = n.local ? uncertain ? "Tutti check unknown" : unreachable ? "Tutti unreachable" : "Tutti reachable" : "Last contact";
      primary.append(part("small", "", status + " · " + clockAt(when - n.age) + " UTC"));
      const load = part("div", "factory-review__load");
      if (n.cpu === null) load.append(part("span", "activity__unknown", "Unknown"));
      else {
        const meter = part("meter", "");
        meter.min = 0;
        meter.max = 100;
        meter.value = n.cpu;
        meter.setAttribute("aria-label", n.name + " CPU usage");
        meter.textContent = n.cpu + "%";
        load.append(meter, part("span", "mono", n.cpu + "%"));
      }
      row.replaceChildren(primary, load);
      reports.push(row);
    }
    list.replaceChildren(...reports);
    hint.textContent = !up ? "Capacity and CPU readings are unavailable until the connection is verified." : mode === "discovery failed" ? "Peer discovery failed. Previous openings were cleared. Normal job processing continues." : mode === "discovery disabled" ? "Peer discovery is off on this connector. Only the source is shown." : mode === "two views of one peer" ? "Loft also appears under another source. Only this report contributes to these counts." : "Only this source and its peers are shown. Free slots on paused computers are excluded. CPU measures load.";
    get("[data-retry-discovery]").hidden = mode !== "discovery failed" || !up;
    get("[data-computer-title]").textContent = up && !empty ? "Capacity and CPU" : "Computers";
  }

  // shared/mission/factoryProblems.ts
  var factoryProblems = {
    "expired": ["Report expired", "This connector last checked in more than 60 seconds ago. Its jobs, CPU and capacity have been cleared."],
    "first source expired": ["Report expired", "The selected source passed 60 seconds. Its held sample and capacity are no longer available. Choose another source or retry."],
    "unavailable": ["Waiting for a check-in", "No connector has sent a current factory report. Check connectivity in Live."],
    "failed read": ["Factory could not update", "The activity read failed. Other board work can continue. Try the same source again."],
    "sharing off": ["Activity sharing is off", "Enable activity sharing on the home connector to see its ledger here. Board runs are still available in Live."]
  };

  // shared/mission/factoryRows.ts
  function drawJobs(area, body, legend, jobs) {
    const table = part("table", "");
    const caption = part("caption", "sr-only", "Anonymous recent jobs · 22 Dec 2026 · UTC");
    const head = table.createTHead().insertRow();
    for (const label of ["Type", "Status", "Created · UTC", "Duration"]) {
      const cell = part("th", "", label);
      cell.scope = "col";
      head.append(cell);
    }
    table.prepend(caption);
    const rows = table.createTBody();
    const marks = jobs.map((j) => {
      const mark = part("button", "", j.glyph);
      mark.dataset.job = String(j.i);
      mark.dataset.status = j.status;
      mark.tabIndex = -1;
      mark.setAttribute("aria-label", j.kind + ", " + j.status + ", " + j.created + " UTC, " + j.duration + ", position " + (j.i + 1) + " of " + jobs.length);
      const row = rows.insertRow();
      row.dataset.row = String(j.i);
      row.dataset.seconds = String(j.seconds);
      row.tabIndex = -1;
      const label = part("th", "");
      label.scope = "row";
      const open = part("button", "factory-review__drill", j.kind);
      open.dataset.drill = String(j.i);
      open.setAttribute("aria-label", "Inspect " + j.kind + " at " + j.created + " UTC, position " + (j.i + 1));
      label.append(open);
      row.append(label);
      const status = row.insertCell();
      status.textContent = j.status;
      status.dataset.status = j.status;
      row.insertCell().append(part("time", "mono", j.created));
      row.insertCell().textContent = j.duration;
      return mark;
    });
    area.replaceChildren(...marks);
    body.replaceChildren(...jobs.length ? [table] : []);
    legend.replaceChildren();
    for (const [i, outcome] of outcomes.entries()) {
      const count = jobs.filter((j) => j.status === outcome).length;
      if (!count) continue;
      const chosen = part("button", "btn btn--sm btn--ghost");
      chosen.dataset.outcome = outcome;
      const glyph = part("span", "", glyphs[i]);
      glyph.setAttribute("aria-hidden", "true");
      glyph.dataset.status = outcome;
      chosen.append(glyph, outcome, part("span", "mono", String(count)));
      legend.append(chosen);
    }
    const entries = Array.from(rows.rows);
    const showDelay = (delay) => {
      head.cells[3].textContent = delay ? "Start delay" : "Duration";
      jobs.forEach((j, i) => {
        const value = delay ? j.start === null ? "Unknown" : elapsed(j.start - j.at) : j.duration;
        if (entries[i].cells[3].textContent !== value) entries[i].cells[3].textContent = value;
      });
    };
    return { table, marks, rows, entries, showDelay };
  }
  function describeJob(area, job, count, held, gap) {
    const at = part("time", "mono", job.created + " UTC");
    const status = part("span", "", job.status);
    status.dataset.status = job.status;
    const position = part("span", "activity__hint", (held ? "Held · " : "") + (job.i + 1) + " of " + count);
    const started = job.start === null ? "No recorded start" : "Started " + clockAt(job.start) + " UTC";
    const finished = job.end === null ? job.status === "Running" ? gap ? "Outcome unknown" : "In progress" : "No finish" : (job.status === "Cancelled" ? "Cancelled " : "Finished ") + clockAt(job.end) + " UTC";
    const delay = job.start === null ? "Start delay unknown" : "Start delay " + elapsed(job.start - job.at);
    const duration = job.start === null ? "Not started" : job.end === null ? "Duration unknown" : "Ran " + job.duration;
    const times = part("div", "factory-review__times", started + " · " + finished + " · " + delay + " · " + duration);
    area.replaceChildren(position, part("strong", "", job.kind), status, at, times);
  }

  // shared/mission/bindFactory.ts
  function bindFactory(root2, actions) {
    const controller = new AbortController(), opts = { signal: controller.signal };
    const get = (s) => root2.querySelector("[data-" + s + "]");
    const button = (k) => get(k);
    const select = (k) => get(k);
    const area = get("matrix"), scroller = get("job-scroll"), key = get("outcomes"), detail = get("job-detail");
    const stamp = get("report-stamp"), message = get("report-message"), note = get("new-report");
    const inspect = button("inspect"), latest = button("latest"), enlarge = button("enlarge");
    const source = select("factory-source"), filter = select("filter-job"), kind = select("filter-kind"), order = select("job-order");
    const options = sources.filter((s) => (root2.dataset.factorySources || "").split(",").includes(s.id));
    let mode = factoryMode(root2.dataset.factoryScene || "");
    const initial = mode;
    let current = options.find((s) => s.id === (["Air", "source came back"].includes(mode) ? "MC-12" : "MC-07")) || options[0] || sources[0];
    const boundary = ["sixty seconds", "holding at the deadline"].includes(mode);
    let age = boundary ? 60 : mode.includes("expired") ? 61 : current.age;
    let name = current.name;
    let loading = mode === "loading";
    let link = mode === "contact interrupted" ? "lost" : mode === "verify after reconnect" ? "checking" : "ready";
    let ready = link === "ready", returned = mode === "source came back", switched = false;
    let held = ["holding a report", "new report available", "holding at the deadline", "connection lost during inspection", "inspected position", "latest failure", "first failure"].includes(mode);
    let larger = mode === "larger marks", revision = mode === "latest sample" ? 1 : 0, pending = mode === "new report available" ? 1 : revision;
    let selected = ["inspected position", "latest failure", "new report available"].includes(mode) ? 90 : mode === "first failure" ? 4 : mode === "delay before execution" ? 3 : mode === "execution ongoing" ? 36 : mode === "cancelled before starting" ? 7 : -1;
    let hover = -1, placed = -1, retry = 0, arrival = 0, slow = 0, serial = 0;
    let report = measurements(mode, current.id, revision, age);
    let captured = report.when;
    let rows;
    let matches = [];
    let failures = [];
    let preset = mode === "failure within type" ? "Test" : mode === "no matches" ? "Build" : "";
    filter.value = ["failures", "five recent failures", "failure within type", "longest failed job", "first failure", "latest failure"].includes(mode) ? "Failed" : mode === "no matches" ? "Blocked" : "";
    order.value = mode === "longest failed job" ? "duration" : mode === "delay before execution" ? "delay" : "newest";
    const busy = () => loading || !!factoryProblems[mode];
    const other = () => options.find((s) => s.id !== current.id);
    const tell = (text) => {
      message.textContent = text;
      message.hidden = !text;
    };
    function reset() {
      filter.value = "";
      order.value = "newest";
      preset = "";
      kind.value = "";
      held = false;
      placed = selected = hover = -1;
      scroller.scrollTop = 0;
      clearTimeout(arrival);
      arrival = 0;
    }
    function status() {
      source.value = current.id;
      source.disabled = loading || !ready || options.length < 2;
      latest.disabled = !ready;
      for (const o of Array.from(source.options)) o.textContent = (o.value === current.id ? name : sources.find((s) => s.id === o.value)?.name) + " · " + o.value;
      button("refresh").hidden = busy() || !ready;
      stamp.textContent = busy() ? mode.includes("expired") ? "Expired · " + clockAt(900 - 60) + " UTC · 61 s ago" : "" : (ready ? "Checked in " : "Last check-in ") + clockAt(report.when) + " UTC" + (age === 60 ? " · 60 s ago" : "");
      const contact = get("contact-alert");
      contact.hidden = ready;
      get("contact-text").textContent = ready ? "" : link === "lost" ? "Connection lost. The last report showed work running. Its outcome is unknown. Dispatch is paused." : "Report received. Verify current capabilities before dispatch.";
      button("reconnect").hidden = link !== "lost";
      button("confirm-contact").hidden = link !== "checking";
      get("source-returned").hidden = !returned;
      get("source-returned").textContent = returned ? "Studio is reporting again. Air remains selected." : "";
      actions.connection(ready);
    }
    function hold(on) {
      held = on;
      inspect.hidden = held;
      latest.hidden = !held;
      note.hidden = !held || pending <= revision;
      note.textContent = note.hidden ? "" : "New report at " + clockAt(report.when) + " UTC. The selected sample is held. Show latest clears the selection.";
      get("sample-stamp").textContent = held ? "Held · 22 Dec · " + clockAt(captured) + " UTC" : !ready ? "Last known sample" : "";
      const title = on ? "Ledger held at " + clockAt(captured) + " UTC" : !ready ? "Last known ledger" : "Factory ledger totals";
      get("factory-summary").setAttribute("aria-label", title);
      get("ledger-date").hidden = !on && ready;
      get("ledger-date").textContent = on ? title + " · 22 Dec 2026" : !ready ? title + " · " + clockAt(captured) + " UTC" : "";
      get("counters-note").textContent = (on ? title + ". " + (ready ? "Capacity follows the latest check-in. " : "Capacity is unavailable. ") : "") + "Recent jobs and ledger counters can be read at different times. The filters only change the recent sample.";
      root2.dataset.held = String(on);
      get("sample-count").textContent = report.jobs.length === 1 ? "1 recent job" : report.jobs.length ? "Last " + report.jobs.length + " jobs" : "History";
    }
    function choose(i, focus = false) {
      selected = i;
      hover = -1;
      readout();
      if (focus && i >= 0) rows.marks[i].focus();
    }
    function readout() {
      if (!rows?.marks.length) return;
      const visible = hover >= 0 ? hover : selected;
      const active = selected >= 0 ? selected : matches[matches.length - 1] ?? rows.marks.length - 1;
      for (const [i, mark] of rows.marks.entries()) {
        mark.setAttribute("aria-current", String(i === selected));
        mark.dataset.preview = String(hover === i);
        mark.tabIndex = i === active ? 0 : -1;
        rows.entries[i].setAttribute("aria-current", String(i === placed));
      }
      const job = report.jobs[visible >= 0 ? visible : active];
      const canShow = !!matches.length || visible >= 0;
      const index = matches.indexOf(job.i);
      button("prev-job").disabled = !matches.length || index === 0;
      button("next-job").disabled = !matches.length || index === matches.length - 1;
      button("next-failure").disabled = !failures.length;
      get("position-in-sample").textContent = index < 0 ? "Outside filters" : index + 1 + " of " + matches.length;
      button("activity-back").hidden = placed < 0;
      if (!canShow) detail.textContent = "No matching jobs. Clear the filters to inspect all positions.";
      else describeJob(detail, job, report.jobs.length, held, !ready);
    }
    function apply(keep = false) {
      const jobs = report.jobs;
      const hit = (i) => (!filter.value || jobs[i].status === filter.value || filter.value === "Pending" && ["Queued", "Blocked"].includes(jobs[i].status)) && (!kind.value || jobs[i].kind === kind.value);
      matches = jobs.filter((j) => hit(j.i)).map((j) => j.i);
      failures = jobs.filter((j) => j.status === "Failed" && (!kind.value || j.kind === kind.value)).map((j) => j.i);
      for (const [i, el] of rows.entries.entries()) {
        const hidden = !hit(i);
        el.hidden = hidden;
        rows.marks[i].dataset.muted = String(hidden);
      }
      for (const node of key.querySelectorAll("[data-outcome]")) node.setAttribute("aria-pressed", String(node.dataset.outcome === filter.value));
      rows.showDelay(order.value === "delay");
      const sorted = jobs.map((j) => j.i);
      const wait = (i) => jobs[i].start === null ? -1 : jobs[i].start - jobs[i].at;
      sorted.sort((a, b) => order.value === "oldest" ? a - b : order.value === "duration" ? jobs[b].seconds - jobs[a].seconds || b - a : order.value === "delay" ? wait(b) - wait(a) || b - a : b - a);
      rows.rows.append(...sorted.map((i) => rows.entries[i]));
      button("clear-factory").disabled = !filter.value && !kind.value;
      get("matches").textContent = matches.length + " of " + jobs.length + " jobs";
      scroller.hidden = !matches.length;
      get("no-matches").hidden = !!matches.length;
      get("no-matches").textContent = jobs.length ? "No matching jobs. Clear filters to see all recent activity." : "No recent jobs.";
      if (!keep || selected >= 0 && !hit(selected)) {
        placed = selected = hover = -1;
      }
      scroller.scrollTop = 0;
      if (!matches.includes(placed)) placed = -1;
      if (placed >= 0) reveal(placed, false);
      readout();
    }
    function reveal(i, focus = true) {
      const row = rows.entries[i];
      const parent = scroller.getBoundingClientRect();
      const offset = row.getBoundingClientRect().top - parent.top;
      scroller.scrollTop += offset - (scroller.clientHeight - row.offsetHeight) / 2;
      if (focus) {
        row.scrollIntoView({ block: "center" });
        row.focus({ preventScroll: true });
      }
    }
    function locate(i, fromRow = false) {
      if (!matches.includes(i)) {
        filter.value = kind.value = "";
        apply();
        tell("Filters cleared to show the chosen job.");
      }
      hold(true);
      queuedArrival();
      placed = i;
      choose(i);
      if (fromRow) {
        detail.tabIndex = -1;
        detail.focus({ preventScroll: true });
        detail.scrollIntoView({ block: "center" });
      } else reveal(i);
    }
    function updateScale() {
      area.dataset.large = String(larger);
      enlarge.setAttribute("aria-pressed", String(larger));
    }
    function information() {
      const count = report.jobs.length;
      const hasJobs = count > 0;
      get("scale").hidden = count < 2;
      for (const k of ["inspection", "matrix", "outcomes", "motion", "job-detail", "job-tools"]) get(k).hidden = !hasJobs;
      get("activity-hint").textContent = hasJobs ? "Use arrows to inspect. Select a mark to hold its sample and find the row." : mode === "counters without a sample" ? "No recent jobs were returned with these counters. The ledger still includes earlier work." : "No recent jobs. Activity will appear after the first job is reported.";
      rows = drawJobs(area, scroller, key, report.jobs);
      kind.replaceChildren(new Option("All types", ""), ...[...new Set(report.jobs.map((j) => j.kind))].sort().map((s) => new Option(s, s)));
      kind.value = preset;
      preset = "";
      updateScale();
      hold(held && hasJobs);
      apply(true);
    }
    function capacity() {
      get("capacity-time").textContent = ready ? clockAt(report.when) + " UTC" : "Unavailable";
      factoryCapacity(root2, mode, name, current.id, report.when, ready);
    }
    function clearData() {
      for (const s of [
        "matrix",
        "job-scroll",
        "job-detail",
        "outcomes",
        "outcome-counts",
        "factory-summary",
        "finished",
        "capacity",
        "computers",
        "ledger-date",
        "sample-count",
        "matches",
        "sample-stamp",
        "new-report",
        "counters-note",
        "ledger-outcome",
        "capacity-time",
        "capacity-note",
        "position-in-sample",
        "alert-text"
      ]) get(s).replaceChildren();
      get("factory-summary").removeAttribute("aria-label");
      report.jobs.splice(0);
      report.counts.splice(0);
      if (rows) {
        rows.entries.splice(0);
        rows.marks.splice(0);
        rows.rows.replaceChildren();
      }
      kind.replaceChildren();
      get("review-alert").hidden = true;
      for (const el of root2.querySelectorAll("[data-arc]")) {
        el.removeAttribute("stroke-dasharray");
        el.removeAttribute("stroke-dashoffset");
      }
      root2.dataset.held = "false";
    }
    function draw() {
      const problem = factoryProblems[mode];
      get("factory-body").hidden = busy();
      get("factory-loading").hidden = !loading;
      get("factory-issue").hidden = loading || !problem;
      status();
      if (busy()) {
        clearData();
        if (problem) {
          get("factory-reason").textContent = problem[0];
          get("factory-help").textContent = problem[1];
          button("retry-factory").hidden = mode === "sharing off" || mode === "unavailable";
          button("switch-source").hidden = !other() || mode === "sharing off" || mode === "unavailable";
          button("switch-source").textContent = "Switch to " + (other()?.name || "another source");
        }
        return;
      }
      report = measurements(mode, current.id, revision, age);
      captured = report.when;
      if (pending > revision) report.when = measurements(mode, current.id, pending, age).when;
      status();
      factoryLedger(root2, report.counts, !ready);
      capacity();
      information();
      get("review-alert").hidden = !["ten pending starts", "latest failure"].includes(mode);
      get("alert-text").textContent = mode === "ten pending starts" ? "10 jobs have not started. Their causes are unconfirmed." : "A recent failure is available to inspect.";
      button("alert-jobs").textContent = mode === "ten pending starts" ? "Inspect pending starts" : "Inspect failure";
      if (mode === "interrupted refresh") tell("Refresh failed. The last report remains dated. Refresh report to try again.");
      if (mode === "report restored") tell("Report restored. Capacity reflects the new check-in.");
    }
    function switchTo(id) {
      const next = options.find((s) => s.id === id);
      if (!next) return;
      serial++;
      clearTimeout(retry);
      clearTimeout(slow);
      switched = mode.includes("expired") || initial === "sixty seconds" || initial === "holding at the deadline" || initial === "late response";
      current = next;
      age = next.age;
      name = next.name;
      returned = false;
      revision = pending = 0;
      mode = initial === "two views of one peer" ? initial : "";
      loading = false;
      reset();
      tell(name + " selected. Previous filters and inspection cleared.");
      draw();
      source.focus({ preventScroll: true });
    }
    function release() {
      const outcome = filter.value, type = kind.value;
      held = false;
      hover = selected = placed = -1;
      revision = pending;
      preset = type;
      draw();
      if (type && !kind.value) {
        kind.value = "";
        filter.value = outcome;
        apply();
      }
      tell("Showing the latest sample. Previous position cleared.");
      inspect.focus();
    }
    function receive() {
      if (!root2.isConnected || busy()) return;
      pending++;
      if (held) {
        report.when = measurements(mode, current.id, pending, age).when;
        hold(true);
        status();
        capacity();
        return;
      }
      preset = kind.value;
      selected = placed = hover = -1;
      revision = pending;
      draw();
      tell("Report updated. Anonymous positions start again with this sample.");
    }
    function refresh() {
      if (!ready || busy()) return;
      if (initial === "access ends on refresh") {
        clearData();
        actions.leave("Access denied");
        return;
      }
      if (age === 60) {
        reset();
        age = 61;
        mode = "first source expired";
        tell("");
        draw();
        get("factory-reason").focus();
        return;
      }
      if (switched && current.id === "MC-12") {
        returned = true;
        status();
        tell("");
        return;
      }
      if (mode === "late response") {
        const token = ++serial;
        tell("Reading " + name + "… You can still switch sources.");
        clearTimeout(slow);
        slow = window.setTimeout(() => {
          if (token === serial && root2.isConnected) receive();
        }, 850);
        return;
      }
      if (mode === "connection lost during inspection") {
        link = "lost";
        ready = false;
        status();
        hold(held);
        capacity();
        readout();
        return;
      }
      if (mode === "source renamed") {
        name = "Studio north";
        status();
        capacity();
        tell("The source was renamed. " + current.id + " remains selected.");
        return;
      }
      if (mode === "interrupted refresh") {
        mode = "";
        tell("");
      }
      receive();
    }
    function queuedArrival() {
      if (!held || initial !== "new job approaching" || arrival || pending > 0) return;
      arrival = window.setTimeout(() => {
        if (root2.isConnected && current.id === "MC-07" && held) receive();
      }, 1200);
    }
    function goTo(i) {
      if (i < 0 || !rows.marks[i]) return;
      choose(i, true);
      rows.marks[i].scrollIntoView({ block: "nearest" });
    }
    root2.addEventListener("change", (e) => {
      const el = e.target;
      if (![source, filter, kind, order].includes(el)) return;
      e.stopPropagation();
      if (el === source) switchTo(source.value);
      else apply(el === order);
    }, opts);
    root2.addEventListener("click", (event) => {
      const target = event.target.closest("button");
      if (!target || target.disabled) return;
      const b = target.dataset;
      event.stopPropagation();
      if (b.factoryLive !== void 0) actions.live();
      else if (b.switchSource !== void 0) switchTo(other().id);
      else if (b.retryFactory !== void 0) {
        loading = true;
        reset();
        draw();
        const token = ++serial;
        retry = window.setTimeout(() => {
          if (!root2.isConnected || token !== serial) return;
          mode = "report restored";
          loading = false;
          revision = pending = 0;
          age = current.age;
          draw();
          button("refresh").focus();
        }, 450);
      } else if (b.refresh !== void 0) refresh();
      else if (b.reconnect !== void 0) {
        link = "checking";
        status();
        button("confirm-contact").focus();
      } else if (b.confirmContact !== void 0) {
        link = "ready";
        ready = true;
        mode = mode === "connection lost during inspection" ? "full history" : "";
        status();
        receive();
        if (!held) tell("Connection verified. Capabilities and current report are up to date.");
        button("refresh").focus();
      } else if (b.retryDiscovery !== void 0) {
        mode = "";
        capacity();
        tell("Peer readings restored from " + name + ".");
        button("refresh").focus();
      } else if (b.alertJobs !== void 0) {
        if (mode === "ten pending starts") {
          filter.value = "Pending";
          kind.value = "";
          apply();
          filter.focus();
        } else if (report.jobs.some((j) => j.status === "Failed")) {
          locate(report.jobs.filter((j) => j.status === "Failed").pop().i);
        } else {
          filter.value = "Failed";
          kind.value = "";
          apply();
          filter.focus();
        }
      } else if (b.inspect !== void 0) {
        hold(true);
        readout();
        latest.focus({ preventScroll: true });
      } else if (b.latest !== void 0) release();
      else if (b.enlarge !== void 0) {
        larger = !larger;
        updateScale();
      } else if (b.job !== void 0) locate(Number(b.job));
      else if (b.drill !== void 0) locate(Number(b.drill), true);
      else if (b.outcome !== void 0) {
        filter.value = filter.value === b.outcome ? "" : b.outcome;
        apply();
      } else if (b.clearFactory !== void 0) {
        filter.value = kind.value = "";
        apply();
        filter.focus();
      } else if (b.activityBack !== void 0 && placed >= 0) {
        goTo(placed);
      } else if (b.prevJob !== void 0 || b.nextJob !== void 0) {
        const n = matches.indexOf(selected);
        const index = n < 0 ? b.prevJob !== void 0 ? matches.length - 2 : 0 : n + (b.prevJob !== void 0 ? -1 : 1);
        goTo(matches[index]);
      } else if (b.nextFailure !== void 0 && failures.length) {
        const next = failures.find((i) => i > selected) ?? failures[0];
        const wrap = next <= selected;
        if (filter.value && filter.value !== "Failed") {
          filter.value = "Failed";
          apply();
        }
        hold(true);
        tell((wrap ? "Returned to the first failure. " : "") + "Failure " + (failures.indexOf(next) + 1) + " of " + failures.length + " in this selection.");
        goTo(next);
      }
    }, opts);
    area.addEventListener("keydown", (e) => {
      const el = e.target.closest("[data-job]");
      if (!el) return;
      const width = getComputedStyle(area).gridTemplateColumns.split(" ").length;
      const i = Number(el.dataset.job);
      const next = { Home: 0, End: rows.marks.length - 1, ArrowRight: i + 1, ArrowLeft: i - 1, ArrowDown: i + width, ArrowUp: i - width }[e.key];
      if (next === void 0) return;
      e.preventDefault();
      goTo(Math.max(0, Math.min(rows.marks.length - 1, next)));
    }, opts);
    area.addEventListener("focusin", (e) => {
      const el = e.target;
      if (el.dataset.job !== void 0) {
        choose(Number(el.dataset.job));
        queuedArrival();
      }
    }, opts);
    area.addEventListener("pointerover", (e) => {
      const mark = e.target.closest("[data-job]");
      if (!mark || e.pointerType === "touch") return;
      hover = Number(mark.dataset.job);
      readout();
      queuedArrival();
    }, opts);
    area.addEventListener("pointerleave", () => {
      hover = -1;
      readout();
    }, opts);
    if (mode === "ten pending starts" && !Array.from(filter.options).some((o) => o.value === "Pending"))
      filter.add(new Option("Pending starts", "Pending"));
    draw();
    return () => {
      controller.abort();
      clearTimeout(retry);
      clearTimeout(arrival);
      clearTimeout(slow);
    };
  }

  // factory-browser.ts
  var root = document.querySelector("[data-factory-scene]");
  if (root) {
    const shell = root.closest(".console__shell");
    const buttons = Array.from(shell.querySelectorAll("header button"));
    const go = (screen) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen } }));
    let allowed = true;
    const release = bindFactory(root, {
      live: () => go("live"),
      leave: (state) => {
        root.replaceChildren();
        go(state === "Session expired" ? "login/expired" : "login/forbidden");
      },
      connection: (ready) => {
        allowed = ready;
        for (const el of buttons) {
          const label = el.getAttribute("aria-label") || el.innerText.trim();
          if (["Run workflow", "New job", "Review"].includes(label)) el.disabled = !ready;
        }
      }
    });
    shell.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (allowed || !button) return;
      const label = button.innerText.trim();
      if (label === "Live" || label === "Board") {
        e.stopPropagation();
        go(label === "Live" ? "live/offline" : "board/paused");
      }
    });
    window.addEventListener("pagehide", () => release(), { once: true });
  }
})();
