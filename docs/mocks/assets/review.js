// Offline Review. Interval edits use illustrative archive observations. No machine or server is contacted.
"use strict";
(() => {
  // shared/mission/historyViews.ts
  var initial = { continuous: false, start: 0, end: 660, time: 480, run: 30, machine: "", quality: "", faults: false, reverse: false, phase: "", scoped: false, freeze: false, failed: false };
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
  function historyExample(scene2) {
    const name = scene2 === "Refresh failed" ? "eligibility failed" : historyViews.includes(scene2) ? scene2.split(" · ")[1] : "";
    const seed = scene2 === "Refresh failed" ? { scoped: true, phase: "targets-error" } : windows[name];
    return { ...initial, ...seed, name };
  }

  // shared/mission/bindLiveReturn.ts
  function bindLiveReturn(root, finish, leave) {
    const shell2 = root.closest(".console__shell");
    const controller = new AbortController(), opts = { signal: controller.signal };
    const get2 = (selector) => shell2.querySelector(selector);
    const action = (key) => get2("[data-return-" + key + "]");
    const resume = action("continue"), retry = action("retry"), cancel = action("cancel");
    const trigger = get2("[data-return-live]");
    const bar = get2("[data-playback]"), message = get2(".live-return__message");
    const main = get2("main");
    const state2 = historyExample(root.dataset.returnScene);
    const ids = ["snapshot", "updates", "targets"];
    const labels = ["Checking the current board…", "Resuming live updates…", "Refreshing eligible targets…"];
    const reasons = ["Could not read the current board.", "Live updates did not resume.", "Target availability could not be confirmed."];
    const blocked = /* @__PURE__ */ new Set();
    let index = 0, timer = 0, token = 0, failOnce = state2.name === "failure during return";
    let held = false, busy = false;
    function lock(on) {
      if (on === busy) return;
      busy = on;
      if (!on) {
        for (const field of blocked) {
          field.disabled = false;
          delete field.dataset.liveLocked;
        }
        blocked.clear();
      }
      bar.dispatchEvent(new CustomEvent("suspend-history", { detail: on }));
      if (main) main.inert = on;
      if (on) {
        for (const field of shell2.querySelectorAll("[data-live-locked]")) blocked.add(field);
        for (const field of shell2.querySelectorAll(
          ".console__filters :is(button,select):enabled,.replay-bar :is(input,button,select):enabled"
        )) {
          blocked.add(field);
          field.dataset.liveLocked = "";
          field.disabled = true;
        }
      }
      bar.setAttribute("aria-busy", String(on));
      trigger.disabled = on;
    }
    const invalidate = () => {
      clearTimeout(timer);
      timer = 0;
      token++;
    };
    function paint(failed = false, focus = true) {
      root.hidden = false;
      root.dataset.phase = failed ? "failed" : ids[index];
      get2("[data-return-title]").textContent = failed ? "Still in Review." : labels[index];
      get2("[data-return-reason]").textContent = failed ? reasons[index] + " Work remains disabled." : "Work stays disabled until all checks pass.";
      for (let i = 0; i < ids.length; i++) {
        const el = get2('[data-return-step="' + ids[i] + '"]');
        const phase = i < index ? "done" : i === index ? failed ? "failed" : "pending" : "waiting";
        el.dataset.phase = phase;
        el.querySelector("span").textContent = { done: "Ready", failed: "Failed", pending: "Checking", waiting: "Waiting" }[phase];
      }
      resume.hidden = failed || !held;
      retry.hidden = !failed;
      if (focus) message.focus();
    }
    function proceed() {
      const valid = ++token;
      timer = window.setTimeout(() => {
        if (valid !== token || !root.isConnected) return;
        if (state2.name === "lost access during return" || state2.name === "session ends on return") {
          invalidate();
          leave(state2.name === "lost access during return" ? "Access denied" : "Session expired");
          return;
        }
        if (failOnce && index === 1) {
          failOnce = false;
          lock(false);
          paint(true);
          return;
        }
        index++;
        if (index === ids.length) {
          invalidate();
          finish();
          return;
        }
        paint(false, false);
        proceed();
      }, 390);
    }
    function begin() {
      invalidate();
      index = 0;
      held = false;
      lock(true);
      paint();
      proceed();
    }
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      if (!busy) begin();
    }, opts);
    root.addEventListener("click", (e) => e.stopPropagation(), opts);
    retry.addEventListener("click", begin, opts);
    resume.addEventListener("click", () => {
      held = false;
      paint();
      proceed();
    }, opts);
    function stay() {
      invalidate();
      lock(false);
      root.hidden = true;
      trigger.focus();
    }
    cancel.addEventListener("click", stay, opts);
    root.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        stay();
      }
    }, opts);
    if (state2.phase) {
      const failed = state2.phase.endsWith("-error");
      index = ids.indexOf(state2.phase.split("-")[0]);
      held = !failed;
      lock(held);
      paint(failed, false);
    }
    return () => {
      invalidate();
      controller.abort();
      if (main) main.inert = false;
    };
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
  var seriesMode = (scene2) => scene2.startsWith("Telemetry · ") ? scene2.slice("Telemetry · ".length) : "";
  var fixture = (name) => ({
    "active and waiting": "all reports",
    "latest waiting jobs": "all reports",
    "no measurements": "no reports",
    "latest by metric": "all reports",
    "reversed comparison": "all reports",
    "two reporting machines": "all reports",
    "individual observations": "short burst",
    "minimum maximum last": "short burst",
    "expired value": "just expired",
    "partial totals": "partial coverage",
    "reported zero": "measured zeros",
    "separated reports": "lost coverage",
    "different resolutions": "short burst",
    "independent displays": "all reports",
    "before the current bucket": "old bucket",
    "isolated series": "waiting only",
    "different report times": "independent freshness",
    "same machine names": "all reports",
    "one observation": "single report"
  })[name];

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
  var playbackMode = (s) => playbackViews.includes(s) ? s.split(" · ")[1] : "";
  var sampleMode = (s) => seriesReview.includes(s) || ["reading at threshold", "reading just stale", "no reading yet", "start without sampling", "fresh reading"].includes(playbackMode(s));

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
  var eventMode = (s) => liveEvents.includes(s) || reviewEvents.includes(s);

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
  var jobExamples = [
    "Counts · tracked workflow",
    "Counts · accepted only",
    "Counts · silent reporter",
    "Counts · matching job IDs",
    "Counts · cancellation",
    "Counts · open waits",
    "Counts · completed only",
    "Counts · blocked only",
    "Counts · no tracked jobs",
    "Counts · parallel steps",
    "Counts · mixed demand"
  ];
  var numericScene = (s) => countViews.includes(s) && !jobExamples.includes(s) && !["Counts · selected work", "Counts · trailing five minutes", "Counts · trailing thirty minutes", "Counts · job detail"].includes(s);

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
  var nodes = [
    {
      id: "MC-07",
      name: "Studio",
      health: "Online",
      age: 3,
      cap: "Prompts · Build v3.4 · Test v2.1"
    },
    {
      id: "MC-12",
      name: "Air",
      health: "Online",
      age: 8,
      cap: "Prompts · Build v3.4"
    },
    {
      id: "MC-18",
      name: "Mini",
      health: "Offline",
      age: 218,
      cap: "Prompts · Build v3.4"
    },
    {
      id: "MC-24",
      name: "Pro",
      health: "Unreachable",
      age: 12,
      cap: "Prompts · Test v2.0"
    }
  ];
  var day = "2026-12-22";
  var clock = (t) => new Date(Date.UTC(2026, 11, 22, 10, 0, t)).toISOString().slice(11, 19);
  var stamp = (t) => new Date(Date.UTC(2026, 11, 22, 10, 0, t)).toISOString().slice(0, 19);
  var seconds = (v) => (Date.parse(v + "Z") - Date.parse(day + "T10:00:00Z")) / 1e3;
  function history(start, queued, active, end, fail = "") {
    const list = [
      { at: start, text: "Ready · Receipt saved" },
      { at: start + 6, text: "Claimed · Connector confirmed" },
      { at: queued - 4, text: "Accepted · Tutti job created" },
      { at: queued, text: "Queued · Waiting for capacity" }
    ];
    if (active >= 0)
      list.push({ at: active, text: "Running · Capacity available" });
    if (end > 0)
      list.push({
        at: end,
        text: fail ? "Failed · " + fail : "Succeeded · Work complete",
        fault: !!fail
      });
    return list;
  }
  var run = (id, name, source, executor, events, kind2 = "Job") => ({
    id,
    name,
    source,
    executor,
    kind: kind2,
    history: events,
    ref: "T-" + (7800 + id),
    assignment: source,
    version: kind2 === "Workflow" ? "Build v3.4" : ""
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
      )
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
      assignment: "Any eligible"
    },
    {
      ...run(24, "Review translations", "MC-07", "", [], "Issue")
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
  function status(r, t) {
    const changes = r.history.filter(
      (e) => e.at <= t && !e.job && !/Interrupted|Resumed/.test(e.text) && !(r.id === 30 && r.name === "Generate release notes" && e.at === 420)
    );
    return changes.length ? changes[changes.length - 1].text.split(" · ")[0] : r.history.some((e) => !!e.job && e.at <= t) ? "Unknown" : "Backlog";
  }
  var tone = (s) => s === "Succeeded" ? "succeeded" : s === "Failed" ? "failed" : s === "Running" ? "running" : s === "Backlog" ? "blocked" : "queued";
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
    "Factory · local owner"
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

  // shared/mission/bindHistoryBuffer.ts
  function bindHistoryBuffer(root, initial3, render, signal) {
    const get2 = (s) => root.querySelector(s);
    const badge = get2("[data-prefetch]");
    const retry = get2("[data-fetch-retry]");
    const play = get2("[data-play]");
    const details = get2("[data-history-coverage]");
    const line = get2("[data-coverage-line]");
    const example = historyExample(initial3.scene);
    let current = { ...initial3 };
    let first = true, phase = "", token = "", timer = 0, from = 0, to = 0, generation = 0, manual = false, active = true;
    const reset = () => {
      clearTimeout(timer);
      timer = 0;
      generation++;
      phase = "";
      token = "";
      manual = false;
      badge.hidden = retry.hidden = details.hidden = true;
      details.open = false;
      badge.textContent = "";
      line.textContent = "";
      delete badge.dataset.from;
      delete badge.dataset.to;
      delete badge.dataset.phase;
    };
    const show = () => {
      const reverse = current.direction < 0;
      const label = reverse ? "Earlier" : "Next";
      const span = clock(from) + "–" + clock(to) + " UTC";
      const visible = clock(current.start) + "–" + clock(current.end) + " UTC";
      const boundary = reverse ? "Start of history" : "Current time";
      const message = phase === "limit" ? boundary + " · " + clock(reverse ? current.start : current.end) + " UTC" : phase === "failed" ? label + " interval unavailable · " + span : phase === "pending" ? "Checking " + (reverse ? "earlier" : "next") + " history · " + span : label + " ready · " + span;
      Object.assign(badge.dataset, { phase, from, to });
      badge.hidden = !active;
      if (message !== badge.textContent) badge.textContent = message;
      retry.hidden = !active || phase !== "failed" && !manual;
      retry.textContent = manual ? "Resume read" : "Retry history";
      details.hidden = !active;
      line.textContent = "Loaded " + visible + ". " + (phase === "limit" ? "Change direction or turn off Continuous to replay this interval." : (phase === "failed" ? "Retry keeps this frame. " : phase === "pending" ? "Playback stops at the loaded edge until this read finishes. " : "Adjacent history stays hidden until playback crosses " + clock(reverse ? current.start : current.end) + " UTC. ") + "The shared endpoint is counted once.");
      const gap = get2("[data-coverage-gap]");
      const any = current.events.some((e) => e.at >= current.start && e.at <= current.point);
      gap.hidden = !active || any || current.point < current.start;
      gap.textContent = !any ? "No new reports through " + clock(current.point) + " UTC." : "";
    };
    function request() {
      phase = "pending";
      manual = false;
      const valid = ++generation;
      clearTimeout(timer);
      timer = window.setTimeout(() => {
        if (valid !== generation || !active || !root.isConnected) return;
        timer = 0;
        phase = "ready";
        show();
        render();
        if (document.activeElement === badge && current.point === (current.direction < 0 ? current.start : current.end)) play.focus({ preventScroll: true });
      }, 480);
    }
    function sync(s) {
      current = { ...s };
      if (!s.continuous || !active) {
        if (token) reset();
        get2("[data-coverage-gap]").hidden = true;
        return;
      }
      const key = [s.start, s.end, s.direction, s.machine, s.run, s.now].join("/");
      if (token !== key) {
        const reverse = s.direction < 0;
        const size = Math.max(1, s.end - s.start);
        const opened = details.open;
        reset();
        details.open = opened;
        token = key;
        from = reverse ? Math.max(Math.min(0, s.start), s.start - size) : s.end;
        to = reverse ? s.start : Math.min(s.now, s.end + size);
        if (from >= to) phase = "limit";
        else if (first && initial3.continuous) {
          manual = example.freeze;
          phase = example.failed ? "failed" : manual ? "pending" : "ready";
        } else request();
        first = false;
      }
      show();
    }
    retry.addEventListener("click", () => {
      if (!active || phase !== "failed" && !manual) return;
      request();
      show();
      badge.focus({ preventScroll: true });
      render();
    }, { signal });
    const cancel = () => {
      reset();
      first = false;
      get2("[data-coverage-gap]").hidden = true;
    };
    signal.addEventListener("abort", () => {
      active = false;
      cancel();
    });
    return {
      sync,
      cancel,
      suspend(value) {
        active = !value;
        cancel();
      },
      available: () => phase === "ready",
      phase: () => phase,
      adjacent: () => ({ start: from, end: to })
    };
  }

  // shared/mission/bindPlayback.ts
  function bindPlayback(root, input, apply, interval) {
    let s = { ...input };
    const controller = new AbortController();
    const opts = { signal: controller.signal };
    const get2 = (selector) => root.querySelector(selector);
    const field = (name) => get2('[aria-label="' + name + '"]');
    const axis = field("Playhead"), time = field("Review time (UTC)");
    const speed = field("Playback speed"), direction = field("Playback direction");
    const previous = get2("[data-previous]"), next = get2("[data-next]");
    const jump = get2("[data-jump-fault]"), play = get2("[data-play]");
    const continuous = get2("[data-continuous]");
    const note = get2("[data-playback-note]"), error = get2("[data-replay-error]");
    const date = (v) => stamp(v).slice(0, 10);
    const edge = () => s.direction > 0 ? s.end : s.start;
    const limit = () => s.direction > 0 ? s.now : Math.min(0, s.start);
    const inWindow = () => s.events.filter((e) => e.at >= s.start && e.at <= s.end);
    const mode = playbackMode(input.scene);
    let timer = 0, editing = false, cache = "", suspended = false;
    const validate = (text = "") => {
      error.hidden = !text;
      error.textContent = text;
      if (text) time.setAttribute("aria-invalid", "true");
      else time.removeAttribute("aria-invalid");
    };
    const buffer = bindHistoryBuffer(root, s, render, controller.signal);
    function render() {
      buffer.sync(s);
      if (suspended) return;
      root.dataset.reviewSettings = JSON.stringify(s);
      const events = inWindow();
      previous.disabled = !events.some((e) => e.at < s.point);
      next.disabled = !events.some((e) => e.at > s.point);
      jump.disabled = !events.some((e) => e.fault);
      play.disabled = s.continuous && s.point === edge() && !buffer.available();
      const both = date(s.start) !== date(s.end);
      const label = (v) => (both ? date(v).slice(5) + " · " : "") + clock(v);
      get2("[data-replay-start]").textContent = label(s.start);
      get2("[data-replay-end]").textContent = label(s.end);
      get2("[data-review-date]").textContent = date(s.point);
      axis.min = String(s.start);
      axis.max = String(s.end);
      axis.value = String(s.point);
      axis.setAttribute("aria-valuetext", date(s.point) + " · " + clock(s.point) + " UTC");
      if (!editing) time.value = clock(s.point);
      direction.value = String(s.direction);
      speed.value = String(s.rate);
      continuous.checked = s.continuous;
      get2("[data-playing]").hidden = !s.playing;
      get2("[data-paused]").hidden = s.playing;
      const elapsed2 = s.point - s.start;
      const duration = (v) => Math.floor(v / 60) + ":" + String(v % 60).padStart(2, "0");
      get2("[data-replay-position]").textContent = (s.playing ? "Playing" : "Paused") + " · " + duration(elapsed2) + " / " + duration(s.end - s.start);
      const marker = [s.start, s.end, JSON.stringify(events)].join("|");
      if (cache !== marker) {
        cache = marker;
        const ticks = get2("[data-ticks]");
        ticks.replaceChildren();
        const points = /* @__PURE__ */ new Map();
        for (const e of events) points.set(e.at, e.fault || !!points.get(e.at));
        for (const [v, fault] of points) {
          const tick2 = document.createElement("span");
          tick2.className = "replay-bar__tick" + (fault ? " replay-bar__tick--fault" : "");
          tick2.style.left = 100 * (v - s.start) / Math.max(1, s.end - s.start) + "%";
          ticks.append(tick2);
        }
      }
      if (s.playing && !timer) timer = window.setInterval(tick, 1e3);
      if (!s.playing && timer) {
        clearInterval(timer);
        timer = 0;
      }
    }
    function send(message) {
      if (message !== void 0) note.textContent = message;
      render();
      apply({ ...s });
    }
    function pause() {
      if (s.playing) {
        s.playing = false;
        send("Paused at " + clock(s.point) + " UTC.");
      }
    }
    function tick() {
      if (!s.playing) return;
      const v = s.point + s.direction * s.rate;
      const bound = edge();
      s.choice = 0;
      if (s.continuous && s.direction * (v - bound) > 0 && bound !== limit() && buffer.available()) {
        const adjacent = buffer.adjacent();
        s.start = adjacent.start;
        s.end = adjacent.end;
      }
      s.point = Math.min(s.end, Math.max(s.start, v));
      if (s.point === edge() && (!s.continuous || edge() === limit() || !buffer.available() || s.direction * (v - s.point) > 0)) {
        if (s.continuous && s.point !== limit()) {
          s.playing = false;
          send("Paused at the loaded edge.");
          return;
        }
        s.playing = false;
        send(s.direction > 0 ? "Reached the end." : "Reached the start.");
      } else send();
    }
    function reset() {
      editing = false;
      validate();
      time.value = clock(s.point);
    }
    function seek(v, seq = 0, prefix = "") {
      reset();
      if (s.continuous) buffer.cancel();
      s.playing = false;
      s.point = v;
      s.choice = seq;
      const n = inWindow().filter((e) => e.at === v).length;
      send(prefix + clock(v) + " UTC" + (n ? " · " + n + (n === 1 ? " event" : " events") : ""));
    }
    function typed() {
      const value = time.value.trim();
      const valid = /^([01]\d|2[0-3]):[0-5]\d:[0-5]\d$/.test(value);
      const initial3 = seconds(date(s.point) + "T" + value);
      const first = seconds(date(s.start) + "T" + value);
      const v = initial3 >= s.start && initial3 <= s.end ? initial3 : first < s.start ? first + 86400 : first;
      if (!valid || v < s.start || v > s.end) {
        editing = true;
        validate(!valid ? "Enter a UTC time as HH:MM:SS." : "Choose a time between " + clock(s.start) + " and " + clock(s.end) + " UTC.");
        time.focus();
        return;
      }
      seek(v);
    }
    root.addEventListener("click", (e) => e.stopPropagation(), opts);
    root.addEventListener("change", (e) => e.stopPropagation(), opts);
    get2("[data-interval-opener]").addEventListener("click", () => {
      pause();
      interval();
    }, opts);
    time.addEventListener("input", () => {
      editing = true;
      pause();
      validate();
    }, opts);
    time.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        if (e.key === "Escape") reset();
        else typed();
      }
    }, opts);
    get2("[data-apply-time]").addEventListener("click", typed, opts);
    axis.addEventListener("input", (e) => {
      e.stopPropagation();
      seek(+axis.value);
    }, opts);
    previous.addEventListener("click", () => {
      const e = inWindow().filter((e2) => e2.at < s.point).pop();
      if (e) seek(e.at);
    }, opts);
    next.addEventListener("click", () => {
      const e = inWindow().find((e2) => e2.at > s.point);
      if (e) seek(e.at);
    }, opts);
    jump.addEventListener("click", () => {
      const faults = inWindow().filter((e2) => e2.fault);
      const after = faults.find((e2) => e2.at > s.point || e2.at === s.point && s.choice > 0 && e2.seq > s.choice);
      const e = after || faults[0];
      if (e) seek(e.at, e.seq, after ? "Fault · " : "First fault · ");
    }, opts);
    direction.addEventListener("change", () => {
      s.direction = +direction.value;
      send((s.direction > 0 ? "Forward" : "Backward") + " from " + clock(s.point) + " UTC.");
    }, opts);
    speed.addEventListener("change", () => {
      s.rate = +speed.value;
      send("Playback speed " + s.rate + "×.");
    }, opts);
    continuous.addEventListener("change", () => {
      s.continuous = continuous.checked;
      if (s.continuous && s.point === limit()) s.playing = false;
      send(s.continuous ? "Continuous playback." : "Stop at interval edge.");
    }, opts);
    play.addEventListener("click", () => {
      if (s.playing) {
        pause();
        return;
      }
      reset();
      if (!s.continuous && s.point === edge()) s.point = s.direction > 0 ? s.start : s.end;
      s.choice = 0;
      s.playing = true;
      send((s.direction > 0 ? "Forward" : "Backward") + " at " + s.rate + "×.");
    }, opts);
    render();
    if (["invalid UTC time", "time outside interval", "edit UTC time"].includes(mode)) {
      editing = true;
      time.value = mode === "invalid UTC time" ? "10:62:11" : mode === "time outside interval" ? "10:11:01" : "10:02:50";
      if (mode !== "edit UTC time") typed();
      else note.textContent = "Enter to seek · Escape to cancel.";
    }
    root.addEventListener("suspend-history", (e) => {
      const interrupt = e.detail;
      if (interrupt) pause();
      suspended = interrupt;
      buffer.suspend(suspended);
      render();
    }, opts);
    return { pause, sync(next2) {
      if (next2.start !== s.start || next2.end !== s.end || next2.run !== s.run || next2.machine !== s.machine) {
        reset();
        note.textContent = "";
      }
      s = { ...next2 };
      render();
    }, dispose() {
      clearInterval(timer);
      controller.abort();
    } };
  }

  // trace-records.ts
  var traceRecords = {
    "Trace · blocked then queued": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · unknown queue entry": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · start unobserved": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · immediate start": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 545,
            "text": "Running · Immediate start",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · workflow refused": {
      "record": {
        "id": 30,
        "name": "Publish changes",
        "source": "MC-07",
        "executor": "",
        "kind": "Workflow",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 241,
            "text": "Failed · Build v3.4 is no longer approved on this machine",
            "fault": true
          }
        ],
        "ref": "",
        "assignment": "Any eligible",
        "version": "Build v3.4",
        "refused": true
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · permission withdrawn": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 248,
            "text": "Failed · Prompt permission withdrawn before start",
            "fault": true
          }
        ],
        "ref": "",
        "assignment": "Any eligible",
        "version": "",
        "refused": true
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · answer private": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · explicit answer": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "shareRequested": true
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · bounded answer": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "shareRequested": true
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · sharing blocked": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "shareRequested": true,
        "resultPolicy": "blocked"
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · answer unavailable": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "shareRequested": true
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · reported failure": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 50,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 56,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 66,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 70,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 100,
            "text": "Running · Capacity available"
          },
          {
            "at": 400,
            "text": "Failed · One required check failed",
            "fault": true
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · execution unreported": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · remote executor": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "node-east-14",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · same instant": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 200,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 200,
            "text": "Accepted · Local job confirmed",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · repeat acknowledged": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · released issue": {
      "record": {
        "id": 30,
        "name": "Check the settings panel",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Issue",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "MC-07",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · translated result": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "shareRequested": true
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · long local ID": {
      "record": {
        "id": 30,
        "name": "Check the release navigation on all supported screen widths",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 340,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 346,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 355,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 359,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 400,
            "text": "Running · Capacity available"
          },
          {
            "at": 658,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "local-run-1c05874c-02b9-4171-9ba4-9beffacec15e",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · many reports": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 670,
            "text": "Running · 1 of 32 checks complete",
            "fault": false
          },
          {
            "at": 675,
            "text": "Running · 2 of 32 checks complete",
            "fault": false
          },
          {
            "at": 680,
            "text": "Running · 3 of 32 checks complete",
            "fault": false
          },
          {
            "at": 685,
            "text": "Running · 4 of 32 checks complete",
            "fault": false
          },
          {
            "at": 690,
            "text": "Running · 5 of 32 checks complete",
            "fault": false
          },
          {
            "at": 695,
            "text": "Running · 6 of 32 checks complete",
            "fault": false
          },
          {
            "at": 700,
            "text": "Running · 7 of 32 checks complete",
            "fault": false
          },
          {
            "at": 705,
            "text": "Running · 8 of 32 checks complete",
            "fault": false
          },
          {
            "at": 710,
            "text": "Running · 9 of 32 checks complete",
            "fault": false
          },
          {
            "at": 715,
            "text": "Running · 10 of 32 checks complete",
            "fault": false
          },
          {
            "at": 720,
            "text": "Running · 11 of 32 checks complete",
            "fault": false
          },
          {
            "at": 725,
            "text": "Running · 12 of 32 checks complete",
            "fault": false
          },
          {
            "at": 730,
            "text": "Running · 13 of 32 checks complete",
            "fault": false
          },
          {
            "at": 735,
            "text": "Running · 14 of 32 checks complete",
            "fault": false
          },
          {
            "at": 740,
            "text": "Running · 15 of 32 checks complete",
            "fault": false
          },
          {
            "at": 745,
            "text": "Running · 16 of 32 checks complete",
            "fault": false
          },
          {
            "at": 750,
            "text": "Running · 17 of 32 checks complete",
            "fault": false
          },
          {
            "at": 755,
            "text": "Running · 18 of 32 checks complete",
            "fault": false
          },
          {
            "at": 760,
            "text": "Running · 19 of 32 checks complete",
            "fault": false
          },
          {
            "at": 765,
            "text": "Running · 20 of 32 checks complete",
            "fault": false
          },
          {
            "at": 770,
            "text": "Running · 21 of 32 checks complete",
            "fault": false
          },
          {
            "at": 775,
            "text": "Running · 22 of 32 checks complete",
            "fault": false
          },
          {
            "at": 780,
            "text": "Running · 23 of 32 checks complete",
            "fault": false
          },
          {
            "at": 785,
            "text": "Running · 24 of 32 checks complete",
            "fault": false
          },
          {
            "at": 790,
            "text": "Running · 25 of 32 checks complete",
            "fault": false
          },
          {
            "at": 795,
            "text": "Running · 26 of 32 checks complete",
            "fault": false
          },
          {
            "at": 800,
            "text": "Running · 27 of 32 checks complete",
            "fault": false
          },
          {
            "at": 805,
            "text": "Running · 28 of 32 checks complete",
            "fault": false
          },
          {
            "at": 810,
            "text": "Running · 29 of 32 checks complete",
            "fault": false
          },
          {
            "at": 815,
            "text": "Running · 30 of 32 checks complete",
            "fault": false
          },
          {
            "at": 820,
            "text": "Running · 31 of 32 checks complete",
            "fault": false
          },
          {
            "at": 825,
            "text": "Running · 32 of 32 checks complete",
            "fault": false
          },
          {
            "at": 840,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": ""
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · same name": {
      "record": {
        "id": 30,
        "name": "Generate release notes",
        "source": "MC-18",
        "executor": "MC-07",
        "kind": "Workflow",
        "history": [
          {
            "at": 0,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 6,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 116,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 120,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 170,
            "text": "Interrupted · Telemetry gap",
            "fault": true
          },
          {
            "at": 300,
            "text": "Running · Capacity available"
          },
          {
            "at": 360,
            "text": "Resumed · Job status reconciled"
          },
          {
            "at": 420,
            "text": "Accepted · Verification job created",
            "job": "T-7830B"
          },
          {
            "at": 660,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "MC-18",
        "version": "Build v3.4"
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Office",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Office",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · previous claimant": {
      "record": {
        "id": 30,
        "name": "Generate release notes",
        "source": "MC-18",
        "executor": "MC-07",
        "kind": "Workflow",
        "history": [
          {
            "at": 0,
            "text": "Ready · Receipt saved"
          },
          {
            "at": 6,
            "text": "Claimed · Connector confirmed"
          },
          {
            "at": 116,
            "text": "Accepted · Tutti job created"
          },
          {
            "at": 120,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 170,
            "text": "Interrupted · Telemetry gap",
            "fault": true
          },
          {
            "at": 300,
            "text": "Running · Capacity available"
          },
          {
            "at": 360,
            "text": "Resumed · Job status reconciled"
          },
          {
            "at": 420,
            "text": "Accepted · Verification job created",
            "job": "T-7830B"
          },
          {
            "at": 660,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "MC-18",
        "version": "Build v3.4"
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · missing phase boundary": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 260,
                "text": "Blocked · Waiting for a prerequisite",
                "fault": false
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · queue entered twice": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 350,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 410,
            "text": "Blocked · Waiting for approval"
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 260,
                "text": "Blocked · Waiting for a prerequisite",
                "fault": false
              },
              {
                "at": 350,
                "text": "Queued · Waiting for capacity"
              },
              {
                "at": 410,
                "text": "Blocked · Waiting for approval"
              },
              {
                "at": 545,
                "text": "Queued · Waiting for capacity",
                "fault": false
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · cancelled while blocked": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 350,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 410,
            "text": "Blocked · Waiting for approval"
          },
          {
            "at": 557,
            "text": "Failed · Job stopped before it started",
            "fault": true
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 260,
                "text": "Blocked · Waiting for a prerequisite",
                "fault": false
              },
              {
                "at": 350,
                "text": "Queued · Waiting for capacity"
              },
              {
                "at": 410,
                "text": "Blocked · Waiting for approval"
              },
              {
                "at": 545,
                "text": "Cancelled · Cancelled locally"
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · unobserved middle": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 340,
            "text": "Gap · Local history incomplete"
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 260,
                "text": "Blocked · Waiting for a prerequisite",
                "fault": false
              },
              {
                "at": 340,
                "text": "Gap · Local history incomplete"
              },
              {
                "at": 545,
                "text": "Queued · Waiting for capacity",
                "fault": false
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · job ended before start": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 755,
            "text": "Failed · Job stopped before it started",
            "fault": true
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 545,
                "text": "Queued · Waiting for capacity",
                "fault": false
              },
              {
                "at": 749,
                "text": "Failed · Resource unavailable"
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · no open waits": {
      "record": {
        "id": 30,
        "name": "Verify the build",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Workflow",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "Build v3.4",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 260,
                "text": "Blocked · Waiting for a prerequisite",
                "fault": false
              },
              {
                "at": 350,
                "text": "Queued · Waiting for capacity"
              },
              {
                "at": 410,
                "text": "Blocked · Waiting for approval"
              },
              {
                "at": 545,
                "text": "Queued · Waiting for capacity",
                "fault": false
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          },
          {
            "id": "T-7830B",
            "executor": "MC-07",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 545,
                "text": "Queued · Waiting for capacity",
                "fault": false
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · start without queue": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · blocked after queue": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 270,
            "text": "Queued · Waiting for capacity"
          },
          {
            "at": 369,
            "text": "Blocked · Waiting for approval"
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 270,
                "text": "Queued · Waiting for capacity"
              },
              {
                "at": 369,
                "text": "Blocked · Waiting for approval"
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    },
    "Trace · replaced phase reason": {
      "record": {
        "id": 30,
        "name": "Check the release preview",
        "source": "MC-07",
        "executor": "MC-12",
        "kind": "Job",
        "history": [
          {
            "at": 200,
            "text": "Ready · Receipt saved",
            "fault": false
          },
          {
            "at": 206,
            "text": "Claimed · Connector confirmed",
            "fault": false
          },
          {
            "at": 244,
            "text": "Accepted · Tutti job created",
            "fault": false
          },
          {
            "at": 260,
            "text": "Blocked · Waiting for a prerequisite",
            "fault": false
          },
          {
            "at": 545,
            "text": "Queued · Waiting for capacity",
            "fault": false
          },
          {
            "at": 579,
            "text": "Queued · Waiting for a compatible machine"
          },
          {
            "at": 665,
            "text": "Running · Capacity available",
            "fault": false
          },
          {
            "at": 780,
            "text": "Succeeded · Work complete",
            "fault": false
          }
        ],
        "ref": "T-7830",
        "assignment": "Any eligible",
        "version": "",
        "jobs": [
          {
            "id": "T-7830",
            "executor": "MC-12",
            "reports": [
              {
                "at": 244,
                "text": "Accepted · Tutti job created",
                "fault": false
              },
              {
                "at": 260,
                "text": "Blocked · Waiting for a prerequisite",
                "fault": false
              },
              {
                "at": 545,
                "text": "Queued · Waiting for capacity",
                "fault": false
              },
              {
                "at": 579,
                "text": "Queued · Waiting for a compatible machine"
              },
              {
                "at": 665,
                "text": "Running · Capacity available",
                "fault": false
              },
              {
                "at": 780,
                "text": "Succeeded · Work complete",
                "fault": false
              }
            ]
          }
        ]
      },
      "fleet": [
        {
          "id": "MC-07",
          "name": "Studio",
          "health": "Online",
          "age": 3,
          "cap": "Prompts · Build v3.4 · Test v2.1"
        },
        {
          "id": "MC-12",
          "name": "Air",
          "health": "Online",
          "age": 8,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-18",
          "name": "Mini",
          "health": "Offline",
          "age": 218,
          "cap": "Prompts · Build v3.4"
        },
        {
          "id": "MC-24",
          "name": "Pro",
          "health": "Unreachable",
          "age": 12,
          "cap": "Prompts · Test v2.0"
        }
      ]
    }
  };

  // shared/mission/intervalTime.ts
  var origin = Date.UTC(2026, 11, 22, 10);
  var dateTime = (at) => new Date(origin + at * 1e3).toISOString().slice(0, 19).replace("T", " ");
  function readTime(raw) {
    const match = /^(\d{4}-\d{2}-\d{2})[ T](\d\d:\d\d)(:\d\d)?Z?$/.exec(raw.trim());
    if (!match) return NaN;
    const full = match[1] + "T" + match[2] + (match[3] || ":00");
    const value = Date.parse(full + "Z");
    return Number.isFinite(value) && value >= 0 && new Date(value).toISOString().slice(0, 19) === full ? (value - origin) / 1e3 : NaN;
  }
  function intervalDuration(seconds2) {
    if (!Number.isFinite(seconds2) || seconds2 < 1) return "Check the times";
    const values = [Math.floor(seconds2 / 86400), Math.floor(seconds2 % 86400 / 3600), Math.floor(seconds2 % 3600 / 60), seconds2 % 60];
    return values.flatMap((n, i) => n ? [n + ["d", "h", "m", "s"][i]] : []).join(" ");
  }
  function timeError(value, name, now) {
    const n = readTime(value);
    if (!value.trim()) return "Enter " + (name === "start" ? "a start" : "an end") + " time.";
    if (/[+-]\d\d:?\d\d$/.test(value.trim())) return "Convert the " + name + " to UTC. Remove the local offset.";
    if (!Number.isFinite(n)) return "Enter a valid UTC " + name + " as YYYY-MM-DD HH:MM:SS.";
    if (n > now) return "The " + name + " exceeds the current time of " + dateTime(now) + " UTC.";
    return "";
  }

  // shared/mission/intervalExamples.ts
  function initialDraft(config) {
    const { loaded: loaded2, scene: scene2, now } = config;
    const data = { machine: loaded2.machine, run: loaded2.run, from: dateTime(loaded2.start), until: dateTime(loaded2.end) };
    const set = (a, b) => ({ from: dateTime(a), until: dateTime(b) });
    switch (scene2) {
      case "end before start":
        return { ...data, ...set(360, 300) };
      case "past current time":
        return { ...data, ...set(600, now + 1) };
      case "upper bound exceeded":
        return { ...data, ...set(now + 1, now + 61) };
      case "equal endpoints":
        return { ...data, ...set(300, 300) };
      case "missing start":
        return { ...data, from: "" };
      case "missing end":
        return { ...data, until: "" };
      case "impossible date":
        return { ...data, from: "2026-02-30 10:00:00" };
      case "invalid clock":
        return { ...data, until: "2026-12-22 24:06:77" };
      case "local offset":
        return { ...data, until: "2026-12-22T05:11:00-05:00" };
      case "two date errors":
        return { ...data, from: "", until: "2026-12-22 10:18:59" };
      case "scope required":
        return { ...data, machine: "", run: 0 };
      case "Air only":
      case "incompatible run cleared":
        return { ...data, machine: "MC-12", run: 0 };
      case "compatible run":
      case "offline source":
        return { ...data, machine: "MC-18", run: 30 };
      case "unreachable service":
        return { ...data, machine: "MC-24", run: 31 };
      case "no run choices":
        return { ...data, machine: "MC-46", run: 0 };
      case "reading another run":
      case "retry Air":
      case "completed check":
        return { ...data, machine: "MC-12", run: 28, ...set(240, 540) };
      case "one second":
        return { ...data, ...set(119, 120) };
      case "through current time":
        return { ...data, machine: "MC-07", run: 0, ...set(0, now) };
      case "last five minutes":
        return { ...data, ...set(now - 300, now) };
      case "same display name":
        return { ...data, machine: "MC-07", run: 29 };
      case "unfinished work":
        return { ...data, machine: "MC-12", run: 33, ...set(615, now) };
      case "previous date":
        return { ...data, ...set(-36060, 60) };
      case "submission to completion":
        return { ...data, machine: "MC-18", run: 30, ...set(0, 660) };
      case "full board selection":
        return { ...data, machine: "", run: 27, ...set(15, 480) };
      case "pasted timestamp":
        return { ...data, from: "2026-12-22T10:02:00Z" };
      case "before this run":
        return { ...data, ...set(-300, -60) };
      case "after completion":
        return { ...data, ...set(670, 810) };
      case "corrected timestamp":
        return { ...data, ...set(116, 300) };
      default:
        return data;
    }
  }

  // shared/mission/bindInterval.ts
  function bindInterval(form, apply) {
    const config = JSON.parse(form.dataset.settings);
    const { loaded: loaded2, scene: scene2, now, items, sources: sources2 } = config;
    const find = (s) => form.querySelector(s);
    const controller = new AbortController(), opts = { signal: controller.signal };
    const dialog = form.closest("[role=dialog]");
    const submit = dialog.querySelector("[data-read-interval]");
    const restore = find("[data-restore-interval]");
    const machine = find("[data-archive-machine]");
    const run2 = find("[data-archive-run]");
    const start = find("#archive-start"), end = find("#archive-end");
    const field = (key) => find("#archive-" + key);
    const errors = find("[data-interval-errors]"), failure = find("[data-read-failure]");
    const progress = find("[data-interval-busy]"), notice = find("[data-scope-change]");
    const scopeName = (id) => sources2.find((m) => m.id === id)?.name || "Recorded source";
    let pending = scene2 === "reading history" || scene2 === "reading another run";
    let failed = scene2 === "read failed" || scene2 === "retry Air";
    const denied = scene2 === "access ended";
    let reads = pending || failed ? 1 : 0, timer = 0;
    let touched = false;
    form.dataset.reads = String(reads);
    const chosen = () => items.find((r) => r.id === Number(run2.value));
    const assign = (from, until) => {
      start.value = dateTime(from);
      end.value = dateTime(until);
    };
    const options = (selected) => {
      const matches = items.filter((r) => !machine.value || machine.value === r.source);
      run2.replaceChildren(new Option("All runs", "0"));
      for (const r of matches) run2.add(new Option("#" + r.id + " · " + r.name + " · " + r.source, String(r.id)));
      const keep = matches.some((r) => r.id === selected);
      run2.value = keep ? String(selected) : "0";
      notice.textContent = selected && !keep ? "Run #" + selected + " cleared. It belongs to another machine." : "";
    };
    function preview() {
      const a = readTime(start.value), b = readTime(end.value), r = chosen();
      const source = sources2.find((m) => m.id === (machine.value || r?.source));
      const options2 = run2.options.length - 1;
      const readable = source ? [source.name, source.id, source.health + " now"].join(" · ") : "Choose a machine or a run.";
      find("[data-machine-feedback]").textContent = readable + (source ? " · Archive only" : "");
      find("[data-run-feedback]").textContent = r ? (r.complete ? "Completed · " + dateTime(r.end) : "Submitted · " + dateTime(r.start)) + " UTC" + (r.complete ? "" : " · In progress") : !options2 ? "No runs on this machine. You can still check its measurements." : options2 + (options2 === 1 ? " run" : " runs") + " in scope";
      find('[data-span="run"]').disabled = !r;
      const valid = Number.isFinite(a + b) && a < b && b <= now;
      const label = r ? "Run #" + r.id : source ? scopeName(source.id) + " · " + source.id : "Choose a scope";
      find("[data-duration]").textContent = label + " · " + (valid ? intervalDuration(b - a) : "Check the times");
      find("[data-interval-coverage]").textContent = !valid ? "Use two ordered endpoints through the current time." : r && b < r.start ? "This interval ends before submission. No run activity is expected." : r && r.complete && a > r.end ? "This interval starts after completion. Earlier readings may supply a baseline." : r && b < r.end ? "Through " + dateTime(b) + " UTC. Later reports stay hidden." : r && !r.complete ? "Includes both endpoints. This run has no completion report." : "Includes both endpoints. Review opens paused at the end.";
      restore.disabled = pending || denied || machine.value === loaded2.machine && Number(run2.value) === loaded2.run && a === loaded2.start && b === loaded2.end && !failed;
      find("[data-use-now]").disabled = b === now;
    }
    function validate(show) {
      const a = readTime(start.value), b = readTime(end.value);
      const issues = {
        machine: machine.value || chosen() ? "" : "Select a machine or a run before loading.",
        start: timeError(start.value, "start", now),
        end: timeError(end.value, "end", now)
      };
      if (!issues.end && !issues.start && a >= b) issues.end = "End must be later than start.";
      const invalid = Object.entries(issues).filter((pair) => pair[1]);
      errors.replaceChildren();
      errors.hidden = !show || !invalid.length;
      if (!errors.hidden) {
        const text = document.createElement("strong");
        text.textContent = invalid.length === 1 ? "Correct one field" : "Correct " + invalid.length + " fields";
        errors.append(text);
      }
      for (const [key, message] of Object.entries(issues)) {
        const problem = find('[data-problem="' + key + '"]');
        const shown = !!message && show;
        if (shown) {
          field(key).setAttribute("aria-invalid", "true");
          field(key).setAttribute("aria-errormessage", problem.id);
          const b2 = document.createElement("button");
          b2.type = "button";
          b2.dataset.fix = key;
          b2.textContent = message;
          errors.append(b2);
        } else {
          field(key).removeAttribute("aria-invalid");
          field(key).removeAttribute("aria-errormessage");
        }
        problem.hidden = !shown;
        problem.textContent = shown ? message : "";
      }
      if (show && issues.machine) run2.setAttribute("aria-invalid", "true");
      else run2.removeAttribute("aria-invalid");
      preview();
      return !invalid.length;
    }
    function paint() {
      form.setAttribute("aria-busy", String(pending));
      find("fieldset").disabled = pending || denied;
      progress.hidden = !pending;
      submit.disabled = pending || denied;
      submit.textContent = pending ? "Loading…" : failed ? "Retry interval" : "Load interval";
      submit.hidden = denied;
      restore.hidden = denied;
      find("fieldset").hidden = denied;
      find(".archive-interval__loaded").hidden = denied;
      failure.hidden = !failed && !denied;
      failure.textContent = denied ? "Review access ended. Close this dialog and sign in again." : failed ? "History could not be read. The previous interval is unchanged. Retry this interval or edit the selection." : "";
      form.dataset.reads = String(reads);
      preview();
    }
    const reset = (initial3 = false) => {
      const draft = initial3 ? initialDraft(config) : { machine: loaded2.machine, run: loaded2.run, from: dateTime(loaded2.start), until: dateTime(loaded2.end) };
      machine.value = draft.machine;
      options(draft.run);
      if (initial3 && scene2 === "incompatible run cleared") notice.textContent = "Run #30 cleared. It belongs to another machine.";
      start.value = draft.from;
      end.value = draft.until;
      touched = initial3 && !validate(false);
      validate(touched);
      paint();
    };
    function edited() {
      failed = false;
      validate(touched);
      paint();
    }
    const loadedScope = loaded2.run ? "#" + loaded2.run : loaded2.machine || "Board";
    find("[data-loaded-summary]").textContent = loadedScope + " · " + dateTime(loaded2.start) + " – " + (dateTime(loaded2.end).slice(0, 10) === dateTime(loaded2.start).slice(0, 10) ? dateTime(loaded2.end).slice(11) : dateTime(loaded2.end)) + " UTC";
    machine.replaceChildren(new Option("All machines", ""));
    for (const m of sources2) machine.add(new Option(m.name + " · " + m.id, m.id));
    reset(true);
    form.addEventListener("input", (e) => {
      if (e.target === start || e.target === end) edited();
    }, opts);
    form.addEventListener("change", (e) => {
      if (e.target === machine) options(Number(run2.value));
      if (e.target === run2) notice.textContent = "";
      edited();
    }, opts);
    form.addEventListener("click", (e) => {
      const btn = e.target.closest("button");
      if (!btn || pending || denied) return;
      const { span, fix } = btn.dataset;
      if (fix) {
        field(fix).focus();
        return;
      }
      if (btn === restore) {
        failed = false;
        reset();
        notice.textContent = "Loaded selection restored.";
        machine.focus();
        return;
      }
      if (btn.hasAttribute("data-use-now")) {
        end.value = dateTime(now);
        end.focus();
      } else if (span === "run") {
        const r = chosen();
        if (r) assign(r.start, r.complete && r.end > r.start ? r.end : now);
      } else if (span) assign(now - Number(span), now);
      else return;
      edited();
    }, opts);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      e.stopPropagation();
      if (pending || denied) return;
      touched = true;
      if (!validate(true)) {
        errors.focus();
        return;
      }
      const request = { machine: machine.value, run: Number(run2.value), start: readTime(start.value), end: readTime(end.value) };
      const fail = scene2 === "connection loss" && reads === 0;
      reads++;
      pending = true;
      failed = false;
      paint();
      progress.focus();
      timer = window.setTimeout(() => {
        if (!form.isConnected || controller.signal.aborted) return;
        pending = false;
        if (fail) {
          failed = true;
          paint();
          failure.focus();
        } else apply(request);
      }, 540);
    }, opts);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }

  // shared/mission/eventExamples.ts
  var entry = (delivery, at, text, job, received = at) => ({
    delivery,
    at,
    text,
    job,
    received,
    fault: /^(Failed|Interrupted)/.test(text)
  });
  function eventExamples(scene2, items) {
    if (!eventMode(scene2)) return items;
    const base = items.find((r) => r.id === 30);
    const name = scene2.split(" · ")[1];
    const other = items.find((r) => r.id === 33);
    const make = (history2, jobs) => ({
      ...base,
      ref: jobs[0]?.id || "",
      name: "Check release assets",
      version: "Build v3.4",
      assignment: "MC-07",
      source: "MC-07",
      executor: "",
      history: history2,
      jobs,
      shared: void 0
    });
    const local = (rows2, id) => ({ id, executor: id === "C" ? "MC-12" : "MC-07", reports: rows2.filter((r) => r.job === id) });
    if (reviewEvents.includes(scene2)) {
      const failure = name === "parallel failures";
      const delayed = name === "late receipt";
      const rows2 = [
        entry(1, 0, "Ready · Receipt saved"),
        entry(2, 0, "Claimed · Connector confirmed"),
        entry(3, 0, "Accepted · Checks created", "B"),
        entry(4, 0, "Running · Check started", "B"),
        entry(5, 0, "Accepted · Verification created", "C"),
        entry(6, 0, "Queued · Waiting for capacity", "C"),
        entry(7, 0, "Accepted · Preview created", "D"),
        entry(8, 0, "Queued · Waiting for capacity", "D"),
        entry(9, 0, "Running · Preview started", "D"),
        entry(10, 55, "Failed · A required check failed", "B", delayed ? 97 : 55),
        entry(11, 55, failure ? "Failed · Verification refused" : "Running · Verification started", "C", delayed ? 98 : 55),
        name === "interruption selected" ? entry(12, 85, "Interrupted · Claimant disconnected") : entry(12, 105, "Queued · Waiting for approval", "E")
      ].filter((e) => name !== "command unavailable" || !!e.job);
      return [make(rows2, ["B", "C", "D", "E"].map((id) => local(rows2, id))), other];
    }
    const rows = [
      entry(1, 250, "Ready · Receipt saved"),
      entry(2, 300, "Claimed · Connector confirmed"),
      entry(3, 320, "Accepted · Job created", "T-7830"),
      entry(4, 410, "Blocked · Checking required approvals", "T-7830"),
      entry(5, 650, name === "unreported wait cause" ? "Blocked" : "Blocked · Waiting for approval", "T-7830")
    ];
    if (!["waiting on approval", "unreported wait cause"].includes(name)) rows.push(entry(6, 700, "Queued · Waiting for capacity", "T-7830"));
    if (!["waiting on approval", "unreported wait cause", "selected queue"].includes(name)) rows.push(
      entry(7, name === "equal observation times" ? 700 : 735, "Running · Check started", "T-7830")
    );
    if (name === "delayed observation") rows.push(entry(8, 675, "Blocked · Approval pending", "T-7830", 815));
    if (name === "same delivery repeated") rows.push({ ...rows[rows.length - 1] });
    if (name === "command confirmed later") rows.push(entry(8, 810, "Running · Claim holder confirmed execution"));
    if (["interrupted claimant", "resumed report", "several faults"].includes(name)) rows.push(entry(8, 755, "Interrupted · Lost contact with Studio"));
    if (["resumed report", "several faults"].includes(name)) rows.push(entry(9, 800, "Resumed · Existing claim verified"));
    if (["failed check", "failure evidence", "several faults"].includes(name)) rows.push(
      entry(name === "several faults" ? 10 : 9, 849, "Failed · A required check failed", "T-7830")
    );
    if (name === "busy event log") for (let i = 0; i < 68; i++) rows.push(entry(i + 8, 748 + i * 2, "Running · File " + (i + 1) + " of 72 checked", "T-7830"));
    const ordered = rows.filter((e) => name !== "no command history" || !!e.job).sort((a, b) => a.at - b.at || a.delivery - b.delivery);
    return [make(ordered, [local(ordered, "T-7830")]), other];
  }

  // shared/mission/runEvidence.ts
  var kind = (row) => row?.text.split(" · ")[0] || "";
  var why = (row) => row?.text.split(" · ").slice(1).join(" · ") || "";
  function trimHistory(events, time) {
    return events.filter((e, i) => e.at <= time && (!i || events[i - 1].text !== e.text || events[i - 1].fault !== e.fault || events[i - 1].job !== e.job));
  }
  var elapsed = (s) => {
    if (s === void 0 || s < 0) return "Unknown";
    const parts2 = [Math.floor(s / 3600), Math.floor(s % 3600 / 60), s % 60];
    return parts2.map((n, i) => n ? n + ["h", "m", "s"][i] : "").filter(Boolean).join(" ") || "0s";
  };
  function jobEvidence(r, t) {
    if (r.jobs) return r.jobs.map((j) => ({ ...j, reports: trimHistory(j.reports, t) })).filter((j) => j.reports.length > 0);
    const history2 = trimHistory(r.history, t);
    const accepted = history2.findIndex((e) => kind(e) === "Accepted");
    if (!r.ref || accepted === -1) return [];
    const multiple = r.id === 30 && r.name === "Generate release notes";
    const reports = history2.slice(accepted).filter((e) => !["Interrupted", "Resumed"].includes(kind(e)));
    if (!multiple) return [{ id: r.ref, executor: r.executor, reports }];
    const result = [{ id: r.ref, executor: r.executor, reports: reports.filter((e) => e.at !== 420) }];
    if (t >= 420) {
      const verify = [
        { at: 420, text: "Accepted · Verification job created" },
        { at: 420, text: "Running · Verification started" },
        { at: 540, text: "Succeeded · Verification complete" }
      ];
      result.push({ id: "T-7830B", executor: "MC-12", reports: verify.filter((e) => e.at <= t) });
    }
    return result;
  }
  function jobFacts(job, time, run2) {
    const steps = job.reports;
    const last = steps[steps.length - 1];
    const state2 = kind(last);
    const isWait = (row) => ["Blocked", "Queued"].includes(kind(row));
    const pending = isWait(last);
    const attempt = steps.reduce((i, row, j) => kind(row) === "Accepted" ? j : i, 0);
    const previous = steps.slice(0, attempt);
    const current = steps.slice(attempt);
    const find = (s) => current.find((e) => kind(e) === s);
    const started = find("Running");
    const cancelled = find("Cancelled");
    const terminal = started || cancelled || find("Failed") || find("Succeeded");
    const until = time ?? last.at;
    const before = current.slice(0, terminal ? current.indexOf(terminal) : current.length);
    const blocked = before.find((e) => kind(e) === "Blocked");
    const queued = before.find((e) => kind(e) === "Queued");
    const changes = before.filter((row, i) => isWait(row) && kind(before[i - 1]) !== kind(row));
    const first = changes[0];
    const latest = changes[changes.length - 1];
    const missing = !!find("Gap");
    const split = !!started && kind(latest) === "Blocked";
    const phases = changes.map((row, index) => {
      const next = changes[index + 1] || terminal;
      const end = next?.at ?? until;
      const following = before.slice(before.indexOf(row) + 1, next && before.includes(next) ? before.indexOf(next) : before.length);
      const updates = following.filter((r) => isWait(r) && kind(r) === kind(row));
      const gap = following.some((r) => kind(r) === "Gap") || next === started && split || !!next && kind(next) === "Succeeded";
      return { row, updates, end, gap, open: !next && pending, seconds: gap ? void 0 : end - row.at };
    });
    const aggregate = (type) => {
      const relevant = phases.filter((p) => kind(p.row) === type);
      if (!started || !relevant.length || missing || split) return "Unknown";
      return elapsed(relevant.reduce((n, p) => n + (p.seconds ?? 0), 0));
    };
    const wait = {};
    if (blocked) wait.Blocked = aggregate("Blocked");
    wait.Queued = aggregate("Queued");
    if (blocked) wait["Total waiting"] = first && started && !missing ? elapsed(started.at - first.at) : "Unknown";
    const age = pending && first && !missing ? until - first.at : void 0;
    const phaseAge = pending && latest ? until - latest.at : void 0;
    const matched = !!job.reasonAllowed && job.reasonAt === last.at && job.reasonFor === job.id && job.reasonRun === run2 && !!job.reasonText;
    const reason = pending ? why(last) || (matched ? job.reasonText : "Reason not reported") : state2 === "Accepted" ? "Waiting for a start report" : why(last);
    return {
      state: state2,
      last,
      blocked,
      queued,
      started,
      reason,
      wait,
      pending,
      executor: started ? job.executor : "",
      attempt,
      previous,
      current,
      first,
      latest,
      age,
      phaseAge,
      phases,
      split,
      missing,
      matched,
      cancelled
    };
  }

  // shared/mission/eventEvidence.ts
  function deliveries(items) {
    const seen = /* @__PURE__ */ new Set();
    const next = items.flatMap((r) => r.history).reduce((n, e) => Math.max(n, e.delivery || 0), 0);
    const order = new Map(items.flatMap((r) => r.history.map((e, i) => ({ e, key: r.id + "-" + i }))).filter((pair) => !pair.e.delivery).sort((a, b) => a.e.at - b.e.at).map((pair, i) => [pair.key, next + i + 1]));
    return items.map((r) => ({ ...r, history: r.history.map((e, i) => ({ ...e, delivery: e.delivery || order.get(r.id + "-" + i) })).filter((e) => {
      if (seen.has(e.delivery)) return false;
      seen.add(e.delivery);
      return true;
    }) }));
  }
  var roleOf = (row) => row.job || ["Accepted", "Queued", "Blocked"].includes(kind(row)) ? "Job" : ["Interrupted", "Resumed", "Gap"].includes(kind(row)) ? "Reporting" : "Command";
  function commandState(run2, t) {
    const seen = trimHistory(run2.history, t).filter((e) => roleOf(e) === "Command");
    return kind(seen[seen.length - 1]) || "Unknown";
  }
  function eventSubtitle(run2, t) {
    const seen = trimHistory(run2.history, t);
    const last = seen[seen.length - 1];
    if (!last) return "";
    const state2 = kind(last);
    if (roleOf(last) === "Job") return (last.job ? last.job + " · " : "Job · ") + state2 + (["Blocked", "Queued"].includes(state2) ? " · " + (why(last) || "Reason not reported") : "") + " · ";
    if (roleOf(last) === "Reporting") return state2 + " · ";
    return state2 === "Failed" ? "Inspection required · " : state2 === "Ready" ? "Awaiting claim · " : "";
  }

  // shared/mission/bindEventLog.ts
  function bindEventLog(root, actions) {
    const controller = new AbortController();
    const opts = { signal: controller.signal };
    const find = (selector) => root.querySelector(selector);
    const all2 = (selector) => Array.from(root.querySelectorAll(selector));
    const list = find("[data-event-list]");
    const notice = find("[data-events-status]");
    const selected = find("[data-event-selected]");
    const visible = () => all2("[data-event-sequence]:not([hidden])");
    const rows = all2("[data-event-sequence]");
    const reveal = (row, focus = false) => {
      if (focus) row.focus({ preventScroll: true });
      const box = list.getBoundingClientRect(), item = row.getBoundingClientRect();
      if (item.top < box.top || item.bottom > box.bottom) list.scrollTop += item.top - box.top - (box.height - item.height) / 2;
    };
    let lastFocus = "";
    const place = (target) => {
      lastFocus = target?.dataset.eventSequence || "";
      for (const item of rows) item.tabIndex = item === target ? 0 : -1;
    };
    const redraw = () => {
      const faults = root.dataset.faults === "true", run2 = Number(root.dataset.eventRun), source = root.dataset.eventSource;
      const from = Number(root.dataset.eventFrom), until = Number(root.dataset.eventUntil);
      let total = 0, prior = 0, problems = 0;
      for (const row2 of rows) {
        const at = Number(row2.dataset.observed);
        const applicable = (!run2 || Number(row2.dataset.related) === run2) && (!source || row2.dataset.reporter === source);
        if (applicable && at < from) prior++;
        const inRange = applicable && at >= from && at <= until;
        if (inRange) total++;
        if (inRange && row2.dataset.fault === "true") problems++;
        row2.hidden = !inRange || faults && row2.dataset.fault !== "true";
        row2.setAttribute("aria-pressed", String(!row2.hidden && root.dataset.eventChoice === row2.dataset.eventSequence));
      }
      const row = find("[data-event-sequence][aria-pressed=true]");
      const chosen = !!row;
      place(visible().find((el) => el === document.activeElement) || row || visible().find((el) => el.dataset.eventSequence === lastFocus) || visible()[0]);
      const count = faults ? problems : total;
      for (const button of all2("[data-event-mode]")) button.setAttribute("aria-pressed", String(button.dataset.eventMode === "faults" === faults));
      find("[data-event-count]").textContent = faults ? problems + " of " + total + " · Faults" : total + (total === 1 ? " event" : " events") + " · " + problems + (problems === 1 ? " fault" : " faults");
      find("[data-no-events]").hidden = count > 0;
      find("[data-blank-events]").textContent = faults ? "No faults in this interval." : prior ? "No events in this range. Earlier reports are available." : "No events in this interval.";
      find("[data-all-events]").hidden = !faults;
      list.hidden = !count;
      selected.hidden = !chosen;
      const same = chosen ? visible().filter((r) => r.dataset.observed === row.dataset.observed) : [];
      for (const item of rows) {
        const peers = visibleByTime.get(item.dataset.observed) || [];
        const n2 = peers.filter((el) => !el.hidden);
        const stamp2 = item.querySelector("[data-tie]");
        stamp2.hidden = n2.length < 2;
        stamp2.textContent = n2.length > 1 ? n2.indexOf(item) + 1 + " of " + n2.length : "";
      }
      if (!chosen) {
        if (Number(root.dataset.eventChoice) > 0 && rows.some((r) => r.dataset.eventSequence === root.dataset.eventChoice && Number(r.dataset.observed) < from)) {
          root.dataset.eventReason = "Selection cleared · outside this range.";
        }
        const reason = root.dataset.eventReason;
        notice.textContent = reason || "";
        notice.hidden = !reason;
        return;
      }
      notice.hidden = true;
      delete root.dataset.eventReason;
      const title2 = row.dataset.eventTitle;
      const time = row.querySelector("time").textContent;
      const seq = row.dataset.eventSequence;
      const n = same.indexOf(row);
      const marker = same.length > 1 ? " · " + (n + 1) + " of " + same.length + " at this time · Delivery " + seq : "";
      find("[data-event-title]").textContent = title2 + " · " + time + " UTC" + marker;
      find("[data-event-detail]").textContent = row.dataset.explanation || "";
      find("[data-event-command]").textContent = "Command · " + row.dataset.command;
      find("[data-event-meta]").textContent = "#" + row.dataset.related + " · " + row.dataset.machine + " · Delivery " + seq;
      find("[data-event-receipt]").textContent = row.dataset.receipt;
      find("[data-next-tied]").hidden = same.length < 2;
      reveal(row);
    };
    const visibleByTime = /* @__PURE__ */ new Map();
    for (const row of rows) {
      const at = row.dataset.observed;
      if (!visibleByTime.has(at)) visibleByTime.set(at, []);
      visibleByTime.get(at).push(row);
    }
    function choose(row) {
      delete root.dataset.eventReason;
      const seq = Number(row.dataset.eventSequence);
      root.dataset.eventChoice = String(seq);
      root.dataset.eventRun = row.dataset.related;
      actions.choose(Number(row.dataset.related), Number(row.dataset.observed), seq);
      redraw();
    }
    function filter(faults) {
      const active = find("[data-event-sequence][aria-pressed=true]");
      delete root.dataset.eventReason;
      if (faults && active && active.dataset.fault !== "true") {
        root.dataset.eventReason = "Selection cleared · hidden by Faults.";
        root.dataset.eventChoice = "0";
        actions.choose(Number(active.dataset.related), -1, 0);
      }
      root.dataset.faults = String(faults);
      actions.filter(faults);
      redraw();
    }
    root.addEventListener("click", (e) => {
      const target = e.target.closest("button");
      if (!target) return;
      if (target.hasAttribute("data-event-sequence")) choose(target);
      else if (target.dataset.eventMode) filter(target.dataset.eventMode === "faults");
      else if (target.hasAttribute("data-all-events")) {
        filter(false);
        find("[data-event-mode=all]").focus();
      } else if (target.hasAttribute("data-next-tied")) {
        const row = find("[data-event-sequence][aria-pressed=true]");
        const same = visible().filter((r) => r.dataset.observed === row.dataset.observed);
        choose(same[(same.indexOf(row) + 1) % same.length]);
      } else if (target.hasAttribute("data-event-locate")) actions.timeline();
      else if (target.hasAttribute("data-clear-event")) {
        root.dataset.eventChoice = "0";
        actions.choose(Number(root.dataset.eventRun), -1, 0);
        redraw();
        find("[data-event-mode][aria-pressed=true]").focus();
      } else return;
      e.stopPropagation();
    }, opts);
    root.addEventListener("focusin", (e) => {
      const row = e.target.closest("[data-event-sequence]");
      if (!row) return;
      place(row);
      reveal(row);
    }, opts);
    root.addEventListener("keydown", (e) => {
      const row = e.target.closest("[data-event-sequence]");
      if (!row || e.altKey || e.metaKey || e.ctrlKey) return;
      const allowed = visible(), i = allowed.indexOf(row);
      const next = { Home: 0, End: allowed.length - 1, ArrowUp: i - 1, ArrowDown: i + 1 }[e.key];
      if (next === void 0) return;
      e.preventDefault();
      reveal(allowed[Math.max(0, Math.min(allowed.length - 1, next))], true);
    }, opts);
    root.addEventListener("event-redraw", redraw, opts);
    const keyboard = () => {
      const enabled = list.querySelector("button:enabled:not([hidden])");
      if (!enabled && !list.hidden) list.tabIndex = 0;
      else list.removeAttribute("tabindex");
    };
    const changes = new MutationObserver(keyboard);
    changes.observe(list, { subtree: true, attributes: true, attributeFilter: ["disabled", "hidden"] });
    keyboard();
    const size = new ResizeObserver(() => {
      const active = find("[data-event-sequence][aria-pressed=true]");
      if (active) reveal(active);
    });
    size.observe(list);
    redraw();
    return () => {
      changes.disconnect();
      size.disconnect();
      controller.abort();
    };
  }

  // history-fixtures.ts
  var timelineParts = [
    '<div class="dialog console__dialog">',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #34</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="34"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<section aria-labelledby="run-summary" class="run-inspection__summary">',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#34 · Workflow</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Verify checkout flow</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:40 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>Waiting for a machine to claim this work.</p></div>',
    '<ol class="run-inspection__steps" aria-label="Confirmed milestones">',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:13:40</span></li>',
    '<li data-known="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minus icon" aria-hidden="true"><path d="M5 12h14"></path></svg><span>Claim</span><span class="mono">Unknown</span></li>',
    '<li data-known="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minus icon" aria-hidden="true"><path d="M5 12h14"></path></svg><span>Tutti job</span><span class="mono">Unknown</span></li>',
    '<li data-known="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minus icon" aria-hidden="true"><path d="M5 12h14"></path></svg><span>Start</span><span class="mono">Unknown</span></li>',
    "</ol>",
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    "</section>",
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">0</span></h3><p class="run-inspection__empty">Awaiting claim. No local jobs reported.</p>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">1 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true" hidden="">Latest report</button>',
    '<ol class="run-history__list" aria-label="Ordered run history">',
    '<li data-history-row="true" data-fault="false" data-delivery="47" data-sequence="1" tabindex="-1" data-at="820"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:13:40Z">10:13:40</time></div><p>Receipt saved</p><small>#34 · Board · Report 1 · Delivery 47</small></div></li>',
    '</section></div></div><div class="dialog__footer"><button class="btn btn--ghost">Close</button><button class="btn btn--primary" data-open-record="true">Show on timeline</button></div>',
    "</section></div>",
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#34 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Verify checkout flow</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:46 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Claim recorded. Tutti acceptance is unconfirmed.</p></div>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:13:46</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">0</span></h3><p class="run-inspection__empty">Acceptance unconfirmed. No local job ID has been reported.</p>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">2 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true" hidden="">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="49" data-sequence="2" tabindex="-1" data-at="826"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:13:46Z">10:13:46</time></div><p>Connector confirmed</p><small>#34 · Studio · MC-07 · Report 2 · Delivery 49</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:56 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Tutti accepted the job. Execution has not been reported.</p></div>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:13:56</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:56 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">1</span></h3>',
    '<article tabindex="-1" data-job-ref="T-7834" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7834"><div class="run-jobs__title"><bdi class="mono">T-7834</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:13:56 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7834</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:13:56 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    "</article>",
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">3 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true" hidden="">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="50" data-sequence="3" tabindex="-1" data-at="836"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:13:56Z">10:13:56</time></div><p>Tutti job created</p><small>#34 · Studio · MC-07 · Report 3 · Delivery 50</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:14:00 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Queued · Waiting for capacity. The board still holds the claim.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:14:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7834" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7834"><div class="run-jobs__title"><bdi class="mono">T-7834</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:14:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:14:00 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7834</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:13:56 UTC</dd></div><div><dt>First queue entry</dt><dd>10:14:00 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7834">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:14:00 UTC → 10:14:00 UTC</span><p>Waiting for capacity</p></li>',
    '</ol><p class="run-inspection__muted">Open ages use the selected time.</p></details></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">4 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true" hidden="">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="51" data-sequence="4" tabindex="-1" data-at="840"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:14:00Z">10:14:00</time></div><p>Waiting for capacity</p><small>#34 · Studio · MC-07 · Report 4 · Delivery 51</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #33</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="33"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#33 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Audit keyboard navigation</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:10:15 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:10:15</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="37" data-sequence="1" tabindex="-1" data-at="615"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:10:15Z">10:10:15</time></div><p>Receipt saved</p><small>#33 · Board · Report 1 · Delivery 37</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#33 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Audit keyboard navigation</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:10:21 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:10:21</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="38" data-sequence="2" tabindex="-1" data-at="621"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:10:21Z">10:10:21</time></div><p>Connector confirmed</p><small>#33 · Air · MC-12 · Report 2 · Delivery 38</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:10:46 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:10:46</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:10:46 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7833" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7833"><div class="run-jobs__title"><bdi class="mono">T-7833</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:10:46 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7833</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:10:46 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="40" data-sequence="3" tabindex="-1" data-at="646"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:10:46Z">10:10:46</time></div><p>Tutti job created</p><small>#33 · Air · MC-12 · Report 3 · Delivery 40</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:10:50 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:10:50 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7833" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7833"><div class="run-jobs__title"><bdi class="mono">T-7833</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:10:50 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:10:50 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7833</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:10:46 UTC</dd></div><div><dt>First queue entry</dt><dd>10:10:50 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7833">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:10:50 UTC → 10:10:50 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="41" data-sequence="4" tabindex="-1" data-at="650"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:10:50Z">10:10:50</time></div><p>Waiting for capacity</p><small>#33 · Air · MC-12 · Report 4 · Delivery 41</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#33 · Job</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Audit keyboard navigation</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:00 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>Capacity available</p></div>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:12:00</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7833" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7833"><div class="run-jobs__title"><bdi class="mono">T-7833</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">1m 10s</dd></div></dl><details><summary>Timing for T-7833</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:10:46 UTC</dd></div><div><dt>First queue entry</dt><dd>10:10:50 UTC</dd></div><div><dt>Started</dt><dd>10:12:00 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">1m 10s</span></div><span class="mono">10:10:50 UTC → 10:12:00 UTC</span><p>Waiting for capacity</p></li>',
    '</ol><p class="run-inspection__muted">Phase totals combine every observed visit before the start.</p></details></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">5 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="43" data-sequence="5" tabindex="-1" data-at="720"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:00Z">10:12:00</time></div><p>Capacity available</p><small>#33 · Air · MC-12 · Report 5 · Delivery 43</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #32</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="32"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#32 · Workflow</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build release package</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:10 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:09:10</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="33" data-sequence="1" tabindex="-1" data-at="550"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:09:10Z">10:09:10</time></div><p>Receipt saved</p><small>#32 · Board · Report 1 · Delivery 33</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#32 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build release package</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:16 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:09:16</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="34" data-sequence="2" tabindex="-1" data-at="556"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:09:16Z">10:09:16</time></div><p>Connector confirmed</p><small>#32 · Studio · MC-07 · Report 2 · Delivery 34</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:36 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:09:36</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:09:36 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7832" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7832"><div class="run-jobs__title"><bdi class="mono">T-7832</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:36 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7832</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:09:36 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="35" data-sequence="3" tabindex="-1" data-at="576"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:09:36Z">10:09:36</time></div><p>Tutti job created</p><small>#32 · Studio · MC-07 · Report 3 · Delivery 35</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:40 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:09:40 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7832" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7832"><div class="run-jobs__title"><bdi class="mono">T-7832</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:09:40 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7832</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:09:36 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:40 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7832">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:09:40 UTC → 10:09:40 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="36" data-sequence="4" tabindex="-1" data-at="580"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:09:40Z">10:09:40</time></div><p>Waiting for capacity</p><small>#32 · Studio · MC-07 · Report 4 · Delivery 36</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#32 · Workflow</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build release package</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:10:25 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:10:25</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:10:25 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7832" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7832"><div class="run-jobs__title"><bdi class="mono">T-7832</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:10:25 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">45s</dd></div></dl><details><summary>Timing for T-7832</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:09:36 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:40 UTC</dd></div><div><dt>Started</dt><dd>10:10:25 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">45s</span></div><span class="mono">10:09:40 UTC → 10:10:25 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="39" data-sequence="5" tabindex="-1" data-at="625"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:10:25Z">10:10:25</time></div><p>Capacity available</p><small>#32 · Studio · MC-07 · Report 5 · Delivery 39</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #31</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="31"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#31 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check deployment target</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:10 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:12:10</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Pro · MC-24</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="44" data-sequence="1" tabindex="-1" data-at="730"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:12:10Z">10:12:10</time></div><p>Receipt saved</p><small>#31 · Board · Report 1 · Delivery 44</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#31 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check deployment target</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:25 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:12:25</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Pro · MC-24</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Pro · MC-24</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="45" data-sequence="2" tabindex="-1" data-at="745"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:12:25Z">10:12:25</time></div><p>Connector confirmed</p><small>#31 · Pro · MC-24 · Report 2 · Delivery 45</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #31</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="31"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button><button data-run-jump="outcome">Result</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#31 · Job</span><strong data-run-state="true" data-tone="danger">Failed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check deployment target</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:00 UTC</p>',
    '<div class="run-inspection__notice" data-tone="danger"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg><p>Local acceptance is unconfirmed. Inspect Tutti on Pro · MC-24 before deciding what to do. No automatic retry.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Pro · MC-24</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Pro · MC-24</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">0</span></h3><p class="run-inspection__empty">No local ID confirmed. Check the claiming installation.</p>',
    '<li data-history-row="true" data-fault="true" data-delivery="46" data-sequence="3" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Failed</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Acceptance uncertain. Inspect Tutti before retrying.</p><small>#31 · Pro · MC-24 · Report 3 · Delivery 46</small></div></li>',
    '<section class="run-outcome" aria-labelledby="run-outcome"><h3 id="run-outcome" tabindex="-1">Result <span>Failed</span></h3><div class="run-outcome__private"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock-keyhole icon" aria-hidden="true"><circle cx="12" cy="16" r="1"></circle><rect x="3" y="10" width="18" height="12" rx="2"></rect><path d="M7 10V7a5 5 0 0 1 10 0v3"></path></svg><p>Review contains status and timing only. Open the board record in Live for any shared answer.</p></div>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #30</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="30"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Generate release notes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:00 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:00:00</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="1" data-sequence="1" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Receipt saved</p><small>#30 · Board · Report 1 · Delivery 1</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Generate release notes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:06 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:00:06</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="2" data-sequence="2" tabindex="-1" data-at="6"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:00:06Z">10:00:06</time></div><p>Connector confirmed</p><small>#30 · Mini · MC-18 · Report 2 · Delivery 2</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:56 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:01:56</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:01:56 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:01:56 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:56 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="12" data-sequence="3" tabindex="-1" data-at="116"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:01:56Z">10:01:56</time></div><p>Tutti job created</p><small>#30 · Mini · MC-18 · Report 3 · Delivery 12</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:02:00 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:02:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:02:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:02:00 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:56 UTC</dd></div><div><dt>First queue entry</dt><dd>10:02:00 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7830">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:02:00 UTC → 10:02:00 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="13" data-sequence="4" tabindex="-1" data-at="120"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:02:00Z">10:02:00</time></div><p>Waiting for capacity</p><small>#30 · Mini · MC-18 · Report 4 · Delivery 13</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:02:50 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Reporting interrupted. The original claim is retained. Do not start a replacement.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:02:50 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:02:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Estimated wait</strong><span class="mono" data-wait-age="true">50s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Last known state · 10:02:50 UTC</p><p>Reporting interrupted. Elapsed time assumes the last known state continued.</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">50s</span></div><span class="mono">10:02:00 UTC → 10:02:50 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="true" data-delivery="15" data-sequence="5" tabindex="-1" data-at="170"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Interrupted</strong><time class="mono" dateTime="2026-12-22T10:02:50Z">10:02:50</time></div><p>Telemetry gap</p><small>#30 · Mini · MC-18 · Report 5 · Delivery 15</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Generate release notes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:05:00 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:05:00</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:05:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">3m</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:56 UTC</dd></div><div><dt>First queue entry</dt><dd>10:02:00 UTC</dd></div><div><dt>Started</dt><dd>10:05:00 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">3m</span></div><span class="mono">10:02:00 UTC → 10:05:00 UTC</span><p>Waiting for capacity</p></li>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">6 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="26" data-sequence="6" tabindex="-1" data-at="300"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:05:00Z">10:05:00</time></div><p>Capacity available</p><small>#30 · Mini · MC-18 · Report 6 · Delivery 26</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:06:00 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>Job status reconciled. No new submission.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:06:00 UTC</dd></div></dl>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">7 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="28" data-sequence="7" tabindex="-1" data-at="360"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Resumed</strong><time class="mono" dateTime="2026-12-22T10:06:00Z">10:06:00</time></div><p>Job status reconciled</p><small>#30 · Mini · MC-18 · Report 7 · Delivery 28</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:07:00 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>2 active · 0 waiting</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:07:00 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">2</span></h3><div class="job-finder"><p>No open waits</p></div>',
    '<article tabindex="-1" data-job-ref="T-7830B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830B"><div class="run-jobs__title"><bdi class="mono">T-7830B</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Verification started</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:07:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><p>Queue entry not observed.</p><details><summary>Timing for T-7830B</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:07:00 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>10:07:00 UTC</dd></div></dl></details></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">8 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="30" data-sequence="8" tabindex="-1" data-at="420"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>T-7830B · Accepted</strong><time class="mono" dateTime="2026-12-22T10:07:00Z">10:07:00</time></div><p>Verification job created</p><small>#30 · Mini · MC-18 · Report 8 · Delivery 30</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #30</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="30"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button><button data-run-jump="outcome">Result</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Generate release notes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:00 UTC</p>',
    '<div class="run-inspection__notice" data-tone="success"><p>Work complete. The result is recorded on this board.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Mini · MC-18</dd></div><div><dt>Last report</dt><dd>10:11:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<article tabindex="-1" data-job-ref="T-7830B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830B"><div class="run-jobs__title"><bdi class="mono">T-7830B</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Verification complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:09:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">9 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="42" data-sequence="9" tabindex="-1" data-at="660"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:11:00Z">10:11:00</time></div><p>Work complete</p><small>#30 · Mini · MC-18 · Report 9 · Delivery 42</small></div></li>',
    '<section class="run-outcome" aria-labelledby="run-outcome"><h3 id="run-outcome" tabindex="-1">Result <span>Succeeded</span></h3><div class="run-outcome__private"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-lock-keyhole icon" aria-hidden="true"><circle cx="12" cy="16" r="1"></circle><rect x="3" y="10" width="18" height="12" rx="2"></rect><path d="M7 10V7a5 5 0 0 1 10 0v3"></path></svg><p>Review contains status and timing only. Open the board record in Live for any shared answer.</p></div>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #29</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="29"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#29 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check asset sizes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:03:00 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:03:00</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="16" data-sequence="1" tabindex="-1" data-at="180"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:03:00Z">10:03:00</time></div><p>Receipt saved</p><small>#29 · Board · Report 1 · Delivery 16</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#29 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check asset sizes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:03:06 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:03:06</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="17" data-sequence="2" tabindex="-1" data-at="186"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:03:06Z">10:03:06</time></div><p>Connector confirmed</p><small>#29 · Studio · MC-07 · Report 2 · Delivery 17</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:03:16 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:03:16</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:03:16 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7829" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7829"><div class="run-jobs__title"><bdi class="mono">T-7829</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:03:16 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7829</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:03:16 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="18" data-sequence="3" tabindex="-1" data-at="196"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:03:16Z">10:03:16</time></div><p>Tutti job created</p><small>#29 · Studio · MC-07 · Report 3 · Delivery 18</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:03:20 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:03:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7829" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7829"><div class="run-jobs__title"><bdi class="mono">T-7829</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:03:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:03:20 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7829</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:03:16 UTC</dd></div><div><dt>First queue entry</dt><dd>10:03:20 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7829">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:03:20 UTC → 10:03:20 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="19" data-sequence="4" tabindex="-1" data-at="200"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:03:20Z">10:03:20</time></div><p>Waiting for capacity</p><small>#29 · Studio · MC-07 · Report 4 · Delivery 19</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#29 · Job</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check asset sizes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:00 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:04:00</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7829" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7829"><div class="run-jobs__title"><bdi class="mono">T-7829</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">40s</dd></div></dl><details><summary>Timing for T-7829</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:03:16 UTC</dd></div><div><dt>First queue entry</dt><dd>10:03:20 UTC</dd></div><div><dt>Started</dt><dd>10:04:00 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">40s</span></div><span class="mono">10:03:20 UTC → 10:04:00 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="20" data-sequence="5" tabindex="-1" data-at="240"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:04:00Z">10:04:00</time></div><p>Capacity available</p><small>#29 · Studio · MC-07 · Report 5 · Delivery 20</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #29</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="29"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button><button data-run-jump="outcome">Result</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#29 · Job</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check asset sizes</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7829" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7829"><div class="run-jobs__title"><bdi class="mono">T-7829</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<li data-history-row="true" data-fault="false" data-delivery="27" data-sequence="6" tabindex="-1" data-at="300"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:05:00Z">10:05:00</time></div><p>Work complete</p><small>#29 · Studio · MC-07 · Report 6 · Delivery 27</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #28</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="28"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#28 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Test navigation</bdi></h3>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:04:00</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="21" data-sequence="1" tabindex="-1" data-at="240"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:04:00Z">10:04:00</time></div><p>Receipt saved</p><small>#28 · Board · Report 1 · Delivery 21</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#28 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Test navigation</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:06 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:04:06</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="22" data-sequence="2" tabindex="-1" data-at="246"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:04:06Z">10:04:06</time></div><p>Connector confirmed</p><small>#28 · Air · MC-12 · Report 2 · Delivery 22</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:26 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:04:26</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:04:26 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7828" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7828"><div class="run-jobs__title"><bdi class="mono">T-7828</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:04:26 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7828</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:26 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="24" data-sequence="3" tabindex="-1" data-at="266"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:04:26Z">10:04:26</time></div><p>Tutti job created</p><small>#28 · Air · MC-12 · Report 3 · Delivery 24</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:30 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:04:30 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7828" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7828"><div class="run-jobs__title"><bdi class="mono">T-7828</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:04:30 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:04:30 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7828</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:26 UTC</dd></div><div><dt>First queue entry</dt><dd>10:04:30 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7828">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:04:30 UTC → 10:04:30 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="25" data-sequence="4" tabindex="-1" data-at="270"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:04:30Z">10:04:30</time></div><p>Waiting for capacity</p><small>#28 · Air · MC-12 · Report 4 · Delivery 25</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#28 · Job</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Test navigation</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:06:20 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:06:20</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:06:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7828" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7828"><div class="run-jobs__title"><bdi class="mono">T-7828</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:06:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">1m 50s</dd></div></dl><details><summary>Timing for T-7828</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:26 UTC</dd></div><div><dt>First queue entry</dt><dd>10:04:30 UTC</dd></div><div><dt>Started</dt><dd>10:06:20 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">1m 50s</span></div><span class="mono">10:04:30 UTC → 10:06:20 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="29" data-sequence="5" tabindex="-1" data-at="380"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:06:20Z">10:06:20</time></div><p>Capacity available</p><small>#28 · Air · MC-12 · Report 5 · Delivery 29</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #28</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="28"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button><button data-run-jump="outcome">Result</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#28 · Job</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Test navigation</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:00 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:09:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7828" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7828"><div class="run-jobs__title"><bdi class="mono">T-7828</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:09:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="32" data-sequence="6" tabindex="-1" data-at="540"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:09:00Z">10:09:00</time></div><p>Work complete</p><small>#28 · Air · MC-12 · Report 6 · Delivery 32</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #27</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="27"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#27 · Workflow</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build web preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:15 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:00:15</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="3" data-sequence="1" tabindex="-1" data-at="15"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:00:15Z">10:00:15</time></div><p>Receipt saved</p><small>#27 · Board · Report 1 · Delivery 3</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#27 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build web preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:21 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:00:21</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="4" data-sequence="2" tabindex="-1" data-at="21"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:00:21Z">10:00:21</time></div><p>Connector confirmed</p><small>#27 · Studio · MC-07 · Report 2 · Delivery 4</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:41 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:00:41</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:41 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7827" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7827"><div class="run-jobs__title"><bdi class="mono">T-7827</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:00:41 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7827</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:41 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="5" data-sequence="3" tabindex="-1" data-at="41"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:41Z">10:00:41</time></div><p>Tutti job created</p><small>#27 · Studio · MC-07 · Report 3 · Delivery 5</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:45 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:45 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7827" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7827"><div class="run-jobs__title"><bdi class="mono">T-7827</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:00:45 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:00:45 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7827</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:41 UTC</dd></div><div><dt>First queue entry</dt><dd>10:00:45 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7827">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:00:45 UTC → 10:00:45 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="6" data-sequence="4" tabindex="-1" data-at="45"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:00:45Z">10:00:45</time></div><p>Waiting for capacity</p><small>#27 · Studio · MC-07 · Report 4 · Delivery 6</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#27 · Workflow</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build web preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:15 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:01:15</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:15 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7827" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7827"><div class="run-jobs__title"><bdi class="mono">T-7827</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:15 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">30s</dd></div></dl><details><summary>Timing for T-7827</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:41 UTC</dd></div><div><dt>First queue entry</dt><dd>10:00:45 UTC</dd></div><div><dt>Started</dt><dd>10:01:15 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">30s</span></div><span class="mono">10:00:45 UTC → 10:01:15 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="9" data-sequence="5" tabindex="-1" data-at="75"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:01:15Z">10:01:15</time></div><p>Capacity available</p><small>#27 · Studio · MC-07 · Report 5 · Delivery 9</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #27</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="27"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button><button data-run-jump="outcome">Result</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#27 · Workflow</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Build web preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:08:00 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:08:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7827" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7827"><div class="run-jobs__title"><bdi class="mono">T-7827</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:08:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="31" data-sequence="6" tabindex="-1" data-at="480"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:08:00Z">10:08:00</time></div><p>Work complete</p><small>#27 · Studio · MC-07 · Report 6 · Delivery 31</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #26</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="26"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#26 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Lint templates</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:00 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:01:00</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="7" data-sequence="1" tabindex="-1" data-at="60"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:01:00Z">10:01:00</time></div><p>Receipt saved</p><small>#26 · Board · Report 1 · Delivery 7</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#26 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Lint templates</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:06 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:01:06</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="8" data-sequence="2" tabindex="-1" data-at="66"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:01:06Z">10:01:06</time></div><p>Connector confirmed</p><small>#26 · Air · MC-12 · Report 2 · Delivery 8</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:21 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:01:21</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:01:21 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7826" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7826"><div class="run-jobs__title"><bdi class="mono">T-7826</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:01:21 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7826</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:21 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="10" data-sequence="3" tabindex="-1" data-at="81"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:01:21Z">10:01:21</time></div><p>Tutti job created</p><small>#26 · Air · MC-12 · Report 3 · Delivery 10</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:25 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:01:25 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7826" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7826"><div class="run-jobs__title"><bdi class="mono">T-7826</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:01:25 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:01:25 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7826</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:21 UTC</dd></div><div><dt>First queue entry</dt><dd>10:01:25 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7826">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:01:25 UTC → 10:01:25 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="11" data-sequence="4" tabindex="-1" data-at="85"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:01:25Z">10:01:25</time></div><p>Waiting for capacity</p><small>#26 · Air · MC-12 · Report 4 · Delivery 11</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#26 · Job</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Lint templates</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:02:25 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:02:25</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:02:25 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7826" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7826"><div class="run-jobs__title"><bdi class="mono">T-7826</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:02:25 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">1m</dd></div></dl><details><summary>Timing for T-7826</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:21 UTC</dd></div><div><dt>First queue entry</dt><dd>10:01:25 UTC</dd></div><div><dt>Started</dt><dd>10:02:25 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">1m</span></div><span class="mono">10:01:25 UTC → 10:02:25 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="14" data-sequence="5" tabindex="-1" data-at="145"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:02:25Z">10:02:25</time></div><p>Capacity available</p><small>#26 · Air · MC-12 · Report 5 · Delivery 14</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #26</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="26"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button><button data-run-jump="outcome">Result</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#26 · Job</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Lint templates</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:20 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Air · MC-12</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:04:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7826" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7826"><div class="run-jobs__title"><bdi class="mono">T-7826</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="23" data-sequence="6" tabindex="-1" data-at="260"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:04:20Z">10:04:20</time></div><p>Work complete</p><small>#26 · Air · MC-12 · Report 6 · Delivery 23</small></div></li>',
    '<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Run #23</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="run-inspection" data-record="23"><nav class="run-inspection__jump" aria-label="Run sections"><button data-run-jump="summary">Summary</button><button data-run-jump="jobs">Jobs</button><button data-run-jump="history">History</button></nav>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#23 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Prepare weekly digest</bdi></h3>',
    '<div class="run-inspection__notice" data-tone="normal"><p>Target offline. Waiting for a machine to claim this work.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Mini · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="48" data-sequence="1" tabindex="-1" data-at="820"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:13:40Z">10:13:40</time></div><p>Target offline</p><small>#23 · Board · Report 1 · Delivery 48</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check release assets</bdi></h3>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Claim retained. Local job events have not changed the command.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:00:00</span></li>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:00:00</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:00 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">3</span></h3><div class="job-finder"><p>1 queued · 0 blocked</p><div class="run-history__tools" role="group" aria-label="Filter local jobs"><button class="btn btn--sm" data-jobs-mode="all" aria-pressed="true">All jobs</button><button class="btn btn--sm" data-jobs-mode="waiting" aria-pressed="false">Waiting only</button></div><div class="job-finder__oldest"><button class="btn btn--ghost btn--sm" data-longest="true">Longest wait</button><span>0s · C</span></div><p role="status" class="run-inspection__muted" data-jobs-shown="true">3 jobs shown</p></div>',
    '<article tabindex="-1" data-job-ref="B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job B"><div class="run-jobs__title"><bdi class="mono">B</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Check started</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><p>Queue entry not observed.</p><details><summary>Timing for B</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:00 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>10:00:00 UTC</dd></div></dl></details></div>',
    '<article tabindex="-1" data-job-ref="C" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job C"><div class="run-jobs__title"><bdi class="mono">C</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:00:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:00:00 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for C</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:00 UTC</dd></div><div><dt>First queue entry</dt><dd>10:00:00 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for C">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:00:00 UTC → 10:00:00 UTC</span><p>Waiting for capacity</p></li>',
    '<article tabindex="-1" data-job-ref="D" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job D"><div class="run-jobs__title"><bdi class="mono">D</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Preview started</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">0s</dd></div></dl><details><summary>Timing for D</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:00 UTC</dd></div><div><dt>First queue entry</dt><dd>10:00:00 UTC</dd></div><div><dt>Started</dt><dd>10:00:00 UTC</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for D">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:00:00 UTC → 10:00:00 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="2" data-sequence="2" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Connector confirmed</p><small>#30 · Studio · MC-07 · Report 2 · Delivery 2</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="3" data-sequence="3" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>B · Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Checks created</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 3</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="4" data-sequence="4" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>B · Running</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Check started</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 4</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="5" data-sequence="5" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>C · Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Verification created</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 5</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="6" data-sequence="6" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>C · Queued</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 6</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="7" data-sequence="7" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>D · Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Preview created</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 7</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="8" data-sequence="8" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>D · Queued</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 8 · Delivery 8</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="9" data-sequence="9" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>D · Running</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Preview started</p><small>#30 · Studio · MC-07 · Report 9 · Delivery 9</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:55 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Claim retained. Local job events have not changed the command.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:55 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">3</span></h3><div class="job-finder"><p>No open waits</p></div>',
    '<article tabindex="-1" data-job-ref="B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job B"><div class="run-jobs__title"><bdi class="mono">B</bdi><strong data-tone="danger">Failed</strong></div><p class="run-jobs__reason">A required check failed</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:00:55 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<article tabindex="-1" data-job-ref="C" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job C"><div class="run-jobs__title"><bdi class="mono">C</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Verification started</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:00:55 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">55s</dd></div></dl><details><summary>Timing for C</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:00:00 UTC</dd></div><div><dt>First queue entry</dt><dd>10:00:00 UTC</dd></div><div><dt>Started</dt><dd>10:00:55 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">55s</span></div><span class="mono">10:00:00 UTC → 10:00:55 UTC</span><p>Waiting for capacity</p></li>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">11 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="true" data-delivery="10" data-sequence="10" tabindex="-1" data-at="55"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>B · Failed</strong><time class="mono" dateTime="2026-12-22T10:00:55Z">10:00:55</time></div><p>A required check failed</p><small>#30 · Studio · MC-07 · Report 10 · Delivery 10</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="11" data-sequence="11" tabindex="-1" data-at="55"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>C · Running</strong><time class="mono" dateTime="2026-12-22T10:00:55Z">10:00:55</time></div><p>Verification started</p><small>#30 · Studio · MC-07 · Report 11 · Delivery 11</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:45 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:45 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">4</span></h3><div class="job-finder"><p>1 queued · 0 blocked</p><div class="run-history__tools" role="group" aria-label="Filter local jobs"><button class="btn btn--sm" data-jobs-mode="all" aria-pressed="true">All jobs</button><button class="btn btn--sm" data-jobs-mode="waiting" aria-pressed="false">Waiting only</button></div><div class="job-finder__oldest"><button class="btn btn--ghost btn--sm" data-longest="true">Longest wait</button><span>0s · E</span></div><p role="status" class="run-inspection__muted" data-jobs-shown="true">4 jobs shown</p></div>',
    '<article tabindex="-1" data-job-ref="E" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job E"><div class="run-jobs__title"><bdi class="mono">E</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for approval</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:01:45 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:01:45 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for E</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>Unknown</dd></div><div><dt>First queue entry</dt><dd>10:01:45 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for E">',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:01:45 UTC → 10:01:45 UTC</span><p>Waiting for approval</p></li>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">12 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="12" data-sequence="12" tabindex="-1" data-at="105"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>E · Queued</strong><time class="mono" dateTime="2026-12-22T10:01:45Z">10:01:45</time></div><p>Waiting for approval</p><small>#30 · Studio · MC-07 · Report 12 · Delivery 12</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="13" data-sequence="1" tabindex="-1" data-at="615"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:10:15Z">10:10:15</time></div><p>Receipt saved</p><small>#33 · Board · Report 1 · Delivery 13</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="14" data-sequence="2" tabindex="-1" data-at="621"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:10:21Z">10:10:21</time></div><p>Connector confirmed</p><small>#33 · Air · MC-12 · Report 2 · Delivery 14</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="15" data-sequence="3" tabindex="-1" data-at="646"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:10:46Z">10:10:46</time></div><p>Tutti job created</p><small>#33 · Air · MC-12 · Report 3 · Delivery 15</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="16" data-sequence="4" tabindex="-1" data-at="650"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:10:50Z">10:10:50</time></div><p>Waiting for capacity</p><small>#33 · Air · MC-12 · Report 4 · Delivery 16</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="17" data-sequence="5" tabindex="-1" data-at="720"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:00Z">10:12:00</time></div><p>Capacity available</p><small>#33 · Air · MC-12 · Report 5 · Delivery 17</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="normal">Unknown</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check release assets</bdi></h3>',
    '<div class="run-inspection__notice" data-tone="normal"><p>No command report is available. Local events show only the jobs that were observed.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<li data-known="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minus icon" aria-hidden="true"><path d="M5 12h14"></path></svg><span>Receipt</span><span class="mono">Unknown</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">No claim report</dd></div><div><dt>Last report</dt><dd>10:00:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="3" data-sequence="1" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>B · Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Checks created</p><small>#30 · Studio · MC-07 · Report 1 · Delivery 3</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="4" data-sequence="2" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>B · Running</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Check started</p><small>#30 · Studio · MC-07 · Report 2 · Delivery 4</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="5" data-sequence="3" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>C · Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Verification created</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 5</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="6" data-sequence="4" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>C · Queued</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 6</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="7" data-sequence="5" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>D · Accepted</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Preview created</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 7</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="8" data-sequence="6" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>D · Queued</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 8</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="9" data-sequence="7" tabindex="-1" data-at="0"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>D · Running</strong><time class="mono" dateTime="2026-12-22T10:00:00Z">10:00:00</time></div><p>Preview started</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 9</small></div></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>No command report is available. Local events show only the jobs that were observed.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">No claim report</dd></div><div><dt>Last report</dt><dd>10:00:55 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="true" data-delivery="10" data-sequence="8" tabindex="-1" data-at="55"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>B · Failed</strong><time class="mono" dateTime="2026-12-22T10:00:55Z">10:00:55</time></div><p>A required check failed</p><small>#30 · Studio · MC-07 · Report 8 · Delivery 10</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="11" data-sequence="9" tabindex="-1" data-at="55"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>C · Running</strong><time class="mono" dateTime="2026-12-22T10:00:55Z">10:00:55</time></div><p>Verification started</p><small>#30 · Studio · MC-07 · Report 9 · Delivery 11</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">No claim report</dd></div><div><dt>Last report</dt><dd>10:01:45 UTC</dd></div></dl>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">10 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="12" data-sequence="10" tabindex="-1" data-at="105"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>E · Queued</strong><time class="mono" dateTime="2026-12-22T10:01:45Z">10:01:45</time></div><p>Waiting for approval</p><small>#30 · Studio · MC-07 · Report 10 · Delivery 12</small></div></li>',
    '<article tabindex="-1" data-job-ref="C" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job C"><div class="run-jobs__title"><bdi class="mono">C</bdi><strong data-tone="danger">Failed</strong></div><p class="run-jobs__reason">Verification refused</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:00:55 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Failed before start</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><p>Stopped at 10:00:55 UTC · 55s observed before stopping. No completed queue wait.</p><details><summary>Timing for C</summary>',
    '</ol><p class="run-inspection__muted">Phase times stop at the last job report.</p></details></div>',
    '<li data-history-row="true" data-fault="true" data-delivery="11" data-sequence="11" tabindex="-1" data-at="55"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>C · Failed</strong><time class="mono" dateTime="2026-12-22T10:00:55Z">10:00:55</time></div><p>Verification refused</p><small>#30 · Studio · MC-07 · Report 11 · Delivery 11</small></div></li>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Reporting interrupted. The original claim is retained. Do not start a replacement.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:25 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="true" data-delivery="12" data-sequence="12" tabindex="-1" data-at="85"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Interrupted</strong><time class="mono" dateTime="2026-12-22T10:01:25Z">10:01:25</time></div><p>Claimant disconnected</p><small>#30 · Studio · MC-07 · Report 12 · Delivery 12</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release preview</bdi></h3>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:03:20</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="14" data-sequence="1" tabindex="-1" data-at="200"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:03:20Z">10:03:20</time></div><p>Receipt saved</p><small>#30 · Board · Report 1 · Delivery 14</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:03:26 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:03:26</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="16" data-sequence="2" tabindex="-1" data-at="206"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:03:26Z">10:03:26</time></div><p>Connector confirmed</p><small>#30 · Studio · MC-07 · Report 2 · Delivery 16</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:04 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:04:04</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:04 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:04:04 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="19" data-sequence="3" tabindex="-1" data-at="244"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:04:04Z">10:04:04</time></div><p>Tutti job created</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 19</small></div></li>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Blocked · Waiting for a prerequisite. The board still holds the claim.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="warning">Blocked</strong></div><p class="run-jobs__reason">Waiting for a prerequisite</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:04:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:04:20 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:04:20 UTC → 10:04:20 UTC</span><p>Waiting for a prerequisite</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="21" data-sequence="4" tabindex="-1" data-at="260"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Blocked</strong><time class="mono" dateTime="2026-12-22T10:04:20Z">10:04:20</time></div><p>Waiting for a prerequisite</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 21</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:05 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">4m 45s</span></div><div class="wait-evidence__open"><p>Queued for <strong data-phase-age="true">0s</strong> in this phase</p><p class="run-inspection__muted">Open at playhead · 10:09:05 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:05 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked</strong><span class="mono" data-wait-span="true">4m 45s</span></div><span class="mono">10:04:20 UTC → 10:09:05 UTC</span><p>Waiting for a prerequisite</p></li>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:09:05 UTC → 10:09:05 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="29" data-sequence="5" tabindex="-1" data-at="545"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:09:05Z">10:09:05</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 29</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:05 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:11:05</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div><div class="wait-evidence__strip" aria-hidden="true"><span data-phase="Blocked" style="flex-grow:285"></span><span data-phase="Queued" style="flex-grow:120"></span></div>',
    '<dl class="run-jobs__times"><div><dt data-phase="Blocked">Blocked</dt><dd class="mono" data-wait="Blocked">4m 45s</dd></div><div><dt data-phase="Queued">Queued</dt><dd class="mono" data-wait="Queued">2m</dd></div><div><dt data-phase="Total waiting">Total waiting</dt><dd class="mono" data-wait="Total waiting">6m 45s</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:05 UTC</dd></div><div><dt>Started</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">2m</span></div><span class="mono">10:09:05 UTC → 10:11:05 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="39" data-sequence="6" tabindex="-1" data-at="665"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:05Z">10:11:05</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 39</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release preview</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div><div class="wait-evidence__strip" aria-hidden="true"><span data-phase="Blocked" style="flex-grow:285"></span><span data-phase="Queued" style="flex-grow:120"></span></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="44" data-sequence="7" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 44</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><p>Queue entry not observed.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>10:11:05 UTC</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="37" data-sequence="4" tabindex="-1" data-at="665"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:05Z">10:11:05</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 37</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="42" data-sequence="5" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 42</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:09:05 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<li data-history-row="true" data-fault="false" data-delivery="28" data-sequence="4" tabindex="-1" data-at="545"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:09:05Z">10:09:05</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 28</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><p>Start time not reported.</p><details><summary>Timing for T-7830</summary>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">Unknown</span></div><span class="mono">10:09:05 UTC → Unknown</span><p>Waiting for capacity</p></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>Immediate start</p></div>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:09:05</span></li>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Immediate start</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">0s</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:05 UTC</dd></div><div><dt>Started</dt><dd>10:09:05 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:09:05 UTC → 10:09:05 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="29" data-sequence="5" tabindex="-1" data-at="545"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:09:05Z">10:09:05</time></div><p>Immediate start</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 29</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="43" data-sequence="6" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 43</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Publish changes</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Publish changes</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="danger">Failed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Publish changes</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:01 UTC</p>',
    '<div class="run-inspection__notice" data-tone="danger"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg><p>Build v3.4 is no longer approved on this machine. No Tutti job was created.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:01 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">0</span></h3><p class="run-inspection__empty">Start refused before creating a local job.</p>',
    '<li data-history-row="true" data-fault="true" data-delivery="19" data-sequence="3" tabindex="-1" data-at="241"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Failed</strong><time class="mono" dateTime="2026-12-22T10:04:01Z">10:04:01</time></div><p>Build v3.4 is no longer approved on this machine</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 19</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="danger">Failed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release preview</bdi></h3>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:04:08 UTC</p>',
    '<div class="run-inspection__notice" data-tone="danger"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg><p>Prompt permission withdrawn before start. No Tutti job was created.</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:08 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="true" data-delivery="20" data-sequence="3" tabindex="-1" data-at="248"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Failed</strong><time class="mono" dateTime="2026-12-22T10:04:08Z">10:04:08</time></div><p>Prompt permission withdrawn before start</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 20</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:05:40 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:05:40</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="22" data-sequence="1" tabindex="-1" data-at="340"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:05:40Z">10:05:40</time></div><p>Receipt saved</p><small>#30 · Board · Report 1 · Delivery 22</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:05:46 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:05:46</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="23" data-sequence="2" tabindex="-1" data-at="346"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:05:46Z">10:05:46</time></div><p>Connector confirmed</p><small>#30 · Studio · MC-07 · Report 2 · Delivery 23</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:05:55 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:05:55</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:55 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:05:55 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:05:55 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="24" data-sequence="3" tabindex="-1" data-at="355"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:05:55Z">10:05:55</time></div><p>Tutti job created</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 24</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:05:59 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:59 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:05:59 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:05:59 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:05:55 UTC</dd></div><div><dt>First queue entry</dt><dd>10:05:59 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:05:59 UTC → 10:05:59 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="25" data-sequence="4" tabindex="-1" data-at="359"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:05:59Z">10:05:59</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 25</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:06:40 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:06:40</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:06:40 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:06:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">41s</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:05:55 UTC</dd></div><div><dt>First queue entry</dt><dd>10:05:59 UTC</dd></div><div><dt>Started</dt><dd>10:06:40 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">41s</span></div><span class="mono">10:05:59 UTC → 10:06:40 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="27" data-sequence="5" tabindex="-1" data-at="400"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:06:40Z">10:06:40</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 27</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:10:58 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:10:58 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:10:58 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="39" data-sequence="6" tabindex="-1" data-at="658"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:10:58Z">10:10:58</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 39</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:50 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Receipt</span><span class="mono">10:00:50</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="5" data-sequence="1" tabindex="-1" data-at="50"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Ready</strong><time class="mono" dateTime="2026-12-22T10:00:50Z">10:00:50</time></div><p>Receipt saved</p><small>#30 · Board · Report 1 · Delivery 5</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:00:56 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:00:56</span></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="6" data-sequence="2" tabindex="-1" data-at="56"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:00:56Z">10:00:56</time></div><p>Connector confirmed</p><small>#30 · Studio · MC-07 · Report 2 · Delivery 6</small></div></li>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:01:06</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:06 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:01:06 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:06 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="8" data-sequence="3" tabindex="-1" data-at="66"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:01:06Z">10:01:06</time></div><p>Tutti job created</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 8</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:10 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:10 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:01:10 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:01:10 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:06 UTC</dd></div><div><dt>First queue entry</dt><dd>10:01:10 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:01:10 UTC → 10:01:10 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="10" data-sequence="4" tabindex="-1" data-at="70"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:01:10Z">10:01:10</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 10</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:01:40 UTC</p>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Start</span><span class="mono">10:01:40</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:01:40 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:01:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">30s</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:01:06 UTC</dd></div><div><dt>First queue entry</dt><dd>10:01:10 UTC</dd></div><div><dt>Started</dt><dd>10:01:40 UTC</dd></div></dl>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">30s</span></div><span class="mono">10:01:10 UTC → 10:01:40 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="14" data-sequence="5" tabindex="-1" data-at="100"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:01:40Z">10:01:40</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 14</small></div></li>',
    '<div class="run-inspection__notice" data-tone="danger"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg><p>One required check failed</p></div>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="danger">Failed</strong></div><p class="run-jobs__reason">One required check failed</p>',
    '<li data-history-row="true" data-fault="true" data-delivery="28" data-sequence="6" tabindex="-1" data-at="400"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Failed</strong><time class="mono" dateTime="2026-12-22T10:06:40Z">10:06:40</time></div><p>One required check failed</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 28</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:06:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:10:58 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Reported node · node-east-14</dd></div><div><dt>Last report</dt><dd>10:06:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Reported node · node-east-14</dd></div><div><dt>Last report</dt><dd>10:10:58 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Claim</span><span class="mono">10:03:20</span></li>',
    '<li data-known="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>Tutti job</span><span class="mono">10:03:20</span></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:03:20 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:03:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Awaiting a job report</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:03:20 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl></details></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="15" data-sequence="2" tabindex="-1" data-at="200"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:03:20Z">10:03:20</time></div><p>Connector confirmed</p><small>#30 · Studio · MC-07 · Report 2 · Delivery 15</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="16" data-sequence="3" tabindex="-1" data-at="200"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:03:20Z">10:03:20</time></div><p>Local job confirmed</p><small>#30 · Studio · MC-07 · Report 3 · Delivery 16</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:03:20 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:05 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">2m</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:03:20 UTC</dd></div><div><dt>First queue entry</dt><dd>10:09:05 UTC</dd></div><div><dt>Started</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="38" data-sequence="5" tabindex="-1" data-at="665"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:05Z">10:11:05</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 38</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="44" data-sequence="6" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 44</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Issue</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the settings panel</bdi></h3>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Issue</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the settings panel</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:55 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:59 UTC</dd></div></dl>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Issue</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the settings panel</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:06:40 UTC</dd></div></dl>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Issue</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the settings panel</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Studio · MC-07</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:10:58 UTC</dd></div></dl>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release navigation on all supported screen widths</bdi></h3>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release navigation on all supported screen widths</bdi></h3>',
    '<article tabindex="-1" data-job-ref="local-run-1c05874c-02b9-4171-9ba4-9beffacec15e" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job local-run-1c05874c-02b9-4171-9ba4-9beffacec15e"><div class="run-jobs__title"><bdi class="mono">local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</summary>',
    '<article tabindex="-1" data-job-ref="local-run-1c05874c-02b9-4171-9ba4-9beffacec15e" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job local-run-1c05874c-02b9-4171-9ba4-9beffacec15e"><div class="run-jobs__title"><bdi class="mono">local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:05:59 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:05:59 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</summary>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for local-run-1c05874c-02b9-4171-9ba4-9beffacec15e">',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release navigation on all supported screen widths</bdi></h3>',
    '<article tabindex="-1" data-job-ref="local-run-1c05874c-02b9-4171-9ba4-9beffacec15e" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job local-run-1c05874c-02b9-4171-9ba4-9beffacec15e"><div class="run-jobs__title"><bdi class="mono">local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">41s</dd></div></dl><details><summary>Timing for local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</summary>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release navigation on all supported screen widths</bdi></h3>',
    '<article tabindex="-1" data-job-ref="local-run-1c05874c-02b9-4171-9ba4-9beffacec15e" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job local-run-1c05874c-02b9-4171-9ba4-9beffacec15e"><div class="run-jobs__title"><bdi class="mono">local-run-1c05874c-02b9-4171-9ba4-9beffacec15e</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:10 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>1 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:10 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">1 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:10 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="39" data-sequence="6" tabindex="-1" data-at="670"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:10Z">10:11:10</time></div><p>1 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 39</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:15 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>2 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:15 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">2 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:15 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="40" data-sequence="7" tabindex="-1" data-at="675"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:15Z">10:11:15</time></div><p>2 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 40</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:20 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>3 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">3 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="41" data-sequence="8" tabindex="-1" data-at="680"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:20Z">10:11:20</time></div><p>3 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 8 · Delivery 41</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:25 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>4 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:25 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">4 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:25 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="42" data-sequence="9" tabindex="-1" data-at="685"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:25Z">10:11:25</time></div><p>4 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 9 · Delivery 42</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:30 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>5 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:30 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">5 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:30 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="43" data-sequence="10" tabindex="-1" data-at="690"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:30Z">10:11:30</time></div><p>5 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 10 · Delivery 43</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:35 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>6 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:35 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">6 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:35 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="44" data-sequence="11" tabindex="-1" data-at="695"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:35Z">10:11:35</time></div><p>6 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 11 · Delivery 44</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:40 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>7 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:40 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">7 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="45" data-sequence="12" tabindex="-1" data-at="700"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:40Z">10:11:40</time></div><p>7 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 12 · Delivery 45</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:45 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>8 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:45 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">8 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:45 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">13 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="46" data-sequence="13" tabindex="-1" data-at="705"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:45Z">10:11:45</time></div><p>8 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 13 · Delivery 46</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:50 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>9 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:50 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">9 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:50 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">14 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="47" data-sequence="14" tabindex="-1" data-at="710"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:50Z">10:11:50</time></div><p>9 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 14 · Delivery 47</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:11:55 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>10 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:55 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">10 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:55 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">15 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="48" data-sequence="15" tabindex="-1" data-at="715"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:55Z">10:11:55</time></div><p>10 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 15 · Delivery 48</small></div></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>11 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">11 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">16 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="50" data-sequence="16" tabindex="-1" data-at="720"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:00Z">10:12:00</time></div><p>11 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 16 · Delivery 50</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:05 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>12 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:05 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">12 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">17 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="51" data-sequence="17" tabindex="-1" data-at="725"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:05Z">10:12:05</time></div><p>12 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 17 · Delivery 51</small></div></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>13 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:10 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">13 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:10 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">18 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="53" data-sequence="18" tabindex="-1" data-at="730"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:10Z">10:12:10</time></div><p>13 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 18 · Delivery 53</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:15 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>14 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:15 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">14 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:15 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">19 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="54" data-sequence="19" tabindex="-1" data-at="735"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:15Z">10:12:15</time></div><p>14 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 19 · Delivery 54</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:20 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>15 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">15 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">20 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="55" data-sequence="20" tabindex="-1" data-at="740"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:20Z">10:12:20</time></div><p>15 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 20 · Delivery 55</small></div></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>16 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:25 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">16 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:25 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">21 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="57" data-sequence="21" tabindex="-1" data-at="745"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:25Z">10:12:25</time></div><p>16 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 21 · Delivery 57</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:30 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>17 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:30 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">17 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:30 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">22 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="58" data-sequence="22" tabindex="-1" data-at="750"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:30Z">10:12:30</time></div><p>17 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 22 · Delivery 58</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:35 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>18 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:35 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">18 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:35 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">23 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="59" data-sequence="23" tabindex="-1" data-at="755"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:35Z">10:12:35</time></div><p>18 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 23 · Delivery 59</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:40 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>19 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:40 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">19 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">24 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="60" data-sequence="24" tabindex="-1" data-at="760"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:40Z">10:12:40</time></div><p>19 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 24 · Delivery 60</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:45 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>20 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:45 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">20 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:45 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">25 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="61" data-sequence="25" tabindex="-1" data-at="765"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:45Z">10:12:45</time></div><p>20 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 25 · Delivery 61</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:50 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>21 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:50 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">21 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:50 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">26 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="62" data-sequence="26" tabindex="-1" data-at="770"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:50Z">10:12:50</time></div><p>21 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 26 · Delivery 62</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:12:55 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>22 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:12:55 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">22 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:12:55 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">27 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="63" data-sequence="27" tabindex="-1" data-at="775"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:12:55Z">10:12:55</time></div><p>22 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 27 · Delivery 63</small></div></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>23 of 32 checks complete</p></div>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">23 of 32 checks complete</p>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">28 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="65" data-sequence="28" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>23 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 28 · Delivery 65</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:05 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>24 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:05 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">24 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">29 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="66" data-sequence="29" tabindex="-1" data-at="785"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:05Z">10:13:05</time></div><p>24 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 29 · Delivery 66</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:10 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>25 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:10 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">25 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:10 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">30 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="67" data-sequence="30" tabindex="-1" data-at="790"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:10Z">10:13:10</time></div><p>25 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 30 · Delivery 67</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:15 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>26 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:15 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">26 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:15 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">31 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="68" data-sequence="31" tabindex="-1" data-at="795"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:15Z">10:13:15</time></div><p>26 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 31 · Delivery 68</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:20 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>27 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:20 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">27 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:20 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">32 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="69" data-sequence="32" tabindex="-1" data-at="800"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:20Z">10:13:20</time></div><p>27 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 32 · Delivery 69</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:25 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>28 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:25 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">28 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:25 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">33 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="70" data-sequence="33" tabindex="-1" data-at="805"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:25Z">10:13:25</time></div><p>28 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 33 · Delivery 70</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:30 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>29 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:30 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">29 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:30 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">34 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="71" data-sequence="34" tabindex="-1" data-at="810"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:30Z">10:13:30</time></div><p>29 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 34 · Delivery 71</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:35 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>30 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:35 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">30 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:35 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">35 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="72" data-sequence="35" tabindex="-1" data-at="815"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:35Z">10:13:35</time></div><p>30 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 35 · Delivery 72</small></div></li>',
    '<div class="run-inspection__notice" data-tone="normal"><p>31 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:40 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">31 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">36 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="74" data-sequence="36" tabindex="-1" data-at="820"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:40Z">10:13:40</time></div><p>31 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 36 · Delivery 74</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:13:45 UTC</p>',
    '<div class="run-inspection__notice" data-tone="normal"><p>32 of 32 checks complete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:45 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">32 of 32 checks complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:45 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">37 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="76" data-sequence="37" tabindex="-1" data-at="825"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:13:45Z">10:13:45</time></div><p>32 of 32 checks complete</p><small>#30 · Studio · MC-07 · Report 37 · Delivery 76</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:14:00 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:14:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<section class="run-history" aria-labelledby="run-history"><h3 id="run-history" tabindex="-1">Activity timeline</h3><p class="run-inspection__muted">2026-12-22 · UTC · Oldest first</p><div class="run-history__tools" role="group" aria-label="Filter history"><button class="btn btn--sm" data-history-mode="all" aria-pressed="true">All reports</button><button class="btn btn--sm" data-history-mode="faults" aria-pressed="false">Faults only</button></div><p role="status" data-history-total="true" class="run-inspection__muted">38 reports</p><button class="btn btn--ghost btn--sm" data-jump-report="true">Latest report</button>',
    '<li data-history-row="true" data-fault="false" data-delivery="80" data-sequence="38" tabindex="-1" data-at="840"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:14:00Z">10:14:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 38 · Delivery 80</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="2" data-sequence="2" tabindex="-1" data-at="6"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:00:06Z">10:00:06</time></div><p>Connector confirmed</p><small>#30 · Office · MC-18 · Report 2 · Delivery 2</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:01:56 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="12" data-sequence="3" tabindex="-1" data-at="116"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:01:56Z">10:01:56</time></div><p>Tutti job created</p><small>#30 · Office · MC-18 · Report 3 · Delivery 12</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:02:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="13" data-sequence="4" tabindex="-1" data-at="120"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:02:00Z">10:02:00</time></div><p>Waiting for capacity</p><small>#30 · Office · MC-18 · Report 4 · Delivery 13</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:02:50 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="true" data-delivery="15" data-sequence="5" tabindex="-1" data-at="170"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Interrupted</strong><time class="mono" dateTime="2026-12-22T10:02:50Z">10:02:50</time></div><p>Telemetry gap</p><small>#30 · Office · MC-18 · Report 5 · Delivery 15</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:05:00 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Office · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="26" data-sequence="6" tabindex="-1" data-at="300"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:05:00Z">10:05:00</time></div><p>Capacity available</p><small>#30 · Office · MC-18 · Report 6 · Delivery 26</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:06:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="28" data-sequence="7" tabindex="-1" data-at="360"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Resumed</strong><time class="mono" dateTime="2026-12-22T10:06:00Z">10:06:00</time></div><p>Job status reconciled</p><small>#30 · Office · MC-18 · Report 7 · Delivery 28</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:07:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="30" data-sequence="8" tabindex="-1" data-at="420"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>T-7830B · Accepted</strong><time class="mono" dateTime="2026-12-22T10:07:00Z">10:07:00</time></div><p>Verification job created</p><small>#30 · Office · MC-18 · Report 8 · Delivery 30</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Office · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Office · MC-18</dd></div><div><dt>Last report</dt><dd>10:11:00 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Office · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="42" data-sequence="9" tabindex="-1" data-at="660"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:11:00Z">10:11:00</time></div><p>Work complete</p><small>#30 · Office · MC-18 · Report 9 · Delivery 42</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Awaiting claim</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>None yet</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="2" data-sequence="2" tabindex="-1" data-at="6"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Claimed</strong><time class="mono" dateTime="2026-12-22T10:00:06Z">10:00:06</time></div><p>Connector confirmed</p><small>#30 · Removed · MC-18 · Report 2 · Delivery 2</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:01:56 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="12" data-sequence="3" tabindex="-1" data-at="116"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Accepted</strong><time class="mono" dateTime="2026-12-22T10:01:56Z">10:01:56</time></div><p>Tutti job created</p><small>#30 · Removed · MC-18 · Report 3 · Delivery 12</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:02:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="13" data-sequence="4" tabindex="-1" data-at="120"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:02:00Z">10:02:00</time></div><p>Waiting for capacity</p><small>#30 · Removed · MC-18 · Report 4 · Delivery 13</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:02:50 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="true" data-delivery="15" data-sequence="5" tabindex="-1" data-at="170"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Interrupted</strong><time class="mono" dateTime="2026-12-22T10:02:50Z">10:02:50</time></div><p>Telemetry gap</p><small>#30 · Removed · MC-18 · Report 5 · Delivery 15</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:05:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="26" data-sequence="6" tabindex="-1" data-at="300"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:05:00Z">10:05:00</time></div><p>Capacity available</p><small>#30 · Removed · MC-18 · Report 6 · Delivery 26</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:06:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="28" data-sequence="7" tabindex="-1" data-at="360"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Resumed</strong><time class="mono" dateTime="2026-12-22T10:06:00Z">10:06:00</time></div><p>Job status reconciled</p><small>#30 · Removed · MC-18 · Report 7 · Delivery 28</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:07:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="30" data-sequence="8" tabindex="-1" data-at="420"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>T-7830B · Accepted</strong><time class="mono" dateTime="2026-12-22T10:07:00Z">10:07:00</time></div><p>Verification job created</p><small>#30 · Removed · MC-18 · Report 8 · Delivery 30</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Removed · MC-18</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Removed · MC-18</dd></div><div><dt>Last report</dt><dd>10:11:00 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="42" data-sequence="9" tabindex="-1" data-at="660"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:11:00Z">10:11:00</time></div><p>Work complete</p><small>#30 · Removed · MC-18 · Report 9 · Delivery 42</small></div></li>',
    '<dl class="run-jobs__times"><div><dt>Blocked</dt><dd class="mono" data-wait="Blocked">Unknown</dd></div><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div><div><dt>Total waiting</dt><dd class="mono" data-wait="Total waiting">6m 45s</dd></div></dl><p class="wait-evidence__gap">Missing queue entry after a block. Only the full wait is known. Blocked and queued durations are unknown.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>Unknown</dd></div><div><dt>Started</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked</strong><span class="mono" data-wait-span="true">Unknown</span></div><span class="mono">10:04:20 UTC → Unknown</span><p>Waiting for a prerequisite</p></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:05:50 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:50 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:05:50 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">1m 30s</span></div><div class="wait-evidence__open"><p>Queued for <strong data-phase-age="true">0s</strong> in this phase</p><p class="run-inspection__muted">Open at playhead · 10:05:50 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:05:50 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked</strong><span class="mono" data-wait-span="true">1m 30s</span></div><span class="mono">10:04:20 UTC → 10:05:50 UTC</span><p>Waiting for a prerequisite</p></li>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:05:50 UTC → 10:05:50 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="26" data-sequence="5" tabindex="-1" data-at="350"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:05:50Z">10:05:50</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 26</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:06:50 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Blocked · Waiting for approval. The board still holds the claim.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:06:50 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="warning">Blocked</strong></div><p class="run-jobs__reason">Waiting for approval</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:06:50 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">2m 30s</span></div><div class="wait-evidence__open"><p>Blocked for <strong data-phase-age="true">0s</strong> in this phase</p><p class="run-inspection__muted">Open at playhead · 10:06:50 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">1m</span></div><span class="mono">10:05:50 UTC → 10:06:50 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:06:50 UTC → 10:06:50 UTC</span><p>Waiting for approval</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="28" data-sequence="6" tabindex="-1" data-at="410"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Blocked</strong><time class="mono" dateTime="2026-12-22T10:06:50Z">10:06:50</time></div><p>Waiting for approval</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 28</small></div></li>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked</strong><span class="mono" data-wait-span="true">2m 15s</span></div><span class="mono">10:06:50 UTC → 10:09:05 UTC</span><p>Waiting for approval</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="31" data-sequence="7" tabindex="-1" data-at="545"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:09:05Z">10:09:05</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 31</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div><div class="wait-evidence__strip" aria-hidden="true"><span data-phase="Blocked" style="flex-grow:90"></span><span data-phase="Queued" style="flex-grow:60"></span><span data-phase="Blocked" style="flex-grow:135"></span><span data-phase="Queued" style="flex-grow:120"></span></div>',
    '<dl class="run-jobs__times"><div><dt data-phase="Blocked">Blocked</dt><dd class="mono" data-wait="Blocked">3m 45s</dd></div><div><dt data-phase="Queued">Queued</dt><dd class="mono" data-wait="Queued">3m</dd></div><div><dt data-phase="Total waiting">Total waiting</dt><dd class="mono" data-wait="Total waiting">6m 45s</dd></div></dl><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:05:50 UTC</dd></div><div><dt>Started</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="41" data-sequence="8" tabindex="-1" data-at="665"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:05Z">10:11:05</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 8 · Delivery 41</small></div></li>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Air · MC-12</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div><div class="wait-evidence__strip" aria-hidden="true"><span data-phase="Blocked" style="flex-grow:90"></span><span data-phase="Queued" style="flex-grow:60"></span><span data-phase="Blocked" style="flex-grow:135"></span><span data-phase="Queued" style="flex-grow:120"></span></div>',
    '<li data-history-row="true" data-fault="false" data-delivery="46" data-sequence="9" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 9 · Delivery 46</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:17 UTC</p>',
    '<div class="run-inspection__notice" data-tone="danger"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg><p>Job stopped before it started</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:09:17 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Cancelled</strong></div><p class="run-jobs__reason">Cancelled locally</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Cancelled before start</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Blocked</dt><dd class="mono" data-wait="Blocked">Unknown</dd></div><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div><div><dt>Total waiting</dt><dd class="mono" data-wait="Total waiting">Unknown</dd></div></dl><p>Stopped at 10:09:05 UTC · 4m 45s observed before stopping. No completed queue wait.</p><details><summary>Timing for T-7830</summary>',
    '<li data-history-row="true" data-fault="true" data-delivery="33" data-sequence="7" tabindex="-1" data-at="557"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Failed</strong><time class="mono" dateTime="2026-12-22T10:09:17Z">10:09:17</time></div><p>Job stopped before it started</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 33</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Job</span><strong data-run-state="true" data-tone="normal">Gap</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Check the release preview</bdi></h3>',
    '<div class="run-inspection__notice" data-tone="normal"><p>Local history incomplete</p></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:05:40 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="normal">Gap</strong></div><p class="run-jobs__reason">Local history incomplete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:05:40 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Incomplete timing</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Blocked</dt><dd class="mono" data-wait="Blocked">Unknown</dd></div><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div><div><dt>Total waiting</dt><dd class="mono" data-wait="Total waiting">Unknown</dd></div></dl><p class="wait-evidence__gap">The history has a gap. A continuous wait cannot be verified.</p><details><summary>Timing for T-7830</summary>',
    '<li data-history-row="true" data-fault="false" data-delivery="26" data-sequence="5" tabindex="-1" data-at="340"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Gap</strong><time class="mono" dateTime="2026-12-22T10:05:40Z">10:05:40</time></div><p>Local history incomplete</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 26</small></div></li>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="true" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">Unknown</span></div><div class="wait-evidence__open"><p>Queued for <strong data-phase-age="true">0s</strong> in this phase</p><p class="run-inspection__muted">Open at playhead · 10:09:05 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><p class="wait-evidence__gap">The history has a gap. A continuous wait cannot be verified.</p><details><summary>Timing for T-7830</summary>',
    '<li data-history-row="true" data-fault="false" data-delivery="30" data-sequence="6" tabindex="-1" data-at="545"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:09:05Z">10:09:05</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 30</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="40" data-sequence="7" tabindex="-1" data-at="665"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Running</strong><time class="mono" dateTime="2026-12-22T10:11:05Z">10:11:05</time></div><p>Capacity available</p><small>#30 · Studio · MC-07 · Report 7 · Delivery 40</small></div></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="45" data-sequence="8" tabindex="-1" data-at="780"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-check icon" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg></div><div><div class="run-history__name"><strong>Succeeded</strong><time class="mono" dateTime="2026-12-22T10:13:00Z">10:13:00</time></div><p>Work complete</p><small>#30 · Studio · MC-07 · Report 8 · Delivery 45</small></div></li>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="danger">Failed</strong></div><p class="run-jobs__reason">Resource unavailable</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:12:29 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Failed before start</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><p>Stopped at 10:12:29 UTC · 3m 24s observed before stopping. No completed queue wait.</p><details><summary>Timing for T-7830</summary>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">3m 24s</span></div><span class="mono">10:09:05 UTC → 10:12:29 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-history-row="true" data-fault="true" data-delivery="41" data-sequence="5" tabindex="-1" data-at="755"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg></div><div><div class="run-history__name"><strong>Failed</strong><time class="mono" dateTime="2026-12-22T10:12:35Z">10:12:35</time></div><p>Job stopped before it started</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 41</small></div></li>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="normal">Ready</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Verify the build</bdi></h3>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="warning">Claimed</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Verify the build</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:04 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830B"><div class="run-jobs__title"><bdi class="mono">T-7830B</bdi><strong data-tone="normal">Accepted</strong></div><p class="run-jobs__reason">Waiting for a start report</p>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div></dl><details><summary>Timing for T-7830B</summary>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:20 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">2</span></h3><div class="job-finder"><p>0 queued · 1 blocked</p><div class="run-history__tools" role="group" aria-label="Filter local jobs"><button class="btn btn--sm" data-jobs-mode="all" aria-pressed="true">All jobs</button><button class="btn btn--sm" data-jobs-mode="waiting" aria-pressed="false">Waiting only</button></div><div class="job-finder__oldest"><button class="btn btn--ghost btn--sm" data-longest="true">Longest wait</button><span>0s · T-7830</span></div><p role="status" class="run-inspection__muted" data-jobs-shown="true">2 jobs shown</p></div>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Queued · Waiting for capacity. The board still holds the claim.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect 2 waiting jobs</button>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl>',
    '<section class="run-jobs" aria-labelledby="run-jobs"><h3 tabindex="-1" id="run-jobs">Confirmed Tutti jobs <span class="mono">2</span></h3><div class="job-finder"><p>2 queued · 0 blocked</p><div class="run-history__tools" role="group" aria-label="Filter local jobs"><button class="btn btn--sm" data-jobs-mode="all" aria-pressed="true">All jobs</button><button class="btn btn--sm" data-jobs-mode="waiting" aria-pressed="false">Waiting only</button></div><div class="job-finder__oldest"><button class="btn btn--ghost btn--sm" data-longest="true">Longest wait</button><span>4m 45s · T-7830</span></div><p role="status" class="run-inspection__muted" data-jobs-shown="true">2 jobs shown</p></div>',
    '<article tabindex="-1" data-job-ref="T-7830B" data-pending="true" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830B"><div class="run-jobs__title"><bdi class="mono">T-7830B</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for capacity</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:09:05 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830B</summary>',
    '<ol class="wait-evidence__phases" aria-label="Observed waits for T-7830B">',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="normal">Running</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Verify the build</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830B"><div class="run-jobs__title"><bdi class="mono">T-7830B</bdi><strong data-tone="normal">Running</strong></div><p class="run-jobs__reason">Capacity available</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:11:05 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-jobs__times"><div><dt>Queued</dt><dd class="mono" data-wait="Queued">2m</dd></div></dl><details><summary>Timing for T-7830B</summary>',
    '<div class="run-inspection__meta"><bdi data-command-board="true">Home lab</bdi> · <span>#30 · Workflow</span><strong data-run-state="true" data-tone="success">Succeeded</strong></div><h3 id="run-summary" tabindex="-1"><bdi>Verify the build</bdi></h3>',
    '<dl class="run-inspection__facts"><div><dt>Workflow</dt><dd>Build v3.4</dd></div><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830B" data-pending="false" data-oldest="false" class="run-jobs__item" aria-label="Job T-7830B"><div class="run-jobs__title"><bdi class="mono">T-7830B</bdi><strong data-tone="success">Succeeded</strong></div><p class="run-jobs__reason">Work complete</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:13:00 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Completed wait</strong></div>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:04:30 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:04:30 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">0s</span></div><div class="wait-evidence__open"><p class="run-inspection__muted">Open at playhead · 10:04:30 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:04:30 UTC</dd></div><div><dt>Started</dt><dd>Unknown</dd></div></dl>',
    '<li data-history-row="true" data-fault="false" data-delivery="23" data-sequence="4" tabindex="-1" data-at="270"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:04:30Z">10:04:30</time></div><p>Waiting for capacity</p><small>#30 · Studio · MC-07 · Report 4 · Delivery 23</small></div></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:06:09 UTC</p>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:06:09 UTC</dd></div></dl>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:06:09 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">1m 39s</span></div><div class="wait-evidence__open"><p>Blocked for <strong data-phase-age="true">0s</strong> in this phase</p><p class="run-inspection__muted">Open at playhead · 10:06:09 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">1m 39s</span></div><span class="mono">10:04:30 UTC → 10:06:09 UTC</span><p>Waiting for capacity</p></li>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked · Open</strong><span class="mono" data-wait-span="true">0s</span></div><span class="mono">10:06:09 UTC → 10:06:09 UTC</span><p>Waiting for approval</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="26" data-sequence="5" tabindex="-1" data-at="369"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Blocked</strong><time class="mono" dateTime="2026-12-22T10:06:09Z">10:06:09</time></div><p>Waiting for approval</p><small>#30 · Studio · MC-07 · Report 5 · Delivery 26</small></div></li>',
    '<dl class="run-jobs__times"><div><dt>Blocked</dt><dd class="mono" data-wait="Blocked">Unknown</dd></div><div><dt>Queued</dt><dd class="mono" data-wait="Queued">Unknown</dd></div><div><dt>Total waiting</dt><dd class="mono" data-wait="Total waiting">6m 35s</dd></div></dl><p class="wait-evidence__gap">Missing queue entry after a block. Only the full wait is known. Blocked and queued durations are unknown.</p><details><summary>Timing for T-7830</summary>',
    '<dl class="run-inspection__facts"><div><dt>Accepted</dt><dd>10:04:04 UTC</dd></div><div><dt>First queue entry</dt><dd>10:04:30 UTC</dd></div><div><dt>Started</dt><dd>10:11:05 UTC</dd></div></dl>',
    '<li data-phase="Blocked"><div class="wait-evidence__title"><strong>Blocked</strong><span class="mono" data-wait-span="true">Unknown</span></div><span class="mono">10:06:09 UTC → Unknown</span><p>Waiting for approval</p></li>',
    '<p class="run-inspection__saved">Recorded through 2026-12-22 · 10:09:39 UTC</p>',
    '<div class="run-inspection__notice" data-tone="warning"><p>Queued · Waiting for a compatible machine. The board still holds the claim.</p></div><button class="btn btn--sm" data-find-waits="true">Inspect wait</button>',
    '<dl class="run-inspection__facts"><div><dt>Assignment</dt><dd data-command-pin="true">Any eligible</dd></div><div><dt>Claimant</dt><dd data-claim-holder="true">Studio · MC-07</dd></div><div><dt>Last report</dt><dd>10:09:39 UTC</dd></div></dl>',
    '<article tabindex="-1" data-job-ref="T-7830" data-pending="true" data-oldest="true" class="run-jobs__item" aria-label="Job T-7830"><div class="run-jobs__title"><bdi class="mono">T-7830</bdi><strong data-tone="warning">Queued</strong></div><p class="run-jobs__reason">Waiting for a compatible machine</p>',
    '<dl class="run-inspection__facts"><div><dt>Execution</dt><dd>Unconfirmed</dd></div><div><dt>Last report</dt><dd>10:09:39 UTC</dd></div></dl><div class="wait-evidence"><div class="wait-evidence__title"><strong data-wait-kind="true">Waiting so far</strong><span class="mono" data-wait-age="true">5m 19s</span></div><div class="wait-evidence__open"><p>Queued for <strong data-phase-age="true">34s</strong> in this phase</p><p class="run-inspection__muted">Open at playhead · 10:09:39 UTC</p></div><p class="run-inspection__muted">Still waiting. Completed queue time needs a start.</p><details><summary>Timing for T-7830</summary>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued · Open</strong><span class="mono" data-wait-span="true">34s</span></div><span class="mono">10:09:05 UTC → 10:09:39 UTC</span><p>Waiting for capacity</p><p>Updated 10:09:39 UTC · Waiting for a compatible machine</p></li>',
    '<li data-history-row="true" data-fault="false" data-delivery="33" data-sequence="6" tabindex="-1" data-at="579"><div class="run-history__axis"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-radio icon" aria-hidden="true"><path d="M16.247 7.761a6 6 0 0 1 0 8.478"></path><path d="M19.075 4.933a10 10 0 0 1 0 14.134"></path><path d="M4.925 19.067a10 10 0 0 1 0-14.134"></path><path d="M7.753 16.239a6 6 0 0 1 0-8.478"></path><circle cx="12" cy="12" r="2"></circle></svg></div><div><div class="run-history__name"><strong>Queued</strong><time class="mono" dateTime="2026-12-22T10:09:39Z">10:09:39</time></div><p>Waiting for a compatible machine</p><small>#30 · Studio · MC-07 · Report 6 · Delivery 33</small></div></li>',
    '<li data-phase="Queued"><div class="wait-evidence__title"><strong>Queued</strong><span class="mono" data-wait-span="true">2m</span></div><span class="mono">10:09:05 UTC → 10:11:05 UTC</span><p>Waiting for capacity</p><p>Updated 10:09:39 UTC · Waiting for a compatible machine</p></li>'
  ];
  var timelineIndex = {
    "Review|34": { "820": [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 13, 15, 16, 17, 11, 18, 19], "826": [0, 1, 2, 20, 21, 22, 6, 7, 23, 9, 10, 11, 24, 13, 25, 13, 26, 16, 17, 27, 11, 18, 19], "836": [0, 1, 2, 20, 28, 29, 6, 7, 23, 30, 10, 11, 31, 13, 32, 33, 34, 35, 36, 37, 13, 38, 16, 17, 27, 39, 11, 18, 19], "840": [0, 1, 2, 20, 40, 41, 6, 7, 23, 30, 10, 11, 42, 13, 32, 43, 44, 45, 46, 47, 48, 37, 13, 49, 16, 17, 27, 39, 50, 11, 18, 19] },
    "Review|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 56, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 56, 61, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 56, 61, 69, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 56, 61, 69, 77, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 56, 61, 69, 77, 90, 11, 18, 19] },
    "Review|32": { "550": [0, 91, 2, 92, 93, 5, 6, 94, 8, 9, 10, 11, 12, 13, 14, 13, 15, 16, 95, 11, 18, 19], "556": [0, 91, 2, 96, 97, 22, 6, 94, 98, 9, 10, 11, 24, 13, 25, 13, 26, 16, 95, 99, 11, 18, 19], "576": [0, 91, 2, 96, 100, 29, 6, 94, 98, 101, 10, 11, 102, 13, 32, 103, 104, 105, 106, 37, 13, 38, 16, 95, 99, 107, 11, 18, 19], "580": [0, 91, 2, 96, 108, 41, 6, 94, 98, 101, 10, 11, 109, 13, 32, 110, 111, 112, 113, 114, 48, 37, 13, 49, 16, 95, 99, 107, 115, 11, 18, 19], "625": [0, 91, 2, 116, 117, 80, 6, 94, 98, 101, 118, 11, 119, 13, 32, 120, 121, 122, 123, 113, 124, 88, 37, 13, 89, 16, 95, 99, 107, 115, 125, 11, 18, 19] },
    "Review|31": { "730": [0, 126, 2, 127, 128, 5, 6, 129, 8, 9, 10, 11, 130, 13, 14, 13, 15, 16, 131, 11, 18, 19], "745": [0, 126, 2, 132, 133, 22, 6, 129, 134, 9, 10, 11, 135, 13, 25, 13, 26, 16, 131, 136, 11, 18, 19], "780": [0, 137, 2, 138, 139, 140, 6, 129, 134, 9, 10, 11, 141, 13, 142, 13, 38, 16, 131, 136, 143, 11, 13, 144, 18, 19] },
    "Review|30": { "0": [0, 145, 2, 146, 147, 5, 6, 148, 8, 9, 10, 11, 149, 13, 14, 13, 15, 16, 150, 11, 18, 19], "6": [0, 145, 2, 151, 152, 22, 6, 148, 153, 9, 10, 11, 154, 13, 25, 13, 26, 16, 150, 155, 11, 18, 19], "116": [0, 145, 2, 151, 156, 29, 6, 148, 153, 157, 10, 11, 158, 13, 32, 159, 160, 161, 162, 37, 13, 38, 16, 150, 155, 163, 11, 18, 19], "120": [0, 145, 2, 151, 164, 41, 6, 148, 153, 157, 10, 11, 165, 13, 32, 166, 167, 168, 169, 170, 48, 37, 13, 49, 16, 150, 155, 163, 171, 11, 18, 19], "170": [0, 145, 2, 151, 172, 173, 6, 148, 153, 157, 10, 11, 174, 13, 32, 166, 175, 168, 169, 176, 48, 37, 13, 89, 16, 150, 155, 163, 171, 177, 11, 18, 19], "300": [0, 145, 2, 178, 179, 80, 6, 148, 153, 157, 180, 11, 181, 13, 32, 182, 183, 184, 185, 169, 186, 88, 37, 13, 187, 16, 150, 155, 163, 171, 177, 188, 11, 18, 19], "360": [0, 145, 2, 178, 189, 190, 6, 148, 153, 157, 180, 11, 191, 13, 32, 182, 183, 184, 185, 169, 186, 88, 37, 13, 192, 16, 150, 155, 163, 171, 177, 188, 193, 11, 18, 19], "420": [0, 145, 2, 178, 194, 195, 6, 148, 153, 157, 180, 11, 196, 13, 197, 182, 183, 184, 185, 169, 186, 88, 37, 198, 199, 200, 201, 37, 13, 202, 16, 150, 155, 163, 171, 177, 188, 193, 203, 11, 18, 19], "660": [0, 204, 2, 205, 206, 207, 6, 148, 153, 157, 180, 11, 208, 13, 197, 209, 210, 184, 185, 169, 186, 88, 37, 211, 212, 200, 201, 37, 13, 213, 16, 150, 155, 163, 171, 177, 188, 193, 203, 214, 11, 13, 215, 18, 19] },
    "Review|29": { "180": [0, 216, 2, 217, 218, 5, 6, 219, 8, 9, 10, 11, 220, 13, 14, 13, 15, 16, 221, 11, 18, 19], "186": [0, 216, 2, 222, 223, 22, 6, 219, 224, 9, 10, 11, 225, 13, 25, 13, 26, 16, 221, 226, 11, 18, 19], "196": [0, 216, 2, 222, 227, 29, 6, 219, 224, 228, 10, 11, 229, 13, 32, 230, 231, 232, 233, 37, 13, 38, 16, 221, 226, 234, 11, 18, 19], "200": [0, 216, 2, 222, 235, 41, 6, 219, 224, 228, 10, 11, 236, 13, 32, 237, 238, 239, 240, 241, 48, 37, 13, 49, 16, 221, 226, 234, 242, 11, 18, 19], "240": [0, 216, 2, 243, 244, 80, 6, 219, 224, 228, 245, 11, 246, 13, 32, 247, 248, 249, 250, 240, 251, 88, 37, 13, 89, 16, 221, 226, 234, 242, 252, 11, 18, 19], "300": [0, 253, 2, 254, 179, 207, 6, 219, 224, 228, 245, 11, 255, 13, 32, 256, 183, 249, 250, 240, 251, 88, 37, 13, 187, 16, 221, 226, 234, 242, 252, 257, 11, 13, 215, 18, 19] },
    "Review|28": { "240": [0, 258, 2, 259, 244, 5, 6, 260, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 261, 11, 18, 19], "246": [0, 258, 2, 262, 263, 22, 6, 260, 264, 9, 10, 11, 60, 13, 25, 13, 26, 16, 261, 265, 11, 18, 19], "266": [0, 258, 2, 262, 266, 29, 6, 260, 264, 267, 10, 11, 268, 13, 32, 269, 270, 271, 272, 37, 13, 38, 16, 261, 265, 273, 11, 18, 19], "270": [0, 258, 2, 262, 274, 41, 6, 260, 264, 267, 10, 11, 275, 13, 32, 276, 277, 278, 279, 280, 48, 37, 13, 49, 16, 261, 265, 273, 281, 11, 18, 19], "380": [0, 258, 2, 282, 283, 80, 6, 260, 264, 267, 284, 11, 285, 13, 32, 286, 287, 288, 289, 279, 290, 88, 37, 13, 89, 16, 261, 265, 273, 281, 291, 11, 18, 19], "540": [0, 292, 2, 293, 294, 207, 6, 260, 264, 267, 284, 11, 295, 13, 32, 296, 297, 288, 289, 279, 290, 88, 37, 13, 187, 16, 261, 265, 273, 281, 291, 298, 11, 13, 215, 18, 19] },
    "Review|27": { "15": [0, 299, 2, 300, 301, 5, 6, 302, 8, 9, 10, 11, 12, 13, 14, 13, 15, 16, 303, 11, 18, 19], "21": [0, 299, 2, 304, 305, 22, 6, 302, 306, 9, 10, 11, 24, 13, 25, 13, 26, 16, 303, 307, 11, 18, 19], "41": [0, 299, 2, 304, 308, 29, 6, 302, 306, 309, 10, 11, 310, 13, 32, 311, 312, 313, 314, 37, 13, 38, 16, 303, 307, 315, 11, 18, 19], "45": [0, 299, 2, 304, 316, 41, 6, 302, 306, 309, 10, 11, 317, 13, 32, 318, 319, 320, 321, 322, 48, 37, 13, 49, 16, 303, 307, 315, 323, 11, 18, 19], "75": [0, 299, 2, 324, 325, 80, 6, 302, 306, 309, 326, 11, 327, 13, 32, 328, 329, 330, 331, 321, 332, 88, 37, 13, 89, 16, 303, 307, 315, 323, 333, 11, 18, 19], "480": [0, 334, 2, 335, 336, 207, 6, 302, 306, 309, 326, 11, 337, 13, 32, 338, 339, 330, 331, 321, 332, 88, 37, 13, 187, 16, 303, 307, 315, 323, 333, 340, 11, 13, 215, 18, 19] },
    "Review|26": { "60": [0, 341, 2, 342, 343, 5, 6, 344, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 345, 11, 18, 19], "66": [0, 341, 2, 346, 347, 22, 6, 344, 348, 9, 10, 11, 60, 13, 25, 13, 26, 16, 345, 349, 11, 18, 19], "81": [0, 341, 2, 346, 350, 29, 6, 344, 348, 351, 10, 11, 352, 13, 32, 353, 354, 355, 356, 37, 13, 38, 16, 345, 349, 357, 11, 18, 19], "85": [0, 341, 2, 346, 358, 41, 6, 344, 348, 351, 10, 11, 359, 13, 32, 360, 361, 362, 363, 364, 48, 37, 13, 49, 16, 345, 349, 357, 365, 11, 18, 19], "145": [0, 341, 2, 366, 367, 80, 6, 344, 348, 351, 368, 11, 369, 13, 32, 370, 371, 372, 373, 363, 374, 88, 37, 13, 89, 16, 345, 349, 357, 365, 375, 11, 18, 19], "260": [0, 376, 2, 377, 378, 207, 6, 344, 348, 351, 368, 11, 379, 13, 32, 380, 381, 372, 373, 363, 374, 88, 37, 13, 187, 16, 345, 349, 357, 365, 375, 382, 11, 13, 215, 18, 19] },
    "Review|23": { "820": [0, 383, 2, 384, 4, 385, 6, 7, 8, 9, 10, 11, 386, 13, 14, 13, 15, 16, 387, 11, 18, 19] },
    "Archive events · simultaneous observations|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · simultaneous observations|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · failed job selected|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · failed job selected|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · job start selected|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · job start selected|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · fault remains selected|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · fault remains selected|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · selected in table|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · selected in table|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · before the exchange|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · before the exchange|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · after the exchange|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · after the exchange|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · new job queued|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · new job queued|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · command unavailable|30": { "0": [0, 145, 2, 446, 147, 447, 6, 448, 8, 391, 10, 11, 449, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 192, 16, 450, 451, 452, 453, 454, 455, 456, 11, 18, 19], "55": [0, 145, 2, 446, 417, 457, 6, 448, 8, 391, 10, 11, 458, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 450, 451, 452, 453, 454, 455, 456, 459, 460, 11, 18, 19], "105": [0, 145, 2, 446, 431, 447, 6, 448, 8, 391, 10, 11, 461, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 462, 16, 450, 451, 452, 453, 454, 455, 456, 459, 460, 463, 11, 18, 19] },
    "Archive events · command unavailable|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · parallel failures|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 464, 465, 466, 400, 401, 427, 467, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 468, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 464, 465, 466, 400, 401, 427, 467, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 468, 440, 11, 18, 19] },
    "Archive events · parallel failures|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · interruption selected|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "85": [0, 145, 2, 388, 358, 469, 6, 148, 390, 391, 10, 11, 470, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 471, 11, 18, 19] },
    "Archive events · interruption selected|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · late receipt|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · late receipt|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · only the boundary|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · only the boundary|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Archive events · no faults at playhead|30": { "0": [0, 145, 2, 388, 147, 389, 6, 148, 390, 391, 10, 11, 392, 13, 393, 394, 395, 396, 397, 37, 398, 399, 400, 401, 402, 48, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 213, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 11, 18, 19], "55": [0, 145, 2, 388, 417, 418, 6, 148, 390, 391, 10, 11, 419, 13, 420, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 13, 428, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 11, 18, 19], "105": [0, 145, 2, 388, 431, 389, 6, 148, 390, 391, 10, 11, 432, 13, 433, 421, 422, 396, 397, 37, 423, 424, 425, 426, 401, 427, 88, 37, 403, 404, 405, 406, 407, 408, 88, 37, 434, 435, 436, 437, 438, 48, 37, 13, 439, 16, 150, 409, 410, 411, 412, 413, 414, 415, 416, 429, 430, 440, 11, 18, 19] },
    "Archive events · no faults at playhead|33": { "615": [0, 51, 2, 52, 53, 5, 6, 54, 8, 9, 10, 11, 55, 13, 14, 13, 15, 16, 441, 11, 18, 19], "621": [0, 51, 2, 57, 58, 22, 6, 54, 59, 9, 10, 11, 60, 13, 25, 13, 26, 16, 441, 442, 11, 18, 19], "646": [0, 51, 2, 57, 62, 29, 6, 54, 59, 63, 10, 11, 64, 13, 32, 65, 66, 67, 68, 37, 13, 38, 16, 441, 442, 443, 11, 18, 19], "650": [0, 51, 2, 57, 70, 41, 6, 54, 59, 63, 10, 11, 71, 13, 32, 72, 73, 74, 75, 76, 48, 37, 13, 49, 16, 441, 442, 443, 444, 11, 18, 19], "720": [0, 51, 2, 78, 79, 80, 6, 54, 59, 63, 81, 11, 82, 13, 32, 83, 84, 85, 86, 75, 87, 88, 37, 13, 89, 16, 441, 442, 443, 444, 445, 11, 18, 19] },
    "Trace · blocked then queued|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 476, 378, 487, 6, 473, 478, 482, 10, 11, 488, 13, 32, 489, 490, 491, 169, 492, 48, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 496, 497, 169, 498, 499, 48, 37, 13, 89, 16, 475, 480, 486, 493, 500, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 505, 506, 507, 169, 498, 508, 88, 37, 13, 187, 16, 475, 480, 486, 493, 500, 509, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 512, 506, 507, 169, 498, 508, 88, 37, 13, 192, 16, 475, 480, 486, 493, 500, 509, 513, 11, 13, 215, 18, 19] },
    "Trace · unknown queue entry|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 514, 515, 516, 37, 13, 49, 16, 475, 480, 486, 517, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 518, 515, 516, 37, 13, 89, 16, 475, 480, 486, 517, 519, 11, 13, 215, 18, 19] },
    "Trace · start unobserved|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 520, 497, 169, 499, 48, 37, 13, 49, 16, 475, 480, 486, 521, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 10, 11, 511, 13, 32, 209, 522, 523, 497, 169, 524, 88, 37, 13, 89, 16, 475, 480, 486, 521, 519, 11, 13, 215, 18, 19] },
    "Trace · immediate start|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "545": [0, 145, 2, 501, 494, 525, 6, 473, 478, 482, 526, 11, 495, 13, 32, 527, 528, 529, 530, 169, 531, 88, 37, 13, 89, 16, 475, 480, 486, 521, 532, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 526, 11, 511, 13, 32, 209, 533, 529, 530, 169, 531, 88, 37, 13, 187, 16, 475, 480, 486, 521, 532, 534, 11, 13, 215, 18, 19] },
    "Trace · workflow refused|30": { "200": [0, 145, 2, 535, 235, 5, 6, 473, 8, 9, 10, 11, 536, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 537, 477, 22, 6, 473, 478, 9, 10, 11, 538, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "241": [0, 204, 2, 539, 540, 541, 6, 473, 478, 9, 10, 11, 542, 13, 543, 13, 38, 16, 475, 480, 544, 11, 13, 144, 18, 19] },
    "Trace · permission withdrawn|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "248": [0, 204, 2, 545, 546, 547, 6, 473, 478, 9, 10, 11, 548, 13, 543, 13, 38, 16, 475, 480, 549, 11, 13, 144, 18, 19] },
    "Trace · answer private|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · explicit answer|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · bounded answer|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · sharing blocked|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · answer unavailable|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · reported failure|30": { "50": [0, 145, 2, 472, 580, 5, 6, 581, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 582, 11, 18, 19], "56": [0, 145, 2, 476, 583, 22, 6, 581, 584, 9, 10, 11, 479, 13, 25, 13, 26, 16, 582, 585, 11, 18, 19], "66": [0, 145, 2, 476, 347, 29, 6, 581, 584, 586, 10, 11, 587, 13, 32, 159, 588, 161, 589, 37, 13, 38, 16, 582, 585, 590, 11, 18, 19], "70": [0, 145, 2, 476, 591, 41, 6, 581, 584, 586, 10, 11, 592, 13, 32, 166, 593, 594, 169, 595, 48, 37, 13, 49, 16, 582, 585, 590, 596, 11, 18, 19], "100": [0, 145, 2, 501, 597, 80, 6, 581, 584, 586, 598, 11, 599, 13, 32, 182, 600, 601, 602, 169, 603, 88, 37, 13, 89, 16, 582, 585, 590, 596, 604, 11, 18, 19], "400": [0, 204, 2, 545, 568, 605, 6, 581, 584, 586, 598, 11, 570, 13, 32, 606, 571, 601, 602, 169, 603, 88, 37, 13, 187, 16, 582, 585, 590, 596, 604, 607, 11, 13, 144, 18, 19] },
    "Trace · execution unreported|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 608, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 609, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · remote executor|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 610, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 611, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · same instant|30": { "200": [0, 145, 2, 476, 235, 29, 6, 473, 612, 613, 10, 11, 614, 13, 32, 159, 615, 161, 616, 37, 13, 38, 16, 475, 617, 618, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 612, 613, 10, 11, 495, 13, 32, 166, 520, 619, 169, 499, 48, 37, 13, 49, 16, 475, 617, 618, 521, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 612, 613, 503, 11, 504, 13, 32, 182, 620, 621, 622, 169, 508, 88, 37, 13, 89, 16, 475, 617, 618, 521, 623, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 612, 613, 503, 11, 511, 13, 32, 209, 533, 621, 622, 169, 508, 88, 37, 13, 187, 16, 475, 617, 618, 521, 623, 534, 11, 13, 215, 18, 19] },
    "Trace · repeat acknowledged|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 520, 497, 169, 499, 48, 37, 13, 49, 16, 475, 480, 486, 521, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 620, 621, 507, 169, 508, 88, 37, 13, 89, 16, 475, 480, 486, 521, 623, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 533, 621, 507, 169, 508, 88, 37, 13, 187, 16, 475, 480, 486, 521, 623, 624, 11, 13, 215, 18, 19] },
    "Trace · released issue|30": { "340": [0, 145, 2, 625, 550, 5, 6, 551, 8, 9, 10, 11, 220, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 626, 553, 22, 6, 551, 554, 9, 10, 11, 225, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 626, 556, 29, 6, 551, 554, 557, 10, 11, 627, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 626, 562, 41, 6, 551, 554, 557, 10, 11, 628, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 629, 568, 80, 6, 551, 554, 557, 569, 11, 630, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 631, 576, 207, 6, 551, 554, 557, 569, 11, 632, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · translated result|30": { "340": [0, 145, 2, 472, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 476, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 476, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 159, 559, 161, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 476, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 166, 564, 565, 169, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 501, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 182, 571, 572, 573, 169, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 510, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 209, 578, 572, 573, 169, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · long local ID|30": { "340": [0, 145, 2, 633, 550, 5, 6, 551, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 552, 11, 18, 19], "346": [0, 145, 2, 634, 553, 22, 6, 551, 554, 9, 10, 11, 479, 13, 25, 13, 26, 16, 552, 555, 11, 18, 19], "355": [0, 145, 2, 634, 556, 29, 6, 551, 554, 557, 10, 11, 558, 13, 32, 635, 559, 636, 560, 37, 13, 38, 16, 552, 555, 561, 11, 18, 19], "359": [0, 145, 2, 634, 562, 41, 6, 551, 554, 557, 10, 11, 563, 13, 32, 637, 638, 565, 639, 566, 48, 37, 13, 49, 16, 552, 555, 561, 567, 11, 18, 19], "400": [0, 145, 2, 640, 568, 80, 6, 551, 554, 557, 569, 11, 570, 13, 32, 641, 571, 642, 573, 639, 574, 88, 37, 13, 89, 16, 552, 555, 561, 567, 575, 11, 18, 19], "658": [0, 204, 2, 643, 576, 207, 6, 551, 554, 557, 569, 11, 577, 13, 32, 644, 578, 642, 573, 639, 574, 88, 37, 13, 187, 16, 552, 555, 561, 567, 575, 579, 11, 13, 215, 18, 19] },
    "Trace · many reports|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 520, 497, 169, 499, 48, 37, 13, 49, 16, 475, 480, 486, 521, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 620, 621, 507, 169, 508, 88, 37, 13, 89, 16, 475, 480, 486, 521, 623, 11, 18, 19], "670": [0, 145, 2, 501, 645, 646, 6, 473, 478, 482, 503, 11, 647, 13, 32, 648, 649, 621, 507, 169, 508, 88, 37, 13, 187, 16, 475, 480, 486, 521, 623, 650, 11, 18, 19], "675": [0, 145, 2, 501, 651, 652, 6, 473, 478, 482, 503, 11, 653, 13, 32, 654, 655, 621, 507, 169, 508, 88, 37, 13, 192, 16, 475, 480, 486, 521, 623, 650, 656, 11, 18, 19], "680": [0, 145, 2, 501, 657, 658, 6, 473, 478, 482, 503, 11, 659, 13, 32, 660, 661, 621, 507, 169, 508, 88, 37, 13, 202, 16, 475, 480, 486, 521, 623, 650, 656, 662, 11, 18, 19], "685": [0, 145, 2, 501, 663, 664, 6, 473, 478, 482, 503, 11, 665, 13, 32, 666, 667, 621, 507, 169, 508, 88, 37, 13, 213, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 11, 18, 19], "690": [0, 145, 2, 501, 669, 670, 6, 473, 478, 482, 503, 11, 671, 13, 32, 672, 673, 621, 507, 169, 508, 88, 37, 13, 462, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 11, 18, 19], "695": [0, 145, 2, 501, 675, 676, 6, 473, 478, 482, 503, 11, 677, 13, 32, 678, 679, 621, 507, 169, 508, 88, 37, 13, 428, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 11, 18, 19], "700": [0, 145, 2, 501, 681, 682, 6, 473, 478, 482, 503, 11, 683, 13, 32, 684, 685, 621, 507, 169, 508, 88, 37, 13, 439, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 11, 18, 19], "705": [0, 145, 2, 501, 687, 688, 6, 473, 478, 482, 503, 11, 689, 13, 32, 690, 691, 621, 507, 169, 508, 88, 37, 13, 692, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 11, 18, 19], "710": [0, 145, 2, 501, 694, 695, 6, 473, 478, 482, 503, 11, 696, 13, 32, 697, 698, 621, 507, 169, 508, 88, 37, 13, 699, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 11, 18, 19], "715": [0, 145, 2, 501, 701, 702, 6, 473, 478, 482, 503, 11, 703, 13, 32, 704, 705, 621, 507, 169, 508, 88, 37, 13, 706, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 11, 18, 19], "720": [0, 145, 2, 501, 79, 708, 6, 473, 478, 482, 503, 11, 709, 13, 32, 710, 711, 621, 507, 169, 508, 88, 37, 13, 712, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 11, 18, 19], "725": [0, 145, 2, 501, 714, 715, 6, 473, 478, 482, 503, 11, 716, 13, 32, 717, 718, 621, 507, 169, 508, 88, 37, 13, 719, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 11, 18, 19], "730": [0, 145, 2, 501, 128, 721, 6, 473, 478, 482, 503, 11, 722, 13, 32, 723, 724, 621, 507, 169, 508, 88, 37, 13, 725, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 11, 18, 19], "735": [0, 145, 2, 501, 727, 728, 6, 473, 478, 482, 503, 11, 729, 13, 32, 730, 731, 621, 507, 169, 508, 88, 37, 13, 732, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 11, 18, 19], "740": [0, 145, 2, 501, 734, 735, 6, 473, 478, 482, 503, 11, 736, 13, 32, 737, 738, 621, 507, 169, 508, 88, 37, 13, 739, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 11, 18, 19], "745": [0, 145, 2, 501, 133, 741, 6, 473, 478, 482, 503, 11, 742, 13, 32, 743, 744, 621, 507, 169, 508, 88, 37, 13, 745, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 11, 18, 19], "750": [0, 145, 2, 501, 747, 748, 6, 473, 478, 482, 503, 11, 749, 13, 32, 750, 751, 621, 507, 169, 508, 88, 37, 13, 752, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 11, 18, 19], "755": [0, 145, 2, 501, 754, 755, 6, 473, 478, 482, 503, 11, 756, 13, 32, 757, 758, 621, 507, 169, 508, 88, 37, 13, 759, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 11, 18, 19], "760": [0, 145, 2, 501, 761, 762, 6, 473, 478, 482, 503, 11, 763, 13, 32, 764, 765, 621, 507, 169, 508, 88, 37, 13, 766, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 11, 18, 19], "765": [0, 145, 2, 501, 768, 769, 6, 473, 478, 482, 503, 11, 770, 13, 32, 771, 772, 621, 507, 169, 508, 88, 37, 13, 773, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 11, 18, 19], "770": [0, 145, 2, 501, 775, 776, 6, 473, 478, 482, 503, 11, 777, 13, 32, 778, 779, 621, 507, 169, 508, 88, 37, 13, 780, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 11, 18, 19], "775": [0, 145, 2, 501, 782, 783, 6, 473, 478, 482, 503, 11, 784, 13, 32, 785, 786, 621, 507, 169, 508, 88, 37, 13, 787, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 11, 18, 19], "780": [0, 145, 2, 501, 139, 789, 6, 473, 478, 482, 503, 11, 511, 13, 32, 790, 533, 621, 507, 169, 508, 88, 37, 13, 791, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 11, 18, 19], "785": [0, 145, 2, 501, 793, 794, 6, 473, 478, 482, 503, 11, 795, 13, 32, 796, 797, 621, 507, 169, 508, 88, 37, 13, 798, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 11, 18, 19], "790": [0, 145, 2, 501, 800, 801, 6, 473, 478, 482, 503, 11, 802, 13, 32, 803, 804, 621, 507, 169, 508, 88, 37, 13, 805, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 11, 18, 19], "795": [0, 145, 2, 501, 807, 808, 6, 473, 478, 482, 503, 11, 809, 13, 32, 810, 811, 621, 507, 169, 508, 88, 37, 13, 812, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 11, 18, 19], "800": [0, 145, 2, 501, 814, 815, 6, 473, 478, 482, 503, 11, 816, 13, 32, 817, 818, 621, 507, 169, 508, 88, 37, 13, 819, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 11, 18, 19], "805": [0, 145, 2, 501, 821, 822, 6, 473, 478, 482, 503, 11, 823, 13, 32, 824, 825, 621, 507, 169, 508, 88, 37, 13, 826, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 827, 11, 18, 19], "810": [0, 145, 2, 501, 828, 829, 6, 473, 478, 482, 503, 11, 830, 13, 32, 831, 832, 621, 507, 169, 508, 88, 37, 13, 833, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 827, 834, 11, 18, 19], "815": [0, 145, 2, 501, 835, 836, 6, 473, 478, 482, 503, 11, 837, 13, 32, 838, 839, 621, 507, 169, 508, 88, 37, 13, 840, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 827, 834, 841, 11, 18, 19], "820": [0, 145, 2, 501, 4, 842, 6, 473, 478, 482, 503, 11, 843, 13, 32, 844, 845, 621, 507, 169, 508, 88, 37, 13, 846, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 827, 834, 841, 847, 11, 18, 19], "825": [0, 145, 2, 501, 848, 849, 6, 473, 478, 482, 503, 11, 850, 13, 32, 851, 852, 621, 507, 169, 508, 88, 37, 13, 853, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 827, 834, 841, 847, 854, 11, 18, 19], "840": [0, 204, 2, 510, 40, 207, 6, 473, 478, 482, 503, 11, 855, 13, 32, 209, 856, 621, 507, 169, 508, 88, 37, 13, 857, 16, 475, 480, 486, 521, 623, 650, 656, 662, 668, 674, 680, 686, 693, 700, 707, 713, 720, 726, 733, 740, 746, 753, 760, 767, 774, 781, 788, 792, 799, 806, 813, 820, 827, 834, 841, 847, 854, 858, 11, 13, 215, 18, 19] },
    "Trace · same name|30": { "0": [0, 145, 2, 146, 147, 5, 6, 148, 8, 9, 10, 11, 859, 13, 14, 13, 15, 16, 150, 11, 18, 19], "6": [0, 145, 2, 151, 152, 22, 6, 148, 153, 9, 10, 11, 860, 13, 25, 13, 26, 16, 150, 861, 11, 18, 19], "116": [0, 145, 2, 151, 156, 29, 6, 148, 153, 157, 10, 11, 862, 13, 32, 159, 160, 161, 162, 37, 13, 38, 16, 150, 861, 863, 11, 18, 19], "120": [0, 145, 2, 151, 164, 41, 6, 148, 153, 157, 10, 11, 864, 13, 32, 166, 167, 168, 169, 170, 48, 37, 13, 49, 16, 150, 861, 863, 865, 11, 18, 19], "170": [0, 145, 2, 151, 172, 173, 6, 148, 153, 157, 10, 11, 866, 13, 32, 166, 175, 168, 169, 176, 48, 37, 13, 89, 16, 150, 861, 863, 865, 867, 11, 18, 19], "300": [0, 145, 2, 178, 179, 80, 6, 148, 153, 157, 180, 11, 868, 13, 32, 182, 869, 184, 185, 169, 186, 88, 37, 13, 187, 16, 150, 861, 863, 865, 867, 870, 11, 18, 19], "360": [0, 145, 2, 178, 189, 190, 6, 148, 153, 157, 180, 11, 871, 13, 32, 182, 869, 184, 185, 169, 186, 88, 37, 13, 192, 16, 150, 861, 863, 865, 867, 870, 872, 11, 18, 19], "420": [0, 145, 2, 178, 194, 195, 6, 148, 153, 157, 180, 11, 873, 13, 197, 182, 869, 184, 185, 169, 186, 88, 37, 198, 199, 200, 201, 37, 13, 202, 16, 150, 861, 863, 865, 867, 870, 872, 874, 11, 18, 19], "660": [0, 204, 2, 205, 206, 207, 6, 148, 153, 157, 180, 11, 875, 13, 197, 209, 876, 184, 185, 169, 186, 88, 37, 211, 212, 200, 201, 37, 13, 213, 16, 150, 861, 863, 865, 867, 870, 872, 874, 877, 11, 13, 215, 18, 19] },
    "Trace · previous claimant|30": { "0": [0, 145, 2, 146, 147, 5, 6, 148, 8, 9, 10, 11, 878, 13, 14, 13, 15, 16, 150, 11, 18, 19], "6": [0, 145, 2, 151, 152, 22, 6, 148, 153, 9, 10, 11, 879, 13, 25, 13, 26, 16, 150, 880, 11, 18, 19], "116": [0, 145, 2, 151, 156, 29, 6, 148, 153, 157, 10, 11, 881, 13, 32, 159, 160, 161, 162, 37, 13, 38, 16, 150, 880, 882, 11, 18, 19], "120": [0, 145, 2, 151, 164, 41, 6, 148, 153, 157, 10, 11, 883, 13, 32, 166, 167, 168, 169, 170, 48, 37, 13, 49, 16, 150, 880, 882, 884, 11, 18, 19], "170": [0, 145, 2, 151, 172, 173, 6, 148, 153, 157, 10, 11, 885, 13, 32, 166, 175, 168, 169, 176, 48, 37, 13, 89, 16, 150, 880, 882, 884, 886, 11, 18, 19], "300": [0, 145, 2, 178, 179, 80, 6, 148, 153, 157, 180, 11, 887, 13, 32, 182, 183, 184, 185, 169, 186, 88, 37, 13, 187, 16, 150, 880, 882, 884, 886, 888, 11, 18, 19], "360": [0, 145, 2, 178, 189, 190, 6, 148, 153, 157, 180, 11, 889, 13, 32, 182, 183, 184, 185, 169, 186, 88, 37, 13, 192, 16, 150, 880, 882, 884, 886, 888, 890, 11, 18, 19], "420": [0, 145, 2, 178, 194, 195, 6, 148, 153, 157, 180, 11, 891, 13, 197, 182, 183, 184, 185, 169, 186, 88, 37, 198, 199, 200, 201, 37, 13, 202, 16, 150, 880, 882, 884, 886, 888, 890, 892, 11, 18, 19], "660": [0, 204, 2, 205, 206, 207, 6, 148, 153, 157, 180, 11, 893, 13, 197, 209, 210, 184, 185, 169, 186, 88, 37, 211, 212, 200, 201, 37, 13, 213, 16, 150, 880, 882, 884, 886, 888, 890, 892, 894, 11, 13, 215, 18, 19] },
    "Trace · missing phase boundary|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 476, 378, 487, 6, 473, 478, 482, 10, 11, 488, 13, 32, 489, 490, 491, 169, 492, 48, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 514, 895, 896, 169, 897, 88, 37, 13, 89, 16, 475, 480, 486, 493, 623, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 518, 895, 896, 169, 897, 88, 37, 13, 187, 16, 475, 480, 486, 493, 623, 534, 11, 13, 215, 18, 19] },
    "Trace · queue entered twice|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 476, 378, 487, 6, 473, 478, 482, 10, 11, 488, 13, 32, 489, 490, 491, 169, 492, 48, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "350": [0, 145, 2, 476, 898, 41, 6, 473, 478, 482, 10, 11, 899, 13, 32, 166, 900, 901, 169, 902, 903, 48, 37, 13, 89, 16, 475, 480, 486, 493, 904, 11, 18, 19], "410": [0, 145, 2, 476, 905, 906, 6, 473, 478, 482, 10, 11, 907, 13, 32, 908, 909, 901, 169, 902, 910, 911, 48, 37, 13, 187, 16, 475, 480, 486, 493, 904, 912, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 496, 901, 169, 902, 910, 913, 499, 48, 37, 13, 192, 16, 475, 480, 486, 493, 904, 912, 914, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 915, 916, 917, 169, 902, 910, 913, 508, 88, 37, 13, 202, 16, 475, 480, 486, 493, 904, 912, 914, 918, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 919, 916, 917, 169, 902, 910, 913, 508, 88, 37, 13, 213, 16, 475, 480, 486, 493, 904, 912, 914, 918, 920, 11, 13, 215, 18, 19] },
    "Trace · cancelled while blocked|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 476, 378, 487, 6, 473, 478, 482, 10, 11, 488, 13, 32, 489, 490, 491, 169, 492, 48, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "350": [0, 145, 2, 476, 898, 41, 6, 473, 478, 482, 10, 11, 899, 13, 32, 166, 900, 901, 169, 902, 903, 48, 37, 13, 89, 16, 475, 480, 486, 493, 904, 11, 18, 19], "410": [0, 145, 2, 476, 905, 906, 6, 473, 478, 482, 10, 11, 907, 13, 32, 908, 909, 901, 169, 902, 910, 911, 48, 37, 13, 187, 16, 475, 480, 486, 493, 904, 912, 11, 18, 19], "557": [0, 204, 2, 545, 921, 922, 6, 473, 478, 482, 10, 11, 923, 13, 32, 924, 925, 926, 901, 169, 902, 910, 913, 467, 37, 13, 192, 16, 475, 480, 486, 493, 904, 912, 927, 11, 13, 144, 18, 19] },
    "Trace · unobserved middle|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 476, 378, 487, 6, 473, 478, 482, 10, 11, 488, 13, 32, 489, 490, 491, 169, 492, 48, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "340": [0, 145, 2, 928, 550, 929, 6, 473, 478, 482, 10, 11, 930, 13, 32, 931, 932, 933, 491, 169, 897, 88, 37, 13, 89, 16, 475, 480, 486, 493, 934, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 935, 936, 497, 169, 897, 499, 48, 37, 13, 187, 16, 475, 480, 486, 493, 934, 937, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 514, 933, 507, 169, 897, 508, 88, 37, 13, 192, 16, 475, 480, 486, 493, 934, 937, 938, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 518, 933, 507, 169, 897, 508, 88, 37, 13, 202, 16, 475, 480, 486, 493, 934, 937, 938, 939, 11, 13, 215, 18, 19] },
    "Trace · job ended before start|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 520, 497, 169, 499, 48, 37, 13, 49, 16, 475, 480, 486, 521, 11, 18, 19], "755": [0, 204, 2, 545, 754, 922, 6, 473, 478, 482, 10, 11, 756, 13, 32, 940, 941, 942, 497, 169, 943, 467, 37, 13, 89, 16, 475, 480, 486, 521, 944, 11, 13, 144, 18, 19] },
    "Trace · no open waits|30": { "200": [0, 145, 2, 945, 235, 5, 6, 473, 8, 9, 10, 11, 536, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 946, 477, 22, 6, 473, 478, 9, 10, 11, 538, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 946, 481, 29, 6, 473, 478, 482, 10, 11, 947, 13, 197, 159, 484, 161, 485, 37, 948, 484, 949, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 946, 378, 487, 6, 473, 478, 482, 10, 11, 950, 13, 951, 489, 490, 491, 169, 492, 48, 37, 948, 484, 949, 485, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "545": [0, 145, 2, 946, 494, 952, 6, 473, 478, 482, 10, 11, 953, 13, 954, 166, 496, 901, 169, 902, 910, 913, 499, 48, 37, 955, 956, 497, 957, 499, 48, 37, 13, 89, 16, 475, 480, 486, 493, 500, 11, 18, 19], "665": [0, 145, 2, 958, 502, 195, 6, 473, 478, 482, 503, 11, 959, 13, 197, 182, 915, 916, 917, 169, 902, 910, 913, 508, 88, 37, 960, 961, 962, 507, 957, 508, 88, 37, 13, 187, 16, 475, 480, 486, 493, 500, 509, 11, 18, 19], "780": [0, 204, 2, 963, 139, 207, 6, 473, 478, 482, 503, 11, 964, 13, 197, 209, 919, 916, 917, 169, 902, 910, 913, 508, 88, 37, 965, 966, 962, 507, 957, 508, 88, 37, 13, 192, 16, 475, 480, 486, 493, 500, 509, 513, 11, 13, 215, 18, 19] },
    "Trace · start without queue|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 514, 515, 516, 37, 13, 49, 16, 475, 480, 486, 517, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 518, 515, 516, 37, 13, 89, 16, 475, 480, 486, 517, 519, 11, 13, 215, 18, 19] },
    "Trace · blocked after queue|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "270": [0, 145, 2, 476, 274, 41, 6, 473, 478, 482, 10, 11, 967, 13, 32, 166, 968, 969, 169, 280, 48, 37, 13, 49, 16, 475, 480, 486, 970, 11, 18, 19], "369": [0, 145, 2, 476, 971, 906, 6, 473, 478, 482, 10, 11, 972, 13, 32, 908, 973, 969, 169, 974, 975, 48, 37, 13, 89, 16, 475, 480, 486, 970, 976, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 514, 977, 978, 169, 974, 979, 88, 37, 13, 187, 16, 475, 480, 486, 970, 976, 509, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 518, 977, 978, 169, 974, 979, 88, 37, 13, 192, 16, 475, 480, 486, 970, 976, 509, 513, 11, 13, 215, 18, 19] },
    "Trace · replaced phase reason|30": { "200": [0, 145, 2, 472, 235, 5, 6, 473, 8, 9, 10, 11, 474, 13, 14, 13, 15, 16, 475, 11, 18, 19], "206": [0, 145, 2, 476, 477, 22, 6, 473, 478, 9, 10, 11, 479, 13, 25, 13, 26, 16, 475, 480, 11, 18, 19], "244": [0, 145, 2, 476, 481, 29, 6, 473, 478, 482, 10, 11, 483, 13, 32, 159, 484, 161, 485, 37, 13, 38, 16, 475, 480, 486, 11, 18, 19], "260": [0, 145, 2, 476, 378, 487, 6, 473, 478, 482, 10, 11, 488, 13, 32, 489, 490, 491, 169, 492, 48, 37, 13, 49, 16, 475, 480, 486, 493, 11, 18, 19], "545": [0, 145, 2, 476, 494, 41, 6, 473, 478, 482, 10, 11, 495, 13, 32, 166, 496, 497, 169, 498, 499, 48, 37, 13, 89, 16, 475, 480, 486, 493, 500, 11, 18, 19], "579": [0, 145, 2, 476, 980, 981, 6, 473, 478, 482, 10, 11, 982, 13, 32, 983, 984, 497, 169, 498, 985, 48, 37, 13, 187, 16, 475, 480, 486, 493, 500, 986, 11, 18, 19], "665": [0, 145, 2, 501, 502, 80, 6, 473, 478, 482, 503, 11, 504, 13, 32, 182, 505, 506, 507, 169, 498, 987, 88, 37, 13, 192, 16, 475, 480, 486, 493, 500, 986, 938, 11, 18, 19], "780": [0, 204, 2, 510, 139, 207, 6, 473, 478, 482, 503, 11, 511, 13, 32, 209, 512, 506, 507, 169, 498, 987, 88, 37, 13, 202, 16, 475, 480, 486, 493, 500, 986, 938, 939, 11, 13, 215, 18, 19] }
  };

  // shared/mission/seriesSettings.ts
  function metricKeys(metric) {
    return metric === "Active" ? ["active"] : metric === "Waiting" ? ["waiting"] : metric === "Reverse" ? ["waiting", "active"] : metric === "Both" ? ["active", "waiting"] : [];
  }

  // shared/mission/countExamples.ts
  function measuredCounts(scene2) {
    const records = [];
    const s = scene2.replace("Counts · ", "");
    const studio = "MC-07", air = "MC-12";
    let expected = [studio, air];
    let sequence = 100;
    function point2(source, at, active, waiting) {
      for (const metric of ["active", "waiting"]) {
        const value = metric === "active" ? active : waiting;
        if (value !== void 0) records.push({ id: "O-" + ++sequence, at, sequence, source, metric, value });
      }
    }
    if (["partial coverage", "source detail", "unknown membership"].includes(s)) {
      if (s === "unknown membership") expected = void 0;
      point2(studio, 540, 2);
      point2(air, 885, 0);
    } else if (["all reports", "measured zeros", "different reporters", "independent freshness"].includes(s)) {
      for (const [t, a, w] of [[120, 1, 2], [210, 2, 1], [300, 1, 0], [405, 1, 2], [480, 2, 1], [570, 1, 2], [660, 2, 0], [750, 1, 1], [840, 2, 1]]) {
        if (t <= 660 || !["different reporters", "independent freshness"].includes(s)) point2(studio, t, a, w);
        else if (s === "independent freshness") point2(studio, t, a);
        else point2(studio, t, void 0, w);
        if (t <= 660 || s !== "different reporters") point2(air, t + 15, 1, w ? 0 : 1);
        else point2(air, t + 15, 1);
      }
      if (s === "measured zeros") {
        point2(studio, 885, 0, 0);
        point2(air, 890, 0, 0);
      } else if (s === "different reporters") {
        point2(studio, 890, void 0, 1);
        point2(air, 890, 0);
      }
    } else if (s === "no reports") {
    } else {
      expected = [studio];
      switch (s) {
        case "short burst":
          point2(studio, 845, 4, 2);
          point2(studio, 858, 9, 1);
          point2(studio, 873, 2, 4);
          point2(studio, 896, 5, 0);
          break;
        case "old bucket":
          point2(studio, 790, 2, 1);
          point2(studio, 830, 3, 2);
          break;
        case "two minutes":
          point2(studio, 780, 2, 0);
          break;
        case "just expired":
          point2(studio, 779, 2, 0);
          break;
        case "late arrival":
          point2(studio, 675, 3, 2);
          point2(studio, 880, 0, 1);
          point2(studio, 795, 4, 3);
          break;
        case "same-time delivery":
          point2(studio, 825, 2, 2);
          point2(studio, 875, 3, 1);
          point2(studio, 875, 1, 0);
          break;
        case "repeated report":
          point2(studio, 870, 2, 1);
          records.push({ ...records[0] });
          break;
        case "missing waiting":
          point2(studio, 760, 1);
          point2(studio, 840, 0);
          break;
        case "waiting only":
          point2(studio, 720, void 0, 2);
          point2(studio, 835, void 0, 4);
          break;
        case "lost coverage":
          point2(studio, 0, 2, 1);
          point2(studio, 120, 1, 2);
          point2(studio, 570, 2, 3);
          point2(studio, 680, 1, 2);
          point2(studio, 780, 1, 1);
          point2(studio, 900, 0, 0);
          break;
        case "earlier baseline":
          point2(studio, 410, 9, 9);
          point2(studio, 560, 2, 0);
          point2(studio, 670, 3, 1);
          point2(studio, 760, 2, 1);
          point2(studio, 860, 1, 0);
          break;
        case "expired baseline":
          point2(studio, 300, 4, 0);
          point2(studio, 390, 3, 1);
          break;
        case "inclusive start":
          point2(studio, 480, 2, 1);
          point2(studio, 600, 1, 2);
          point2(studio, 720, 3, 0);
          point2(studio, 830, 1, 0);
          point2(studio, 900, 0, 0);
          break;
        case "single report":
          point2(studio, 900, 1, 1);
          break;
        case "before first report":
          point2(studio, 845, 3, 2);
          point2(studio, 875, 0, 1);
          break;
        case "large values":
          point2(studio, 600, 147, 12);
          point2(studio, 680, 158, 59);
          point2(studio, 760, 124, 34);
          point2(studio, 845, 130, 20);
          break;
        case "reported recovery":
          point2(studio, 280, 2, 1);
          point2(studio, 855, 0, 0);
          break;
        case "change at edge":
          point2(studio, 0, 2, 1);
          point2(studio, 900, 1, 0);
          break;
        case "unchanged values":
          for (let i = 0; i <= 900; i += 90) point2(studio, i, 1, 1);
          break;
        default:
          for (const [t, a, w] of [[0, 1, 0], [105, 2, 3], [210, 1, 1], [310, 2, 2], [400, 3, 2], [510, 2, 0], [605, 4, 1], [720, 2, 3], [810, 1, 4], [895, 2, 1]]) point2(studio, t, a, w);
      }
    }
    return { expected, records };
  }

  // shared/mission/collectCounts.ts
  function countInput(scene2, runs, fleet, scope, until, duration, source, quality, archived, table, metric = "Both", format = "Default") {
    const caseName = fixture(seriesMode(scene2));
    const replay = archived && sampleMode(scene2) && (!scope || scope === "MC-18") && (!source.startsWith("Run #") || source.startsWith("Run #30 "));
    const numeric = replay || (caseName || numericScene(scene2)) && !source.startsWith("Run #") || scene2 === "Stale";
    const names = Object.fromEntries(fleet.map((m) => [m.id, m.name]));
    const records = [];
    let expected;
    if (numeric) {
      const sample = replay ? { expected: ["MC-18"], records: [
        { id: "S-1", source: "MC-18", at: 120, sequence: 1, metric: "active", value: 0 },
        { id: "S-2", source: "MC-18", at: 120, sequence: 2, metric: "waiting", value: 1 },
        { id: "S-3", source: "MC-18", at: 360, sequence: 3, metric: "active", value: 1 },
        { id: "S-4", source: "MC-18", at: 360, sequence: 4, metric: "waiting", value: 0 }
      ] } : scene2 === "Stale" ? { expected: ["MC-18"], records: [
        { id: "R-1", source: "MC-18", at: 180, sequence: 12, metric: "active", value: 1 },
        { id: "R-2", source: "MC-18", at: 180, sequence: 13, metric: "waiting", value: 1 }
      ] } : measuredCounts(caseName ? "Counts · " + caseName : scene2);
      expected = scope ? [scope] : sample.expected;
      for (const r of sample.records) if (r.at <= until && (!scope || r.source === scope)) records.push(r);
    } else if (quality !== "Missing") {
      let sequence = 0;
      for (const run2 of runs) {
        for (const job of jobEvidence(run2, until)) {
          for (const event of job.reports) {
            const state2 = kind(event);
            if (!["Running", "Queued", "Blocked", "Accepted", "Succeeded", "Failed", "Cancelled", "Canceled", "Completed"].includes(state2)) continue;
            const reason = ["Queued", "Blocked"].includes(state2) ? why(event) : "";
            records.push({
              id: "E-" + ++sequence,
              at: event.at,
              source: run2.source,
              job: job.id,
              state: state2,
              work: run2.id,
              sequence,
              reason: reason && reason.length <= 100 ? reason : void 0
            });
          }
        }
      }
    }
    return {
      mode: numeric ? "reports" : "jobs",
      records,
      expected,
      until,
      duration,
      source,
      quality,
      table,
      format,
      names,
      archived,
      ...scope ? { scope } : {},
      metrics: metricKeys(metric),
      evidence: ["Counts · source detail", "Counts · job detail"].includes(scene2),
      selected: ["Counts · selected table row", "Counts · held reading"].includes(scene2) ? 605 : void 0
    };
  }

  // interval-sample.html
  var interval_sample_default = '<div class="dialog console__dialog"><section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Review interval</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><form id="review-interval" novalidate="" class="archive-interval" data-interval-form="true" data-settings="{&quot;scene&quot;:&quot;&quot;,&quot;loaded&quot;:{&quot;machine&quot;:&quot;&quot;,&quot;run&quot;:30,&quot;start&quot;:0,&quot;end&quot;:660},&quot;now&quot;:900,&quot;sources&quot;:[{&quot;id&quot;:&quot;MC-07&quot;,&quot;name&quot;:&quot;Studio&quot;,&quot;health&quot;:&quot;Online&quot;},{&quot;id&quot;:&quot;MC-12&quot;,&quot;name&quot;:&quot;Air&quot;,&quot;health&quot;:&quot;Online&quot;},{&quot;id&quot;:&quot;MC-18&quot;,&quot;name&quot;:&quot;Mini&quot;,&quot;health&quot;:&quot;Offline&quot;},{&quot;id&quot;:&quot;MC-24&quot;,&quot;name&quot;:&quot;Pro&quot;,&quot;health&quot;:&quot;Unreachable&quot;}],&quot;items&quot;:[{&quot;id&quot;:34,&quot;name&quot;:&quot;Verify checkout flow&quot;,&quot;source&quot;:&quot;MC-07&quot;,&quot;start&quot;:820,&quot;end&quot;:840,&quot;complete&quot;:false},{&quot;id&quot;:33,&quot;name&quot;:&quot;Audit keyboard navigation&quot;,&quot;source&quot;:&quot;MC-12&quot;,&quot;start&quot;:615,&quot;end&quot;:720,&quot;complete&quot;:false},{&quot;id&quot;:32,&quot;name&quot;:&quot;Build release package&quot;,&quot;source&quot;:&quot;MC-07&quot;,&quot;start&quot;:550,&quot;end&quot;:625,&quot;complete&quot;:false},{&quot;id&quot;:31,&quot;name&quot;:&quot;Check deployment target&quot;,&quot;source&quot;:&quot;MC-24&quot;,&quot;start&quot;:730,&quot;end&quot;:780,&quot;complete&quot;:true},{&quot;id&quot;:30,&quot;name&quot;:&quot;Generate release notes&quot;,&quot;source&quot;:&quot;MC-18&quot;,&quot;start&quot;:0,&quot;end&quot;:660,&quot;complete&quot;:true},{&quot;id&quot;:29,&quot;name&quot;:&quot;Check asset sizes&quot;,&quot;source&quot;:&quot;MC-07&quot;,&quot;start&quot;:180,&quot;end&quot;:300,&quot;complete&quot;:true},{&quot;id&quot;:28,&quot;name&quot;:&quot;Test navigation&quot;,&quot;source&quot;:&quot;MC-12&quot;,&quot;start&quot;:240,&quot;end&quot;:540,&quot;complete&quot;:true},{&quot;id&quot;:27,&quot;name&quot;:&quot;Build web preview&quot;,&quot;source&quot;:&quot;MC-07&quot;,&quot;start&quot;:15,&quot;end&quot;:480,&quot;complete&quot;:true},{&quot;id&quot;:26,&quot;name&quot;:&quot;Lint templates&quot;,&quot;source&quot;:&quot;MC-12&quot;,&quot;start&quot;:60,&quot;end&quot;:260,&quot;complete&quot;:true},{&quot;id&quot;:23,&quot;name&quot;:&quot;Prepare weekly digest&quot;,&quot;source&quot;:&quot;MC-18&quot;,&quot;start&quot;:820,&quot;end&quot;:820,&quot;complete&quot;:false}]}" data-reads="0" aria-busy="false"><div class="archive-interval__loaded"><span>Loaded in Review</span><span class="mono" data-loaded-summary="true">#30 · 2026-12-22 10:00:00 – 10:11:00 UTC</span><button class="btn btn--sm btn--ghost" data-restore-interval="true" type="button" disabled="">Restore loaded interval</button></div><div class="archive-interval__errors" tabindex="-1" role="alert" data-interval-errors="true" hidden=""></div><div class="archive-interval__errors" data-read-failure="true" role="alert" tabindex="-1" hidden=""></div><div class="archive-interval__progress" data-interval-busy="true" role="status" tabindex="-1" hidden="">Reading the archive… Your previous view is still loaded.</div><fieldset><legend class="visually-hidden">Archive selection</legend><div class="archive-interval__fields"><label class="field" for="archive-machine">Machine</label><select class="select" id="archive-machine" data-archive-machine="true" aria-describedby="archive-machine-feedback archive-scope-message error-machine"><option value="">All machines</option><option value="MC-07">Studio · MC-07</option><option value="MC-12">Air · MC-12</option><option value="MC-18">Mini · MC-18</option><option value="MC-24">Pro · MC-24</option></select><p id="archive-machine-feedback" class="archive-interval__hint" data-machine-feedback="true">Mini · MC-18 · Offline now · Archive only</p><label class="field" for="archive-run">Run</label><select class="select" id="archive-run" data-archive-run="true" aria-describedby="archive-run-feedback archive-scope-message error-machine"><option value="0">All runs</option><option value="34">#34 · Verify checkout flow · MC-07</option><option value="33">#33 · Audit keyboard navigation · MC-12</option><option value="32">#32 · Build release package · MC-07</option><option value="31">#31 · Check deployment target · MC-24</option><option value="30">#30 · Generate release notes · MC-18</option><option value="29">#29 · Check asset sizes · MC-07</option><option value="28">#28 · Test navigation · MC-12</option><option value="27">#27 · Build web preview · MC-07</option><option value="26">#26 · Lint templates · MC-12</option><option value="23">#23 · Prepare weekly digest · MC-18</option></select><p class="archive-interval__hint" id="archive-run-feedback" data-run-feedback="true">Completed · 2026-12-22 10:11:00 UTC</p><p data-scope-change="true" id="archive-scope-message" role="status"></p><p class="archive-interval__problem" data-problem="machine" id="error-machine" hidden=""></p></div><div class="archive-interval__shortcuts" role="group" aria-label="Set both endpoints"><button class="btn btn--sm" type="button" data-span="run">Use run times</button><button class="btn btn--sm" type="button" data-span="300">Last 5 minutes</button><button class="btn btn--sm" type="button" data-span="900">Last 15 minutes</button></div><div class="archive-interval__dates"><div><label class="field" for="archive-start">Start (UTC)</label><input type="text" class="input input--mono" id="archive-start" placeholder="YYYY-MM-DD HH:MM:SS" aria-describedby="interval-format error-start" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="archive-interval__problem" data-problem="start" id="error-start" hidden=""></p></div><div><label class="field" for="archive-end">End (UTC)</label><input type="text" class="input input--mono" id="archive-end" placeholder="YYYY-MM-DD HH:MM:SS" aria-describedby="interval-format error-end" autocomplete="off" autocapitalize="off" spellcheck="false"><p class="archive-interval__problem" data-problem="end" id="error-end" hidden=""></p></div></div><div class="archive-interval__bounds"><span class="archive-interval__hint" id="interval-format">YYYY-MM-DD HH:MM:SS · UTC</span><button type="button" class="btn btn--sm btn--ghost" data-use-now="true">End now</button></div><div class="archive-interval__preview" role="status"><strong data-duration="true">Run #30 · 11m</strong><span data-interval-coverage="true">Includes both endpoints. Review opens paused at the end.</span></div><p class="archive-interval__hint">Current time · <span class="mono" data-interval-now="true">2026-12-22 10:15:00 UTC</span></p></fieldset></form></div><div class="dialog__footer"><button class="btn btn--ghost" data-interval-cancel="true">Cancel</button><button class="btn btn--primary" data-read-interval="true" type="submit" form="review-interval">Load interval</button></div></section></div>';

  // archive-parts.ts
  var parts = {
    "machine": '<button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Mini</span> <span class="text-caption mono">MC-18</span><span class="console__block text-caption">Recorded jobs · 2</span><span class="console__block text-caption">1 outstanding claim</span></span><span><span class="cluster cluster--sm"><span data-feed-health="true">Recorded</span></span><span class="console__block mono text-muted" data-feed-age="10:04:22 UTC"><span class="status-dot status-dot--offline"></span> Now offline</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button>',
    "event": '<button class="console__row event-log__row" data-observed="420" data-related="30" data-reporter="MC-18" data-event-sequence="30" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Verification job created" data-command="Running" data-event-title="T-7830B · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="0"><span class="event-log__time mono"><time datetime="2026-12-22T10:07:00Z">10:07:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830B · Accepted</span><span class="console__block text-caption">Verification job created</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button>',
    "run": '<button class="console__row" data-run-row="30" data-reporter="MC-18" aria-pressed="true"><span class="panel__meta panel__meta--mono">#30</span><span class="console__grow"><span class="job-list__title">Generate release notes</span><span class="console__block text-caption">T-7830B · Accepted · <span class="mono">Mini</span></span></span><span class="status-label status-label--running">Running</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button>',
    "chip": '<button class="btn btn--sm" aria-label="Clear run filter #30">#30<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button>',
    "alert": '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>'
  };

  // archive-browser.ts
  if (window !== window.top && new URLSearchParams(location.search).get("preview") === "1") document.body.inert = true;
  var shell = document.querySelector(".console__shell");
  var get = (s) => shell.querySelector(s);
  var tags = (s) => Array.from(shell.querySelectorAll(s));
  var strip = get(".console__play");
  var state = document.querySelector('[name="mock:state"]').content;
  var screen = document.querySelector('[name="mock:screen"]').content;
  var scene = document.querySelector("[data-states]")?.selectedOptions[0]?.textContent || "";
  var fixture2 = (data) => {
    const t = document.createElement("template");
    t.innerHTML = data;
    return t.content.firstElementChild;
  };
  var opener = get("[data-interval-opener]") || Array.from(strip?.querySelectorAll("button") || []).find((n) => n.textContent.trim() === "Interval");
  var cursor = get("[aria-label=Playhead]");
  var initial2 = document.querySelector("[data-interval-form]");
  var sources = initial2 && JSON.parse(initial2.dataset.settings).sources || traceRecords[scene]?.fleet || nodes;
  var scenario = traceRecords[scene]?.record;
  var all = deliveries(eventExamples(scene, scenario ? examples.map((r) => r.id === scenario.id ? scenario : r) : examples)).map(({ shared, detail, request, ...data }) => data);
  var byID = (id) => all.find((r) => r.id === id);
  var who = (id) => sources.find((m) => m.id === id)?.name || id;
  var loaded = strip?.dataset.reviewSettings ? JSON.parse(strip.dataset.reviewSettings) : {
    start: Number(cursor?.min || 0),
    end: Number(cursor?.max || 660),
    machine: get('[aria-label="Machine filter"]')?.value || "",
    run: Number(get("[data-event-log]")?.dataset.eventRun || 0)
  };
  var point = Number(cursor?.value);
  var range = Number(get('[aria-label="Trailing range"]')?.value || 900);
  var activeLog;
  var focused = loaded.choice || 0;
  var player;
  function refreshControls() {
    const events = all.filter((r) => loaded.run ? r.id === loaded.run : !loaded.machine || r.source === loaded.machine).flatMap((r) => r.history.map((e) => ({ at: e.at, seq: e.delivery || 0, fault: !!e.fault }))).sort((a, b) => a.at - b.at || a.seq - b.seq);
    loaded = { ...loaded, point, events, choice: focused };
    player?.sync(loaded);
  }
  function selectReport(id, time, seq) {
    const different = id !== loaded.run;
    loaded = { ...loaded, run: id, playing: false };
    focused = seq;
    refreshControls();
    if (different) {
      draw();
      get('[data-event-sequence="' + seq + '"]')?.focus({ preventScroll: true });
    }
  }
  var title = (name) => tags("main .panel__title").find((el) => el.textContent.trim() === name)?.closest("section");
  function showEvents(events) {
    const old = get("[data-event-log]");
    if (!old) return;
    const log = old.cloneNode(true);
    log.querySelector("[data-event-list]").replaceChildren();
    Object.assign(log.dataset, { eventFrom: Math.max(loaded.continuous ? Math.min(0, loaded.start) : loaded.start, point - range), eventUntil: point, eventChoice: focused, eventSource: loaded.machine, eventRun: loaded.run });
    delete log.dataset.eventReason;
    for (const e of events) {
      const row = fixture2(parts.event);
      const r = e.run, id = r.source;
      const title2 = (roleOf(e) === "Job" && (e.job || r.ref) || roleOf(e)) + " · " + kind(e);
      const details = why(e) || (["Blocked", "Queued"].includes(kind(e)) ? "Reason not reported" : "No further detail reported");
      Object.assign(row.dataset, {
        observed: e.at,
        related: r.id,
        reporter: id,
        eventSequence: e.delivery,
        machine: who(id) + " · " + id,
        fault: !!e.fault,
        explanation: details,
        command: commandState(r, e.at),
        eventTitle: title2,
        receipt: stamp(e.at).slice(0, 10) + " · " + (e.received === void 0 ? "Receipt time unavailable" : clock(e.received) + " UTC · Received" + (e.at === e.received ? " at observation" : " " + (e.received - e.at) + "s later"))
      });
      row.querySelector("time").textContent = clock(e.at);
      row.querySelector("time").dateTime = stamp(e.at) + "Z";
      const label = row.querySelector(".event-log__label");
      label.textContent = title2;
      if (e.fault) {
        label.classList.add("console__error");
        label.prepend(fixture2(parts.alert));
      }
      row.querySelector(".text-caption").textContent = details;
      row.querySelector(".text-caption.mono").textContent = "#" + r.id + " · " + who(id) + " · " + id;
      log.querySelector("[data-event-list]").append(row);
    }
    activeLog?.();
    old.replaceWith(log);
    activeLog = bindEventLog(log, {
      choose: selectReport,
      filter() {
      },
      timeline() {
        showHistory(Number(log.querySelector("[data-event-sequence][aria-pressed=true]")?.dataset.related || loaded.run), true);
      }
    });
  }
  function showRuns(records) {
    const runs = title("Runs");
    if (!runs) return;
    runs.querySelectorAll("[data-run-row]").forEach((n) => n.remove());
    const head = runs.querySelector(".console__head"), empty = runs.querySelector("[data-no-runs]");
    head.querySelectorAll("button, .badge").forEach((n) => n.remove());
    const item = byID(loaded.run);
    if (item && records.length) {
      const open = document.createElement("button");
      open.className = "btn btn--sm";
      open.textContent = "Open timeline";
      open.dataset.archiveOpen = String(item.id);
      head.append(open);
    } else {
      const count = document.createElement("span");
      count.className = "badge badge--count";
      count.dataset.runCount = "";
      count.textContent = String(records.length);
      head.append(count);
    }
    empty.hidden = !!records.length;
    for (const r of records) {
      const row = fixture2(parts.run);
      row.dataset.runRow = String(r.id);
      row.dataset.reporter = r.source;
      row.setAttribute("aria-pressed", String(loaded.run === r.id));
      row.querySelector(".panel__meta").textContent = "#" + r.id;
      row.querySelector(".job-list__title").textContent = r.name;
      const secondary = row.querySelector(".text-caption"), name = row.querySelector(".mono");
      name.textContent = who(r.source);
      secondary.replaceChildren(eventSubtitle(r, point), name);
      const text = commandState(r, point), label = row.querySelector(".status-label");
      label.textContent = text;
      label.className = "status-label status-label--" + tone(text);
      runs.insertBefore(row, empty);
    }
  }
  function machines(records) {
    const panel = title("Machines") || title("Machines now");
    if (!panel) return;
    panel.querySelectorAll(":scope > .console__row, :scope > .empty").forEach((n) => n.remove());
    const id = byID(loaded.run)?.source || loaded.machine;
    for (const m of sources.filter((m2) => !id || m2.id === id)) {
      const row = fixture2(parts.machine);
      const jobs = records.filter((r) => r.source === m.id);
      const claims = jobs.filter((r) => ["Claimed", "Running"].includes(commandState(r, point))).length;
      row.querySelector(".mono--name").textContent = m.name;
      row.querySelector(".text-caption.mono").textContent = m.id;
      const contact = row.querySelector("[data-feed-age]");
      contact.replaceChildren(contact.querySelector(".status-dot"), " Now " + m.health.toLowerCase());
      row.querySelector(".status-dot").className = "status-dot status-dot--" + (m.health === "Online" ? "ok" : "offline");
      const lines = row.querySelectorAll(".console__block.text-caption");
      lines[0].textContent = "Recorded jobs · " + jobs.flatMap((r) => jobEvidence(r, point)).length;
      lines[1].textContent = claims + " outstanding claim" + (claims === 1 ? "" : "s");
      panel.append(row);
    }
  }
  function draw() {
    const { machine, run: run2, start, end } = loaded;
    const item = byID(run2);
    const first = loaded.continuous ? Math.max(Math.min(0, start), point - range) : start;
    const records = all.filter((r) => (run2 ? r.id === run2 : !machine || machine === r.source) && r.history[0]?.at <= point && (r.history.some((e) => e.at >= first && e.at <= point) || !["Succeeded", "Failed"].includes(status(r, point))));
    const events = records.flatMap((r) => r.history.filter((e) => e.at >= first && e.at <= point).map((e) => ({ ...e, run: r }))).sort((a, b) => b.at - a.at || a.delivery - b.delivery);
    refreshControls();
    const time = get(".console__meta .mono > span:last-child");
    if (time) time.textContent = "· " + clock(point) + " UTC";
    const filter = get('[aria-label="Machine filter"]'), select = get('[aria-label="Trailing range"]');
    filter.value = machine;
    if (!Array.from(select.options).some((o) => Number(o.value) === range)) select.add(new Option(range % 60 ? range + " s" : range / 60 + " min", String(range)));
    select.value = String(range);
    get('[aria-label^="Clear run filter"]')?.remove();
    if (run2) {
      const chip = fixture2(parts.chip);
      chip.firstChild.nodeValue = "#" + run2;
      chip.setAttribute("aria-label", "Clear run filter #" + run2);
      select.after(chip);
    }
    const source = item ? "Run #" + item.id + " · " + who(item.source) : machine ? who(machine) + " · " + machine : "All connectors";
    for (const panel of tags("[data-count-panel]")) {
      const old = JSON.parse(panel.dataset.input);
      const tile = JSON.parse(panel.closest("[data-tile]")?.dataset.tile || "{}");
      const ins = countInput(scene, records, sources, machine, point, Math.max(1, Math.min(range, point - first)), source, "", true, old.table, tile.metric, tile.format);
      panel.dataset.input = JSON.stringify(ins);
      if (old.source !== source || old.mode !== ins.mode) {
        delete panel.dataset.held;
        delete panel.dataset.started;
      } else if (old.until !== point) delete panel.dataset.held;
      panel.dispatchEvent(new CustomEvent("refresh-counts"));
    }
    showEvents(events);
    showRuns(records);
    machines(records);
  }
  function showHistory(id, locate) {
    const key = timelineIndex[scene + "|" + id] || timelineIndex["Review|" + id];
    if (!key) return;
    const stampKey = Object.keys(key).map(Number).filter((at) => at <= point).sort((a, b) => b - a)[0];
    if (stampKey === void 0) return;
    const template = document.createElement("template");
    template.innerHTML = key[stampKey].map((i) => timelineParts[i]).join("");
    const wrapper = template.content;
    const through = wrapper.querySelector(".run-inspection__saved");
    if (through) through.textContent = "Recorded through " + stamp(point).slice(0, 10) + " · " + clock(point) + " UTC";
    const run2 = byID(id);
    const jobs = jobEvidence(run2, point);
    const rows = wrapper.querySelectorAll("[data-history-row]");
    for (const row of rows) {
      const sequence = Number(row.dataset.sequence) - 1;
      const delivery = run2.history[sequence]?.delivery;
      if (delivery) row.dataset.delivery = String(delivery);
    }
    for (const article of wrapper.querySelectorAll("[data-job-ref]")) {
      const job = jobs.find((j) => j.id === article.dataset.jobRef);
      if (!job) continue;
      const facts = jobFacts(job, point, id);
      const age = article.querySelector("[data-wait-age]");
      if (age) {
        age.textContent = elapsed(facts.age);
        const phase = article.querySelector("[data-phase-age]");
        if (phase) phase.textContent = elapsed(facts.phaseAge);
        const stamp2 = article.querySelector(".wait-evidence__open .run-inspection__muted");
        if (stamp2) stamp2.textContent = stamp2.textContent.split(" · ")[0] + " · " + clock(point) + " UTC";
        const open = article.querySelector(".wait-evidence__phases li:last-child");
        if (open) {
          open.querySelector("[data-wait-span]").textContent = elapsed(facts.phaseAge);
          open.querySelector(":scope > .mono").textContent = clock(facts.latest.at) + " UTC → " + clock(point) + " UTC";
        }
      }
    }
    const source = locate ? get("[data-event-locate]") : document.activeElement;
    const current = get('[data-event-sequence][aria-pressed=true][data-related="' + id + '"]');
    document.dispatchEvent(new CustomEvent("inspect-delivery", { detail: { source, template, current, locate } }));
  }
  function openInterval(node) {
    const entry2 = !!node;
    const view = entry2 ? node.closest(".console__dialog") : fixture2(interval_sample_default);
    if (!entry2) {
      shell.after(view);
      shell.inert = true;
      node = view.querySelector("[data-interval-form]");
      const config = JSON.parse(node.dataset.settings);
      config.loaded = loaded;
      config.sources = sources;
      config.items = all.filter((r) => r.history.length).map((r) => {
        const last = r.history[r.history.length - 1];
        return { id: r.id, name: r.name, source: r.source, start: r.history[0].at, end: last.at, complete: !last.job && /^(Succeeded|Failed)/.test(last.text) };
      });
      config.scene = "";
      node.dataset.settings = JSON.stringify(config);
    }
    const cleanup = bindInterval(node, (draft) => {
      loaded = { ...loaded, ...draft, playing: false };
      point = draft.end;
      range = Math.max(60, Math.min(900, draft.end - draft.start));
      focused = 0;
      const log = get("[data-event-log]");
      if (log) log.dataset.faults = "false";
      draw();
      close();
    });
    function close() {
      cleanup();
      if (state === "closed" && screen === "interval") {
        document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen: "login/expired" } }));
        return;
      }
      view.remove();
      shell.inert = false;
      opener?.focus({ preventScroll: true });
    }
    view.addEventListener("click", (e) => {
      e.stopPropagation();
      if (e.target.closest("[data-interval-cancel],.dialog__close")) {
        e.stopPropagation();
        close();
      }
    });
    view.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
        return;
      }
      if (e.key !== "Tab") return;
      e.stopPropagation();
      const visible = Array.from(view.querySelectorAll('button:enabled,input:enabled,select:enabled,[tabindex="0"]')).filter((el) => el.getClientRects().length);
      const first = visible[0], last = visible[visible.length - 1];
      if (e.shiftKey && document.activeElement === first || !e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        (e.shiftKey ? last : first).focus();
      }
    });
    if (!entry2) view.querySelector("[data-archive-machine]").focus();
  }
  if (initial2) openInterval(initial2);
  if (strip?.hasAttribute("data-playback")) {
    player = bindPlayback(strip, loaded, (next) => {
      const moved = point !== next.point || focused !== next.choice || loaded.start !== next.start || loaded.end !== next.end;
      loaded = next;
      point = next.point;
      focused = next.choice;
      if (moved) {
        draw();
      }
    }, () => openInterval(null));
    const origin2 = new URLSearchParams(location.search);
    const back = get("[data-live-return]");
    if (origin2.get("fromLive") && state === "default") {
      const machine = origin2.get("liveMachine") || "";
      const scope = sources.some((n) => n.id === machine) ? machine : "";
      const selected = byID(Number(origin2.get("liveRun")));
      const active = selected?.history.length ? selected : scope ? null : byID(30);
      const start = active?.history[0]?.at || 0;
      const last = active?.history.at(-1)?.at || loaded.now;
      const end = last > start ? last : loaded.now;
      loaded = { ...loaded, run: active?.id || 0, machine: active?.source || scope, start, end, playing: false };
      point = end;
      range = Math.max(60, Math.min(900, end - start));
      focused = 0;
      const span = Number(origin2.get("liveRange"));
      const prior = [300, 900, 1800].includes(span) ? span : 900;
      const to = get("[data-return-target]");
      to.textContent = "Restore Home lab · " + (scope ? who(scope) + " · " + scope : "All machines") + (selected ? " · Run #" + selected.id : "") + " · " + prior / 60 + " min";
      draw();
    }
    if (back) {
      const send = (screen2) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen: screen2 } }));
      const restore = () => {
        const query = new URLSearchParams(location.search);
        const selected = query.get("fromLive");
        const original = /^trace-(26|27|28|29|30|31)$/.test(state) ? "follow-" + state.slice(6) : "";
        const target = selected && /^[a-z0-9-]+$/.test(selected) ? selected : original || (back.querySelector("[data-return-target]").textContent.includes("#34") ? "resume-scope" : "default");
        player.dispose();
        send("live/" + target);
      };
      bindLiveReturn(back, restore, (reason) => {
        player.dispose();
        shell.replaceChildren();
        send(reason === "Session expired" ? "login/expired" : "login/forbidden");
      });
    }
    const base = get("[data-event-log]");
    if (base && !activeLog) activeLog = bindEventLog(base, {
      choose: selectReport,
      filter() {
      },
      timeline() {
        player.pause();
        showHistory(Number(base.querySelector("[data-event-sequence][aria-pressed=true]")?.dataset.related || loaded.run), true);
      }
    });
    shell.addEventListener("change", (e) => {
      const field = e.target;
      if (!field.matches('[aria-label="Trailing range"],[aria-label="Machine filter"]')) return;
      e.stopImmediatePropagation();
      if (field.matches('[aria-label="Machine filter"]')) {
        loaded = { ...loaded, machine: field.value, run: 0, playing: false };
        focused = 0;
      } else {
        range = Number(field.value);
        const marker = loaded.events.find((item) => item.seq === focused);
        if (marker && marker.at < point - range) focused = 0;
      }
      draw();
    }, true);
    shell.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.matches('[aria-label^="Clear run filter"]')) {
        e.stopImmediatePropagation();
        loaded = { ...loaded, run: 0, playing: false };
        focused = 0;
        draw();
        get('[aria-label="Trailing range"]').focus({ preventScroll: true });
      }
      if (b.matches('[data-run-row],[data-event-locate],[aria-label="Edit layout"]') || b.textContent.trim() === "Open timeline") player.pause();
    }, true);
    document.addEventListener("seek-selection", () => {
      const selected = loaded.events.find((e) => e.seq === focused);
      if (!selected) return;
      point = selected.at;
      draw();
    });
  } else opener?.addEventListener("click", (e) => {
    e.stopPropagation();
    openInterval(null);
  });
  shell.addEventListener("click", (e) => {
    if (!player) return;
    const b = e.target.closest("button");
    if (!b) return;
    if (b.matches("[data-archive-open],[data-run-row]") || b.textContent.trim() === "Open timeline") {
      e.stopPropagation();
      showHistory(Number(b.dataset.archiveOpen || b.dataset.runRow || loaded.run), false);
    }
  }, true);
})();
