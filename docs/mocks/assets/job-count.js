// Point inspection, reading age and coverage shared with the editable dashboard example.
"use strict";
(() => {
  // shared/mission/countHistory.ts
  var formatUTC = (seconds) => new Date(Date.UTC(2026, 11, 22, 10, 0, seconds)).toISOString().slice(11, 19);
  var metricName = (key) => key === "active" ? "Active" : "Waiting";
  var isWaiting = (state) => state === "Queued" || state === "Blocked";
  var displayCount = (n) => n === null ? "No measurement" : n + " " + (n === 1 ? "job" : "jobs");
  var labelSource = (input, id) => (input.names[id] || "Recorded") + " · " + id;
  function countSource(input) {
    if (input.mode !== "reports") return input.source;
    if (!input.expected?.length) return "Reported sources";
    return input.expected.map((id) => labelSource(input, id)).join(" + ");
  }
  function observations(input) {
    const unique = /* @__PURE__ */ new Map();
    for (const row of input.records) {
      const id = row.source + "|" + row.id;
      if (row.at <= input.until && !unique.has(id)) unique.set(id, row);
    }
    return [...unique.values()].sort((a, b) => a.at - b.at || a.sequence - b.sequence);
  }
  function atTime(input, rows, t) {
    const measured = input.mode === "reports";
    const latest = /* @__PURE__ */ new Map();
    for (const row of rows) {
      if (row.at > t) break;
      latest.set(row.source + "|" + (row.metric || row.job), row);
    }
    const current = [...latest.values()].sort((a, b) => b.at - a.at || b.sequence - a.sequence);
    const total = (metric) => {
      const samples = measured ? current.filter((r) => r.metric === metric) : current;
      const included = samples.filter((r) => measured ? t - r.at <= 120 : metric === "active" ? r.state === "Running" : isWaiting(r.state));
      const expected = input.expected?.length || 0;
      const n = included.length;
      const missing = !samples.length;
      const status = !measured ? missing ? "No measurement" : "Reported" : missing ? "No measurement" : !n ? "Stale" : expected && n < expected ? "Partial" : "Current";
      const coverage = measured && n ? expected ? n + " of " + expected : n + " current " + (n === 1 ? "report" : "reports") : "";
      const value = missing || measured && !n ? null : measured ? included.reduce((a, r) => a + (r.value ?? 0), 0) : n;
      return { samples, metric, at: samples[0]?.at, status, coverage, included, value };
    };
    return { at: t, current, active: total("active"), waiting: total("waiting") };
  }
  function countHistory(input) {
    const rows = observations(input);
    const start = input.until - Math.max(1, input.duration);
    const earlier = rows.filter((r) => r.at < start);
    const baseline = earlier[earlier.length - 1]?.at;
    const timestamps = [...new Set(rows.map((r) => r.at).filter((t) => t >= start))];
    const instants = /* @__PURE__ */ new Set([start, input.until, ...timestamps]);
    if (input.mode === "reports") {
      for (const sample of rows) for (const x of [sample.at + 120, sample.at + 121]) {
        if (x > start && x < input.until) instants.add(x);
      }
    }
    const observed = timestamps.map((at) => atTime(input, rows, at));
    const path = [...instants].sort((a, b) => a - b).map((at) => atTime(input, rows, at));
    const now = path[path.length - 1];
    const peak = Math.max(1, ...path.flatMap((x) => input.metrics.map((key) => x[key].value || 0)));
    const base = Math.pow(10, Math.floor(Math.log10(peak / 4)));
    const scale = [1, 2, 2.5, 5, 10].map((n) => n * base).find((n) => n >= peak / 4) || 1;
    const step = Math.max(1, Math.ceil(scale));
    const max = Math.max(2 * step, Math.ceil(peak / step) * step);
    const gaps = input.metrics.map((key) => {
      let tail;
      const spans = [];
      for (const r of path) {
        if (r[key].value === null) {
          if (tail === void 0) tail = r.at;
        } else if (tail !== void 0) {
          spans.push([tail, r.at]);
          tail = void 0;
        }
      }
      if (tail !== void 0 && tail < input.until) spans.push([tail, input.until]);
      return { key, spans };
    });
    const limited = baseline !== void 0 ? atTime(input, rows, baseline) : null;
    return { start, observed, rows, path, now, limited, step, max, gaps };
  }
  function describeCount(input, sample, baseline = false) {
    const labels = input.metrics.map((k) => {
      const m = sample[k];
      const value = m.value === null ? m.status : displayCount(m.value);
      const state = m.value === null || input.mode === "jobs" ? "" : " · " + m.status + " · " + m.coverage;
      return metricName(k) + " · " + value + state;
    });
    const source = countSource(input);
    return [formatUTC(sample.at) + " UTC" + (baseline ? " · Baseline" : ""), ...labels, source].join(" · ");
  }

  // shared/mission/countDrawing.ts
  function part(tag, cls, label = "") {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (label) el.textContent = label;
    return el;
  }
  function drawCountPlot(root, input, data) {
    const find = (s) => root.querySelector(s);
    const { start, path, step, max, gaps, observed } = data;
    const x = (t) => 100 * Math.max(0, Math.min(1, (t - start) / (input.until - start)));
    const inset = (t) => "calc(var(--space-2) + (100% - 2 * var(--space-2)) * " + x(t) / 100 + ")";
    const y = (v) => 100 - 100 * v / max;
    const plot = find("[data-count-lines]");
    const axis = find("[data-count-axis]");
    const labels = find("[data-count-time]");
    const graphic = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    graphic.setAttribute("viewBox", "0 0 100 100");
    graphic.setAttribute("preserveAspectRatio", "none");
    function pathEl(d, series = "") {
      const segment = document.createElementNS(graphic.namespaceURI, "path");
      segment.setAttribute("d", d);
      segment.setAttribute("vector-effect", "non-scaling-stroke");
      if (series) segment.setAttribute("data-series-line", series);
      graphic.append(segment);
    }
    plot.replaceChildren();
    axis.replaceChildren();
    labels.replaceChildren();
    for (let i = 0; i <= max; i += step) {
      const label = part("span", "mono", String(i));
      label.style.top = y(i) + "%";
      axis.append(label);
      pathEl("M0 " + y(i) + " H100");
    }
    for (const at of [start, (start + input.until) / 2, input.until]) {
      labels.append(part("span", "", formatUTC(at).slice(0, input.duration >= 300 ? 5 : 8)));
    }
    const gapRows = gaps.filter((g) => g.spans.length && observed.some((s) => s[g.key].value !== null));
    const missing = input.metrics.filter((k) => !path.some((row) => row[k].value !== null));
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1], b = path[i];
      if (input.metrics.some((k) => a[k].value !== null)) continue;
      const gap = part("span", "job-count__unknown");
      gap.style.left = inset(a.at);
      gap.style.width = "calc((100% - 2 * var(--space-2)) * " + (x(b.at) - x(a.at)) / 100 + ")";
      plot.append(gap);
    }
    for (const key of input.metrics) {
      let d = "", last = "";
      let prev = null;
      for (const r of path) {
        const m = r[key];
        const members = input.mode === "reports" ? m.included.map((x2) => x2.source).sort().join("|") : "jobs";
        const value = m.value;
        if (value === null) {
          prev = null;
          continue;
        }
        const left = x(r.at);
        const top = y(value);
        if (prev === null || last !== members) d += " M" + left + " " + top;
        else d += " H" + left + (prev === value ? "" : " V" + top);
        last = members;
        prev = value;
      }
      if (d) pathEl(d, key);
    }
    plot.append(graphic);
    for (const key of input.metrics) for (const sample of observed) {
      const m = sample[key];
      if (m.value === null || input.mode === "reports" && !m.samples.some((r) => r.at === sample.at)) continue;
      const point = part("span", "job-count__point");
      point.dataset.seriesMark = key;
      point.dataset.at = String(sample.at);
      point.style.left = inset(sample.at);
      point.style.top = y(m.value) + "%";
      plot.append(point);
    }
    const note = find("[data-count-gap]");
    note.textContent = missing.length ? missing.map(metricName).join(" and ") + " · No measurements in view." : gapRows.length ? input.mode === "jobs" ? "Shading marks time before the first job report." : "Gaps indicate unknown coverage. A reading is current for 120 seconds." : "";
    note.hidden = !note.textContent;
    return inset;
  }

  // shared/mission/countDetails.ts
  function countDetails(panel, input, point, history) {
    const jobs = input.mode === "jobs";
    const { current } = point;
    panel.replaceChildren();
    const heading = part("h3", "", jobs ? "Tracked jobs" : "Reporting machines");
    const hint = part("p", "", jobs ? "Running counts as active. Queued and Blocked count as waiting. Each job contributes its last reported state once, even if its connector falls silent." : "Each metric uses its own latest reading per source. Readings older than 120 seconds stay out of the total.");
    panel.append(heading, hint);
    if (jobs) {
      const list = part("ul", "job-count__list");
      const contributors = (state) => state === "Running" ? 0 : isWaiting(state) ? 1 : 2;
      for (const r of [...current].sort((a, b) => contributors(a.state || "") - contributors(b.state || ""))) {
        const entry = part("li", "");
        entry.dataset.localJob = r.job || "";
        const suffix = isWaiting(r.state) ? " · " + (r.reason || "Reason not reported") : "";
        const group = r.state === "Running" ? "Active" : isWaiting(r.state) ? "Waiting" : "Excluded";
        entry.dataset.group = group;
        entry.append(
          part("strong", "", group + " · " + r.state + suffix),
          part("span", "mono", "#" + r.work + " · " + r.job),
          part("span", "", labelSource(input, r.source) + " · " + formatUTC(r.at) + " UTC")
        );
        list.append(entry);
      }
      panel.append(list);
      if (!current.length) panel.append(part("p", "", "No tracked job reports by this time."));
    } else {
      if (!input.expected) panel.append(part("p", "", "The full set of reporters is unknown. Only sources with current readings contribute."));
      const group = [.../* @__PURE__ */ new Set([...input.expected || [], ...current.map((r) => r.source)])];
      for (const key of input.metrics) {
        const metric = point[key];
        const list = part("ul", "job-count__list");
        panel.append(part("h4", "", metricName(key) + " · " + (metric.value === null ? metric.status : displayCount(metric.value))), list);
        for (const source of group) {
          const entry = part("li", "");
          entry.dataset.countReporter = source;
          const row = metric.samples.find((r) => r.source === source);
          entry.append(part("strong", "", labelSource(input, source)));
          if (row) {
            const age = point.at - row.at;
            const valid = age <= 120;
            const when = formatUTC(row.at) + " UTC · " + age + " s old";
            entry.append(part("span", "", (valid ? "Current" : "Stale · Excluded") + " · " + displayCount(row.value ?? null)), part("span", "mono", when));
            const ties = history.rows.filter((r) => r.source === source && r.metric === key && r.at === row.at);
            if (ties.length > 1) entry.append(part("span", "", "Same observation time. Delivery " + row.sequence + " supersedes " + ties.slice(0, -1).map((x) => x.sequence).join(", ") + "."));
            if (history.rows.some((r) => r.source === source && r.metric === key && r.at < row.at && r.sequence > row.sequence))
              entry.append(part("span", "", "An earlier observation arrived later. Its value stays in the history."));
          } else entry.append(part("span", "", "No measurement"));
          list.append(entry);
        }
      }
      if (history.rows.length < input.records.length) panel.append(part("p", "", "Repeated observation IDs contribute once per machine."));
    }
  }
  function countTable(root, input, history) {
    const table = part("table", "job-count__table");
    const cap = part("caption", "", countSource(input) + " · Jobs · UTC");
    const headings = table.createTHead().insertRow();
    const head = ["Observed", ...input.metrics.map(metricName)];
    for (const label of head) {
      const th = part("th", "", label);
      th.scope = "col";
      headings.append(th);
    }
    table.prepend(cap);
    const body = table.createTBody();
    const all = [...history.observed].reverse();
    if (history.limited) all.push(history.limited);
    for (const row of all) {
      const prior = row === history.limited;
      const tr = body.insertRow();
      const th = part("th", "");
      th.scope = "row";
      tr.append(th);
      const button = part("button", "job-count__sample mono", formatUTC(row.at));
      button.dataset.sample = String(row.at);
      button.setAttribute("aria-label", describeCount(input, row, prior));
      th.append(button);
      if (prior) th.append(part("span", "job-count__sub", "Baseline"));
      for (const key of input.metrics) {
        const item = row[key];
        const cell = tr.insertCell();
        cell.append(part("b", "mono", item.value === null ? "—" : String(item.value)));
        if (input.mode === "reports") {
          cell.append(part("span", "job-count__sub", item.status + (item.coverage ? " · " + item.coverage : "")));
          if (item.at !== void 0 && item.at !== row.at) cell.append(part("span", "job-count__sub mono", formatUTC(item.at)));
        }
      }
    }
    root.replaceChildren(table);
  }

  // shared/mission/bindCounts.ts
  function bindCounts(root, actions) {
    const input = JSON.parse(root.dataset.input);
    const find = (s) => root.querySelector(s);
    const controller = new AbortController();
    const options = { signal: controller.signal };
    const empty = find("[data-count-empty]");
    const body = find("[data-count-content]");
    const grid = find("[data-count-grid]");
    const plot = find("[data-count-plot]");
    const display = find("[data-count-display]");
    const noData = input.quality === "Preclaim" || input.quality === "Loading" || input.quality === "Error" || input.quality === "Missing";
    const compact = ["List", "Table"].includes(input.format);
    display.hidden = noData || compact;
    empty.hidden = !noData;
    body.hidden = noData;
    if (noData) {
      const q = input.quality;
      empty.setAttribute("role", q === "Error" ? "alert" : "status");
      empty.setAttribute("aria-busy", String(q === "Loading"));
      find("[data-count-heading]").textContent = q === "Preclaim" ? "Waiting for a claim" : q === "Loading" ? "Loading observations…" : q === "Error" ? "Job counts unavailable" : "Missing";
      find("[data-count-explanation]").textContent = q === "Preclaim" ? input.source + ". No job observations yet." : q === "Loading" ? "Checking this selection for job reports." : q === "Error" ? "Could not retrieve this selection. Retry with the same filters." : "No samples for this selection.";
      const retry = find("[data-count-retry]");
      retry.hidden = q !== "Error";
      retry.addEventListener("click", (e) => {
        e.stopPropagation();
        actions.retry();
      }, options);
      return () => controller.abort();
    }
    const history = countHistory(input);
    const { observed, now, limited } = history;
    const measured = input.mode === "reports";
    const series = input.metrics;
    const source = countSource(input);
    const holder = find("[data-count-evidence]");
    const expand = find("[data-count-disclose]");
    const marker = find("[data-count-mark]");
    const showLatest = find("[data-count-latest]");
    const prev = find("[data-count-prev]");
    const next = find("[data-count-next]");
    const chart = find("[data-count-chart]");
    const brief = find("[data-count-brief]");
    const label = find("[data-count-label]");
    const summary = find("[data-count-summary]");
    const quality = find("[data-count-quality]");
    const timeline = limited ? [limited, ...observed] : observed;
    const freshness = measured ? "Machine reports" : "Tracked jobs";
    const x = drawCountPlot(root, input, history);
    if (root.dataset.started !== "true") {
      root.dataset.started = "true";
      if (input.selected !== void 0) root.dataset.held = String(input.selected);
      expand.setAttribute("aria-expanded", String(input.evidence));
    }
    let selected = timeline.findIndex((r) => String(r.at) === root.dataset.held);
    let table = input.table;
    let detail = expand.getAttribute("aria-expanded") === "true";
    let showingTable = false;
    const last = timeline.length - 1;
    const current = () => selected < 0 ? now : timeline[selected];
    const describe = () => describeCount(input, current(), current() === limited);
    function updateDetails() {
      expand.setAttribute("aria-expanded", String(detail));
      holder.hidden = !detail;
      if (detail) countDetails(holder, input, current(), history);
      else holder.replaceChildren();
    }
    function render(follow = false) {
      const row = current();
      const held = selected >= 0;
      if (held) root.dataset.held = String(row.at);
      else delete root.dataset.held;
      const listed = timeline.length > 0;
      const currentIndex = held ? selected : last;
      const summaryOnly = compact || !listed;
      chart.hidden = summaryOnly || table;
      grid.hidden = summaryOnly || !table;
      brief.hidden = !compact;
      find("[data-count-step]").hidden = summaryOnly;
      display.hidden = summaryOnly;
      showLatest.hidden = !held || compact;
      prev.disabled = held ? selected <= 0 : !listed;
      next.disabled = !held || selected >= last;
      for (const b of root.querySelectorAll("[data-count-view]")) {
        b.setAttribute("aria-pressed", String(b.dataset.countView === "table" === table));
      }
      const paused = root.closest('[data-live-feed="paused"]');
      quality.dataset.quality = freshness;
      quality.textContent = paused ? "Last known" : freshness;
      const view = held ? row === limited ? "Baseline" : "Selected" : input.archived ? "Playhead" : "Through";
      const text = view + " " + formatUTC(row.at) + " UTC";
      label.replaceChildren(part("span", "mono", text), part("span", "", source + " · jobs"));
      summary.replaceChildren();
      summary.style.setProperty("--count-series", String(series.length));
      for (const key of series) {
        const m = row[key];
        const title = part("div", "job-count__metric");
        title.dataset.countMetric = key;
        const line = part("div", "job-count__metric-head");
        const n = part("strong", "mono", m.value === null ? "—" : String(m.value));
        n.dataset.countNumber = "";
        line.append(part("span", "job-count__chip"), n, part("span", "", metricName(key)));
        title.append(line);
        const state = part("span", "job-count__hint");
        state.dataset.status = m.status;
        if (measured) {
          const time = m.at === void 0 ? "" : formatUTC(m.at);
          const old = m.status === "Stale" ? " · Last " + displayCount(m.samples[0].value ?? null) + " · " + time : "";
          state.textContent = m.status + old + (m.coverage ? " · " + m.coverage : "");
          if (m.status === "Partial" && m.at !== void 0) state.append(part("span", "mono job-count__reported", "As of " + time + " UTC"));
        } else if (!row.current.length) state.textContent = "No measurement";
        else if (key === "waiting") {
          const queued = m.included.filter((r) => r.state === "Queued").length;
          state.textContent = queued + " queued · " + (m.included.length - queued) + " blocked";
        } else state.textContent = m.value === 0 ? "None running" : new Set(m.included.map((r) => r.work)).size + " " + (new Set(m.included.map((r) => r.work)).size === 1 ? "run" : "runs");
        title.append(state);
        summary.append(title);
      }
      if (compact) {
        const block = part(input.format === "List" ? "ul" : "div", "job-count__list");
        for (const key of series) {
          const m = row[key];
          const at = m.at === void 0 ? "No observation" : formatUTC(m.at) + " UTC";
          const entry = part(input.format === "List" ? "li" : "div", "");
          entry.append(
            part("strong", "", metricName(key) + " · " + (m.value === null ? "—" : displayCount(m.value))),
            part("span", "", m.status + " · " + at + " · " + source)
          );
          block.append(entry);
        }
        brief.replaceChildren(block);
      }
      if (table && !summaryOnly) {
        if (!showingTable) {
          countTable(grid, input, history);
          showingTable = true;
        }
        for (const button of grid.querySelectorAll("[data-sample]")) {
          const matches = String(row.at) === button.dataset.sample && held;
          button.setAttribute("aria-pressed", String(matches));
          if (matches && follow) {
            const parent = button.closest("tr");
            const bounds = grid.getBoundingClientRect();
            const top = parent.getBoundingClientRect().top - bounds.top;
            grid.scrollTop += top - (grid.clientHeight - parent.offsetHeight) / 2;
          }
        }
      }
      plot.setAttribute("aria-valuemin", "0");
      plot.setAttribute("aria-valuemax", String(Math.max(0, last)));
      plot.setAttribute("aria-valuenow", String(Math.max(0, currentIndex)));
      plot.setAttribute("aria-valuetext", describe());
      plot.title = "Select a time. Use arrow keys, Home or End to inspect observations.";
      marker.style.left = x(row.at);
      marker.hidden = !listed || row === limited;
      for (const mark of plot.querySelectorAll("[data-series-mark]")) {
        mark.toggleAttribute("data-selected", mark.dataset.at === String(row.at));
      }
      updateDetails();
    }
    function inspect(at, follow = false) {
      selected = Math.min(last, Math.max(-1, at));
      render(follow);
    }
    function move(direction) {
      if (last < 0) return;
      const i = selected < 0 ? direction < 0 ? last : 0 : Math.min(last, Math.max(0, selected + direction));
      inspect(i, true);
    }
    root.addEventListener("click", (e) => {
      const target = e.target;
      if (target.closest("[data-count-plot]")) {
        if (!observed.length) return;
        const b = plot.getBoundingClientRect();
        const inset = parseFloat(getComputedStyle(find("[data-count-lines] svg")).left) || 0;
        const t = history.start + (e.clientX - b.left - inset) / Math.max(1, b.width - 2 * inset) * input.duration;
        const closest = observed.reduce((a, r) => Math.abs(r.at - t) < Math.abs(a.at - t) ? r : a);
        plot.focus({ preventScroll: true });
        inspect(timeline.indexOf(closest));
        return;
      }
      const button = target.closest("button");
      if (!button || button.disabled) return;
      e.stopPropagation();
      if (button === prev || button === next) {
        move(button === prev ? -1 : 1);
        if (button.disabled) (table ? grid.querySelector("[aria-pressed=true]") : plot)?.focus({ preventScroll: true });
        return;
      }
      if (button === showLatest) {
        inspect(-1);
        grid.scrollTop = 0;
        (table ? find("[data-count-view=table]") : plot).focus({ preventScroll: true });
        return;
      }
      if (button.dataset.countView) {
        table = button.dataset.countView === "table";
        render(true);
        actions.table(table);
        return;
      }
      if (button.dataset.sample !== void 0) return inspect(timeline.findIndex((r) => String(r.at) === button.dataset.sample));
      if (button === expand) {
        detail = !detail;
        updateDetails();
        if (detail) {
          holder.focus({ preventScroll: true });
          holder.scrollIntoView({ block: "nearest" });
        }
        return;
      }
    }, options);
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && detail) {
        e.preventDefault();
        e.stopPropagation();
        detail = false;
        updateDetails();
        expand.focus();
        return;
      }
      if (e.target !== plot) return;
      const directions = { ArrowLeft: -1, ArrowDown: -1, ArrowRight: 1, ArrowUp: 1, PageUp: 5, PageDown: -5 };
      if (!directions[e.key] && !["Home", "End", "Escape"].includes(e.key)) return;
      if (e.key === "Escape" && selected < 0) return;
      e.preventDefault();
      e.stopPropagation();
      if (e.key === "Escape") inspect(-1);
      else if (e.key === "Home") inspect(0);
      else if (e.key === "End") inspect(last);
      else move(directions[e.key]);
    }, options);
    render(true);
    return () => controller.abort();
  }

  // counts-browser.ts
  var bound = /* @__PURE__ */ new WeakMap();
  function attach(root) {
    if (!root.dataset.input) return;
    if (bound.has(root)) bound.get(root)();
    else if (!root.hasAttribute("data-rebind-counts")) {
      root.setAttribute("data-rebind-counts", "");
      root.addEventListener("refresh-counts", () => attach(root));
    }
    const input = JSON.parse(root.dataset.input);
    if (input.quality === "Preclaim") return;
    const change = () => {
      root.dataset.input = JSON.stringify(input);
    };
    const retry = () => {
      if (input.quality !== "Error") return;
      input.quality = "Loading";
      change();
      attach(root);
      setTimeout(() => {
        if (!root.isConnected) return;
        input.quality = "";
        change();
        attach(root);
        root.focus({ preventScroll: true });
      }, 560);
    };
    const table = (value) => {
      input.table = value;
      change();
    };
    bound.set(root, bindCounts(root, { table, retry }));
  }
  function mount(container) {
    if (container.matches?.("[data-count-panel]")) attach(container);
    for (const node of container.querySelectorAll?.("[data-count-panel]") || []) attach(node);
  }
  mount(document.body);
  if (document.body.querySelector('template[id^="watch-"],template[id^="selected-"]')) {
    new MutationObserver((events) => {
      for (const event of events) for (const el of event.addedNodes) if (el.nodeType === 1 && !el.closest(".job-count__body")) mount(el);
    }).observe(document.body, { subtree: true, childList: true });
  }
  document.addEventListener("change", (e) => {
    if (!e.target.matches('[aria-label="Trailing range"]')) return;
    const shell = e.target.closest(".console__shell");
    if (!shell) return;
    const duration = Number(e.target.value);
    let until = 0;
    for (const tile of shell.querySelectorAll("[data-count-panel]")) {
      const data = JSON.parse(tile.dataset.input);
      until = data.until;
      data.duration = duration;
      tile.dataset.input = JSON.stringify(data);
      attach(tile);
    }
    if (!until) return;
    for (const event of shell.querySelectorAll("[data-observed]")) {
      event.hidden = event.hasAttribute("data-other-reporter") || Number(event.dataset.observed) < until - duration;
    }
    for (const log of shell.querySelectorAll("[data-event-log]")) log.dispatchEvent(new Event("event-redraw"));
    for (const empty of shell.querySelectorAll("[data-no-events]")) empty.hidden = !!empty.parentElement.querySelector("[data-observed]:not([hidden])");
  });
  for (const shell of document.querySelectorAll(".console__shell")) {
    const current = shell.querySelector("[data-count-panel]");
    if (!current || shell.querySelector(".console__cursor")) continue;
    const initial = JSON.parse(current.dataset.input);
    if (initial.mode !== "reports") continue;
    const field = shell.querySelector('[aria-label="Machine filter"]');
    if (!field) continue;
    field.addEventListener("change", (e) => {
      e.stopImmediatePropagation();
      const id = field.value;
      const data = JSON.parse(current.dataset.input);
      data.source = field.selectedOptions[0].textContent;
      data.expected = id ? [id] : initial.expected;
      data.records = initial.records.filter((r) => !id || r.source === id);
      current.dataset.input = JSON.stringify(data);
      delete current.dataset.held;
      attach(current);
      for (const machine of shell.querySelectorAll("[data-live-node]")) machine.hidden = !!id && machine.dataset.liveNode !== id;
      for (const el of shell.querySelectorAll("[data-reporter]")) {
        const outside = el.hasAttribute("data-observed") && Number(el.dataset.observed) < data.until - data.duration;
        el.toggleAttribute("data-other-reporter", !!id && el.dataset.reporter !== id);
        el.hidden = outside || el.hasAttribute("data-other-reporter");
      }
      const n = shell.querySelectorAll("[data-run-row]:not([hidden])").length;
      const total = shell.querySelector("[data-run-count]");
      if (total) total.textContent = String(n);
      const missing = shell.querySelector("[data-no-runs]");
      if (missing) missing.hidden = !!n;
      const events = shell.querySelector("[data-no-events]");
      if (events) events.hidden = !!shell.querySelector("[data-observed]:not([hidden])");
      shell.dispatchEvent(new Event("update-summary"));
    }, true);
  }
  document.addEventListener("layout-mounted", (event) => mount(event.detail));
})();
