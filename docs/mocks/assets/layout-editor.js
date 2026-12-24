// Local example layout editor. Only placement, titles, display settings and sample filter identities are retained.
"use strict";
(() => {
  // shared/mission/seriesSettings.ts
  var sampleGroup = "training";
  var sourceName = (id, names) => !id ? "Follow dashboard" : id === sampleGroup ? "250 sample machines" : (names[id] || "Unavailable") + " · " + id;
  function metricKeys(metric) {
    return metric === "Active" ? ["active"] : metric === "Waiting" ? ["waiting"] : metric === "Reverse" ? ["waiting", "active"] : metric === "Both" ? ["active", "waiting"] : [];
  }
  var kindFor = (format) => "Telemetry " + format.toLowerCase();
  var metricText = (metric) => metricKeys(metric).map((k) => k === "active" ? "Active" : "Waiting").join(" → ");
  var resolution = (tile) => tile.format === "Chart" ? "Full resolution" : (tile.bucket || 60) / 60 + " min · latest";
  var badSource = (id, names) => !!id && id !== sampleGroup && !Object.prototype.hasOwnProperty.call(names, id);
  function selection(tile, names, includeTotal = !!tile.boardTotal, extra = []) {
    const source = tile.source || "";
    const keys = metricKeys(tile.metric);
    const wanted = [];
    if (badSource(source, names)) return { keys: [], repeated: 0, error: "This source is outside the board. Choose an available machine." };
    if (!keys.length) return { keys: [], repeated: 0, error: "Choose at least one metric. Your last selection is unchanged." };
    if (!["Chart", "List", "Table"].includes(tile.format)) return { keys: [], repeated: 0, error: "Choose a supported presentation." };
    if (tile.bucket !== void 0 && ![60, 300].includes(tile.bucket)) return { keys: [], repeated: 0, error: "Choose a 1 min or 5 min summary." };
    const sources = source === sampleGroup ? Array.from({ length: 250 }, (_, i) => "sample-" + (i + 1)) : [source || "scope"];
    for (const s of sources) for (const key of keys) wanted.push("metric:" + key + ":" + s);
    if (includeTotal && source === sampleGroup) wanted.push("metric:active:scope");
    const allowed = new Set(wanted);
    let error = "";
    for (const k of extra) {
      if (k === "event:failure") wanted.push(k);
      else if (allowed.has(k)) wanted.push(k);
      else if (k === "metric:label:scope") error = "Job label is text. Choose numeric job counts for this tile.";
      else if (k === "invalid") error = "These settings could not be read. Keep the previous settings or start again.";
      else error = "An unrecognized metric cannot be displayed. Remove it to continue.";
    }
    const distinct = Array.from(new Set(wanted));
    if (distinct.length > 500) error = "Choose at most 500 identifiers. Remove the board total or one metric before applying.";
    return { keys: distinct, repeated: wanted.length - distinct.length, error };
  }
  function configured(input, tile) {
    if (!tile || tile.format === "Default") return input;
    const next = { ...input, metrics: metricKeys(tile.metric), format: tile.format, bucket: tile.bucket || 60, configured: true };
    const id = tile.source;
    const check = selection(tile, input.names);
    if (check.error) return { ...next, blocked: check.error, records: [], expected: [] };
    if (id === sampleGroup) return { ...next, records: [], expected: [], blocked: check.keys.length + " identifiers · 250 sample machines. This sample catalog contains no readings." };
    if (id) {
      if (input.scope && input.scope !== id) return { ...next, records: [], expected: [], blocked: sourceName(id, input.names) + " is outside the dashboard selection. Change the filter or use Edit layout." };
      next.source = sourceName(id, input.names);
      if (input.source.startsWith("Run #")) next.source = input.source.split(" · ")[0] + " · " + next.source;
      next.expected = [id];
      next.records = input.records.filter((r) => r.source === id);
    }
    if (next.mode === "reports") next.records = next.records.filter((r) => !!r.metric && next.metrics.includes(r.metric));
    return next;
  }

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
      const samples2 = measured ? current.filter((r) => r.metric === metric) : current;
      const included = samples2.filter((r) => measured ? t - r.at <= 120 : metric === "active" ? r.state === "Running" : isWaiting(r.state));
      const expected = input.expected?.length || 0;
      const n = included.length;
      const missing = !samples2.length;
      const status = !measured ? missing ? "No measurement" : "Reported" : missing ? "No measurement" : !n ? "Stale" : n < (expected || samples2.length) ? "Partial" : "Current";
      const coverage = measured && n ? expected ? n + " of " + expected : n + " current " + (n === 1 ? "report" : "reports") : "";
      const value = missing || measured && !n ? null : measured ? included.reduce((a, r) => a + (r.value ?? 0), 0) : n;
      return { samples: samples2, metric, at: samples2[0]?.at, status, coverage, included, value };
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

  // shared/mission/countDrawing.ts
  function part(tag, cls, label = "") {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (label) el.textContent = label;
    return el;
  }

  // shared/mission/seriesViews.ts
  var seriesEdits = [
    "Telemetry · set up a chart",
    "Telemetry · table settings",
    "Telemetry · list settings",
    "Telemetry · repeated type key",
    "Telemetry · one over the limit",
    "Telemetry · at the limit",
    "Telemetry · no metrics",
    "Telemetry · pin a machine",
    "Telemetry · change presentation",
    "Telemetry · waiting first",
    "Telemetry · recheck saved settings",
    "Telemetry · broken registration",
    "Telemetry · unknown metric",
    "Telemetry · incompatible metric",
    "Telemetry · unauthorized source",
    "Telemetry · malformed settings",
    "Telemetry · duplicate identifiers",
    "Telemetry · compare two charts",
    "Telemetry · five minute summaries",
    "Telemetry · settings applied",
    "Telemetry · single value",
    "Telemetry · identical source names",
    "Telemetry · edit at playhead",
    "Telemetry · minute summaries"
  ];
  var seriesLive = [
    "Telemetry · active and waiting",
    "Telemetry · latest waiting jobs",
    "Telemetry · no measurements",
    "Telemetry · latest by metric",
    "Telemetry · reversed comparison",
    "Telemetry · two reporting machines",
    "Telemetry · individual observations",
    "Telemetry · minimum maximum last",
    "Telemetry · expired value",
    "Telemetry · partial totals",
    "Telemetry · unavailable source",
    "Telemetry · reported zero",
    "Telemetry · separated reports",
    "Telemetry · three consumers",
    "Telemetry · different resolutions",
    "Telemetry · independent displays",
    "Telemetry · before the current bucket",
    "Telemetry · isolated series",
    "Telemetry · different report times",
    "Telemetry · same machine names",
    "Telemetry · one observation",
    "Telemetry · unsupported saved configuration"
  ];
  var seriesReview = [
    "Telemetry · synchronized views",
    "Telemetry · reading expired",
    "Telemetry · recorded zero",
    "Telemetry · before first reading",
    "Telemetry · later observation withheld",
    "Telemetry · one series in Review",
    "Telemetry · two minute limit",
    "Telemetry · reverse metric order",
    "Telemetry · latest available reading"
  ];
  var seriesMode = (scene) => scene.startsWith("Telemetry · ") ? scene.slice("Telemetry · ".length) : "";

  // shared/mission/seriesRegistry.ts
  function install(kinds, caseName = "") {
    const components = /* @__PURE__ */ new Map();
    const accepted = [];
    let diagnostic = "";
    function register(key2, label, component, valid, settings) {
      if (!key2 || !label.trim() || !component || !valid(settings)) {
        diagnostic = "A tile definition has invalid defaults. Its views are unavailable. The installed types below still work.";
      } else if (components.has(key2)) {
        diagnostic = label + " was registered twice. The first installed version is available once. Existing tiles are unchanged.";
      } else {
        components.set(key2, component);
        accepted.push(label);
      }
    }
    const validator = (v) => !!metricKeys(v.metric || "").length;
    const key = (label) => label.toLowerCase().replace(/ /g, "-");
    for (const name of kinds) register(key(name), name, name, validator, { metric: "Both" });
    if (caseName === "repeated type key") register("telemetry-chart", "Telemetry chart", "chart", validator, { metric: "Active" });
    if (caseName === "broken registration") register("invalid", "New view", "list", validator, { metric: "unknown" });
    return { accepted, diagnostic };
  }

  // shared/mission/factoryViews.ts
  var factoryViews = [
    "Factory · new job approaching",
    "Factory · holding a report",
    "Factory · new report available",
    "Factory · latest sample",
    "Factory · matching public fields",
    "Factory · five recent failures",
    "Factory · failure within type",
    "Factory · longest failed job",
    "Factory · latest failure",
    "Factory · first failure",
    "Factory · inspected position",
    "Factory · larger marks",
    "Factory · delay before execution",
    "Factory · execution ongoing",
    "Factory · cancelled before starting",
    "Factory · one recent job",
    "Factory · counters without a sample",
    "Factory · accepting capacity",
    "Factory · zero peer openings",
    "Factory · free slots not reported",
    "Factory · all computers paused",
    "Factory · discovery failed",
    "Factory · discovery disabled",
    "Factory · sixty seconds",
    "Factory · first source expired",
    "Factory · source came back",
    "Factory · contact interrupted",
    "Factory · verify after reconnect",
    "Factory · interrupted refresh",
    "Factory · access ends on refresh",
    "Factory · connection lost during inspection",
    "Factory · source renamed",
    "Factory · two views of one peer",
    "Factory · Tutti check unknown",
    "Factory · local service unreachable",
    "Factory · ten pending starts",
    "Factory · holding at the deadline",
    "Factory · report restored",
    "Factory · late response"
  ];

  // shared/mission/gridViews.ts
  var editViews = [
    ...seriesEdits,
    "Grid · saving changes",
    "Grid · empty layout",
    "Grid · save interrupted",
    "Grid · first chart",
    "Grid · new reading order",
    "Grid · full width and tall",
    "Grid · removed events",
    "Grid · missing plugin",
    "Grid · large layout",
    "Grid · edit during Review",
    "Grid · newer saved layout",
    "Grid · two of one type",
    "Grid · last removal undone",
    "Grid · defaults restored",
    "Grid · adapted preview",
    "Grid · tall comparison",
    "Grid · full width",
    "Grid · missing title",
    "Grid · long tile name",
    "Grid · one remaining tile",
    "Grid · keyboard reorder",
    "Grid · revert all edits",
    "Grid · storage unavailable",
    "Grid · position rejected",
    "Grid · Review save interrupted",
    "Grid · last position",
    "Grid · valid drop",
    "Grid · revision comparison",
    "Grid · unused grid slot"
  ];
  var gridViews = [
    ...seriesLive,
    "Grid · focused counts",
    "Grid · saved dashboard",
    "Grid · retained plugin",
    "Grid · long events",
    "Grid · last tile focused",
    "Grid · long dashboard",
    "Grid · wide chart above runs",
    "Grid · unknown type name",
    "Grid · one visible tile"
  ];
  var archiveGridViews = [
    ...seriesReview,
    "Grid · focused archive events",
    "Grid · focused archive counts",
    "Grid · saved in Review"
  ];
  var gridNotices = [
    "Grid · layout unchanged",
    "Grid · layout saved",
    "Grid · newer grid available",
    "Grid · layout could not load",
    "Grid · review the saved grid"
  ];
  var gridMode = (scene) => scene.startsWith("Grid · ") ? scene.slice(7) : seriesMode(scene);
  var initialFocus = (scene) => ["focused counts", "focused archive counts"].includes(gridMode(scene)) ? "0" : ["focused archive events", "last tile focused"].includes(gridMode(scene)) ? "3" : "";

  // shared/mission/historyViews.ts
  var windows = {
    "reading counts": { quality: "Loading" },
    "before reports": { machine: "MC-24", run: 0, time: 240, end: 600, quality: "Missing" },
    "count read failed": { quality: "Error" },
    "no count series": { quality: "Missing" },
    "faults before interruption": { faults: true, time: 120 },
    "next interval ready": { continuous: true, end: 300, time: 299 },
    "checking next interval": { continuous: true, end: 300, time: 240, freeze: true },
    "next interval unavailable": { continuous: true, end: 300, time: 300, failed: true },
    "start of history": { continuous: true, end: 300, time: 0, reverse: true },
    "current UTC limit": { continuous: true, end: 900, time: 900, start: 600 },
    "previous interval ready": { continuous: true, end: 600, start: 300, time: 301, reverse: true },
    "checking earlier history": { continuous: true, end: 600, start: 300, time: 490, reverse: true, freeze: true },
    "previous interval unavailable": { continuous: true, end: 600, start: 300, time: 300, reverse: true, failed: true },
    "empty interval": { continuous: true, end: 600, machine: "MC-24", run: 0, start: 300, time: 450 },
    "at shared endpoint": { continuous: true, end: 300, time: 300 },
    "after promotion": { continuous: true, end: 600, start: 300, time: 301 },
    "clipped at start": { continuous: true, end: 420, start: 120, time: 140, reverse: true },
    "clipped at now": { continuous: true, end: 780, start: 480, time: 760 },
    "reverse during read": { continuous: true, end: 600, start: 300, time: 400, freeze: true },
    "narrow interval": { continuous: true, end: 300, start: 297, time: 299 },
    "scope during read": { continuous: true, end: 300, time: 240, freeze: true, machine: "MC-18" },
    "next interval empty": { continuous: true, end: 300, machine: "MC-24", run: 0, time: 299 },
    "within last second": { continuous: true, end: 900, start: 600, time: 899 },
    "within first second": { continuous: true, end: 301, start: 1, time: 2, reverse: true },
    "stop extending": { continuous: true, end: 300, time: 280 },
    "checking current snapshot": { scoped: true, phase: "snapshot" },
    "snapshot failed": { scoped: true, phase: "snapshot-error" },
    "updates failed": { scoped: true, phase: "updates-error" },
    "checking eligibility": { scoped: true, phase: "targets" },
    "checking updates": { scoped: true, phase: "updates" },
    "failure during return": { scoped: true },
    "lost access during return": { scoped: true },
    "session ends on return": { scoped: true },
    "resume Studio": { scoped: true },
    "cancel refresh": { scoped: true, phase: "snapshot" }
  };
  var historyViews = Object.keys(windows).map((name) => "History · " + name);

  // shared/mission/playbackViews.ts
  var playbackViews = [
    "Playback · table at current time",
    "Playback · playing forward",
    "Playback · playing backward",
    "Playback · offline at completion",
    "Playback · completion",
    "Playback · submission",
    "Playback · telemetry interruption",
    "Playback · before the fault",
    "Playback · execution begins",
    "Playback · local queue entry",
    "Playback · backward paused",
    "Playback · fast review",
    "Playback · edit UTC time",
    "Playback · invalid UTC time",
    "Playback · time outside interval",
    "Playback · clean run",
    "Playback · only one event",
    "Playback · triple speed",
    "Playback · reverse limit",
    "Playback · one second left",
    "Playback · one second after fault",
    "Playback · reading at threshold",
    "Playback · reading just stale",
    "Playback · no reading yet",
    "Playback · start without sampling",
    "Playback · fresh reading",
    "Playback · current contact separated",
    "Playback · wrap to failure",
    "Playback · several failures",
    "Playback · overnight interval",
    "Playback · exactly at the interval end"
  ];

  // shared/mission/intervalViews.ts
  var intervalViews = [
    "Review interval",
    "Interval · reading history",
    "Interval · end before start",
    "Interval · read failed",
    "Interval · past current time",
    "Interval · equal endpoints",
    "Interval · missing start",
    "Interval · missing end",
    "Interval · impossible date",
    "Interval · invalid clock",
    "Interval · local offset",
    "Interval · two date errors",
    "Interval · scope required",
    "Interval · Air only",
    "Interval · compatible run",
    "Interval · incompatible run cleared",
    "Interval · offline source",
    "Interval · unreachable service",
    "Interval · completed check",
    "Interval · one second",
    "Interval · through current time",
    "Interval · last five minutes",
    "Interval · no run choices",
    "Interval · same display name",
    "Interval · unfinished work",
    "Interval · previous date",
    "Interval · submission to completion",
    "Interval · full board selection",
    "Interval · pasted timestamp",
    "Interval · before this run",
    "Interval · after completion",
    "Interval · reading another run",
    "Interval · retry Air",
    "Interval · corrected timestamp",
    "Interval · access ended",
    "Interval · upper bound exceeded",
    "Interval · connection loss"
  ];

  // shared/mission/eventViews.ts
  var reviewEvents = [
    "Archive events · simultaneous observations",
    "Archive events · failed job selected",
    "Archive events · job start selected",
    "Archive events · fault remains selected",
    "Archive events · selected in table",
    "Archive events · before the exchange",
    "Archive events · after the exchange",
    "Archive events · new job queued",
    "Archive events · command unavailable",
    "Archive events · parallel failures",
    "Archive events · interruption selected",
    "Archive events · late receipt",
    "Archive events · only the boundary",
    "Archive events · no faults at playhead"
  ];
  var liveEvents = [
    "Events · selected queue",
    "Events · job started before report",
    "Events · delayed observation",
    "Events · equal observation times",
    "Events · same delivery repeated",
    "Events · no command history",
    "Events · no faults for run",
    "Events · waiting on approval",
    "Events · unreported wait cause",
    "Events · interrupted claimant",
    "Events · resumed report",
    "Events · command confirmed later",
    "Events · matching machine names",
    "Events · busy event log",
    "Events · several faults",
    "Events · outside the short range",
    "Events · failed check",
    "Events · failure evidence"
  ];

  // shared/mission/countViews.ts
  var countViews = [
    "Counts · partial coverage",
    "Counts · tracked workflow",
    "Counts · accepted only",
    "Counts · silent reporter",
    "Counts · matching job IDs",
    "Counts · unknown membership",
    "Counts · measured zeros",
    "Counts · two minutes",
    "Counts · just expired",
    "Counts · late arrival",
    "Counts · all reports",
    "Counts · no reports",
    "Counts · missing waiting",
    "Counts · lost coverage",
    "Counts · earlier baseline",
    "Counts · before first report",
    "Counts · single report",
    "Counts · different reporters",
    "Counts · independent freshness",
    "Counts · same-time delivery",
    "Counts · repeated report",
    "Counts · cancellation",
    "Counts · open waits",
    "Counts · completed only",
    "Counts · blocked only",
    "Counts · no tracked jobs",
    "Counts · parallel steps",
    "Counts · mixed demand",
    "Counts · held reading",
    "Counts · selected table row",
    "Counts · selected work",
    "Counts · trailing five minutes",
    "Counts · trailing thirty minutes",
    "Counts · source detail",
    "Counts · job detail",
    "Counts · expired baseline",
    "Counts · waiting only",
    "Counts · large values",
    "Counts · reported recovery",
    "Counts · inclusive start",
    "Counts · change at edge",
    "Counts · unchanged values"
  ];

  // shared/mission/feedViews.ts
  var feedViews = [
    "Live · access denied",
    "Live · connection lost",
    "Board · access denied",
    "Live · session expired",
    "Live · interrupted run view",
    "Live · interrupted machine view",
    "Live · interrupted retry",
    "Live · expired position",
    "Live · access lost on retry",
    "Live · sign in on retry",
    "Live · checking authorization",
    "Live · checking permissions",
    "Live · requesting first snapshot",
    "Live · no snapshot available",
    "Live · replacing snapshot",
    "Live · updates caught up",
    "Live · new snapshot ready",
    "Live · delivery details",
    "Live · subscribing",
    "Live · duplicate delivery ignored",
    "Live · missing update",
    "Live · subscription failed",
    "Live · capabilities unavailable",
    "Live · permissions changed",
    "Live · local connection lost",
    "Live · starting again",
    "Live · replacement failed",
    "Live · stream not ready",
    "Live · trusted local access",
    "Live · filtered recovery",
    "Live · owner check failed",
    "Live · working connection",
    "Live · unconfirmed request",
    "Board · last known snapshot",
    "Connection · verifying targets",
    "Connection · available",
    "Connection · waiting",
    "Connection · refresh failed",
    "Connection · interrupted",
    "Connection · replace snapshot"
  ];
  var ownerNotices = [
    "Feedback · saved in Ready",
    "Feedback · new private issue",
    "Feedback · unavailable target",
    "Feedback · result uncertain",
    "Feedback · several changes",
    "Feedback · interrupted request",
    "Feedback · waiting locally",
    "Feedback · different request",
    "Feedback · completed work",
    "Feedback · report stopped",
    "Feedback · matching receipt",
    "Feedback · failed to start",
    "Feedback · pinned target"
  ];

  // shared/mission/enrollmentViews.ts
  var formerViews = ["Removed work · MC-07", "Removed work · MC-12", "Removed work · MC-18", "Removed work · MC-24"];
  var pairViews = [
    "Pairing · creating",
    "Pairing · generation failed",
    "Pairing · rejected",
    "Pairing · expired",
    "Pairing · identity confirmed",
    "Pairing · revealed",
    "Pairing · copied",
    "Pairing · manual selection",
    "Pairing · check replacement",
    "Pairing · new code",
    "Pairing · replacement uncertain",
    "Pairing · no enrollment yet",
    "Pairing · checking list",
    "Pairing · lookup failed",
    "Pairing · redeemed",
    "Pairing · already used",
    "Pairing · last minute",
    "Pairing · connector setup",
    "Pairing · board inaccessible",
    "Pairing · first report pending",
    "Pairing · matching name",
    "Pairing · lost connection",
    "Pairing · second installation",
    "Pairing · local owner",
    "Pairing · private handoff",
    "Pairing · first installation pending",
    "Pairing · first installation confirmed"
  ];
  var revokeViews = [
    "Revocation · revoking",
    "Revocation · already removed",
    "Revocation · refused",
    "Revocation · confirm effects",
    "Revocation · Air",
    "Revocation · Mini",
    "Revocation · Pro",
    "Revocation · Cedar",
    "Revocation · last pairing",
    "Revocation · same display name",
    "Revocation · renamed",
    "Revocation · different installation",
    "Revocation · access revoked",
    "Revocation · result unknown",
    "Revocation · disconnected",
    "Revocation · no active work",
    "Revocation · open claims",
    "Revocation · backlog assignment",
    "Revocation · queued work",
    "Revocation · subsequent attempt",
    "Revocation · long name"
  ];
  var afterViews = [
    "Installations · two additions",
    "Installations · after enrollment",
    "Installations · waiting for connector",
    "Installations · name reused",
    "Installations · Studio removed",
    "Installations · Air removed",
    "Installations · Mini removed",
    "Installations · Pro removed",
    "Installations · Cedar removed",
    "Installations · last pairing removed",
    "Installations · revocation not applied"
  ];

  // shared/mission/fleetViews.ts
  var directoryViews = [
    "Machines · loading",
    "Machines · access changed",
    "Machines · lookup failed",
    "Machines · no pairings",
    "Machines · many machines",
    "Machines · same name",
    "Machines · renamed",
    "Machines · stable ID search",
    "Machines · no matches",
    "Machines · check needed",
    "Machines · holding claims",
    "Machines · offline",
    "Machines · available",
    "Machines · workflow providers",
    "Machines · prompts disabled",
    "Machines · refresh failed",
    "Machines · refreshing",
    "Machines · disconnected",
    "Machines · local owner",
    "Machines · long names",
    "Machines · reported peers",
    "Machines · retained claim"
  ];
  var machineViews = [
    "Machine · reading",
    "Machine · unavailable",
    "Machine · Mini offline",
    "Machine · Pro API down",
    "Machine · Air",
    "Machine · unknown API",
    "Machine · sixty seconds",
    "Machine · expired",
    "Machine · first report pending",
    "Machine · workflow only",
    "Machine · no permissions",
    "Machine · prompts only",
    "Machine · waiting work",
    "Machine · retained claim",
    "Machine · multiple claims",
    "Machine · same name",
    "Machine · renamed",
    "Machine · long name",
    "Machine · discovery unavailable",
    "Machine · no peers",
    "Machine · peer list",
    "Machine · offline peers",
    "Machine · paused peers",
    "Machine · no free slots",
    "Machine · uncertain contacts",
    "Machine · incompatible peers",
    "Machine · unreachable nodes",
    "Machine · peer identities",
    "Machine · long node name",
    "Machine · usage unknown",
    "Machine · second source",
    "Machine · many peers",
    "Machine · historical claims",
    "Machine · no longer paired",
    "Machine · blocked claim",
    "Machine · first pairing"
  ];
  var fleetViews = [
    "Live machine · Studio",
    "Live machine · Air",
    "Live machine · Mini",
    "Live machine · Pro",
    "Live machine · renamed",
    "Live machine · matching names",
    "Live machine · unknown API",
    "Live machine · peers",
    "Live machine · expired",
    "Live machine · no free slots",
    "Live machine · no discovery",
    "Live machine · connector offline"
  ];

  // shared/mission/inspectionViews.ts
  var inspectionViews = [
    "Run · missing phase boundary",
    "Run · queue entered twice",
    "Run · cancelled while blocked",
    "Run · after cancellation",
    "Run · waiting at playhead",
    "Run · unmatched reason",
    "Run · confirmed reason",
    "Run · reason for another run",
    "Run · reason from a prior wait",
    "Run · unavailable reason",
    "Run · changed queue reason",
    "Run · queued after a block",
    "Run · blocked a second time",
    "Run · wait through interruption",
    "Run · unobserved middle",
    "Run · job ended before start",
    "Run · oldest wait in workflow",
    "Run · equal open ages",
    "Run · no open waits",
    "Run · start without queue",
    "Run · blocked after queue",
    "Run · late phase update",
    "Run · last second before start",
    "Run · at start",
    "Run · replaced phase reason",
    "Run · loading history",
    "Run · history unavailable",
    "Run · no access",
    "Run · waiting for capacity",
    "Run · reported executor",
    "Run · many reports",
    "Run · blocked then queued",
    "Run · unknown queue entry",
    "Run · start unobserved",
    "Run · waiting reason absent",
    "Run · waiting for prerequisite",
    "Run · immediate start",
    "Run · still waiting",
    "Run · no local confirmation",
    "Run · workflow refused",
    "Run · permission withdrawn",
    "Run · answer private",
    "Run · explicit answer",
    "Run · bounded answer",
    "Run · sharing blocked",
    "Run · answer unavailable",
    "Run · reported failure",
    "Run · workflow jobs",
    "Run · mixed job states",
    "Run · parallel starts",
    "Run · claim retained",
    "Run · monitoring resumed",
    "Run · reconciled job",
    "Run · execution unreported",
    "Run · remote executor",
    "Run · previous claimant",
    "Run · same name",
    "Run · same instant",
    "Run · repeat acknowledged",
    "Run · selected interruption",
    "Run · no faults",
    "Run · released issue",
    "Run · translated result",
    "Run · long local ID",
    "Run · earlier report",
    "Run · recovered claim",
    "Run · before execution",
    "Run · before final status",
    "Run · archived outcome",
    "Run · receipt only",
    "Run · progress update"
  ];
  var progressReceipts = [
    "Receipt · finding receipt",
    "Receipt · lookup failed",
    "Receipt · claimed before start",
    "Receipt · ready offline",
    "Receipt · accepted locally",
    "Receipt · already running",
    "Receipt · acceptance unknown"
  ];
  var watchViews = [
    "Follow · 23",
    "Follow · 26",
    "Follow · 27",
    "Follow · 28",
    "Follow · 29",
    "Follow · 30",
    "Follow · 31",
    "Follow · 32",
    "Follow · 33",
    "Follow · 34"
  ];
  var traceViews = [
    "Review run · 26",
    "Review run · 27",
    "Review run · 28",
    "Review run · 29",
    "Review run · 30",
    "Review run · 31"
  ];

  // shared/mission/workflowViews.ts
  var flowViews = [
    "Workflow · sending",
    "Workflow · missing repository",
    "Workflow · not saved",
    "Workflow · many inputs",
    "Workflow · ready",
    "Workflow · multiple required fields",
    "Workflow · blank suite",
    "Workflow · no inputs",
    "Workflow · fixed target",
    "Workflow · API unavailable",
    "Workflow · workflows only",
    "Workflow · removed machine",
    "Workflow · mismatched target",
    "Workflow · renamed target",
    "Workflow · nothing approved",
    "Workflow · incompatible inputs",
    "Workflow · prompts only",
    "Workflow · no available matches",
    "Workflow · matching machines",
    "Workflow · retry ready",
    "Workflow · changed inputs",
    "Workflow · changed sharing",
    "Workflow · changed version",
    "Workflow · changed pin",
    "Workflow · recovering",
    "Workflow · refreshing catalog",
    "Workflow · catalog unavailable",
    "Workflow · choose replacement",
    "Workflow · new required branch",
    "Workflow · replacement validated",
    "Workflow · workflow withdrawn",
    "Workflow · review inputs",
    "Workflow · long value",
    "Workflow · translated value",
    "Workflow · final answer requested",
    "Workflow · connection interrupted",
    "Workflow · unsaved changes",
    "Workflow · local owner",
    "Workflow · another request"
  ];
  var flowReceipts = [
    "Workflow receipt · any",
    "Workflow receipt · Studio",
    "Workflow receipt · Air",
    "Workflow receipt · Mini",
    "Workflow receipt · Pro",
    "Workflow receipt · Test",
    "Workflow receipt · Report",
    "Workflow receipt · replacement",
    "Workflow receipt · recovered",
    "Workflow receipt · shared",
    "Workflow receipt · another",
    "Workflow receipt · Release"
  ];
  var flowVisits = [
    "Workflow opened · Board",
    "Workflow opened · Board Mini",
    "Workflow opened · Board Test",
    "Workflow opened · Board replacement",
    "Workflow opened · Board Report",
    "Workflow opened · Board Pro",
    "Workflow opened · Board Release",
    "Workflow opened · Board another",
    "Workflow opened · Live",
    "Workflow opened · Live Mini",
    "Workflow opened · Live Test",
    "Workflow opened · Live replacement",
    "Workflow opened · Live Report",
    "Workflow opened · Live Pro",
    "Workflow opened · Live Release",
    "Workflow opened · Live another",
    "Workflow opened · Inspect",
    "Workflow opened · Inspect Mini",
    "Workflow opened · Inspect Test",
    "Workflow opened · Inspect replacement",
    "Workflow opened · Inspect Report",
    "Workflow opened · Inspect Pro",
    "Workflow opened · Inspect Release",
    "Workflow opened · Inspect another"
  ];

  // shared/mission/jobViews.ts
  var jobViews = [
    "Job · another request",
    "Job · sending",
    "Job · blank prompt",
    "Job · failed",
    "Job · offline pin",
    "Job · response lost",
    "Job · conflicting retry",
    "Job · ready to run",
    "Job · review prompt",
    "Job · multiline",
    "Job · first line",
    "Job · long prompt",
    "Job · translated",
    "Job · pinned",
    "Job · API unavailable",
    "Job · no prompt permission",
    "Job · removed machine",
    "Job · foreign assignment",
    "Job · all offline",
    "Job · waiting for permission",
    "Job · share requested",
    "Job · policy reminder",
    "Job · connection lost",
    "Job · reconnected",
    "Job · changing prompt",
    "Job · changing assignment",
    "Job · changing sharing",
    "Job · retry ready",
    "Job · retrying",
    "Job · inspection required",
    "Job · cancel check",
    "Job · local owner",
    "Job · named target changed",
    "Job · private mode",
    "Job · submitting offline",
    "Job · pending refresh",
    "Job · submitted elsewhere",
    "Job · verify duplicate"
  ];
  var jobReceipts = [
    "Job receipt · another",
    "Job receipt · any",
    "Job receipt · Studio",
    "Job receipt · Air",
    "Job receipt · Mini",
    "Job receipt · Pro",
    "Job receipt · first board",
    "Job receipt · recovered",
    "Job receipt · shared",
    "Job receipt · waiting"
  ];
  var jobVisits = [
    "Job opened · Board another",
    "Job opened · Live another",
    "Job opened · Inspect another",
    "Job opened · Board",
    "Job opened · Board Mini",
    "Job opened · Board first board",
    "Job opened · Live",
    "Job opened · Live Mini",
    "Job opened · Live first board",
    "Job opened · Inspect",
    "Job opened · Inspect Mini",
    "Job opened · Inspect first board"
  ];

  // shared/mission/releaseViews.ts
  var releaseViews = [
    "Release · pending",
    "Release · invalid target",
    "Release · failed",
    "Release · offline target",
    "Release · already released",
    "Release · board refresh",
    "Release · target changed",
    "Release · unpinned",
    "Release · saved offline",
    "Release · removed pin",
    "Release · permission lost",
    "Release · wrong board",
    "Release · no prompt permission",
    "Release · answer requested",
    "Release · local restriction",
    "Release · API down",
    "Release · no online machine",
    "Release · long prompt",
    "Release · renamed machine",
    "Release · disconnected",
    "Release · retry reviewed",
    "Release · check status",
    "Release · prompt hidden",
    "Release · translated",
    "Release · assignment changed during review",
    "Release · local owner",
    "Release · check saved target",
    "Release · removed new pin",
    "Release · new pin offline"
  ];
  var issueReceipts = [
    "Issue receipt · 25",
    "Issue receipt · 24",
    "Issue receipt · 35",
    "Issue receipt · first board",
    "Issue receipt · offline",
    "Issue receipt · sharing requested",
    "Issue receipt · unassigned",
    "Issue receipt · API down"
  ];
  var issuedViews = [
    "Released issue · current",
    "Released issue · 24",
    "Released issue · 35",
    "Released issue · first board",
    "Released issue · offline",
    "Released issue · follow",
    "Released issue · follow 24",
    "Released issue · follow 35",
    "Released issue · follow first board",
    "Released issue · follow offline"
  ];

  // shared/mission/draftViews.ts
  var draftViews = [
    "Issue · matched draft",
    "Issue · no match",
    "Issue · saving",
    "Issue · save failed",
    "Issue · saved",
    "Issue · missing title",
    "Issue · missing description",
    "Issue · blank description",
    "Issue · blank title",
    "Issue · ready",
    "Issue · preview",
    "Issue · multiline",
    "Issue · long title",
    "Issue · translated",
    "Issue · trimmed title",
    "Issue · assignment",
    "Issue · offline target",
    "Issue · unavailable API",
    "Issue · assignment removed",
    "Issue · permission changed",
    "Issue · disconnected",
    "Issue · save uncertain",
    "Issue · discard check",
    "Issue · no prompt targets",
    "Issue · no description yet",
    "Issue · duplicate title",
    "Issue · local owner",
    "Issue · retained draft",
    "Issue · saved to Studio",
    "Issue · saved to Mini",
    "Issue · saved to Air",
    "Issue · saved to Pro",
    "Issue · inspect saved",
    "Issue · inspect Studio",
    "Issue · inspect Mini",
    "Issue · inspect Air",
    "Issue · inspect Pro"
  ];

  // shared/mission/workViews.ts
  var workViews = [
    "Board · local owner",
    "Board · loading",
    "Board · open failed",
    "Board · disconnected",
    "Board · Studio",
    "Board · no matches",
    "Board · full history",
    "Board · long titles",
    "Board · needs attention",
    "Board · ready",
    "Board · permission changed",
    "Board · version changed",
    "Board · blocked",
    "Board · backlog only",
    "Board · interrupted",
    "Board · refreshing",
    "Board · refresh failed",
    "Board · claim pending",
    "Board · reassigned name",
    "Board · missing machine",
    "Board · accepted",
    "Board · all workflows",
    "Board · search by ID",
    "Board · execution elsewhere",
    "Board · no issues",
    "Board · oldest first",
    "Board · combined filters",
    "Board · unassigned",
    "Board · failed start",
    "Board · offline target",
    "Board · finished only",
    "Board · all issues",
    "Board · new arrivals",
    "Board · release pending",
    "Board · inspect #23",
    "Board · inspect #24",
    "Board · inspect #25",
    "Board · inspect #26",
    "Board · inspect #27",
    "Board · inspect #28",
    "Board · inspect #29",
    "Board · inspect #30",
    "Board · inspect #31",
    "Board · inspect #32",
    "Board · inspect #33",
    "Board · inspect #34"
  ];

  // shared/mission/boardChoices.ts
  var boardChoices = [
    "Boards",
    "Boards · creating",
    "Boards · name taken",
    "Boards · create failed",
    "Boards · first board",
    "Boards · long list",
    "Boards · no matches",
    "Boards · blank name",
    "Boards · name limit",
    "Boards · loading",
    "Boards · list failed",
    "Boards · search results",
    "Boards · ready to create",
    "Boards · long names",
    "Boards · conflict",
    "Boards · opening",
    "Boards · open failed",
    "Boards · created",
    "Boards · Personal",
    "Boards · paired",
    "Boards · local owner",
    "Boards · unselected",
    "Boards · after creation",
    "First issue",
    "First machine",
    "First pairing",
    "First job",
    "No workflows yet",
    "First backlog",
    "Private backlog",
    "Private Live",
    "First release",
    "First paired machine"
  ];
  var pickerChoices = boardChoices.slice(0, 15);

  // shared/mission/accessStates.ts
  var accessStates = [
    "Sign in",
    "Checking access",
    "Connection failed",
    "Password required",
    "Signing in",
    "Session expired",
    "Access denied",
    "Invalid password",
    "Sign-in interrupted",
    "Too many attempts",
    "Signed out",
    "Signing out",
    "Sign-out interrupted",
    "Session ended on restart",
    "Waiting for connection",
    "Offline sign-in",
    "Owner access required",
    "Reconnecting session"
  ];

  // shared/mission/model.ts
  function history(start, queued, active2, end, fail = "") {
    const list = [
      { at: start, text: "Ready · Receipt saved" },
      { at: start + 6, text: "Claimed · Connector confirmed" },
      { at: queued - 4, text: "Accepted · Tutti job created" },
      { at: queued, text: "Queued · Waiting for capacity" }
    ];
    if (active2 >= 0)
      list.push({ at: active2, text: "Running · Capacity available" });
    if (end > 0)
      list.push({
        at: end,
        text: fail ? "Failed · " + fail : "Succeeded · Work complete",
        fault: !!fail
      });
    return list;
  }
  var run = (id, name, source, executor, events, kind = "Job") => ({
    id,
    name,
    source,
    executor,
    kind,
    history: events,
    ref: "T-" + (7800 + id),
    assignment: source,
    version: kind === "Workflow" ? "Build v3.4" : ""
  });
  var examples = [
    run(
      34,
      "Verify checkout flow",
      "MC-07",
      "MC-12",
      history(820, 840, -1, 0),
      "Workflow"
    ),
    run(
      33,
      "Audit keyboard navigation",
      "MC-12",
      "MC-07",
      history(615, 650, 720, 0)
    ),
    run(
      32,
      "Build release package",
      "MC-07",
      "MC-12",
      history(550, 580, 625, 0),
      "Workflow"
    ),
    run(31, "Check deployment target", "MC-24", "", [
      { at: 730, text: "Ready · Receipt saved" },
      { at: 745, text: "Claimed · Connector confirmed" },
      {
        at: 780,
        text: "Failed · Acceptance uncertain. Inspect Tutti before retrying.",
        fault: true
      }
    ]),
    {
      ...run(
        30,
        "Generate release notes",
        "MC-18",
        "MC-07",
        history(0, 120, 300, 660),
        "Workflow"
      ),
      shared: "Release notes generated for build 3.4.",
      detail: "Release notes and verification"
    },
    run(29, "Check asset sizes", "MC-07", "MC-07", history(180, 200, 240, 300)),
    run(28, "Test navigation", "MC-12", "MC-12", history(240, 270, 380, 540)),
    run(
      27,
      "Build web preview",
      "MC-07",
      "MC-07",
      history(15, 45, 75, 480),
      "Workflow"
    ),
    run(26, "Lint templates", "MC-12", "MC-07", history(60, 85, 145, 260)),
    {
      ...run(25, "Test on a phone", "MC-18", "", [], "Issue"),
      detail: "Measure time to first render on a phone.",
      assignment: "Any eligible"
    },
    {
      ...run(24, "Review translations", "MC-07", "", [], "Issue"),
      detail: "Check the new language pack."
    },
    {
      ...run(23, "Prepare weekly digest", "MC-18", "", [
        { at: 820, text: "Ready · Target offline" }
      ]),
      ref: ""
    }
  ];
  examples[3].ref = "";
  examples[4].history.splice(4, 0, {
    at: 170,
    text: "Interrupted · Telemetry gap",
    fault: true
  });
  examples[4].history.splice(
    6,
    0,
    { at: 360, text: "Resumed · Job status reconciled" },
    { at: 420, text: "Accepted · Verification job created", job: "T-7830B" }
  );
  var originalTiles = ["Job counts", "Machines", "Runs", "Events"];
  var factoryStates = [
    "Factory",
    "Factory · Air",
    "Factory · no history",
    "Factory · no matches",
    "Factory · loading",
    "Factory · expired",
    "Factory · unavailable",
    "Factory · failed read",
    "Factory · failures",
    "Factory · missing readings",
    "Factory · at capacity",
    "Factory · full history",
    "Factory · sharing off",
    "Factory · local owner",
    ...factoryViews
  ];
  var modes = [
    "Live",
    "Work board",
    "Review",
    "Run details",
    "Command",
    "New job",
    "New issue",
    "Release issue",
    "Receipt",
    "Offline target",
    "Uncertain submission",
    "Version changed",
    "Lost response",
    "Conflicting retry",
    "Machine details",
    "Manage machines",
    "Pair machine",
    "Revoke access",
    "Faults",
    "Chart table",
    "Layout",
    "Boards",
    "Sign in",
    "Local owner",
    "Loading",
    "Missing",
    "Stale",
    "Error",
    "Reconnecting",
    "Refresh failed",
    "Access denied",
    "Session expired",
    "Empty board",
    "Invalid issue",
    ...editViews,
    ...gridViews,
    ...archiveGridViews,
    ...gridNotices,
    ...historyViews,
    ...playbackViews,
    ...intervalViews,
    ...inspectionViews.filter((s) => ["Run · missing phase boundary", "Run · queue entered twice", "Run · cancelled while blocked", "Run · unobserved middle", "Run · job ended before start", "Run · no open waits", "Run · start without queue", "Run · blocked after queue", "Run · replaced phase reason", "Run · blocked then queued", "Run · unknown queue entry", "Run · start unobserved", "Run · immediate start", "Run · workflow refused", "Run · permission withdrawn", "Run · answer private", "Run · explicit answer", "Run · bounded answer", "Run · sharing blocked", "Run · answer unavailable", "Run · reported failure", "Run · execution unreported", "Run · remote executor", "Run · same instant", "Run · repeat acknowledged", "Run · released issue", "Run · translated result", "Run · long local ID", "Run · many reports", "Run · same name", "Run · previous claimant"].includes(s)).map((s) => s.replace("Run · ", "Trace · ")),
    ...liveEvents,
    ...reviewEvents,
    ...countViews,
    ...feedViews,
    ...ownerNotices,
    ...formerViews,
    ...pairViews,
    ...revokeViews,
    ...afterViews,
    ...directoryViews,
    ...machineViews,
    ...fleetViews,
    ...inspectionViews,
    ...progressReceipts,
    ...watchViews,
    ...traceViews,
    ...flowViews,
    ...flowReceipts,
    ...flowVisits,
    ...jobViews,
    ...jobReceipts,
    ...jobVisits,
    ...releaseViews,
    ...issueReceipts,
    ...issuedViews,
    ...draftViews,
    ...workViews,
    ...factoryStates,
    ...boardChoices.slice(1),
    ...accessStates.filter((s) => !["Sign in", "Session expired", "Access denied"].includes(s))
  ];

  // shared/mission/tileCatalog.ts (12-column unlimited-row geometry)
  var GRID_COLS = 12;
  var MIN_W = 2;
  var MAX_W = 12;
  var MIN_H = 2;
  var types = install([...originalTiles, "Telemetry chart", "Telemetry table", "Telemetry list"]).accepted;
  var nameOf = (tile) => (tile.title || "").trim() || tile.kind;
  var labelOf = (tile, tiles) => {
    const matches = tiles.filter((t) => nameOf(t) === nameOf(tile));
    return nameOf(tile) + (matches.length > 1 ? " · " + (matches.findIndex((t) => t.id === tile.id) + 1) + " of " + matches.length : "");
  };
  function clampGeometry(tile) {
    const w = Math.max(MIN_W, Math.min(MAX_W, Math.round(Number(tile.w) || (tile.wide ? 12 : 6))));
    const h = Math.max(MIN_H, Math.round(Number(tile.h) || (tile.tall ? 8 : 4)));
    const x = Math.max(0, Math.min(GRID_COLS - w, Math.round(Number(tile.x) || 0)));
    const y = Math.max(0, Math.round(Number(tile.y) || 0));
    return { ...tile, x, y, w, h, wide: w === 12, tall: h >= 8 };
  }
  function hasGeometry(tile) {
    return Number.isInteger(tile.x) && Number.isInteger(tile.y) && Number.isInteger(tile.w) && Number.isInteger(tile.h);
  }
  function overlaps(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
  }
  function findNextSpot(existing, w = 6, h = 4) {
    const cw = Math.max(MIN_W, Math.min(MAX_W, w));
    const ch = Math.max(MIN_H, h);
    for (let y = 0; y < 240; y++) {
      for (let x = 0; x <= GRID_COLS - cw; x++) {
        const probe = { x, y, w: cw, h: ch };
        if (!existing.some((t) => overlaps(probe, t))) return { x, y, w: cw, h: ch };
      }
    }
    const bottom = existing.reduce((m, t) => Math.max(m, (t.y || 0) + (t.h || 4)), 0);
    return { x: 0, y: bottom, w: cw, h: ch };
  }
  function resolveCollisions(tiles, anchorId = "") {
    const list = tiles.map((t) => clampGeometry(t));
    for (let pass = 0; pass < 48; pass++) {
      let moved = false;
      const ordered = [...list].sort((a, b) => {
        if (a.id === anchorId) return -1;
        if (b.id === anchorId) return 1;
        return a.y - b.y || a.x - b.x;
      });
      for (let i = 0; i < ordered.length; i++) {
        const a = ordered[i];
        for (let j = i + 1; j < ordered.length; j++) {
          const b = ordered[j];
          if (overlaps(a, b)) {
            b.y = a.y + a.h;
            moved = true;
          }
        }
      }
      if (!moved) break;
    }
    return list;
  }
  function ensureGeometry(items) {
    if (!items.length) return [];
    if (items.every(hasGeometry)) return resolveCollisions(items);
    const occupied = new Set();
    const isFree = (x, y, w, h) => {
      if (x < 0 || x + w > GRID_COLS || y < 0) return false;
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) if (occupied.has(x + dx + "," + (y + dy))) return false;
      return true;
    };
    const mark = (x, y, w, h) => {
      for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) occupied.add(x + dx + "," + (y + dy));
    };
    return items.map((item, idx) => {
      const t = { ...item };
      if (hasGeometry(t)) {
        const c = clampGeometry(t);
        if (isFree(c.x, c.y, c.w, c.h)) { mark(c.x, c.y, c.w, c.h); return c; }
      }
      const h = t.tall ? 8 : 4;
      if (items.length === 1 || t.wide) {
        for (let y = 0; y < 240; y++) {
          if (isFree(0, y, 12, h)) { mark(0, y, 12, h); return clampGeometry({ ...t, x: 0, y, w: 12, h }); }
        }
      }
      for (let y = 0; y < 240; y++) {
        if (isFree(0, y, 7, h)) { mark(0, y, 7, h); return clampGeometry({ ...t, x: 0, y, w: 7, h }); }
        if (isFree(7, y, 5, h)) { mark(7, y, 5, h); return clampGeometry({ ...t, x: 7, y, w: 5, h }); }
      }
      return clampGeometry({ ...t, x: 0, y: idx * 4, w: 12, h });
    });
  }
  function gridRowCount(tiles) {
    return Math.max(8, tiles.reduce((m, t) => Math.max(m, (t.y || 0) + (t.h || 4)), 0) + 2);
  }
  function createTile(kind, id, fields = {}) {
    const format = kind === "Telemetry chart" ? "Chart" : kind === "Telemetry table" ? "Table" : kind === "Telemetry list" ? "List" : "Default";
    return { kind, id, metric: "Both", title: kind, format, wide: false, tall: false, ...fields };
  }
  function defaultBoardTiles() {
    return [
      clampGeometry(createTile("Job counts", "0", { x: 0, y: 0, w: 7, h: 4 })),
      clampGeometry(createTile("Machines", "1", { x: 7, y: 0, w: 5, h: 4 })),
      clampGeometry(createTile("Runs", "2", { x: 0, y: 4, w: 7, h: 4 })),
      clampGeometry(createTile("Events", "3", { x: 7, y: 4, w: 5, h: 4 }))
    ];
  }
  function hydrate(items) {
    return ensureGeometry(items.map((item, i) => typeof item === "string" ? createTile(item, String(i)) : { ...item }));
  }
  function readLayout(board) {
    try {
      const saved = JSON.parse(localStorage.getItem("mission-demo-layout:" + board) || "null");
      if (!saved?.tiles?.length || !Array.isArray(saved.tiles)) return null;
      const seen = new Set();
      const tiles = [];
      for (const value of saved.tiles) {
        if (!value || typeof value.id !== "string" || !/^[A-Za-z0-9_-]{1,72}$/.test(value.id) || seen.has(value.id) || typeof value.kind !== "string" || !value.kind.trim() || value.kind.length > 70 || typeof value.title !== "string" || !value.title.trim() || value.title.length > 42 || typeof value.wide !== "boolean" || typeof value.tall !== "boolean") return null;
        seen.add(value.id);
        const kind = /^[A-Za-z0-9 -]+$/.test(value.kind) ? value.kind : "Unavailable view";
        const known = types.includes(kind);
        const chart = known && kind.startsWith("Telemetry ");
        const geomOk = value.x === void 0 && value.y === void 0 && value.w === void 0 && value.h === void 0 ||
          Number.isInteger(value.x) && Number.isInteger(value.y) && Number.isInteger(value.w) && Number.isInteger(value.h) &&
          value.x >= 0 && value.x <= 11 && value.y >= 0 && value.w >= MIN_W && value.w <= MAX_W && value.x + value.w <= GRID_COLS && value.h >= MIN_H;
        if (!geomOk) return null;
        const geom = hasGeometry(value) ? { x: value.x, y: value.y, w: value.w, h: value.h } : {};
        if (chart && (!["Both", "Waiting", "Active", "Reverse"].includes(value.metric) || value.source !== void 0 && value.source !== "" && value.source !== "training" && (typeof value.source !== "string" || !/^MC-[0-9]{2,6}$/.test(value.source)) || value.boardTotal !== void 0 && (typeof value.boardTotal !== "boolean" || value.boardTotal && (value.source !== "training" || ["Both", "Reverse"].includes(value.metric))) || value.bucket !== void 0 && ![60, 300].includes(value.bucket) || value.format !== void 0 && value.format !== createTile(kind, value.id).format || Object.keys(value).some((k) => !["id", "kind", "title", "tall", "wide", "metric", "source", "format", "bucket", "boardTotal", "x", "y", "w", "h"].includes(k)))) {
          tiles.push(createTile("Unsupported settings", value.id, { title: value.title, tall: value.tall, wide: value.wide, ...geom }));
          continue;
        }
        tiles.push(createTile(kind, value.id, {
          title: known || kind === value.kind ? value.title : "Unavailable view",
          tall: value.tall,
          wide: value.wide,
          ...geom,
          ...chart ? { source: value.source || "", bucket: value.bucket || 60, boardTotal: value.boardTotal === true } : {},
          metric: ["Both", "Waiting", "Active", "Reverse"].includes(value.metric) ? value.metric : "Both"
        }));
      }
      return {
        tiles: ensureGeometry(tiles),
        revision: Number.isSafeInteger(saved.revision) ? saved.revision : 0,
        scope: /^MC-\d+$/.test(saved.scope) ? String(saved.scope) : "",
        selected: Number.isSafeInteger(saved.selected) ? saved.selected : 0,
        range: [300, 900, 1800].includes(saved.range) ? Number(saved.range) : 900,
        table: saved.table === true,
        faults: saved.faults === true
      };
    } catch {
      return null;
    }
  }
  function writeLayout(settings, tiles, revision) {
    const { board, scope, range, table, faults, selected } = settings;
    const clean = tiles.map((t) => {
      const c = clampGeometry(t);
      const out = {
        id: c.id, kind: c.kind, title: c.title,
        wide: c.w === 12, tall: c.h >= 8,
        x: c.x, y: c.y, w: c.w, h: c.h,
        metric: c.metric || "Both",
        format: c.format || "Default"
      };
      if (c.kind.startsWith("Telemetry ")) {
        out.source = c.source || "";
        out.bucket = c.bucket || 60;
        out.boardTotal = c.boardTotal === true;
      }
      return out;
    });
    const payload = { revision, tiles: clean, scope, range, table, faults, selected };
    localStorage.setItem("mission-demo-layout:" + board, JSON.stringify(payload));
  }

  // Icons for edit chrome
  var ICONS = {
    grip: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><circle cx="9" cy="12" r="1"></circle><circle cx="9" cy="5" r="1"></circle><circle cx="9" cy="19" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="15" cy="5" r="1"></circle><circle cx="15" cy="19" r="1"></circle></svg>',
    settings: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M14 17H5"></path><path d="M19 7h-9"></path><circle cx="17" cy="17" r="3"></circle><circle cx="7" cy="7" r="3"></circle></svg>',
    trash: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>',
    corner: '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M10 4L4 10"></path><path d="M10 8L8 10"></path></svg>',
    undo: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>',
    redo: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="m15 14 5-5-5-5"></path><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"></path></svg>',
    reset: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>',
    plus: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>',
    chevronDown: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg>',
    close: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg>',
    arrowUp: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path></svg>',
    alert: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"></path><path d="M12 9v4"></path><path d="M12 17h.01"></path></svg>',
    chart: '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="icon" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="m19 9-5 5-4-4-3 3"></path></svg>'
  };

  function editToolbarHtml() {
    return `<section class="edit-toolbar" data-edit-toolbar="true" data-layout-editor="true" data-dirty="false" aria-label="Edit layout">
<div class="edit-toolbar__row">
  <div class="edit-toolbar__group">
    <span class="edit-toolbar__badge">Edit mode</span>
    <span class="edit-toolbar__grid-tag">12×∞</span>
    <strong data-layout-context="true">Home lab · Live</strong>
    <button class="btn btn--sm layout-editor__live-toggle" data-live-toggle="true" aria-expanded="false" aria-controls="layout-live-settings">Live settings${ICONS.chevronDown}</button>
  </div>
  <div class="edit-toolbar__add">
    <select class="select select--sm" data-tile-type="true" aria-label="Tile type"><option>Job counts</option><option>Machines</option><option>Runs</option><option>Events</option><option selected="">Telemetry chart</option><option>Telemetry table</option><option>Telemetry list</option></select>
    <button class="btn btn--sm" data-layout-add="true">${ICONS.plus}Add tile</button>
  </div>
  <div class="edit-toolbar__actions">
    <button class="btn btn--sm btn--icon" data-layout-undo="true" title="Undo change" aria-label="Undo change" disabled="">${ICONS.undo}</button>
    <button class="btn btn--sm btn--icon" data-layout-redo="true" title="Redo change" aria-label="Redo change" disabled="">${ICONS.redo}</button>
    <button class="btn btn--sm btn--ghost" data-layout-reset="true" title="Restore defaults">${ICONS.reset}Restore all tiles</button>
    <span class="layout-editor__state" data-save-state="true">No changes</span>
    <button class="btn btn--sm btn--ghost" data-layout-cancel="true">Cancel</button>
    <button class="btn btn--sm btn--primary" data-layout-save="true" aria-describedby="layout-live-description">Save layout</button>
  </div>
</div>
<div class="edit-toolbar__status" data-layout-status="true" tabindex="-1" role="status" aria-atomic="true">Cards are read-only while editing. Drag a card handle or use arrow keys to move, Shift+Arrow to resize.</div>
<p role="status" data-register-issue="true" class="series-editor__notice" hidden=""></p>
<div class="layout-editor__problem" role="alert" tabindex="-1" data-layout-error="true" hidden=""><strong data-layout-reason="true"></strong><p data-layout-help="true"></p><button class="btn btn--sm" data-layout-reload="true" hidden="">Load saved version</button><button class="btn btn--sm" data-layout-keep="true" hidden="">Keep my draft</button><button class="btn btn--sm" data-layout-retry="true" hidden="">Retry save</button></div>
<section class="layout-editor__live" id="layout-live-settings" aria-labelledby="layout-live-heading" hidden=""><div class="layout-editor__line"><h3 class="panel__title" id="layout-live-heading">When Live reopens</h3><span class="text-caption" data-live-comparison="true">Default settings</span></div><dl><div><dt>Machine</dt><dd><strong>All machines</strong><span hidden=""></span></dd></div><div><dt>Run</dt><dd><strong>All runs</strong><span hidden=""></span></dd></div><div><dt>Range</dt><dd><strong>15 min</strong><span hidden=""></span></dd></div><div><dt>Job counts</dt><dd><strong>Chart</strong><span hidden=""></span></dd></div><div><dt>Events</dt><dd><strong>All events</strong><span hidden=""></span></dd></div></dl><p data-live-explanation="true">Live loads fresh readings. The layout stores settings only.</p><span id="layout-live-description" class="sr-only">Live will reopen with All machines, All runs, 15 min, Chart, All events.</span></section>
</section>`;
  }

  function cardSettingsHtml() {
    return `<div class="dialog console__dialog dialog--lg" data-card-settings-modal="true"><section class="dialog__panel dialog__panel--lg" role="dialog" aria-modal="true" aria-labelledby="card-settings-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="card-settings-title" data-settings-heading="true" tabindex="-1">Card settings</h2><button class="dialog__close" aria-label="Close" data-modal-cancel="true">${ICONS.close}</button></div><div class="dialog__body form" tabindex="0"><div class="card-settings">
<div class="layout-editor__field"><label for="card-title-input">Card title</label><input id="card-title-input" class="input input--sm" data-tile-title="true" maxlength="42" aria-describedby="tile-title-note" aria-invalid="false"><p id="tile-title-note" class="layout-editor__hint" data-title-note="true" data-invalid="false">10 / 42 characters</p></div>
<div class="card-settings__geometry">
  <label class="layout-editor__field"><span>Column (1–12)</span><input type="number" min="1" max="12" class="input input--sm" data-card-col="true"></label>
  <label class="layout-editor__field"><span>Row (1+)</span><input type="number" min="1" max="200" class="input input--sm" data-card-row="true"></label>
  <label class="layout-editor__field"><span>Width (2–12)</span><input type="number" min="2" max="12" class="input input--sm" data-card-w="true"></label>
  <label class="layout-editor__field"><span>Height (2+)</span><input type="number" min="2" max="40" class="input input--sm" data-card-h="true"></label>
</div>
<div class="card-settings__presets" role="group" aria-label="Quick width presets"><span class="text-caption">Quick width:</span><button type="button" class="btn btn--sm" data-width-preset="4">4</button><button type="button" class="btn btn--sm" data-width-preset="6">6</button><button type="button" class="btn btn--sm" data-width-preset="7">7</button><button type="button" class="btn btn--sm" data-width-preset="8">8</button><button type="button" class="btn btn--sm" data-width-preset="12">12 (Full)</button></div>
<div data-events-settings="true" hidden=""><label class="layout-editor__field"><span>Events filter</span><select class="select select--sm" data-events-filter="true" aria-label="Events filter"><option value="all">All events</option><option value="faults">Faults only</option></select></label></div>
<div data-unavailable-settings="true" hidden=""><p class="layout-editor__hint" data-type-missing="true"></p><button type="button" class="btn btn--sm" data-repair-settings="true" hidden="">Replace with a chart</button></div>
<section class="series-editor" data-series-editor="true" hidden="" aria-label="Telemetry configuration"><div class="series-editor__frame"><div class="series-editor__fields"><div class="series-editor__pair"><label class="layout-editor__field">Presentation<select class="select select--sm" aria-label="Presentation" data-series-format="true"><option>Chart</option><option>Table</option><option>List</option></select></label><label class="layout-editor__field">Source<select class="select select--sm" aria-label="Source" data-series-source="true" aria-describedby="series-scope-help"></select></label></div><p class="series-editor__hint" id="series-scope-help" data-scope-help="true"></p><label class="layout-editor__field" data-bucket-options="true">Summary interval<select class="select select--sm" aria-label="Summary interval" data-series-bucket="true"><option value="60">1 minute</option><option value="300">5 minutes</option></select></label><fieldset class="series-editor__metrics" aria-describedby="settings-error"><legend>Metrics in display order</legend><div data-series-options="true"><div class="series-editor__row" data-choice-row="Active"><label><input type="checkbox" data-series-choice="Active" aria-label="Active jobs">Active jobs</label><button type="button" class="btn btn--sm btn--ghost" aria-label="Move Active first" data-series-first="Active">${ICONS.arrowUp}Move Active first</button></div><div class="series-editor__row" data-choice-row="Waiting"><label><input type="checkbox" data-series-choice="Waiting" aria-label="Waiting jobs">Waiting jobs</label><button type="button" class="btn btn--sm btn--ghost" aria-label="Move Waiting first" data-series-first="Waiting">${ICONS.arrowUp}Move Waiting first</button></div></div><label class="series-editor__total" data-series-board="true" hidden=""><input type="checkbox" data-board-total="true">Include board total</label><p class="series-editor__hint" data-series-total="true"></p></fieldset><div class="series-editor__issue" data-series-problem="true" hidden="">${ICONS.alert}<p role="alert" id="settings-error" data-series-error="true" tabindex="-1"></p><button type="button" class="btn btn--sm" data-series-recover="true">Use previous selection</button></div></div><div class="series-editor__preview"><div class="series-editor__line">${ICONS.chart}<h3 class="panel__title">Tile preview</h3></div><strong data-series-name="true"></strong><p data-series-context="true" class="series-editor__hint"></p><div data-series-preview="true" class="series-editor__values"></div><p data-series-resolution="true" class="series-editor__hint"></p><p data-series-effect="true" class="series-editor__hint"></p></div></div></section>
</div></div><div class="dialog__footer"><button type="button" class="btn btn--ghost card-settings__footer-delete" data-modal-delete="true">${ICONS.trash}Delete card</button><button type="button" class="btn btn--ghost" data-modal-cancel="true">Cancel</button><button type="button" class="btn btn--primary" data-modal-apply="true">Apply</button></div></section></div>`;
  }

  // shared/mission/previewGrid.ts (12-column initial preview states)
  function previewGrid(name, initial) {
    let grid = hydrate(initial);
    let id = grid[0]?.id || "";
    if (grid.some((t) => t.id === "settings")) id = "settings";
    switch (name) {
      case "empty layout":
        return { grid: [], id: "" };
      case "missing title":
        if (grid[0]) grid[0].title = "";
        return { grid, id: grid[0]?.id || "", openSettings: true };
      case "long tile name":
        if (grid[0]) grid[0].title = "Active and waiting jobs for release checks";
        return { grid, id: grid[0]?.id || "", openSettings: true };
      case "first chart": {
        const spot = findNextSpot(grid, 6, 4);
        const chart = clampGeometry(createTile("Telemetry chart", "chart-1", spot));
        grid.push(chart);
        return { grid, id: chart.id };
      }
      case "two of one type": {
        const s1 = findNextSpot(grid, 6, 4);
        const c1 = clampGeometry(createTile("Telemetry chart", "chart-1", s1));
        grid.push(c1);
        const s2 = findNextSpot(grid, 6, 4);
        const c2 = clampGeometry(createTile("Telemetry chart", "chart-2", s2));
        grid.push(c2);
        return { grid, id: c2.id };
      }
      case "valid drop":
      case "keyboard reorder":
      case "new reading order": {
        const ev = grid.find((t) => t.id === "3") || grid[grid.length - 1];
        if (ev) {
          ev.x = 0; ev.y = 0;
          grid = resolveCollisions(grid, ev.id);
          id = ev.id;
        }
        return { grid, id };
      }
      case "defaults restored":
        return { grid: defaultBoardTiles(), id: "0" };
      case "removed events":
        grid = grid.filter((t) => t.id !== "3");
        return { grid, id: grid[grid.length - 1]?.id || "" };
      case "full width and tall":
        if (grid[0]) { grid[0].w = 12; grid[0].h = 8; grid[0].x = 0; grid[0].y = 0; grid = resolveCollisions(grid, grid[0].id); }
        return { grid, id: grid[0]?.id || "" };
      case "tall comparison":
        if (grid[0]) { grid[0].h = 8; grid = resolveCollisions(grid, grid[0].id); }
        return { grid, id: grid[0]?.id || "" };
      case "full width":
      case "adapted preview":
      case "save interrupted":
      case "storage unavailable":
      case "newer saved layout":
      case "Review save interrupted":
      case "revision comparison":
      case "saving changes":
        if (grid[0]) { grid[0].w = 12; grid[0].x = 0; grid = resolveCollisions(grid, grid[0].id); }
        return { grid, id: grid[0]?.id || "" };
      case "missing plugin":
        return { grid, id: "retained" };
      case "last position":
        return { grid, id: grid[grid.length - 1]?.id || "" };
      case "revert all edits":
        if (grid[0]) grid[0].title = "My dashboard";
        if (grid[1]) grid[1].h = 8;
        grid = grid.filter((_, i) => i !== 2);
        grid = resolveCollisions(grid, grid[1]?.id || "");
        return { grid, id: grid[0]?.id || "" };
      case "unused grid slot":
        if (grid[1]) { grid[1].x = 0; grid[1].y = 4; grid[1].w = 12; grid = resolveCollisions(grid, grid[1].id); id = grid[1].id; }
        return { grid, id };
    }
    return { grid, id };
  }

  // shared/mission/bindGrid.ts
  function bindGrid(grid, scene) {
    const controller = new AbortController();
    const opts = { signal: controller.signal };
    const doc = grid.ownerDocument;
    const scroller = () => grid.closest(".tile-grid-stage") || grid;
    const rows = () => Array.from(grid.querySelectorAll(":scope > [data-tile-id]"));
    const trigger = (row) => row.querySelector("[data-maximize]");
    const find = (id) => rows().find((el) => el.dataset.tileId === id);
    let current = grid.dataset.maximized ?? initialFocus(scene), top = 0;
    let order = rows().map((row) => row.dataset.tileId);
    function draw() {
      if (!find(current)) current = "";
      grid.dataset.maximized = current;
      const editing = grid.dataset.editing === "true";
      const items = rows();
      const tiles = ensureGeometry(items.map((row) => JSON.parse(row.dataset.tile)));
      items.forEach((row, i) => {
        const tile = tiles[i], button = trigger(row);
        const selected = !editing && current === tile.id;
        row.hidden = !editing && !!current && !selected;
        row.dataset.wide = String(tile.w === 12);
        row.dataset.tall = String(tile.h >= 8);
        row.dataset.kind = tile.kind;
        row.dataset.focused = String(selected);
        row.style.setProperty("--col-start", String(tile.x + 1));
        row.style.setProperty("--col-span", String(tile.w));
        row.style.setProperty("--row-start", String(tile.y + 1));
        row.style.setProperty("--row-span", String(tile.h));
        if (button) {
          button.setAttribute("aria-label", (selected ? "Restore " : "Maximize ") + labelOf(tile, tiles));
          button.setAttribute("aria-pressed", String(selected));
          button.title = selected ? "Restore all tiles (Escape)" : "Maximize " + tile.title;
        }
      });
    }
    function focus(id) {
      const row = find(id);
      if (row) trigger(row)?.focus({ preventScroll: true });
    }
    function toggle(id) {
      if (grid.dataset.editing === "true") return;
      const box = scroller();
      if (current) {
        current = "";
        draw();
        box.scrollTop = top;
        focus(id);
        find(id)?.scrollIntoView({ block: "nearest" });
      } else {
        top = box.scrollTop;
        current = id;
        draw();
        box.scrollTop = 0;
        focus(id);
        const parent = find(id);
        if (parent) parent.scrollTop = 0;
        if (grid.getBoundingClientRect().top < 0) grid.scrollIntoView({ block: "start" });
      }
      const msg = grid.querySelector("[data-grid-announcement]");
      if (msg) msg.textContent = current ? "Maximized. Press Escape to restore." : "All tiles restored.";
    }
    grid.addEventListener("click", (e) => {
      const button = e.target.closest("button");
      if (!button?.matches("[data-maximize]")) return;
      e.stopPropagation();
      toggle(button.closest("[data-tile-id]").dataset.tileId);
    }, opts);
    doc.addEventListener("keydown", (e) => {
      if (!current || grid.dataset.editing === "true" || e.key !== "Escape" || doc.querySelector('[role="dialog"]') || e.defaultPrevented) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      toggle(current);
    }, { ...opts, capture: true });
    draw();
    return {
      sync() {
        const removed = current && !find(current);
        const slot = Math.max(0, order.indexOf(current));
        order = rows().map((row) => row.dataset.tileId);
        draw();
        if (removed && order.length && grid.dataset.editing !== "true") {
          const next = order[Math.min(slot, order.length - 1)];
          const restore = () => {
            if (!grid.isConnected) return;
            if (grid.closest("[inert]")) {
              requestAnimationFrame(restore);
              return;
            }
            focus(next);
            find(next)?.scrollIntoView({ block: "nearest" });
          };
          requestAnimationFrame(restore);
        }
      },
      dispose() { controller.abort(); }
    };
  }

  var samples = {
    "Job counts": '<div class="tile-grid__cell" data-tile-id="0" data-tile="{&quot;kind&quot;:&quot;Job counts&quot;,&quot;id&quot;:&quot;0&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Job counts&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Job counts" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-0" data-maximize="true" aria-label="Maximize Job counts" aria-pressed="false" title="Maximize Job counts"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile job-count" data-count-panel="true" data-input="{&quot;mode&quot;:&quot;jobs&quot;,&quot;records&quot;:[{&quot;id&quot;:&quot;E-1&quot;,&quot;at&quot;:836,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7834&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:34,&quot;sequence&quot;:1},{&quot;id&quot;:&quot;E-2&quot;,&quot;at&quot;:840,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7834&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:34,&quot;sequence&quot;:2,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-3&quot;,&quot;at&quot;:646,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7833&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:33,&quot;sequence&quot;:3},{&quot;id&quot;:&quot;E-4&quot;,&quot;at&quot;:650,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7833&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:33,&quot;sequence&quot;:4,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-5&quot;,&quot;at&quot;:720,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7833&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:33,&quot;sequence&quot;:5},{&quot;id&quot;:&quot;E-6&quot;,&quot;at&quot;:576,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7832&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:32,&quot;sequence&quot;:6},{&quot;id&quot;:&quot;E-7&quot;,&quot;at&quot;:580,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7832&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:32,&quot;sequence&quot;:7,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-8&quot;,&quot;at&quot;:625,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7832&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:32,&quot;sequence&quot;:8},{&quot;id&quot;:&quot;E-9&quot;,&quot;at&quot;:116,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:30,&quot;sequence&quot;:9},{&quot;id&quot;:&quot;E-10&quot;,&quot;at&quot;:120,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:30,&quot;sequence&quot;:10,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-11&quot;,&quot;at&quot;:300,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:30,&quot;sequence&quot;:11},{&quot;id&quot;:&quot;E-12&quot;,&quot;at&quot;:660,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:30,&quot;sequence&quot;:12},{&quot;id&quot;:&quot;E-13&quot;,&quot;at&quot;:420,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830B&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:30,&quot;sequence&quot;:13},{&quot;id&quot;:&quot;E-14&quot;,&quot;at&quot;:420,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830B&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:30,&quot;sequence&quot;:14},{&quot;id&quot;:&quot;E-15&quot;,&quot;at&quot;:540,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830B&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:30,&quot;sequence&quot;:15},{&quot;id&quot;:&quot;E-16&quot;,&quot;at&quot;:196,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:29,&quot;sequence&quot;:16},{&quot;id&quot;:&quot;E-17&quot;,&quot;at&quot;:200,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:29,&quot;sequence&quot;:17,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-18&quot;,&quot;at&quot;:240,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:29,&quot;sequence&quot;:18},{&quot;id&quot;:&quot;E-19&quot;,&quot;at&quot;:300,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:29,&quot;sequence&quot;:19},{&quot;id&quot;:&quot;E-20&quot;,&quot;at&quot;:266,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:28,&quot;sequence&quot;:20},{&quot;id&quot;:&quot;E-21&quot;,&quot;at&quot;:270,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:28,&quot;sequence&quot;:21,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-22&quot;,&quot;at&quot;:380,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:28,&quot;sequence&quot;:22},{&quot;id&quot;:&quot;E-23&quot;,&quot;at&quot;:540,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:28,&quot;sequence&quot;:23},{&quot;id&quot;:&quot;E-24&quot;,&quot;at&quot;:41,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:27,&quot;sequence&quot;:24},{&quot;id&quot;:&quot;E-25&quot;,&quot;at&quot;:45,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:27,&quot;sequence&quot;:25,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-26&quot;,&quot;at&quot;:75,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:27,&quot;sequence&quot;:26},{&quot;id&quot;:&quot;E-27&quot;,&quot;at&quot;:480,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:27,&quot;sequence&quot;:27},{&quot;id&quot;:&quot;E-28&quot;,&quot;at&quot;:81,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:26,&quot;sequence&quot;:28},{&quot;id&quot;:&quot;E-29&quot;,&quot;at&quot;:85,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:26,&quot;sequence&quot;:29,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-30&quot;,&quot;at&quot;:145,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:26,&quot;sequence&quot;:30},{&quot;id&quot;:&quot;E-31&quot;,&quot;at&quot;:260,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:26,&quot;sequence&quot;:31}],&quot;until&quot;:900,&quot;duration&quot;:900,&quot;source&quot;:&quot;All connectors&quot;,&quot;quality&quot;:&quot;&quot;,&quot;table&quot;:false,&quot;format&quot;:&quot;Default&quot;,&quot;names&quot;:{&quot;MC-07&quot;:&quot;Studio&quot;,&quot;MC-12&quot;:&quot;Air&quot;,&quot;MC-18&quot;:&quot;Mini&quot;,&quot;MC-24&quot;:&quot;Pro&quot;},&quot;archived&quot;:false,&quot;metrics&quot;:[&quot;active&quot;,&quot;waiting&quot;],&quot;evidence&quot;:false}" tabindex="0" data-count-key="All connectors|jobs|counts" data-started="true"><div class="console__head"><h2 class="panel__title">Job counts</h2><div class="segmented" role="group" aria-label="Display job counts" data-count-display="true"><button data-count-view="chart" aria-pressed="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-line icon" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="m19 9-5 5-4-4-3 3"></path></svg> Chart</button><button data-count-view="table" aria-pressed="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-table2 lucide-table-2 icon" aria-hidden="true"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"></path></svg> Table</button></div></div><div class="job-count__body"><div class="job-count__empty" data-count-empty="true" hidden=""><h3 data-count-heading="true" class="panel__title"></h3><p class="empty__text" data-count-explanation="true"></p><button class="btn btn--sm" data-count-retry="true">Retry counts</button></div><div data-count-content="true"><div class="job-count__values" data-count-summary="true" style="--count-series: 2;"><div class="job-count__metric" data-count-metric="active"><div class="job-count__metric-head"><span class="job-count__chip"></span><strong class="mono" data-count-number="">2</strong><span>Active</span></div><span class="job-count__hint" data-status="Reported">2 runs</span></div><div class="job-count__metric" data-count-metric="waiting"><div class="job-count__metric-head"><span class="job-count__chip"></span><strong class="mono" data-count-number="">1</strong><span>Waiting</span></div><span class="job-count__hint" data-status="Reported">1 queued · 0 blocked</span></div></div><div class="job-count__basis"><span data-count-quality="true" data-quality="Tracked jobs">Tracked jobs</span><button data-count-disclose="true" aria-expanded="false">Count details <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button></div><div class="job-count__evidence" data-count-evidence="true" role="region" aria-label="Count details" tabindex="0" hidden=""></div><div class="job-count__chart" data-count-chart="true"><div class="job-count__graph" data-count-plot="true" role="slider" aria-label="Inspect job counts" tabindex="0" aria-valuemin="0" aria-valuemax="27" aria-valuenow="27" aria-valuetext="10:15:00 UTC · Active · 2 jobs · Waiting · 1 job · All connectors" title="Select a time. Use arrow keys, Home or End to inspect observations."><div class="job-count__y" aria-hidden="true" data-count-axis="true"><span class="mono" style="top: 100%;">0</span><span class="mono" style="top: 75%;">1</span><span class="mono" style="top: 50%;">2</span><span class="mono" style="top: 25%;">3</span><span class="mono" style="top: 0%;">4</span></div><div class="job-count__plot" aria-hidden="true" data-count-lines="true"><span class="job-count__unknown" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0); width: calc((100% - 2 * var(--space-2)) * 0.04555555555555555);"></span><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 H100" vector-effect="non-scaling-stroke"></path><path d="M0 75 H100" vector-effect="non-scaling-stroke"></path><path d="M0 50 H100" vector-effect="non-scaling-stroke"></path><path d="M0 25 H100" vector-effect="non-scaling-stroke"></path><path d="M0 0 H100" vector-effect="non-scaling-stroke"></path><path d=" M4.555555555555555 100 H5 H8.333333333333332 V75 H9 H9.444444444444445 H12.88888888888889 H13.333333333333334 H16.11111111111111 V50 H21.777777777777775 H22.22222222222222 H26.666666666666668 V25 H28.888888888888886 V50 H29.555555555555557 H30 H33.33333333333333 H42.22222222222222 V25 H46.666666666666664 V0 H53.333333333333336 V25 H60 V75 H64 H64.44444444444444 H69.44444444444444 V50 H71.77777777777777 H72.22222222222221 H73.33333333333333 V75 H80 V50 H92.88888888888889 H93.33333333333333 H100" vector-effect="non-scaling-stroke" data-series-line="active"></path><path d=" M4.555555555555555 100 H5 V75 H8.333333333333332 V100 H9 H9.444444444444445 V75 H12.88888888888889 H13.333333333333334 V50 H16.11111111111111 V75 H21.777777777777775 H22.22222222222222 V50 H26.666666666666668 V75 H28.888888888888886 H29.555555555555557 H30 V50 H33.33333333333333 V75 H42.22222222222222 V100 H46.666666666666664 H53.333333333333336 H60 H64 H64.44444444444444 V75 H69.44444444444444 V100 H71.77777777777777 H72.22222222222221 V75 H73.33333333333333 H80 V100 H92.88888888888889 H93.33333333333333 V75 H100" vector-effect="non-scaling-stroke" data-series-line="waiting"></path></svg><span class="job-count__point" data-series-mark="active" data-at="41" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.04555555555555555); top: 100%;"></span><span class="job-count__point" data-series-mark="active" data-at="45" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.05); top: 100%;"></span><span class="job-count__point" data-series-mark="active" data-at="75" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.08333333333333331); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="81" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="85" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="116" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1288888888888889); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="120" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.13333333333333333); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="145" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1611111111111111); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="196" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.21777777777777774); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="200" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.2222222222222222); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="240" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.26666666666666666); top: 25%;"></span><span class="job-count__point" data-series-mark="active" data-at="260" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.28888888888888886); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="266" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.29555555555555557); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="270" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.3); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="300" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.33333333333333326); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="380" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4222222222222222); top: 25%;"></span><span class="job-count__point" data-series-mark="active" data-at="420" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4666666666666666); top: 0%;"></span><span class="job-count__point" data-series-mark="active" data-at="480" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.5333333333333333); top: 25%;"></span><span class="job-count__point" data-series-mark="active" data-at="540" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="576" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.64); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="580" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="625" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6944444444444444); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="646" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7177777777777777); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="650" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7222222222222221); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="660" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7333333333333333); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="720" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.8); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="836" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9288888888888889); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="840" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9333333333333332); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="41" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.04555555555555555); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="45" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.05); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="75" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.08333333333333331); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="81" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="85" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="116" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1288888888888889); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="120" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.13333333333333333); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="145" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1611111111111111); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="196" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.21777777777777774); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="200" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.2222222222222222); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="240" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.26666666666666666); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="260" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.28888888888888886); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="266" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.29555555555555557); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="270" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.3); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="300" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.33333333333333326); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="380" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4222222222222222); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="420" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4666666666666666); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="480" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.5333333333333333); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="540" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="576" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.64); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="580" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="625" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6944444444444444); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="646" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7177777777777777); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="650" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7222222222222221); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="660" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7333333333333333); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="720" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.8); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="836" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9288888888888889); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="840" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9333333333333332); top: 75%;"></span></div><span data-count-mark="true" class="job-count__marker" aria-hidden="true" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 1);"></span></div><div data-count-time="true" class="job-count__time mono"><span>10:00</span><span>10:07</span><span>10:15</span></div></div><div data-count-grid="true" class="job-count__grid" role="region" aria-label="Observed job counts" tabindex="0" hidden=""></div><div data-count-brief="true" class="job-count__brief" hidden=""></div><div class="job-count__readout"><div class="job-count__step" data-count-step="true"><button class="btn btn--sm btn--icon" data-count-prev="true" aria-label="Earlier observation"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left icon" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></button><button class="btn btn--sm btn--icon" data-count-next="true" aria-label="Later observation" disabled=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button></div><span data-count-label="true" role="status" aria-atomic="true"><span class="mono">Through 10:15:00 UTC</span><span>All connectors · jobs</span></span><button data-count-latest="true" class="btn btn--sm btn--ghost" hidden=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw icon" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>Show latest</button></div><p class="job-count__note" data-count-gap="true">Shading marks time before the first job report.</p></div></div></section></div>',
    "Machines": '<div class="tile-grid__cell" data-tile-id="1" data-tile="{&quot;kind&quot;:&quot;Machines&quot;,&quot;id&quot;:&quot;1&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Machines&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Machines" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-1" data-maximize="true" aria-label="Maximize Machines" aria-pressed="false" title="Maximize Machines"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile" tabindex="0"><div class="console__head"><h2 class="panel__title">Machines</h2><button class="btn btn--sm btn--ghost">Manage</button></div><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Studio</span> <span class="text-caption mono">MC-07</span><span class="console__block text-caption">Prompts · Build v3.4 · Test v2.1</span><span class="console__block text-caption">2 outstanding claims</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--ok"></span><span data-feed-health="true">Online</span></span><span class="console__block mono text-muted" data-feed-age="10:14:57 UTC">3 s ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Air</span> <span class="text-caption mono">MC-12</span><span class="console__block text-caption">Prompts · Build v3.4</span><span class="console__block text-caption">1 outstanding claim</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--ok"></span><span data-feed-health="true">Online</span></span><span class="console__block mono text-muted" data-feed-age="10:14:52 UTC">8 s ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Mini</span> <span class="text-caption mono">MC-18</span><span class="console__block text-caption">Prompts · Build v3.4</span><span class="console__block text-caption">0 outstanding claims</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--offline"></span><span data-feed-health="true">Offline</span></span><span class="console__block mono text-muted" data-feed-age="10:11:22 UTC">3 min ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Pro</span> <span class="text-caption mono">MC-24</span><span class="console__block text-caption">Prompts · Test v2.0</span><span class="console__block text-caption">0 outstanding claims</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--offline"></span><span data-feed-health="true">API down</span></span><span class="console__block mono text-muted" data-feed-age="10:14:48 UTC">12 s ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button></section></div>',
    "Runs": '<div class="tile-grid__cell" data-tile-id="2" data-tile="{&quot;kind&quot;:&quot;Runs&quot;,&quot;id&quot;:&quot;2&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Runs&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Runs" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-2" data-maximize="true" aria-label="Maximize Runs" aria-pressed="false" title="Maximize Runs"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile" tabindex="0"><div class="console__head"><h2 class="panel__title">Runs</h2><span data-run-count="true" class="badge badge--count">10</span></div><button class="console__row" data-run-row="34" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#34</span><span class="console__grow"><span class="job-list__title">Verify checkout flow</span><span class="console__block text-caption">Job · Queued · Waiting for capacity · <span class="mono">Studio</span></span></span><span class="status-label status-label--queued">Claimed</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="33" data-reporter="MC-12" aria-pressed="false"><span class="panel__meta panel__meta--mono">#33</span><span class="console__grow"><span class="job-list__title">Audit keyboard navigation</span><span class="console__block text-caption"><span class="mono">Air</span></span></span><span class="status-label status-label--running">Running</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="32" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#32</span><span class="console__grow"><span class="job-list__title">Build release package</span><span class="console__block text-caption"><span class="mono">Studio</span></span></span><span class="status-label status-label--running">Running</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="31" data-reporter="MC-24" aria-pressed="false"><span class="panel__meta panel__meta--mono">#31</span><span class="console__grow"><span class="job-list__title">Check deployment target</span><span class="console__block text-caption">Inspection required · <span class="mono">Pro</span></span></span><span class="status-label status-label--failed">Failed</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="30" data-reporter="MC-18" aria-pressed="false"><span class="panel__meta panel__meta--mono">#30</span><span class="console__grow"><span class="job-list__title">Generate release notes</span><span class="console__block text-caption"><span class="mono">Mini</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="29" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#29</span><span class="console__grow"><span class="job-list__title">Check asset sizes</span><span class="console__block text-caption"><span class="mono">Studio</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="28" data-reporter="MC-12" aria-pressed="false"><span class="panel__meta panel__meta--mono">#28</span><span class="console__grow"><span class="job-list__title">Test navigation</span><span class="console__block text-caption"><span class="mono">Air</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="27" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#27</span><span class="console__grow"><span class="job-list__title">Build web preview</span><span class="console__block text-caption"><span class="mono">Studio</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="26" data-reporter="MC-12" aria-pressed="false"><span class="panel__meta panel__meta--mono">#26</span><span class="console__grow"><span class="job-list__title">Lint templates</span><span class="console__block text-caption"><span class="mono">Air</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="23" data-reporter="MC-18" aria-pressed="false"><span class="panel__meta panel__meta--mono">#23</span><span class="console__grow"><span class="job-list__title">Prepare weekly digest</span><span class="console__block text-caption">Awaiting claim · <span class="mono">Mini</span></span></span><span class="status-label status-label--queued">Ready</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><div class="empty" data-no-runs="true" hidden=""><p class="empty__text">No runs in this selection.</p></div></section></div>',
    "Events": '<div class="tile-grid__cell" data-tile-id="3" data-tile="{&quot;kind&quot;:&quot;Events&quot;,&quot;id&quot;:&quot;3&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Events&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Events" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-3" data-maximize="true" aria-label="Maximize Events" aria-pressed="false" title="Maximize Events"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile event-log" tabindex="0" data-event-log="true" data-event-from="0" data-event-until="900" data-event-source="" data-event-run="0" data-faults="false" data-event-choice="0"><div class="console__head"><h2 class="panel__title">Events</h2><div class="segmented" role="group" aria-label="Filter events"><button data-event-mode="all" aria-pressed="true">All</button><button data-event-mode="faults" aria-pressed="false">Faults</button></div></div><div class="event-log__strip"><span data-event-count="true" role="status">51 events · 2 faults</span><span>Newest first · UTC</span></div><p hidden="" data-events-status="true" role="status" class="event-log__hint"></p><div class="event-log__selected" data-event-selected="true" hidden=""><div class="event-log__note"><strong data-event-title="true" role="status" aria-atomic="true"></strong><button class="btn btn--icon btn--sm" data-clear-event="true" aria-label="Clear event selection"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><p data-event-detail="true"></p><div class="event-log__actions"><details><summary>Evidence</summary><p data-event-command="true"></p><p class="mono" data-event-meta="true"></p><p class="mono" data-event-receipt="true"></p></details><button class="btn btn--sm btn--ghost" data-next-tied="true">Same time</button><button class="btn btn--sm" data-event-locate="true">Locate in run</button></div></div><div data-event-list="true" class="event-log__list" role="group" aria-label="Observations, newest time first. Use Up, Down, Home and End to move, then Enter to select."><button class="console__row event-log__row" data-observed="840" data-related="34" data-reporter="MC-07" data-event-sequence="51" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7834 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="0"><span class="event-log__time mono"><time datetime="2026-12-22T10:14:00Z">10:14:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7834 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="836" data-related="34" data-reporter="MC-07" data-event-sequence="50" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7834 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:56Z">10:13:56</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7834 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="826" data-related="34" data-reporter="MC-07" data-event-sequence="49" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:46Z">10:13:46</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="820" data-related="34" data-reporter="MC-07" data-event-sequence="47" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:40Z">10:13:40</time><span data-tie="true">1 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="820" data-related="23" data-reporter="MC-18" data-event-sequence="48" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Target offline" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:40Z">10:13:40</time><span data-tie="true">2 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Target offline</span><span class="console__block text-caption mono">#23 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="780" data-related="31" data-reporter="MC-24" data-event-sequence="46" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Pro · MC-24" data-fault="true" data-explanation="Acceptance uncertain. Inspect Tutti before retrying." data-command="Failed" data-event-title="Command · Failed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:00Z">10:13:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label console__error"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>Command · Failed</span><span class="console__block text-caption">Acceptance uncertain. Inspect Tutti before retrying.</span><span class="console__block text-caption mono">#31 · Pro · MC-24</span></span></button><button class="console__row event-log__row" data-observed="745" data-related="31" data-reporter="MC-24" data-event-sequence="45" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Pro · MC-24" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:12:25Z">10:12:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#31 · Pro · MC-24</span></span></button><button class="console__row event-log__row" data-observed="730" data-related="31" data-reporter="MC-24" data-event-sequence="44" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Pro · MC-24" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:12:10Z">10:12:10</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#31 · Pro · MC-24</span></span></button><button class="console__row event-log__row" data-observed="720" data-related="33" data-reporter="MC-12" data-event-sequence="43" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:12:00Z">10:12:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="660" data-related="30" data-reporter="MC-18" data-event-sequence="42" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:11:00Z">10:11:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="650" data-related="33" data-reporter="MC-12" data-event-sequence="41" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7833 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:50Z">10:10:50</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7833 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="646" data-related="33" data-reporter="MC-12" data-event-sequence="40" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7833 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:46Z">10:10:46</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7833 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="625" data-related="32" data-reporter="MC-07" data-event-sequence="39" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:25Z">10:10:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="621" data-related="33" data-reporter="MC-12" data-event-sequence="38" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:21Z">10:10:21</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="615" data-related="33" data-reporter="MC-12" data-event-sequence="37" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:15Z">10:10:15</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="580" data-related="32" data-reporter="MC-07" data-event-sequence="36" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7832 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:40Z">10:09:40</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7832 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="576" data-related="32" data-reporter="MC-07" data-event-sequence="35" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7832 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:36Z">10:09:36</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7832 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="556" data-related="32" data-reporter="MC-07" data-event-sequence="34" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:16Z">10:09:16</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="550" data-related="32" data-reporter="MC-07" data-event-sequence="33" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:10Z">10:09:10</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="540" data-related="28" data-reporter="MC-12" data-event-sequence="32" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:00Z">10:09:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="480" data-related="27" data-reporter="MC-07" data-event-sequence="31" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:08:00Z">10:08:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="420" data-related="30" data-reporter="MC-18" data-event-sequence="30" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Verification job created" data-command="Running" data-event-title="T-7830B · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:07:00Z">10:07:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830B · Accepted</span><span class="console__block text-caption">Verification job created</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="380" data-related="28" data-reporter="MC-12" data-event-sequence="29" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:06:20Z">10:06:20</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="360" data-related="30" data-reporter="MC-18" data-event-sequence="28" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Job status reconciled" data-command="Running" data-event-title="Reporting · Resumed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:06:00Z">10:06:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Reporting · Resumed</span><span class="console__block text-caption">Job status reconciled</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="300" data-related="30" data-reporter="MC-18" data-event-sequence="26" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:05:00Z">10:05:00</time><span data-tie="true">1 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="300" data-related="29" data-reporter="MC-07" data-event-sequence="27" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:05:00Z">10:05:00</time><span data-tie="true">2 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="270" data-related="28" data-reporter="MC-12" data-event-sequence="25" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7828 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:30Z">10:04:30</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7828 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="266" data-related="28" data-reporter="MC-12" data-event-sequence="24" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7828 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:26Z">10:04:26</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7828 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="260" data-related="26" data-reporter="MC-12" data-event-sequence="23" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:20Z">10:04:20</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="246" data-related="28" data-reporter="MC-12" data-event-sequence="22" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:06Z">10:04:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="240" data-related="29" data-reporter="MC-07" data-event-sequence="20" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:00Z">10:04:00</time><span data-tie="true">1 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="240" data-related="28" data-reporter="MC-12" data-event-sequence="21" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:00Z">10:04:00</time><span data-tie="true">2 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="200" data-related="29" data-reporter="MC-07" data-event-sequence="19" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7829 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:20Z">10:03:20</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7829 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="196" data-related="29" data-reporter="MC-07" data-event-sequence="18" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7829 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:16Z">10:03:16</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7829 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="186" data-related="29" data-reporter="MC-07" data-event-sequence="17" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:06Z">10:03:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="180" data-related="29" data-reporter="MC-07" data-event-sequence="16" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:00Z">10:03:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="170" data-related="30" data-reporter="MC-18" data-event-sequence="15" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="true" data-explanation="Telemetry gap" data-command="Claimed" data-event-title="Reporting · Interrupted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:02:50Z">10:02:50</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label console__error"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>Reporting · Interrupted</span><span class="console__block text-caption">Telemetry gap</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="145" data-related="26" data-reporter="MC-12" data-event-sequence="14" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:02:25Z">10:02:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="120" data-related="30" data-reporter="MC-18" data-event-sequence="13" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7830 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:02:00Z">10:02:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="116" data-related="30" data-reporter="MC-18" data-event-sequence="12" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7830 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:56Z">10:01:56</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="85" data-related="26" data-reporter="MC-12" data-event-sequence="11" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7826 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:25Z">10:01:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7826 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="81" data-related="26" data-reporter="MC-12" data-event-sequence="10" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7826 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:21Z">10:01:21</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7826 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="75" data-related="27" data-reporter="MC-07" data-event-sequence="9" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:15Z">10:01:15</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="66" data-related="26" data-reporter="MC-12" data-event-sequence="8" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:06Z">10:01:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="60" data-related="26" data-reporter="MC-12" data-event-sequence="7" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:00Z">10:01:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="45" data-related="27" data-reporter="MC-07" data-event-sequence="6" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7827 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:45Z">10:00:45</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7827 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="41" data-related="27" data-reporter="MC-07" data-event-sequence="5" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7827 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:41Z">10:00:41</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7827 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="21" data-related="27" data-reporter="MC-07" data-event-sequence="4" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:21Z">10:00:21</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="15" data-related="27" data-reporter="MC-07" data-event-sequence="3" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:15Z">10:00:15</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="6" data-related="30" data-reporter="MC-18" data-event-sequence="2" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:06Z">10:00:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="0" data-related="30" data-reporter="MC-18" data-event-sequence="1" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:00Z">10:00:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button></div><div class="empty" data-no-events="true" hidden=""><p class="empty__text" data-blank-events="true">No events in this interval.</p><button class="btn btn--sm" data-all-events="true" hidden="">Show all events</button></div></section></div>'
  };

  // layout-browser.ts (in-place 12-column edit mode + Card settings modal)
  var active = new WeakSet();
  var template = (html) => {
    const t = document.createElement("template");
    t.innerHTML = html;
    return t.content.firstElementChild;
  };
  function mount(grid) {
    if (active.has(grid)) return;
    active.add(grid);
    const shell = grid.closest(".console__shell");
    if (!shell) return;
    const stage = grid.closest(".tile-grid-stage") || grid.parentElement;
    const get = (s) => shell.querySelector(s);
    const rows = () => Array.from(grid.querySelectorAll(":scope > [data-tile-id]"));
    const tiles = () => ensureGeometry(rows().map((row) => JSON.parse(row.dataset.tile)));
    const opener = get('[aria-label="Edit layout"]');
    const scope = get('[aria-label="Machine filter"]'), span = get('[aria-label="Trailing range"]');
    const review = get("[data-playback]");
    const live = get("[data-live-return]");
    const board = get("[data-choose-board] bdi")?.textContent || "Home lab";
    const scene = grid.dataset.gridScene || "";
    const notice = get("[data-layout-notice]");
    const controls = bindGrid(grid, scene);
    let saved = readLayout(board);
    function presentation() {
      const option = get('[data-kind="Job counts"] [data-count-view=table]');
      const events = get("[data-event-log]");
      return {
        table: option ? option.getAttribute("aria-pressed") === "true" : !review && !!saved?.table,
        faults: events ? events.dataset.faults === "true" : !review && !!saved?.faults
      };
    }
    let revision = saved?.revision || 0;
    const base = new Map();
    for (const row of rows()) {
      if (!base.has(row.dataset.kind)) {
        const clone = row.cloneNode(true);
        clone.querySelector("[data-card-chrome]")?.remove();
        clone.querySelectorAll("[data-resize]").forEach((n) => n.remove());
        clone.removeAttribute("data-editing");
        const sec = clone.querySelector("section.console__tile");
        if (sec) sec.inert = false;
        base.set(row.dataset.kind, clone);
      }
    }
    function dispose(row) {
      document.dispatchEvent(new CustomEvent("layout-unmounted", { detail: row }));
      row.remove();
    }
    function update(placement, options = {}) {
      const normalized = ensureGeometry(placement);
      const editing = !!options.editing;
      const focus = grid.dataset.maximized;
      const old = new Map(rows().map((row) => [row.dataset.tileId, row]));
      const count = get("[data-count-panel]");
      const { table } = presentation();
      const next = [];
      for (const tile of normalized) {
        const existing = old.get(tile.id);
        const before = existing ? JSON.parse(existing.dataset.tile) : null;
        const wasUnavailable = !!before && !types.includes(before.kind) && types.includes(tile.kind);
        const changed = !!before && (before.kind !== tile.kind || before.metric !== tile.metric || before.source !== tile.source || before.format !== tile.format || before.bucket !== tile.bucket || before.boardTotal !== tile.boardTotal);
        const seed = base.get(tile.kind) || base.get(tile.format !== "Default" ? "Job counts" : "") || template(samples[tile.kind] || samples["Job counts"]);
        const row = (existing && !wasUnavailable) ? existing : seed.cloneNode(true);
        if (wasUnavailable && existing) dispose(existing);
        row.dataset.tileId = tile.id;
        row.dataset.tile = JSON.stringify(tile);
        row.dataset.kind = tile.kind;
        row.dataset.wide = String(tile.w === 12);
        row.dataset.tall = String(tile.h >= 8);
        row.dataset.editing = String(editing);
        row.dataset.missing = String(!types.includes(tile.kind));
        row.style.setProperty("--col-start", String(tile.x + 1));
        row.style.setProperty("--col-span", String(tile.w));
        row.style.setProperty("--row-start", String(tile.y + 1));
        row.style.setProperty("--row-span", String(tile.h));
        const maxBtn = row.querySelector("[data-maximize]");
        if (maxBtn) maxBtn.id = "focus-" + tile.id;
        row.querySelector(".tile-grid__title")?.remove();
        if (!types.includes(tile.kind)) {
          const section = document.createElement("section");
          section.className = "console__tile tile-grid__missing";
          section.tabIndex = 0;
          const name = document.createElement("h2");
          name.className = "panel__title";
          name.textContent = tile.title;
          const note = document.createElement("strong");
          note.textContent = "Tile unavailable";
          const info = document.createElement("p");
          info.textContent = tile.kind === "Unsupported settings" ? "This saved configuration could not be verified. Use Edit layout to replace it with a chart." : "This type is no longer installed. Its place and settings are kept. Use Edit layout to remove it.";
          section.append(name, note, info);
          row.querySelector(".console__tile")?.replaceWith(section);
        } else if (tile.format !== "Default" || tile.kind === "Job counts" && !existing) {
          const panel = row.querySelector("[data-count-panel]");
          if (panel) {
            const input = JSON.parse((count || panel).dataset.input);
            input.table = tile.kind === "Job counts" ? table : existing && JSON.parse(panel.dataset.input).table || false;
            if (!review && span) input.duration = Number(span.value);
            input.metrics = tile.metric === "Active" ? ["active"] : tile.metric === "Waiting" ? ["waiting"] : tile.metric === "Reverse" ? ["waiting", "active"] : ["active", "waiting"];
            if (!existing || changed) {
              delete panel.dataset.held;
              delete panel.dataset.started;
              panel.querySelector("[data-count-grid]")?.replaceChildren();
            }
            input.format = tile.format;
            panel.dataset.input = JSON.stringify(input);
            const h2 = panel.querySelector(".panel__title");
            if (h2) h2.textContent = tile.format === "Default" ? tile.kind : tile.title;
          }
          if (tile.format === "Default" && tile.title !== tile.kind) {
            const title = document.createElement("strong");
            title.className = "tile-grid__title";
            title.textContent = tile.title;
            row.querySelector(".tile-grid__focus")?.after(title);
          }
        } else if (tile.kind !== tile.title) {
          const caption = document.createElement("strong");
          caption.className = "tile-grid__title";
          caption.textContent = tile.title;
          row.querySelector(".tile-grid__focus")?.after(caption);
        }
        old.delete(tile.id);
        next.push({ row, existing, requested: tile.format !== "Default" });
      }
      for (const row of old.values()) dispose(row);
      const ghost = grid.querySelector("[data-drag-ghost]");
      for (const { row } of next) {
        if (ghost) grid.insertBefore(row, ghost);
        else grid.append(row);
      }
      controls.sync();
      for (const { row, existing, requested } of next) {
        if (!existing || requested) document.dispatchEvent(new CustomEvent("layout-mounted", { detail: row }));
      }
      return focus && !normalized.some((t) => t.id === focus);
    }
    function showMessage() {
      if (!notice) return;
      notice.hidden = false;
      notice.dataset.warning = "false";
      notice.querySelector("[data-notice-body]").textContent = review ? "Layout saved. Review remains read-only." : "Layout saved for " + board + ".";
    }
    function liveSettings() {
      if (!review) return {
        scope: scope?.value || "",
        selected: Number(get("[data-run-row][aria-pressed=true]")?.dataset.runRow || 0),
        range: Number(span?.value || 900),
        ...presentation()
      };
      const origin = new URLSearchParams(location.search);
      if (!origin.has("fromLive")) {
        const prior = live?.querySelector("[data-return-target]")?.textContent.includes("#34");
        return {
          scope: prior ? "MC-07" : saved?.scope || "",
          selected: prior ? 34 : saved?.selected || 0,
          range: prior ? 300 : saved?.range || 900,
          table: !!saved?.table,
          faults: !!saved?.faults
        };
      }
      const machine = origin.get("liveMachine") || "";
      const run2 = origin.get("liveRun") || "";
      const range = Number(origin.get("liveRange"));
      return {
        scope: /^MC-(07|12|18|24)$/.test(machine) ? machine : "",
        selected: /^(23|2[6-9]|3[0-4])$/.test(run2) ? Number(run2) : 0,
        range: [300, 900, 1800].includes(range) ? range : 900,
        table: origin.has("liveTable") ? origin.get("liveTable") === "1" : !!saved?.table,
        faults: origin.has("liveFaults") ? origin.get("liveFaults") === "1" : !!saved?.faults
      };
    }

    let activeEdit = null;
    function enterEdit(initialSetup = null) {
      if (activeEdit) return;
      const controller = new AbortController();
      const opts = { signal: controller.signal };
      const setup = initialSetup ? { ...initialSetup, tiles: initialSetup.initialTiles || tiles(), revision } : {
        board,
        review: !!review,
        scene: "",
        time: get('[aria-label="Review time (UTC)"]')?.value || "",
        ...liveSettings(),
        tiles: tiles(),
        revision
      };
      const mode = gridMode(setup.scene || "");
      const savedSnapshot = ensureGeometry(setup.tiles);
      const initialMaximized = grid.dataset.maximized || "";
      let currentRev = setup.revision;
      const previewed = previewGrid(mode, savedSnapshot);
      let draft = previewed.grid;
      let selectedId = previewed.id || draft[0]?.id || "";
      const past = [];
      const future = [];
      let busy = false, timer = 0, serial = 0, conflict = null, latest = currentRev;

      // Clean up any pre-rendered static edit elements before binding live controls
      shell.querySelector("[data-edit-toolbar]")?.remove();
      stage.querySelector("[data-grid-ruler]")?.remove();
      stage.querySelector("[data-layout-empty]")?.remove();
      grid.querySelector("[data-drag-ghost]")?.remove();
      const existingCanvas = stage.querySelector(".tile-grid-canvas");
      if (existingCanvas) {
        existingCanvas.querySelector("[data-grid-backdrop]")?.remove();
        stage.append(grid);
        existingCanvas.remove();
      }

      const toolbar = template(editToolbarHtml());
      toolbar.dataset.setup = JSON.stringify({
        board: setup.board,
        review: !!setup.review,
        scene: setup.scene || "",
        time: setup.time || "",
        scope: setup.scope || "",
        selected: setup.selected || 0,
        range: setup.range || 900,
        table: !!setup.table,
        faults: !!setup.faults,
        initialTiles: savedSnapshot
      });
      const header = shell.querySelector(".console__header");
      if (header) header.after(toolbar);
      else shell.prepend(toolbar);

      const ruler = document.createElement("div");
      ruler.className = "tile-grid-ruler";
      ruler.dataset.gridRuler = "true";
      ruler.setAttribute("aria-hidden", "true");
      for (let c = 1; c <= GRID_COLS; c++) {
        const s = document.createElement("span");
        s.textContent = String(c);
        ruler.append(s);
      }

      const canvas = document.createElement("div");
      canvas.className = "tile-grid-canvas";
      const backdrop = document.createElement("div");
      backdrop.className = "tile-grid-backdrop";
      backdrop.dataset.gridBackdrop = "true";
      backdrop.setAttribute("aria-hidden", "true");
      const ghost = document.createElement("div");
      ghost.className = "tile-grid__ghost";
      ghost.dataset.dragGhost = "true";
      ghost.setAttribute("aria-hidden", "true");
      ghost.hidden = true;

      const emptyBox = document.createElement("div");
      emptyBox.className = "layout-editor__empty";
      emptyBox.dataset.layoutEmpty = "true";
      emptyBox.hidden = true;
      emptyBox.innerHTML = "<strong>Add a tile to keep this dashboard usable.</strong><p>Choose a type above or restore the four standard tiles.</p>";

      stage.insertBefore(ruler, grid);
      stage.insertBefore(canvas, grid);
      canvas.append(backdrop, grid);
      grid.append(ghost);
      stage.append(emptyBox);

      shell.dataset.editing = "true";
      stage.dataset.editing = "true";
      grid.dataset.editing = "true";
      if (opener) opener.disabled = true;

      const tq = (s) => toolbar.querySelector(s);
      const tb = (k) => tq("[data-" + k + "]");
      const typePicker = tb("tile-type"), addBtn = tb("layout-add");
      const undoBtn = tb("layout-undo"), redoBtn = tb("layout-redo"), resetBtn = tb("layout-reset");
      const cancelBtn = tb("layout-cancel"), saveBtn = tb("layout-save");
      const saveState = tb("save-state"), announce = tb("layout-status");
      const issueBox = tb("layout-error"), keepBtn = tb("layout-keep"), reloadBtn = tb("layout-reload"), retryBtn = tb("layout-retry");
      const liveToggle = tb("live-toggle"), livePanel = tq("#layout-live-settings");
      const regNotice = tb("register-issue");

      const diagnostic = install(types, mode).diagnostic;
      regNotice.hidden = !diagnostic;
      regNotice.textContent = diagnostic;

      const machines = Array.from(shell.querySelectorAll('[aria-label="Machine filter"] option'));
      const choices = (v) => [
        v.scope ? machines.find((m) => m.value === v.scope)?.textContent || v.scope : "All machines",
        v.selected ? "Run #" + v.selected : "All runs",
        (v.range || 900) / 60 + " min",
        v.table ? "Table" : "Chart",
        v.faults ? "Faults" : "All events"
      ];
      const nextLive = choices(setup);
      function compareLive() {
        const prior = readLayout(board);
        const before = choices(prior || { scope: "", selected: 0, range: 900, table: false, faults: false });
        let changes = 0;
        livePanel.querySelectorAll("dd").forEach((row, i) => {
          const previous = row.querySelector("span");
          row.querySelector("strong").textContent = nextLive[i];
          previous.hidden = before[i] === nextLive[i];
          previous.textContent = previous.hidden ? "" : "Was " + before[i];
          if (!previous.hidden) changes++;
        });
        tq("[data-live-comparison]").textContent = changes ? changes + (changes === 1 ? " change" : " changes") + " from " + (prior ? "saved settings" : "defaults") : prior ? "Matches saved settings" : "Default settings";
        return changes > 0;
      }
      let pendingLive = compareLive();
      tq("[data-live-explanation]").textContent = (setup.review ? "Review time stays in this session. " : "") + "Live loads fresh readings. The layout stores settings only.";
      tq("#layout-live-description").textContent = "Live will reopen with " + nextLive.join(", ") + ".";
      tq("[data-layout-context]").textContent = board + " · " + (setup.review ? "Review · " + setup.time + " UTC · Read-only" : "Live");

      liveToggle.addEventListener("click", (e) => {
        e.stopPropagation();
        livePanel.hidden = !livePanel.hidden;
        liveToggle.setAttribute("aria-expanded", String(!livePanel.hidden));
      }, opts);

      const capture = () => ({ grid: draft.map((t) => ({ ...t })), id: selectedId });
      function remember() {
        past.push(capture());
        future.splice(0);
      }
      function dismissIssue() {
        issueBox.hidden = true;
        retryBtn.hidden = keepBtn.hidden = reloadBtn.hidden = true;
      }
      function showProblem(message, help, newer = false, focus = true) {
        tq("[data-layout-reason]").textContent = message;
        tq("[data-layout-help]").textContent = help;
        issueBox.hidden = false;
        retryBtn.hidden = newer;
        keepBtn.hidden = reloadBtn.hidden = !newer;
        if (focus) issueBox.focus();
      }
      function syncBackdrop() {
        const totalRows = gridRowCount(draft);
        const needed = totalRows * GRID_COLS;
        if (backdrop.childElementCount !== needed) {
          const frag = document.createDocumentFragment();
          for (let i = 0; i < needed; i++) {
            const cell = document.createElement("span");
            cell.className = "tile-grid-backdrop__cell";
            frag.append(cell);
          }
          backdrop.replaceChildren(frag);
        }
        grid.style.minHeight = totalRows * 5.25 + (totalRows - 1) * 0.75 + "rem";
      }

      function attachCardChrome(row, tile, allTiles) {
        row.querySelector("[data-card-chrome]")?.remove();
        row.querySelectorAll("[data-resize]").forEach((n) => n.remove());
        const sec = row.querySelector("section.console__tile");
        if (sec) sec.inert = true;

        const label = labelOf(tile, allTiles);
        const chrome = document.createElement("div");
        chrome.className = "tile-card__chrome";
        chrome.dataset.cardChrome = "true";

        const handle = document.createElement("button");
        handle.type = "button";
        handle.className = "tile-card__handle";
        handle.dataset.cardHandle = "true";
        handle.setAttribute("aria-label", `${label} — move or resize (column ${tile.x + 1}, row ${tile.y + 1}, ${tile.w}×${tile.h}). Arrow keys move, Shift+Arrow resizes.`);
        handle.innerHTML = `${ICONS.grip}<span class="tile-card__title" data-card-title="true"></span>`;
        handle.querySelector("[data-card-title]").textContent = nameOf(tile);

        const sizeBadge = document.createElement("span");
        sizeBadge.className = "tile-card__size";
        sizeBadge.dataset.cardSizeBadge = "true";
        sizeBadge.textContent = `${tile.w}×${tile.h}`;

        const roBadge = document.createElement("span");
        roBadge.className = "tile-card__readonly";
        roBadge.dataset.cardReadonly = "true";
        roBadge.textContent = "Read-only";

        const actions = document.createElement("div");
        actions.className = "tile-card__actions";
        const settingsBtn = document.createElement("button");
        settingsBtn.type = "button";
        settingsBtn.className = "btn btn--sm btn--ghost tile-card__action";
        settingsBtn.dataset.cardSettings = "true";
        settingsBtn.setAttribute("aria-label", "Settings for " + label);
        settingsBtn.title = "Card settings";
        settingsBtn.innerHTML = ICONS.settings + '<span class="sr-only">Settings</span>';

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn--sm btn--ghost tile-card__action tile-card__delete";
        deleteBtn.dataset.cardDelete = "true";
        deleteBtn.setAttribute("aria-label", "Delete " + label);
        deleteBtn.title = "Delete card";
        deleteBtn.innerHTML = ICONS.trash + '<span class="sr-only">Delete</span>';

        actions.append(settingsBtn, deleteBtn);
        chrome.append(handle, sizeBadge, roBadge, actions);
        row.prepend(chrome);

        for (const dir of ["e", "s", "se"]) {
          const rz = document.createElement("div");
          rz.className = "tile-card__resize tile-card__resize--" + dir;
          rz.dataset.resize = dir;
          rz.setAttribute("aria-hidden", "true");
          if (dir === "se") rz.innerHTML = ICONS.corner;
          row.append(rz);
        }
      }

      function renderDraft() {
        update(draft, { editing: true });
        for (const row of rows()) {
          const tile = clampGeometry(JSON.parse(row.dataset.tile));
          attachCardChrome(row, tile, draft);
        }
        syncBackdrop();
        const pending = pendingLive || JSON.stringify(draft) !== JSON.stringify(savedSnapshot);
        toolbar.dataset.dirty = String(pending);
        saveState.textContent = busy ? "Saving…" : pending ? "Unsaved changes" : "No changes";
        saveBtn.disabled = busy || !draft.length;
        undoBtn.disabled = busy || !past.length;
        redoBtn.disabled = busy || !future.length;
        addBtn.disabled = busy;
        resetBtn.disabled = busy;
        emptyBox.hidden = draft.length > 0;
        canvas.hidden = draft.length === 0;
        ruler.hidden = draft.length === 0;
      }

      function focusHandle(id) {
        const el = grid.querySelector('[data-tile-id="' + CSS.escape(id) + '"] [data-card-handle]');
        if (el) el.focus({ preventScroll: true });
      }

      function moveTile(id, nextX, nextY, keepFocus = false) {
        const target = draft.find((t) => t.id === id);
        if (!target) return;
        const cx = Math.max(0, Math.min(GRID_COLS - target.w, nextX));
        const cy = Math.max(0, nextY);
        if (cx === target.x && cy === target.y) return;
        remember();
        target.x = cx;
        target.y = cy;
        draft = resolveCollisions(draft, id);
        selectedId = id;
        renderDraft();
        const after = draft.find((t) => t.id === id);
        announce.textContent = `Moved ${labelOf(after, draft)} to column ${after.x + 1}, row ${after.y + 1} (${after.w}×${after.h}).`;
        if (keepFocus) focusHandle(id);
      }

      function resizeTile(id, nextW, nextH, keepFocus = false) {
        const target = draft.find((t) => t.id === id);
        if (!target) return;
        const cw = Math.max(MIN_W, Math.min(GRID_COLS - target.x, nextW));
        const ch = Math.max(MIN_H, nextH);
        if (cw === target.w && ch === target.h) return;
        remember();
        target.w = cw;
        target.h = ch;
        target.wide = cw === 12;
        target.tall = ch >= 8;
        draft = resolveCollisions(draft, id);
        selectedId = id;
        renderDraft();
        const after = draft.find((t) => t.id === id);
        announce.textContent = `Resized ${labelOf(after, draft)} to ${after.w}×${after.h} at column ${after.x + 1}, row ${after.y + 1}.`;
        if (keepFocus) focusHandle(id);
      }

      function deleteTile(id) {
        const idx = draft.findIndex((t) => t.id === id);
        if (idx < 0) return;
        const removed = draft[idx];
        remember();
        draft.splice(idx, 1);
        selectedId = draft[Math.min(idx, draft.length - 1)]?.id || "";
        renderDraft();
        announce.textContent = nameOf(removed) + " removed. " + draft.length + " remaining. Undo is available.";
        if (selectedId) focusHandle(selectedId);
        else typePicker.focus();
      }

      function roll(from, to, prefix) {
        const frame = from.pop();
        if (!frame) return;
        to.push(capture());
        draft = ensureGeometry(frame.grid);
        selectedId = frame.id || draft[0]?.id || "";
        renderDraft();
        announce.textContent = prefix + (draft.length ? draft.length + " cards in draft." : "No tiles left.");
      }

      // Pointer drag-to-move and drag-to-resize
      function gridMetrics() {
        const rect = grid.getBoundingClientRect();
        const cs = getComputedStyle(grid);
        const gutter = parseFloat(cs.columnGap) || 12;
        const colW = (rect.width - (GRID_COLS - 1) * gutter) / GRID_COLS;
        const rowUnit = parseFloat(getComputedStyle(stage).getPropertyValue("--grid-row-unit")) * 16 || 84;
        return { rect, gutter, colW, colPitch: colW + gutter, rowPitch: rowUnit + gutter };
      }
      function showGhost(x, y, w, h) {
        ghost.hidden = false;
        ghost.style.setProperty("--col-start", String(x + 1));
        ghost.style.setProperty("--col-span", String(w));
        ghost.style.setProperty("--row-start", String(y + 1));
        ghost.style.setProperty("--row-span", String(h));
        ghost.textContent = `${x + 1},${y + 1} · ${w}×${h}`;
      }
      function hideGhost() {
        ghost.hidden = true;
      }

      grid.addEventListener("pointerdown", (e) => {
        if (busy || e.button !== 0) return;
        const resizeEl = e.target.closest("[data-resize]");
        const handleEl = e.target.closest("[data-card-handle]");
        if (!resizeEl && !handleEl) return;
        const row = e.target.closest("[data-tile-id]");
        if (!row) return;
        const id = row.dataset.tileId;
        const tile = draft.find((t) => t.id === id);
        if (!tile) return;

        const startX = e.clientX, startY = e.clientY;
        const metrics = gridMetrics();
        const isResize = !!resizeEl;
        const dir = resizeEl?.dataset.resize || "";
        let activeDrag = false;
        let targetX = tile.x, targetY = tile.y, targetW = tile.w, targetH = tile.h;
        const targetEl = resizeEl || handleEl;
        try { targetEl.setPointerCapture(e.pointerId); } catch {}

        const onMove = (ev) => {
          const dx = ev.clientX - startX, dy = ev.clientY - startY;
          if (!activeDrag && Math.hypot(dx, dy) < 4) return;
          activeDrag = true;
          row.dataset.dragging = "true";
          const dCols = Math.round(dx / metrics.colPitch);
          const dRows = Math.round(dy / metrics.rowPitch);
          if (isResize) {
            targetW = dir === "s" ? tile.w : Math.max(MIN_W, Math.min(GRID_COLS - tile.x, tile.w + dCols));
            targetH = dir === "e" ? tile.h : Math.max(MIN_H, tile.h + dRows);
            showGhost(tile.x, tile.y, targetW, targetH);
            const badge = row.querySelector("[data-card-size-badge]");
            if (badge) badge.textContent = `${targetW}×${targetH}`;
          } else {
            targetX = Math.max(0, Math.min(GRID_COLS - tile.w, tile.x + dCols));
            targetY = Math.max(0, tile.y + dRows);
            showGhost(targetX, targetY, tile.w, tile.h);
          }
        };
        const finish = (ev, cancelled = false) => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          window.removeEventListener("pointercancel", onCancel);
          delete row.dataset.dragging;
          hideGhost();
          if (!activeDrag || cancelled) {
            const badge = row.querySelector("[data-card-size-badge]");
            if (badge) badge.textContent = `${tile.w}×${tile.h}`;
            return;
          }
          const stageRect = stage.getBoundingClientRect();
          const outside = !isResize && (ev.clientX < stageRect.left - 24 || ev.clientX > stageRect.right + 24 || ev.clientY < stageRect.top - 24 || ev.clientY > stageRect.bottom + 24);
          if (outside) {
            announce.textContent = "Drop outside the grid. Layout unchanged.";
            return;
          }
          if (isResize) resizeTile(id, targetW, targetH, false);
          else moveTile(id, targetX, targetY, false);
        };
        const onUp = (ev) => finish(ev, false);
        const onCancel = (ev) => finish(ev, true);
        window.addEventListener("pointermove", onMove, opts);
        window.addEventListener("pointerup", onUp, opts);
        window.addEventListener("pointercancel", onCancel, opts);
      }, opts);

      // Keyboard Arrow move + Shift+Arrow resize on card handle
      grid.addEventListener("keydown", (e) => {
        if (busy) return;
        const handleEl = e.target.closest("[data-card-handle]");
        if (!handleEl) return;
        const row = handleEl.closest("[data-tile-id]");
        if (!row) return;
        const id = row.dataset.tileId;
        const tile = draft.find((t) => t.id === id);
        if (!tile) return;
        const deltas = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
        if (!deltas) return;
        e.preventDefault();
        if (e.shiftKey) resizeTile(id, tile.w + deltas[0], tile.h + deltas[1], true);
        else moveTile(id, tile.x + deltas[0], tile.y + deltas[1], true);
      }, opts);

      // Focused Card settings modal
      let openModalClose = null;
      function openCardSettings(cardId, seriesExample = "") {
        const original = draft.find((t) => t.id === cardId);
        if (!original) return;
        selectedId = cardId;
        if (openModalClose) openModalClose();

        const modal = template(cardSettingsHtml());
        shell.after(modal);
        shell.inert = true;

        const mCtrl = new AbortController();
        const mOpts = { signal: mCtrl.signal };
        const mq = (s) => modal.querySelector(s);
        const titleInput = mq("[data-tile-title]");
        const titleNote = mq("[data-title-note]");
        const colIn = mq("[data-card-col]");
        const rowIn = mq("[data-card-row]");
        const wIn = mq("[data-card-w]");
        const hIn = mq("[data-card-h]");
        const presets = Array.from(modal.querySelectorAll("[data-width-preset]"));
        const eventsBox = mq("[data-events-settings]");
        const eventsFilter = mq("[data-events-filter]");
        const unavailableBox = mq("[data-unavailable-settings]");
        const typeMissing = mq("[data-type-missing]");
        const repairBtn = mq("[data-repair-settings]");
        const seriesBox = mq("[data-series-editor]");
        const applyBtn = mq("[data-modal-apply]");
        const deleteModalBtn = mq("[data-modal-delete]");
        const heading = mq("[data-settings-heading]");

        let working = { ...original };
        const missing = !types.includes(working.kind);
        const isTelemetry = !missing && working.kind.startsWith("Telemetry ");
        heading.textContent = "Card settings · " + labelOf(working, draft);

        titleInput.value = working.title;
        titleInput.disabled = missing;
        function syncTitleHint() {
          const blank = !titleInput.value.trim();
          titleInput.setAttribute("aria-invalid", String(blank));
          titleNote.textContent = blank ? "Enter a title before saving." : titleInput.value.length + " / 42 characters";
          titleNote.dataset.invalid = String(blank);
        }
        syncTitleHint();
        titleInput.addEventListener("input", syncTitleHint, mOpts);

        function syncGeometryFields() {
          colIn.value = String(working.x + 1);
          rowIn.value = String(working.y + 1);
          wIn.value = String(working.w);
          hIn.value = String(working.h);
          for (const p of presets) p.setAttribute("aria-pressed", String(Number(p.dataset.widthPreset) === working.w));
        }
        syncGeometryFields();

        for (const p of presets) {
          p.addEventListener("click", () => {
            working.w = Number(p.dataset.widthPreset);
            working.x = Math.min(working.x, GRID_COLS - working.w);
            syncGeometryFields();
          }, mOpts);
        }
        const readGeometry = () => {
          const w = Math.max(MIN_W, Math.min(MAX_W, Math.round(Number(wIn.value) || working.w)));
          const h = Math.max(MIN_H, Math.round(Number(hIn.value) || working.h));
          const x = Math.max(0, Math.min(GRID_COLS - w, Math.round((Number(colIn.value) || 1) - 1)));
          const y = Math.max(0, Math.round((Number(rowIn.value) || 1) - 1));
          working = clampGeometry({ ...working, x, y, w, h });
          syncGeometryFields();
        };
        for (const el of [colIn, rowIn, wIn, hIn]) el.addEventListener("change", readGeometry, mOpts);

        if (working.kind === "Events") {
          eventsBox.hidden = false;
          eventsFilter.value = setup.faults ? "faults" : "all";
        }
        if (missing) {
          unavailableBox.hidden = false;
          repairBtn.hidden = working.kind !== "Unsupported settings";
          typeMissing.textContent = working.kind === "Unsupported settings"
            ? "Unsupported settings were ignored. Replace them with a standard chart, or remove the card."
            : "Tile unavailable. Keep its position and settings or remove it from this board.";
        }

        // Telemetry Series configuration inside Card settings
        let extra = [], showError = false;
        const origin = shell.querySelector("[data-count-panel]");
        const raw = origin?.dataset.input ? JSON.parse(origin.dataset.input) : void 0;
        const names = raw?.names || Object.fromEntries(Array.from(shell.querySelectorAll('[aria-label="Machine filter"] option[value]')).filter((o) => o.value).map((o) => [o.value, o.textContent?.split(" · ")[0] || o.value]));
        const presentationSel = mq("[data-series-format]");
        const pinSel = mq("[data-series-source]");
        const bucketSel = mq("[data-series-bucket]");
        const choicesBox = mq("[data-series-options]");
        const boardTotalCheck = mq("[data-board-total]");
        const problemBox = mq("[data-series-problem]");
        const errorText = mq("[data-series-error]");
        const recoverBtn = mq("[data-series-recover]");
        const previewData = mq("[data-series-preview]");
        const opt = (n) => mq('[data-series-choice="' + n + '"]');
        const entryRow = (n) => mq('[data-choice-row="' + n + '"]');

        function seriesValues() {
          const order = Array.from(choicesBox.querySelectorAll("input:checked")).map((e) => e.dataset.seriesChoice);
          const metric = order.length === 2 ? order[0] === "Waiting" ? "Reverse" : "Both" : order[0] || "";
          const format = presentationSel.value;
          const kind = kindFor(format);
          const nextTitle = titleInput.value === working.kind ? kind : titleInput.value;
          return { ...working, format, kind, title: nextTitle, metric, source: pinSel.value, bucket: Number(bucketSel.value), boardTotal: pinSel.value === sampleGroup && boardTotalCheck.checked };
        }
        function renderSeries() {
          if (!isTelemetry) return;
          const t = seriesValues();
          const training = t.source === sampleGroup;
          const isChart = t.format === "Chart";
          const first = choicesBox.firstElementChild;
          const both = opt("Active").checked && opt("Waiting").checked;
          for (const n of ["Active", "Waiting"]) {
            mq('[data-series-first="' + n + '"]').hidden = !both || entryRow(n) === first;
            entryRow(n).dataset.chosen = String(opt(n).checked);
          }
          mq("[data-series-board]").hidden = !training;
          mq("[data-bucket-options]").hidden = isChart;
          const result = selection(t, names, boardTotalCheck.checked, extra);
          const invalid = !!result.error && showError;
          const count = result.keys.length;
          mq("[data-series-total]").textContent = count + " of 500 identifiers" + (result.repeated ? " · Repeated entries count once." : "");
          mq("[data-scope-help]").textContent = training ? "Sample catalog only. Each metric selects 250 machine readings." : pinSel.value ? "This tile shows this machine only when it matches the dashboard filters." : "Machine and run filters apply to this tile.";
          pinSel.setAttribute("aria-invalid", String(invalid && badSource(pinSel.value, names)));
          for (const n of ["Active", "Waiting"]) opt(n).setAttribute("aria-invalid", String(invalid && !t.metric));
          boardTotalCheck.setAttribute("aria-invalid", String(invalid && count > 500));
          problemBox.hidden = !invalid;
          errorText.textContent = invalid ? result.error : "";
          recoverBtn.hidden = !(invalid && (extra.length || badSource(pinSel.value, names)));
          mq("[data-series-name]").textContent = t.title || t.kind;
          mq("[data-series-resolution]").textContent = isChart ? "Every observation in the range. Table shows the same readings." : "Last value per metric with the low and high in its " + (t.bucket || 60) / 60 + " min interval.";
          mq("[data-series-effect]").textContent = "Only this card changes. Save layout to keep these settings.";
          mq("[data-series-context]").textContent = sourceName(t.source || "", names) + " · " + resolution(t);
          previewData.replaceChildren();
          if (!t.metric || badSource(pinSel.value, names) || !raw || training || extra.length && !result.repeated) {
            previewData.textContent = training ? count + " identifiers · No sample data." : !t.metric ? "Select metrics to preview them." : !raw ? "No observations in view." : "Review the highlighted settings.";
          } else {
            const input = configured(raw, t);
            if (input.blocked) previewData.textContent = input.blocked;
            else {
              const sample = countHistory(input).now;
              mq("[data-series-context]").textContent = countSource(input) + " · " + formatUTC(sample.at) + " UTC";
              for (const key of input.metrics) {
                const item = sample[key];
                const line = part("div", "series-editor__reading");
                line.dataset.countMetric = key;
                line.append(part("span", "job-count__chip"), part("span", "", metricName(key)), part("strong", "mono", item.value === null ? item.status : displayCount(item.value)));
                previewData.append(line);
              }
            }
          }
        }
        function fillSeries(example = "") {
          const big = example === "one over the limit" || example === "at the limit";
          const forbidden = example === "unauthorized source";
          const id = forbidden ? "MC-99" : big ? sampleGroup : example === "pin a machine" ? "MC-07" : example === "identical source names" ? "MC-12" : working.source || "";
          const sources = ["", ...Object.keys(names)];
          if (id && !sources.includes(id)) sources.push(id);
          pinSel.replaceChildren(...sources.map((key) => new Option(sourceName(key, names), key)));
          pinSel.value = id;
          boardTotalCheck.checked = example === "one over the limit" || !!working.boardTotal;
          presentationSel.value = example === "change presentation" ? "List" : working.format;
          bucketSel.value = String(example === "five minute summaries" ? 300 : working.bucket || 60);
          const metric = example === "no metrics" ? "" : example === "waiting first" ? "Reverse" : example === "single value" ? "Waiting" : working.metric;
          choicesBox.prepend(entryRow(metric === "Reverse" || metric === "Waiting" ? "Waiting" : "Active"));
          for (const n of ["Active", "Waiting"]) opt(n).checked = metric === "Both" || metric === "Reverse" || metric === n;
          extra = example === "incompatible metric" ? ["metric:label:scope"] : example === "malformed settings" ? ["invalid"] : example === "unknown metric" ? ["unregistered"] : example === "duplicate identifiers" ? ["metric:active:scope"] : [];
          showError = !!example;
          renderSeries();
        }

        if (isTelemetry) {
          seriesBox.hidden = false;
          fillSeries(seriesExample);
          seriesBox.addEventListener("change", (e) => {
            const c = e.target;
            if (c.dataset.seriesChoice && c.checked && choicesBox.querySelectorAll("input:checked").length === 2) choicesBox.append(entryRow(c.dataset.seriesChoice));
            if (c === pinSel) boardTotalCheck.checked = false;
            renderSeries();
          }, mOpts);
          for (const n of ["Active", "Waiting"]) {
            mq('[data-series-first="' + n + '"]').addEventListener("click", () => {
              choicesBox.prepend(entryRow(n));
              renderSeries();
              opt(n).focus();
            }, mOpts);
          }
          recoverBtn.addEventListener("click", () => {
            fillSeries("");
            announce.textContent = "Previous selection restored.";
            presentationSel.focus();
          }, mOpts);
        }

        function closeModal(returnFocus = true) {
          mCtrl.abort();
          modal.remove();
          shell.inert = false;
          openModalClose = null;
          if (returnFocus) {
            const btn = grid.querySelector('[data-tile-id="' + CSS.escape(cardId) + '"] [data-card-settings]');
            (btn || typePicker)?.focus({ preventScroll: true });
          }
        }
        openModalClose = () => closeModal(false);

        repairBtn.addEventListener("click", () => {
          remember();
          const idx = draft.findIndex((t) => t.id === cardId);
          if (idx >= 0) {
            draft[idx] = clampGeometry(createTile("Telemetry chart", working.id, {
              title: working.title, x: working.x, y: working.y, w: working.w, h: working.h
            }));
          }
          closeModal(false);
          renderDraft();
          openCardSettings(cardId);
          announce.textContent = "Restored with standard chart settings.";
        }, mOpts);

        deleteModalBtn.addEventListener("click", () => {
          closeModal(false);
          deleteTile(cardId);
        }, mOpts);

        applyBtn.addEventListener("click", () => {
          readGeometry();
          if (!missing && !titleInput.value.trim()) {
            syncTitleHint();
            titleInput.focus();
            return;
          }
          let nextTile = clampGeometry({ ...working, title: missing ? working.title : titleInput.value.trim() });
          if (isTelemetry) {
            showError = true;
            renderSeries();
            if (!problemBox.hidden) {
              errorText.focus();
              return;
            }
            nextTile = clampGeometry({ ...seriesValues(), x: working.x, y: working.y, w: working.w, h: working.h });
            nextTile.title = nextTile.title.trim() || nextTile.kind;
          }
          if (working.kind === "Events" && !review) {
            const wantFaults = eventsFilter.value === "faults";
            const modeBtn = shell.querySelector('[data-event-mode="' + (wantFaults ? "faults" : "all") + '"]');
            if (modeBtn && modeBtn.getAttribute("aria-pressed") !== "true") modeBtn.click();
            setup.faults = wantFaults;
            pendingLive = compareLive();
          }
          remember();
          const idx = draft.findIndex((t) => t.id === cardId);
          if (idx >= 0) draft[idx] = nextTile;
          draft = resolveCollisions(draft, cardId);
          closeModal(true);
          renderDraft();
          announce.textContent = `Updated ${labelOf(nextTile, draft)} (${nextTile.w}×${nextTile.h}).`;
        }, mOpts);

        modal.addEventListener("click", (e) => {
          e.stopPropagation();
          if (e.target.closest("[data-modal-cancel]")) closeModal(true);
        }, mOpts);
        modal.addEventListener("change", (e) => e.stopPropagation(), mOpts);
        modal.addEventListener("keydown", (e) => {
          if (e.key === "Escape") {
            e.preventDefault();
            e.stopPropagation();
            closeModal(true);
            return;
          }
          if (e.key !== "Tab") return;
          e.stopPropagation();
          const focusables = Array.from(modal.querySelectorAll('button:enabled,input:enabled,textarea:enabled,select:enabled,[tabindex="0"]')).filter((el) => !el.closest("[inert]") && el.getClientRects().length);
          const first = focusables[0], last = focusables[focusables.length - 1];
          if (e.shiftKey && document.activeElement === first || !e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            (e.shiftKey ? last : first).focus();
          }
        }, mOpts);

        if (!titleInput.value.trim() && !missing) titleInput.focus({ preventScroll: true });
        else if (isTelemetry && seriesExample && !problemBox.hidden) errorText.focus({ preventScroll: true });
        else heading.focus({ preventScroll: true });
      }

      // Per-card chrome button delegation
      grid.addEventListener("click", (e) => {
        if (busy) return;
        const settingsBtn = e.target.closest("[data-card-settings]");
        if (settingsBtn) {
          e.stopPropagation();
          const id = settingsBtn.closest("[data-tile-id]")?.dataset.tileId;
          if (id) openCardSettings(id);
          return;
        }
        const delBtn = e.target.closest("[data-card-delete]");
        if (delBtn) {
          e.stopPropagation();
          const id = delBtn.closest("[data-tile-id]")?.dataset.tileId;
          if (id) deleteTile(id);
        }
      }, opts);

      // Toolbar actions
      addBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (busy || !types.includes(typePicker.value)) return;
        remember();
        let newId = "";
        do { newId = "tile-" + (currentRev + 1) + "-" + ++serial; } while (draft.some((t) => t.id === newId));
        const spot = findNextSpot(draft, 6, 4);
        const tile = clampGeometry(createTile(typePicker.value, newId, spot));
        draft.push(tile);
        selectedId = newId;
        renderDraft();
        announce.textContent = `Added ${labelOf(tile, draft)} at column ${tile.x + 1}, row ${tile.y + 1} (${tile.w}×${tile.h}).`;
        focusHandle(newId);
      }, opts);

      undoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        roll(past, future, "Undone. ");
      }, opts);
      redoBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        roll(future, past, "Redone. ");
      }, opts);
      resetBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        remember();
        draft = defaultBoardTiles();
        selectedId = draft[0].id;
        renderDraft();
        announce.textContent = "Four default tiles restored in this draft. Undo is available.";
      }, opts);

      function setBusy(on) {
        busy = on;
        toolbar.setAttribute("aria-busy", String(on));
        canvas.inert = on;
        renderDraft();
      }
      function showConflict(focus = true) {
        showProblem("A newer layout is available.", "Your draft is intact. Load the saved version, or keep your changes and save again to replace it.", true, focus);
      }
      function showFailed(focus = true) {
        showProblem("Layout could not be saved.", "Your dashboard is unchanged. Retry with this draft or cancel to go back.", false, focus);
      }
      function showStorage(focus = true) {
        showProblem("Browser storage unavailable.", "Allow storage for this example and retry. Your changes are still in this draft.", false, focus);
      }

      function exitEdit(finalTiles, committed = false) {
        clearTimeout(timer);
        if (openModalClose) openModalClose();
        controller.abort();
        toolbar.remove();
        ruler.remove();
        emptyBox.remove();
        ghost.remove();
        backdrop.remove();
        stage.append(grid);
        canvas.remove();
        grid.style.minHeight = "";
        delete shell.dataset.editing;
        delete stage.dataset.editing;
        delete grid.dataset.editing;
        if (opener) opener.disabled = false;
        for (const row of rows()) {
          row.querySelector("[data-card-chrome]")?.remove();
          row.querySelectorAll("[data-resize]").forEach((n) => n.remove());
          const sec = row.querySelector("section.console__tile");
          if (sec) sec.inert = false;
        }
        const removedFocused = committed && !!initialMaximized && !finalTiles.some((t) => t.id === initialMaximized);
        if (removedFocused) grid.dataset.maximized = "";
        else if (initialMaximized) grid.dataset.maximized = initialMaximized;
        update(finalTiles, { editing: false });
        activeEdit = null;
        if (committed) showMessage();
        if (removedFocused && finalTiles.length) {
          const oldSlot = Math.max(0, savedSnapshot.findIndex((t) => t.id === initialMaximized));
          const nextId = finalTiles[Math.min(oldSlot, finalTiles.length - 1)].id;
          const nextTrigger = grid.querySelector('[data-tile-id="' + CSS.escape(nextId) + '"] [data-maximize]');
          nextTrigger?.focus({ preventScroll: true });
        } else {
          opener?.focus({ preventScroll: true });
        }
      }

      function persist(e) {
        e?.stopPropagation();
        if (busy || !draft.length) return;
        const invalid = draft.find((t) => !t.title.trim());
        if (invalid) {
          openCardSettings(invalid.id);
          announce.textContent = "Enter a title for " + invalid.kind + ".";
          return;
        }
        if (conflict) {
          showConflict();
          return;
        }
        dismissIssue();
        setBusy(true);
        announce.textContent = "Saving " + draft.length + " tiles for " + board + "…";
        timer = window.setTimeout(() => {
          if (!toolbar.isConnected) return;
          const actual = readLayout(board);
          if (actual && actual.revision > currentRev) {
            latest = actual.revision;
            conflict = actual.tiles;
            pendingLive = compareLive();
            setBusy(false);
            showConflict();
            return;
          }
          const updated = draft.map((t) => clampGeometry({ ...t, title: t.title.trim() }));
          try {
            writeLayout(setup, updated, currentRev + 1);
          } catch {
            setBusy(false);
            showStorage();
            return;
          }
          revision = currentRev + 1;
          saved = readLayout(board);
          exitEdit(updated, true);
        }, 280);
      }

      saveBtn.addEventListener("click", persist, opts);
      retryBtn.addEventListener("click", persist, opts);
      cancelBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        exitEdit(savedSnapshot, false);
      }, opts);
      reloadBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!conflict) return;
        remember();
        draft = ensureGeometry(conflict);
        currentRev = latest;
        conflict = null;
        dismissIssue();
        renderDraft();
        announce.textContent = "Loaded the newer layout. Use Undo to recover your draft.";
        typePicker.focus();
      }, opts);
      keepBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        if (!conflict) return;
        currentRev = latest;
        conflict = null;
        dismissIssue();
        renderDraft();
        announce.textContent = "Draft retained. Save layout will replace the newer version.";
        saveBtn.focus();
      }, opts);

      toolbar.addEventListener("change", (e) => e.stopPropagation(), opts);
      toolbar.addEventListener("click", (e) => e.stopPropagation(), opts);

      if (JSON.stringify(draft) !== JSON.stringify(savedSnapshot)) past.push({ grid: savedSnapshot.map((t) => ({ ...t })), id: savedSnapshot[0]?.id || "" });
      if (mode === "last removal undone") future.push({ grid: draft.slice(0, -1), id: "2" });
      if (mode === "defaults restored") past.push({ grid: [savedSnapshot[0]], id: savedSnapshot[0].id });

      dismissIssue();
      renderDraft();

      announce.textContent = {
        "first chart": "Added Telemetry chart in the next open slot.",
        "removed events": "Events removed. Undo is available.",
        "full width and tall": "Job counts now spans 12 columns and 8 rows.",
        "new reading order": "Events moved to column 1, row 1.",
        "valid drop": "Events moved to column 1, row 1. Colliding cards shifted downward.",
        "position rejected": "Drop outside the grid. Layout unchanged.",
        "last removal undone": "Events restored. Redo is available.",
        "defaults restored": "Four default tiles restored in this draft.",
        "last position": "Last card selected. Move with arrow keys or resize with Shift+Arrow."
      }[mode] || "Cards are read-only while editing. Drag a card handle or use arrow keys to move, Shift+Arrow to resize.";

      if (["newer saved layout", "revision comparison"].includes(mode)) {
        conflict = [...savedSnapshot].reverse();
        latest = currentRev + 1;
        showConflict(false);
      }
      if (mode === "storage unavailable") showStorage(false);
      if (["save interrupted", "Review save interrupted"].includes(mode)) showFailed(false);
      if (mode === "saving changes") {
        setBusy(true);
        announce.textContent = "Saving layout. Cancel to keep your previous grid.";
      }

      activeEdit = { exit: () => exitEdit(savedSnapshot, false), openSettings: openCardSettings };

      if (previewed.openSettings && selectedId) {
        openCardSettings(selectedId);
      } else if (seriesEdits.includes("Telemetry · " + mode) && !diagnostic && mode !== "settings applied") {
        const targetCard = draft.find((t) => t.id === "settings") || draft.find((t) => t.kind.startsWith("Telemetry ")) || draft[0];
        if (targetCard) openCardSettings(targetCard.id, mode);
      } else if (!initialSetup) {
        typePicker.focus({ preventScroll: true });
      }
    }

    // Detect legacy modal or pre-rendered in-place edit state
    const legacyDialog = shell.nextElementSibling?.querySelector("[data-layout-editor]");
    const preToolbar = shell.querySelector("[data-edit-toolbar]");
    const preSettings = shell.nextElementSibling?.matches("[data-card-settings-modal]") ? shell.nextElementSibling : null;
    const isInitialEdit = !!legacyDialog || !!preToolbar || scene === "Layout" || editViews.includes(scene);

    const query = new URLSearchParams(location.search);
    const restoreScope = scene === "Live" && query.get("focus") !== "review" && !query.has("allMachines");
    const standard = scene === "Live" || scene === "Local owner" || scene.startsWith("Live machine · ");
    if (saved && !scene.startsWith("Telemetry · ") && (standard || scene === "Layout" || scene === "Review" || !!review && !isInitialEdit)) {
      update(saved.tiles);
      const restores = restoreScope && saved.scope && scope && saved.scope !== scope.value && Array.from(scope.options).some((o) => o.value === saved.scope);
      if (restores) {
        const redirect = () => {
          if (!scope.isConnected) return;
          const screen = { "MC-07": "live/machine", "MC-12": "live/filter-air", "MC-18": "live/filter-mini", "MC-24": "live/filter-pro" }[saved.scope];
          if (screen) document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen } }));
        };
        if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", redirect, { once: true });
        else window.setTimeout(redirect, 0);
      } else if (!review && !isInitialEdit && span) {
        if ([300, 900, 1800].includes(saved.range)) {
          span.value = String(saved.range);
          span.dispatchEvent(new Event("change", { bubbles: true }));
        }
        if (saved.selected && query.get("focus") !== "review" && !get("[data-run-row][aria-pressed=true]")) {
          const event = get('[data-related="' + saved.selected + '"]');
          if (event) {
            event.click();
            get("[data-clear-event]")?.click();
          }
        }
        if (saved.table) get('[data-kind="Job counts"] [data-count-view="table"]')?.click();
        if (saved.faults) get('[data-event-mode="faults"]')?.click();
      }
    }

    if (isInitialEdit) {
      let initialSetup = {
        board,
        review: !!review,
        scene,
        time: get('[aria-label="Review time (UTC)"]')?.value || "",
        ...liveSettings()
      };
      if (legacyDialog?.dataset.setup) {
        try { initialSetup = { ...initialSetup, ...JSON.parse(legacyDialog.dataset.setup) }; } catch {}
        legacyDialog.closest(".console__dialog")?.remove();
        shell.inert = false;
      } else if (preToolbar?.dataset.setup) {
        try { initialSetup = { ...initialSetup, ...JSON.parse(preToolbar.dataset.setup) }; } catch {}
      }
      if (preSettings) {
        preSettings.remove();
        shell.inert = false;
      }
      enterEdit(initialSetup);
    }

    opener?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (notice) notice.hidden = true;
      enterEdit(null);
    });
    notice?.addEventListener("click", (e) => {
      if (!e.target.closest("button")) return;
      e.stopPropagation();
      notice.hidden = true;
      if (e.target.closest("[data-notice-edit]")) opener?.click();
      else opener?.focus();
    });
  }
  for (const grid of document.querySelectorAll("[data-grid]")) mount(grid);
  if (document.querySelector('template[id^="watch-"],template[id^="selected-"]')) new MutationObserver((events) => {
    for (const e of events) for (const n of e.addedNodes) if (n.nodeType === 1 && n.matches(".console__shell")) for (const grid of n.querySelectorAll("[data-grid]")) mount(grid);
  }).observe(document.body, { subtree: true, childList: true });
})();
