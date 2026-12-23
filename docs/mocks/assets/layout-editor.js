// Local example layout editor. Only placement, titles, display settings and sample filter identities are retained.
"use strict";
(() => {
  // shared/mission/gridViews.ts
  var editViews = [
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
  var gridMode = (scene) => scene.startsWith("Grid · ") ? scene.slice(7) : "";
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

  // shared/mission/tileCatalog.ts
  var types = [...originalTiles, "Telemetry chart", "Telemetry table", "Telemetry list"];
  var sizes = ["Standard", "Full width", "Tall", "Full width + tall"];
  var sizeIndex = (tile) => Number(tile.wide) + 2 * Number(tile.tall);
  var nameOf = (tile) => tile.title.trim() || tile.kind;
  var labelOf = (tile, tiles) => {
    const matches = tiles.filter((t) => nameOf(t) === nameOf(tile));
    return nameOf(tile) + (matches.length > 1 ? " · " + (matches.findIndex((t) => t.id === tile.id) + 1) + " of " + matches.length : "");
  };
  function createTile(kind, id, fields = {}) {
    const format = kind === "Telemetry chart" ? "Chart" : kind === "Telemetry table" ? "Table" : kind === "Telemetry list" ? "List" : "Default";
    return { kind, id, metric: "Both", title: kind, format, wide: false, tall: false, ...fields };
  }
  function hydrate(items) {
    return items.map((item, i) => typeof item === "string" ? createTile(item, String(i)) : { ...item });
  }
  function readLayout(board) {
    try {
      const saved = JSON.parse(localStorage.getItem("mission-demo-layout:" + board) || "null");
      if (!saved?.tiles?.length || !Array.isArray(saved.tiles)) return null;
      const seen = /* @__PURE__ */ new Set();
      const tiles = [];
      for (const value of saved.tiles) {
        if (!value || typeof value.id !== "string" || !/^[A-Za-z0-9_-]{1,72}$/.test(value.id) || seen.has(value.id) || typeof value.kind !== "string" || !value.kind.trim() || value.kind.length > 70 || typeof value.title !== "string" || !value.title.trim() || value.title.length > 42 || typeof value.wide !== "boolean" || typeof value.tall !== "boolean") return null;
        seen.add(value.id);
        const kind = /^[A-Za-z0-9 -]+$/.test(value.kind) ? value.kind : "Unavailable view";
        const known = types.includes(kind);
        tiles.push(createTile(kind, value.id, {
          title: known || kind === value.kind ? value.title : "Unavailable view",
          tall: value.tall,
          wide: value.wide,
          metric: ["Both", "Waiting", "Active", "Reverse"].includes(value.metric) ? value.metric : "Both"
        }));
      }
      return {
        tiles,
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
    const payload = { revision, tiles, scope, range, table, faults, selected };
    localStorage.setItem("mission-demo-layout:" + board, JSON.stringify(payload));
  }

  // shared/mission/previewGrid.ts
  function previewGrid(name, initial) {
    const grid = hydrate(initial);
    let id = grid[0].id;
    const current = grid[0];
    const chart = createTile("Telemetry chart", "chart-1");
    switch (name) {
      case "empty layout":
        return { grid: [], id: "" };
      case "missing title":
        current.title = "";
        break;
      case "first chart":
        grid.push(chart);
        id = chart.id;
        break;
      case "two of one type":
        grid.push(chart, { ...chart, id: "chart-2" });
        id = "chart-2";
        break;
      case "valid drop":
      case "keyboard reorder":
      case "new reading order":
        grid.unshift(grid.pop());
        id = "3";
        break;
      case "defaults restored":
        return { grid: hydrate(originalTiles), id: "0" };
      case "removed events":
        grid.pop();
        id = "2";
        break;
      case "full width and tall":
        current.wide = true;
        current.tall = true;
        break;
      case "tall comparison":
        current.tall = true;
        break;
      case "full width":
      case "adapted preview":
      case "save interrupted":
      case "storage unavailable":
      case "newer saved layout":
      case "Review save interrupted":
      case "revision comparison":
      case "saving changes":
        current.wide = true;
        break;
      case "missing plugin":
        id = "retained";
        break;
      case "long tile name":
        current.title = "Active and waiting jobs for release checks";
        break;
      case "last position":
        id = grid[grid.length - 1].id;
        break;
      case "revert all edits":
        grid[1].tall = true;
        grid[0].title = "My dashboard";
        grid.splice(2, 1);
        break;
      case "unused grid slot":
        grid[1].wide = true;
        id = grid[1].id;
        break;
    }
    return { grid, id };
  }

  // shared/mission/bindLayout.ts
  function bindLayout(root, setup, commit) {
    const controller = new AbortController(), opts = { signal: controller.signal };
    const dialog = root.closest('[role="dialog"]');
    const get = (s) => dialog.querySelector(s);
    const button = (s) => get("[data-" + s + "]");
    const select = (s) => get("[data-" + s + "]");
    const mode = gridMode(setup.scene);
    const phone = window.matchMedia("(max-width: 47.99rem)");
    const board = setup.board;
    const plan = get("[data-layout-plan]"), controls = get("[data-layout-controls]");
    const pattern = get("[data-layout-prototypes] .layout-plan__tile");
    const type = select("tile-type"), size = select("size-field"), slot = select("position"), metrics = select("tile-metrics");
    const title = get("[data-tile-title]"), hint = get("[data-title-note]");
    const save = button("layout-save"), add = button("layout-add"), undo = button("layout-undo"), redo = button("layout-redo");
    const remove = button("layout-remove"), up = button("up"), down = button("down");
    const announce = get("[data-layout-status]"), issue = get("[data-layout-error]");
    const keep = button("layout-keep"), reload = button("layout-reload"), retry = button("layout-retry");
    const state = get("[data-save-state]");
    let saved = hydrate(setup.tiles), revision = setup.revision;
    let { grid, id } = previewGrid(mode, saved);
    const capture = () => ({ grid: hydrate(grid), id });
    const past = [];
    const future = [];
    const current = () => grid.find((t) => t.id === id);
    const selected = () => Array.from(plan.querySelectorAll("[data-draft-id]")).find((el) => el.dataset.draftId === id);
    let busy = false, timer = 0, serial = 0, drag = "";
    let conflict = null, latest = revision;
    const announcePosition = (prefix) => {
      const tile = current();
      announce.textContent = tile ? prefix + labelOf(tile, grid) + " · Position " + (grid.indexOf(tile) + 1) + " of " + grid.length + " · " + sizes[sizeIndex(tile)] + "." : prefix + "No tiles left.";
    };
    function remember() {
      past.push(capture());
      future.splice(0);
    }
    function dismiss() {
      issue.hidden = true;
      retry.hidden = keep.hidden = reload.hidden = true;
    }
    function problem(message, help, newer = false, focus = true) {
      get("[data-layout-reason]").textContent = message;
      get("[data-layout-help]").textContent = help;
      issue.hidden = false;
      retry.hidden = newer;
      keep.hidden = reload.hidden = !newer;
      if (focus) issue.focus();
    }
    function sayWidth() {
      get("[data-layout-width]").textContent = phone.matches ? "One column here. Wider screens keep your saved widths." : "Select a tile to edit it. Drag to reorder or use the position controls.";
    }
    const accessible = (field, name) => {
      field.setAttribute("aria-label", name);
      field.title = name;
    };
    function display() {
      const t = current();
      const any = !!t;
      const pending = JSON.stringify(grid) !== JSON.stringify(saved);
      root.dataset.dirty = String(pending);
      state.textContent = busy ? "Saving…" : pending ? "Unsaved changes" : "No changes";
      get("[data-layout-total]").textContent = grid.length + (grid.length === 1 ? " tile" : " tiles");
      save.disabled = busy || !grid.length;
      undo.disabled = busy || !past.length;
      redo.disabled = busy || !future.length;
      add.disabled = busy;
      controls.hidden = !any;
      get("[data-layout-empty]").hidden = any;
      plan.hidden = !any;
      if (!any) return;
      const label = labelOf(t, grid);
      const at = grid.indexOf(t);
      accessible(remove, "Remove " + label);
      accessible(up, "Move up " + label);
      accessible(down, "Move down " + label);
      accessible(size, "Size of " + label);
      up.disabled = at === 0;
      down.disabled = at === grid.length - 1;
      get("[data-tile-heading]").textContent = t.kind;
      get("[data-layout-position]").textContent = at + 1 + " of " + grid.length;
      title.setAttribute("aria-invalid", String(!t.title.trim()));
      hint.textContent = !t.title.trim() ? "Enter a title before saving." : t.title.length + " / 42 characters";
      hint.dataset.invalid = String(!t.title.trim());
      const missing = !types.includes(t.kind);
      get("[data-type-missing]").hidden = !missing;
      title.disabled = missing;
      get("[data-tile-configuration]").hidden = missing || t.format === "Default";
    }
    function preview() {
      const nodes = grid.map((tile, i) => {
        const el = pattern.cloneNode(true);
        el.dataset.draftId = tile.id;
        el.dataset.size = String(sizeIndex(tile));
        el.setAttribute("aria-pressed", String(tile.id === id));
        el.removeAttribute("aria-label");
        el.title = "Edit " + labelOf(tile, grid);
        el.querySelector("[data-draft-number]").textContent = String(i + 1).padStart(2, "0");
        el.querySelector("[data-draft-title]").textContent = nameOf(tile);
        const descriptor = el.querySelector("[data-draft-size]");
        descriptor.id = "draft-size-" + tile.id;
        const kind = types.indexOf(tile.kind);
        descriptor.textContent = (kind === -1 ? "Unavailable · " : "") + sizes[sizeIndex(tile)];
        el.querySelector(".layout-plan__symbol").append(get('[data-kind-symbol="' + (kind < 0 ? types.length : kind) + '"]').firstElementChild.cloneNode(true));
        el.dataset.missing = String(kind < 0);
        return el;
      });
      plan.replaceChildren(...nodes);
    }
    function draw() {
      if (!current()) id = grid[0]?.id || "";
      preview();
      display();
      const tile = current();
      if (tile) {
        title.value = tile.title;
        slot.replaceChildren(...grid.map((row, i) => new Option(String(i + 1), String(i))));
        slot.value = String(grid.indexOf(tile));
        size.value = String(sizeIndex(tile));
        metrics.value = tile.metric;
      }
    }
    const place = (command) => {
      const target = command.disabled ? selected() || type : command;
      target.focus({ preventScroll: true });
      target.scrollIntoView({ block: "nearest" });
    };
    function move(index, command) {
      const tile = current();
      if (!tile || index < 0 || index >= grid.length || grid.indexOf(tile) === index) return false;
      remember();
      grid.splice(grid.indexOf(tile), 1);
      grid.splice(index, 0, tile);
      draw();
      announcePosition("Moved ");
      if (command) place(command);
      else selected()?.focus();
      return true;
    }
    function roll(from, to, prefix) {
      const frame = from.pop();
      if (!frame) return;
      to.push(capture());
      grid = frame.grid;
      id = frame.id;
      draw();
      announcePosition(prefix);
    }
    undo.addEventListener("click", () => {
      roll(past, future, "Undone. ");
      place(undo);
    }, opts);
    redo.addEventListener("click", () => {
      roll(future, past, "Redone. ");
      place(redo);
    }, opts);
    up.addEventListener("click", () => move(grid.indexOf(current()) - 1, up), opts);
    down.addEventListener("click", () => move(grid.indexOf(current()) + 1, down), opts);
    slot.addEventListener("change", () => {
      move(Number(slot.value));
      slot.focus();
    }, opts);
    size.addEventListener("change", () => {
      remember();
      const v = Number(size.value);
      current().wide = !!(v % 2);
      current().tall = v >= 2;
      draw();
      announcePosition("Resized ");
    }, opts);
    title.addEventListener("focus", () => {
      delete title.dataset.editing;
    }, opts);
    title.addEventListener("input", () => {
      if (!title.dataset.editing) {
        remember();
        title.dataset.editing = "yes";
      }
      current().title = title.value;
      future.splice(0);
      preview();
      display();
    }, opts);
    metrics.addEventListener("change", () => {
      remember();
      current().metric = metrics.value;
      draw();
      announce.textContent = nameOf(current()) + " · " + metrics.selectedOptions[0].textContent;
    }, opts);
    add.addEventListener("click", () => {
      if (!types.includes(type.value)) return;
      remember();
      do {
        id = "tile-" + (revision + 1) + "-" + ++serial;
      } while (grid.some((t) => t.id === id));
      const tile = createTile(type.value, id);
      grid.push(tile);
      draw();
      announcePosition("Added ");
      title.focus();
      title.select();
    }, opts);
    remove.addEventListener("click", () => {
      const tile = current();
      const i = grid.indexOf(tile);
      remember();
      grid.splice(i, 1);
      id = grid[Math.min(i, grid.length - 1)]?.id || "";
      draw();
      announce.textContent = nameOf(tile) + " removed. " + grid.length + " remaining. Undo is available.";
      if (!grid.length) type.focus();
      else if (phone.matches) get("[data-tile-heading]").focus();
      else selected()?.focus();
    }, opts);
    button("layout-reset").addEventListener("click", () => {
      remember();
      grid = hydrate(originalTiles);
      id = grid[0].id;
      draw();
      announce.textContent = "Four default tiles restored in this draft. Undo is available.";
    }, opts);
    button("preview-link").addEventListener("click", () => selected()?.focus(), opts);
    plan.addEventListener("click", (e) => {
      const tile = e.target.closest("[data-draft-id]");
      if (!tile) return;
      id = tile.dataset.draftId;
      draw();
      announcePosition("Editing ");
      if (phone.matches) get("[data-tile-heading]").focus();
      else selected()?.focus({ preventScroll: true });
    }, opts);
    plan.addEventListener("dragstart", (e) => {
      const el = e.target.closest("[data-draft-id]");
      if (!el || !e.dataTransfer) return;
      drag = el.dataset.draftId;
      e.dataTransfer.setData("text/plain", drag);
      e.dataTransfer.effectAllowed = "move";
      el.dataset.dragging = "";
    }, opts);
    function resetDrag() {
      delete plan.dataset.over;
      for (const el of plan.querySelectorAll("[data-over],[data-dragging]")) {
        delete el.dataset.over;
        delete el.dataset.dragging;
      }
    }
    plan.addEventListener("dragover", (e) => {
      if (!drag) return;
      e.preventDefault();
      const el = e.target.closest("[data-draft-id]");
      for (const node of plan.querySelectorAll("[data-over]")) delete node.dataset.over;
      if (el && el.dataset.draftId !== drag) el.dataset.over = "";
    }, opts);
    plan.addEventListener("drop", (e) => {
      e.preventDefault();
      const dest = e.target.closest("[data-draft-id]")?.dataset.draftId;
      if (drag && dest && grid.some((t) => t.id === drag)) {
        id = drag;
        if (!move(grid.findIndex((t) => t.id === dest))) announce.textContent = "Same position. Layout unchanged.";
      } else announce.textContent = "Drop on another tile. Layout unchanged.";
      drag = "";
      resetDrag();
    }, opts);
    plan.addEventListener("dragend", () => {
      if (drag) announce.textContent = "Drop cancelled. Layout unchanged.";
      drag = "";
      resetDrag();
    }, opts);
    function lock(on) {
      busy = on;
      root.setAttribute("aria-busy", String(on));
      for (const el of root.querySelectorAll(".layout-editor__split,.layout-editor__history,.layout-editor__add")) el.inert = on;
      display();
    }
    function showConflict(focus = true) {
      problem(
        "A newer layout is available.",
        "Your draft is intact. Load the saved version, or keep your changes and save again to replace it.",
        true,
        focus
      );
    }
    function failedSave(focus = true) {
      problem("Layout could not be saved.", "Your dashboard is unchanged. Retry with this draft or cancel to go back.", false, focus);
    }
    function storageIssue(focus = true) {
      problem("Browser storage unavailable.", "Allow storage for this example and retry. Your changes are still in this draft.", false, focus);
    }
    function persist() {
      if (busy || !grid.length) return;
      const invalid = grid.find((t) => !t.title.trim());
      if (invalid) {
        id = invalid.id;
        draw();
        title.focus();
        announce.textContent = "Enter a title for tile " + (grid.indexOf(invalid) + 1) + ".";
        return;
      }
      if (conflict) {
        showConflict();
        return;
      }
      dismiss();
      lock(true);
      announce.textContent = "Saving " + grid.length + " tiles for " + board + "…";
      timer = window.setTimeout(() => {
        if (!root.isConnected) return;
        const actual = readLayout(board);
        if (actual && actual.revision > revision) {
          latest = actual.revision;
          conflict = actual.tiles;
          lock(false);
          showConflict();
          return;
        }
        const updated = grid.map((t) => ({ ...t, title: t.title.trim() }));
        try {
          writeLayout(setup, updated, revision + 1);
        } catch {
          lock(false);
          storageIssue();
          return;
        }
        commit(updated, revision + 1);
      }, 360);
    }
    save.addEventListener("click", persist, opts);
    retry.addEventListener("click", persist, opts);
    reload.addEventListener("click", () => {
      if (!conflict) return;
      remember();
      saved = hydrate(conflict);
      grid = hydrate(conflict);
      revision = latest;
      conflict = null;
      dismiss();
      draw();
      announce.textContent = "Loaded the newer layout. Use Undo to recover your draft.";
      type.focus();
    }, opts);
    keep.addEventListener("click", () => {
      if (!conflict) return;
      saved = hydrate(conflict);
      revision = latest;
      conflict = null;
      dismiss();
      draw();
      announce.textContent = "Draft retained. Save layout will replace the newer version.";
      save.focus();
    }, opts);
    get("[data-layout-context]").textContent = board + " · " + (setup.review ? "Review · " + setup.time + " UTC · Read-only" : "Live");
    phone.addEventListener("change", sayWidth, opts);
    sayWidth();
    dismiss();
    if (JSON.stringify(grid) !== JSON.stringify(saved)) past.push({ grid: hydrate(saved), id: saved[0]?.id || "" });
    if (mode === "last removal undone") future.push({ grid: grid.slice(0, -1), id: "2" });
    if (mode === "defaults restored") past.push({ grid: [saved[0]], id: saved[0].id });
    draw();
    announce.textContent = {
      "first chart": "Added Telemetry chart in position 5.",
      "removed events": "Events removed. Undo is available.",
      "full width and tall": "Job counts now spans both columns and two rows.",
      "new reading order": "Events moved to position 1 of 4.",
      "valid drop": "Events inserted at position 1. The other tiles moved down.",
      "position rejected": "Drop outside the grid. Layout unchanged.",
      "last removal undone": "Events restored in position 4. Redo is available.",
      "defaults restored": "Four default tiles restored in this draft.",
      "last position": "Last tile selected. Move it earlier or choose another position."
    }[mode] || "Changes stay in this preview until you save.";
    if (["newer saved layout", "revision comparison"].includes(mode)) {
      conflict = [...saved].reverse();
      latest = revision + 1;
      showConflict(false);
    }
    if (mode === "storage unavailable") storageIssue(false);
    if (["save interrupted", "Review save interrupted"].includes(mode)) failedSave(false);
    if (mode === "saving changes") {
      lock(true);
      announce.textContent = "Saving layout. Cancel to keep your previous grid.";
    }
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }

  // shared/mission/bindGrid.ts
  function bindGrid(grid, scene) {
    const controller = new AbortController();
    const opts = { signal: controller.signal };
    const doc = grid.ownerDocument;
    const rows = () => Array.from(grid.querySelectorAll(":scope > [data-tile-id]"));
    const trigger = (row) => row.querySelector("[data-maximize]");
    const find = (id) => rows().find((el) => el.dataset.tileId === id);
    let current = grid.dataset.maximized ?? initialFocus(scene), top = 0;
    let order = rows().map((row) => row.dataset.tileId);
    function draw() {
      if (!find(current)) current = "";
      grid.dataset.maximized = current;
      const items = rows();
      const tiles = items.map((row) => JSON.parse(row.dataset.tile));
      items.forEach((row, i) => {
        const tile = tiles[i], button = trigger(row);
        const selected = current === tile.id;
        row.hidden = !!current && !selected;
        row.dataset.wide = String(tile.wide);
        row.dataset.tall = String(tile.tall);
        row.dataset.kind = tile.kind;
        row.dataset.focused = String(selected);
        button.setAttribute("aria-label", (selected ? "Restore " : "Maximize ") + labelOf(tile, tiles));
        button.setAttribute("aria-pressed", String(selected));
        button.title = selected ? "Restore all tiles (Escape)" : "Maximize " + tile.title;
      });
    }
    function focus(id) {
      const row = find(id);
      if (row) trigger(row).focus({ preventScroll: true });
    }
    function toggle(id) {
      if (current) {
        current = "";
        draw();
        grid.scrollTop = top;
        focus(id);
        find(id)?.scrollIntoView({ block: "nearest" });
      } else {
        top = grid.scrollTop;
        current = id;
        draw();
        grid.scrollTop = 0;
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
      if (!current || e.key !== "Escape" || doc.querySelector('[role="dialog"]') || e.defaultPrevented) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      toggle(current);
    }, { ...opts, capture: true });
    draw();
    return { sync() {
      const removed = current && !find(current);
      const slot = Math.max(0, order.indexOf(current));
      order = rows().map((row) => row.dataset.tileId);
      draw();
      if (removed && order.length) {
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
    }, dispose() {
      controller.abort();
    } };
  }

  // layout-sample.html
  var layout_sample_default = '<div class="dialog console__dialog dialog--lg"><section class="dialog__panel dialog__panel--lg" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header"><h2 class="dialog__heading dialog__title" id="modal-title">Edit layout</h2><button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="layout-editor" data-layout-editor="true" data-dirty="false"><div class="layout-editor__line"><div class="layout-editor__scope"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-panels-top-left icon" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"></rect><path d="M3 9h18"></path><path d="M9 21V9"></path></svg><strong data-layout-context="true">Home lab · Live</strong></div><div class="layout-editor__history"><button class="btn btn--sm btn--icon" data-layout-undo="true" title="Undo change" aria-label="Undo change" disabled=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-undo2 lucide-undo-2 icon" aria-hidden="true"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11"></path></svg></button><button class="btn btn--sm btn--icon" data-layout-redo="true" title="Redo change" aria-label="Redo change" disabled=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-redo2 lucide-redo-2 icon" aria-hidden="true"><path d="m15 14 5-5-5-5"></path><path d="M20 9H9.5A5.5 5.5 0 0 0 4 14.5A5.5 5.5 0 0 0 9.5 20H13"></path></svg></button><button class="btn btn--sm btn--ghost" data-layout-reset="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw icon" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>Restore all tiles</button></div></div><div class="layout-editor__problem" role="alert" tabindex="-1" data-layout-error="true" hidden=""><strong data-layout-reason="true"></strong><p data-layout-help="true"></p><button class="btn btn--sm" data-layout-reload="true" hidden="">Load saved version</button><button class="btn btn--sm" data-layout-keep="true" hidden="">Keep my draft</button><button class="btn btn--sm" data-layout-retry="true" hidden="">Retry save</button></div><div class="layout-editor__add"><label class="layout-editor__field"><span>Tile type</span><select class="select select--sm" data-tile-type="true" aria-label="Tile type"><option>Job counts</option><option>Machines</option><option>Runs</option><option>Events</option><option selected="">Telemetry chart</option><option>Telemetry table</option><option>Telemetry list</option></select></label><button class="btn btn--sm" data-layout-add="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-plus icon" aria-hidden="true"><path d="M5 12h14"></path><path d="M12 5v14"></path></svg>Add tile</button></div><div class="layout-editor__status" data-layout-status="true" tabindex="-1" role="status" aria-atomic="true">Changes stay in this preview until you save.</div><div class="layout-editor__split"><div><div class="layout-editor__line"><h3 class="panel__title" id="preview-title">Layout preview</h3><span class="text-caption" data-layout-total="true">4 tiles</span></div><p class="layout-editor__help" data-layout-width="true">Select a tile to edit it. Drag to reorder or use the position controls.</p><div data-layout-plan="true" class="layout-plan" role="group" aria-labelledby="preview-title"></div><div class="layout-editor__empty" data-layout-empty="true" hidden=""><strong>Add a tile to keep this dashboard usable.</strong><p>Choose a type above or restore the four standard tiles.</p></div></div><div data-layout-controls="true" class="layout-editor__controls"><div class="layout-editor__line"><h3 class="panel__title" data-tile-heading="true" tabindex="-1">Job counts</h3><span class="text-caption" data-layout-position="true">1 of 4</span></div><div class="layout-editor__position"><label class="layout-editor__field"><span>Position</span><select class="select select--sm" data-position="true" aria-label="Position"><option value="0">1</option><option value="1">2</option><option value="2">3</option><option value="3">4</option></select></label><button class="btn btn--sm btn--icon" aria-label="Move up Job counts" data-up="true" title="Move up Job counts" disabled=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-up icon" aria-hidden="true"><path d="m5 12 7-7 7 7"></path><path d="M12 19V5"></path></svg></button><button class="btn btn--sm btn--icon" aria-label="Move down Job counts" data-down="true" title="Move down Job counts"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-arrow-down icon" aria-hidden="true"><path d="M12 5v14"></path><path d="m19 12-7 7-7-7"></path></svg></button></div><label class="layout-editor__field"><span>Size</span><select class="select select--sm" aria-label="Size of Job counts" data-size-field="true" title="Size of Job counts"><option value="0">Standard</option><option value="1">Full width</option><option value="2">Tall</option><option value="3">Full width + tall</option></select></label><label class="layout-editor__field"><span>Tile title</span><input class="input input--sm" data-tile-title="true" maxlength="42" aria-describedby="tile-title-note" aria-invalid="false"></label><p id="tile-title-note" class="layout-editor__hint" data-title-note="true" data-invalid="false">10 / 42 characters</p><div data-tile-configuration="true" hidden=""><label class="layout-editor__field"><span>Metrics</span><select class="select select--sm" data-tile-metrics="true"><option value="Both">Active and waiting</option><option>Active</option><option>Waiting</option><option value="Reverse">Waiting and active</option></select></label></div><p class="layout-editor__hint" data-type-missing="true" hidden="">Tile unavailable. Keep its position and settings or remove it from this board.</p><div class="layout-editor__line"><button class="btn btn--sm btn--ghost" data-layout-remove="true" aria-label="Remove Job counts" title="Remove Job counts"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-trash2 lucide-trash-2 icon" aria-hidden="true"><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"></path><path d="M3 6h18"></path><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>Remove</button><button class="btn btn--sm btn--ghost" data-preview-link="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-up icon" aria-hidden="true"><path d="m18 15-6-6-6 6"></path></svg>Preview</button></div></div></div><div data-layout-prototypes="true" hidden=""><button class="layout-plan__tile" aria-label="Edit tile" draggable="true"><span class="layout-plan__line"><span class="layout-plan__symbol" aria-hidden="true"></span><span data-draft-number="true" class="mono"></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-grip-vertical icon" aria-hidden="true"><circle cx="9" cy="12" r="1"></circle><circle cx="9" cy="5" r="1"></circle><circle cx="9" cy="19" r="1"></circle><circle cx="15" cy="12" r="1"></circle><circle cx="15" cy="5" r="1"></circle><circle cx="15" cy="19" r="1"></circle></svg></span><strong data-draft-title="true"></strong><span class="layout-plan__meta" data-draft-size="true"></span></button><span data-kind-symbol="0"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-line icon" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="m19 9-5 5-4-4-3 3"></path></svg></span><span data-kind-symbol="1"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg></span><span data-kind-symbol="2"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-workflow icon" aria-hidden="true"><rect width="8" height="8" x="3" y="3" rx="2"></rect><path d="M7 11v4a2 2 0 0 0 2 2h4"></path><rect width="8" height="8" x="13" y="13" rx="2"></rect></svg></span><span data-kind-symbol="3"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-activity icon" aria-hidden="true"><path d="M22 12h-2.48a2 2 0 0 0-1.93 1.46l-2.35 8.36a.25.25 0 0 1-.48 0L9.24 2.18a.25.25 0 0 0-.48 0l-2.35 8.36A2 2 0 0 1 4.49 12H2"></path></svg></span><span data-kind-symbol="4"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-line icon" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="m19 9-5 5-4-4-3 3"></path></svg></span><span data-kind-symbol="5"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-table2 lucide-table-2 icon" aria-hidden="true"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"></path></svg></span><span data-kind-symbol="6"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-list icon" aria-hidden="true"><path d="M3 5h.01"></path><path d="M3 12h.01"></path><path d="M3 19h.01"></path><path d="M8 5h13"></path><path d="M8 12h13"></path><path d="M8 19h13"></path></svg></span><span data-kind-symbol="7"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-unplug icon" aria-hidden="true"><path d="m19 5 3-3"></path><path d="m2 22 3-3"></path><path d="M6.3 20.3a2.4 2.4 0 0 0 3.4 0L12 18l-6-6-2.3 2.3a2.4 2.4 0 0 0 0 3.4Z"></path><path d="M7.5 13.5 10 11"></path><path d="M10.5 16.5 13 14"></path><path d="m12 6 6 6 2.3-2.3a2.4 2.4 0 0 0 0-3.4l-2.6-2.6a2.4 2.4 0 0 0-3.4 0Z"></path></svg></span></div></div></div><div class="dialog__footer"><span class="layout-editor__state" data-save-state="true">No changes</span><button class="btn btn--ghost" data-layout-cancel="true">Cancel</button><button class="btn btn--primary" data-layout-save="true">Save layout</button></div></section></div>';

  // layout-tiles.ts
  var samples = {
    "Job counts": '<div class="tile-grid__cell" data-tile-id="0" data-tile="{&quot;kind&quot;:&quot;Job counts&quot;,&quot;id&quot;:&quot;0&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Job counts&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Job counts" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-0" data-maximize="true" aria-label="Maximize Job counts" aria-pressed="false" title="Maximize Job counts"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile job-count" data-count-panel="true" data-input="{&quot;mode&quot;:&quot;jobs&quot;,&quot;records&quot;:[{&quot;id&quot;:&quot;E-1&quot;,&quot;at&quot;:836,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7834&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:34,&quot;sequence&quot;:1},{&quot;id&quot;:&quot;E-2&quot;,&quot;at&quot;:840,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7834&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:34,&quot;sequence&quot;:2,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-3&quot;,&quot;at&quot;:646,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7833&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:33,&quot;sequence&quot;:3},{&quot;id&quot;:&quot;E-4&quot;,&quot;at&quot;:650,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7833&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:33,&quot;sequence&quot;:4,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-5&quot;,&quot;at&quot;:720,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7833&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:33,&quot;sequence&quot;:5},{&quot;id&quot;:&quot;E-6&quot;,&quot;at&quot;:576,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7832&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:32,&quot;sequence&quot;:6},{&quot;id&quot;:&quot;E-7&quot;,&quot;at&quot;:580,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7832&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:32,&quot;sequence&quot;:7,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-8&quot;,&quot;at&quot;:625,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7832&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:32,&quot;sequence&quot;:8},{&quot;id&quot;:&quot;E-9&quot;,&quot;at&quot;:116,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:30,&quot;sequence&quot;:9},{&quot;id&quot;:&quot;E-10&quot;,&quot;at&quot;:120,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:30,&quot;sequence&quot;:10,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-11&quot;,&quot;at&quot;:300,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:30,&quot;sequence&quot;:11},{&quot;id&quot;:&quot;E-12&quot;,&quot;at&quot;:660,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:30,&quot;sequence&quot;:12},{&quot;id&quot;:&quot;E-13&quot;,&quot;at&quot;:420,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830B&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:30,&quot;sequence&quot;:13},{&quot;id&quot;:&quot;E-14&quot;,&quot;at&quot;:420,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830B&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:30,&quot;sequence&quot;:14},{&quot;id&quot;:&quot;E-15&quot;,&quot;at&quot;:540,&quot;source&quot;:&quot;MC-18&quot;,&quot;job&quot;:&quot;T-7830B&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:30,&quot;sequence&quot;:15},{&quot;id&quot;:&quot;E-16&quot;,&quot;at&quot;:196,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:29,&quot;sequence&quot;:16},{&quot;id&quot;:&quot;E-17&quot;,&quot;at&quot;:200,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:29,&quot;sequence&quot;:17,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-18&quot;,&quot;at&quot;:240,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:29,&quot;sequence&quot;:18},{&quot;id&quot;:&quot;E-19&quot;,&quot;at&quot;:300,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7829&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:29,&quot;sequence&quot;:19},{&quot;id&quot;:&quot;E-20&quot;,&quot;at&quot;:266,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:28,&quot;sequence&quot;:20},{&quot;id&quot;:&quot;E-21&quot;,&quot;at&quot;:270,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:28,&quot;sequence&quot;:21,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-22&quot;,&quot;at&quot;:380,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:28,&quot;sequence&quot;:22},{&quot;id&quot;:&quot;E-23&quot;,&quot;at&quot;:540,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7828&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:28,&quot;sequence&quot;:23},{&quot;id&quot;:&quot;E-24&quot;,&quot;at&quot;:41,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:27,&quot;sequence&quot;:24},{&quot;id&quot;:&quot;E-25&quot;,&quot;at&quot;:45,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:27,&quot;sequence&quot;:25,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-26&quot;,&quot;at&quot;:75,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:27,&quot;sequence&quot;:26},{&quot;id&quot;:&quot;E-27&quot;,&quot;at&quot;:480,&quot;source&quot;:&quot;MC-07&quot;,&quot;job&quot;:&quot;T-7827&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:27,&quot;sequence&quot;:27},{&quot;id&quot;:&quot;E-28&quot;,&quot;at&quot;:81,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Accepted&quot;,&quot;work&quot;:26,&quot;sequence&quot;:28},{&quot;id&quot;:&quot;E-29&quot;,&quot;at&quot;:85,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Queued&quot;,&quot;work&quot;:26,&quot;sequence&quot;:29,&quot;reason&quot;:&quot;Waiting for capacity&quot;},{&quot;id&quot;:&quot;E-30&quot;,&quot;at&quot;:145,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Running&quot;,&quot;work&quot;:26,&quot;sequence&quot;:30},{&quot;id&quot;:&quot;E-31&quot;,&quot;at&quot;:260,&quot;source&quot;:&quot;MC-12&quot;,&quot;job&quot;:&quot;T-7826&quot;,&quot;state&quot;:&quot;Succeeded&quot;,&quot;work&quot;:26,&quot;sequence&quot;:31}],&quot;until&quot;:900,&quot;duration&quot;:900,&quot;source&quot;:&quot;All connectors&quot;,&quot;quality&quot;:&quot;&quot;,&quot;table&quot;:false,&quot;format&quot;:&quot;Default&quot;,&quot;names&quot;:{&quot;MC-07&quot;:&quot;Studio&quot;,&quot;MC-12&quot;:&quot;Air&quot;,&quot;MC-18&quot;:&quot;Mini&quot;,&quot;MC-24&quot;:&quot;Pro&quot;},&quot;archived&quot;:false,&quot;metrics&quot;:[&quot;active&quot;,&quot;waiting&quot;],&quot;evidence&quot;:false}" tabindex="0" data-count-key="All connectors|jobs|counts" data-started="true"><div class="console__head"><h2 class="panel__title">Job counts</h2><div class="segmented" role="group" aria-label="Display job counts" data-count-display="true"><button data-count-view="chart" aria-pressed="true"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chart-line icon" aria-hidden="true"><path d="M3 3v16a2 2 0 0 0 2 2h16"></path><path d="m19 9-5 5-4-4-3 3"></path></svg> Chart</button><button data-count-view="table" aria-pressed="false"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-table2 lucide-table-2 icon" aria-hidden="true"><path d="M9 3H5a2 2 0 0 0-2 2v4m6-6h10a2 2 0 0 1 2 2v4M9 3v18m0 0h10a2 2 0 0 0 2-2V9M9 21H5a2 2 0 0 1-2-2V9m0 0h18"></path></svg> Table</button></div></div><div class="job-count__body"><div class="job-count__empty" data-count-empty="true" hidden=""><h3 data-count-heading="true" class="panel__title"></h3><p class="empty__text" data-count-explanation="true"></p><button class="btn btn--sm" data-count-retry="true">Retry counts</button></div><div data-count-content="true"><div class="job-count__values" data-count-summary="true" style="--count-series: 2;"><div class="job-count__metric" data-count-metric="active"><div class="job-count__metric-head"><span class="job-count__chip"></span><strong class="mono" data-count-number="">2</strong><span>Active</span></div><span class="job-count__hint" data-status="Reported">2 runs</span></div><div class="job-count__metric" data-count-metric="waiting"><div class="job-count__metric-head"><span class="job-count__chip"></span><strong class="mono" data-count-number="">1</strong><span>Waiting</span></div><span class="job-count__hint" data-status="Reported">1 queued · 0 blocked</span></div></div><div class="job-count__basis"><span data-count-quality="true" data-quality="Tracked jobs">Tracked jobs</span><button data-count-disclose="true" aria-expanded="false">Count details <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></button></div><div class="job-count__evidence" data-count-evidence="true" role="region" aria-label="Count details" tabindex="0" hidden=""></div><div class="job-count__chart" data-count-chart="true"><div class="job-count__graph" data-count-plot="true" role="slider" aria-label="Inspect job counts" tabindex="0" aria-valuemin="0" aria-valuemax="27" aria-valuenow="27" aria-valuetext="10:15:00 UTC · Active · 2 jobs · Waiting · 1 job · All connectors" title="Select a time. Use arrow keys, Home or End to inspect observations."><div class="job-count__y" aria-hidden="true" data-count-axis="true"><span class="mono" style="top: 100%;">0</span><span class="mono" style="top: 75%;">1</span><span class="mono" style="top: 50%;">2</span><span class="mono" style="top: 25%;">3</span><span class="mono" style="top: 0%;">4</span></div><div class="job-count__plot" aria-hidden="true" data-count-lines="true"><span class="job-count__unknown" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0); width: calc((100% - 2 * var(--space-2)) * 0.04555555555555555);"></span><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100 H100" vector-effect="non-scaling-stroke"></path><path d="M0 75 H100" vector-effect="non-scaling-stroke"></path><path d="M0 50 H100" vector-effect="non-scaling-stroke"></path><path d="M0 25 H100" vector-effect="non-scaling-stroke"></path><path d="M0 0 H100" vector-effect="non-scaling-stroke"></path><path d=" M4.555555555555555 100 H5 H8.333333333333332 V75 H9 H9.444444444444445 H12.88888888888889 H13.333333333333334 H16.11111111111111 V50 H21.777777777777775 H22.22222222222222 H26.666666666666668 V25 H28.888888888888886 V50 H29.555555555555557 H30 H33.33333333333333 H42.22222222222222 V25 H46.666666666666664 V0 H53.333333333333336 V25 H60 V75 H64 H64.44444444444444 H69.44444444444444 V50 H71.77777777777777 H72.22222222222221 H73.33333333333333 V75 H80 V50 H92.88888888888889 H93.33333333333333 H100" vector-effect="non-scaling-stroke" data-series-line="active"></path><path d=" M4.555555555555555 100 H5 V75 H8.333333333333332 V100 H9 H9.444444444444445 V75 H12.88888888888889 H13.333333333333334 V50 H16.11111111111111 V75 H21.777777777777775 H22.22222222222222 V50 H26.666666666666668 V75 H28.888888888888886 H29.555555555555557 H30 V50 H33.33333333333333 V75 H42.22222222222222 V100 H46.666666666666664 H53.333333333333336 H60 H64 H64.44444444444444 V75 H69.44444444444444 V100 H71.77777777777777 H72.22222222222221 V75 H73.33333333333333 H80 V100 H92.88888888888889 H93.33333333333333 V75 H100" vector-effect="non-scaling-stroke" data-series-line="waiting"></path></svg><span class="job-count__point" data-series-mark="active" data-at="41" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.04555555555555555); top: 100%;"></span><span class="job-count__point" data-series-mark="active" data-at="45" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.05); top: 100%;"></span><span class="job-count__point" data-series-mark="active" data-at="75" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.08333333333333331); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="81" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="85" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="116" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1288888888888889); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="120" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.13333333333333333); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="145" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1611111111111111); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="196" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.21777777777777774); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="200" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.2222222222222222); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="240" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.26666666666666666); top: 25%;"></span><span class="job-count__point" data-series-mark="active" data-at="260" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.28888888888888886); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="266" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.29555555555555557); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="270" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.3); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="300" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.33333333333333326); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="380" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4222222222222222); top: 25%;"></span><span class="job-count__point" data-series-mark="active" data-at="420" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4666666666666666); top: 0%;"></span><span class="job-count__point" data-series-mark="active" data-at="480" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.5333333333333333); top: 25%;"></span><span class="job-count__point" data-series-mark="active" data-at="540" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="576" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.64); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="580" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="625" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6944444444444444); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="646" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7177777777777777); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="650" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7222222222222221); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="660" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7333333333333333); top: 75%;"></span><span class="job-count__point" data-series-mark="active" data-at="720" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.8); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="836" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9288888888888889); top: 50%;"></span><span class="job-count__point" data-series-mark="active" data-at="840" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9333333333333332); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="41" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.04555555555555555); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="45" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.05); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="75" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.08333333333333331); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="81" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="85" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.09444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="116" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1288888888888889); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="120" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.13333333333333333); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="145" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.1611111111111111); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="196" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.21777777777777774); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="200" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.2222222222222222); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="240" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.26666666666666666); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="260" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.28888888888888886); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="266" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.29555555555555557); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="270" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.3); top: 50%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="300" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.33333333333333326); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="380" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4222222222222222); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="420" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.4666666666666666); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="480" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.5333333333333333); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="540" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="576" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.64); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="580" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6444444444444444); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="625" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.6944444444444444); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="646" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7177777777777777); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="650" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7222222222222221); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="660" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.7333333333333333); top: 75%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="720" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.8); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="836" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9288888888888889); top: 100%;"></span><span class="job-count__point" data-series-mark="waiting" data-at="840" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 0.9333333333333332); top: 75%;"></span></div><span data-count-mark="true" class="job-count__marker" aria-hidden="true" style="left: calc(var(--space-2) + (100% - 2 * var(--space-2)) * 1);"></span></div><div data-count-time="true" class="job-count__time mono"><span>10:00</span><span>10:07</span><span>10:15</span></div></div><div data-count-grid="true" class="job-count__grid" role="region" aria-label="Observed job counts" tabindex="0" hidden=""></div><div data-count-brief="true" class="job-count__brief" hidden=""></div><div class="job-count__readout"><div class="job-count__step" data-count-step="true"><button class="btn btn--sm btn--icon" data-count-prev="true" aria-label="Earlier observation"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-left icon" aria-hidden="true"><path d="m15 18-6-6 6-6"></path></svg></button><button class="btn btn--sm btn--icon" data-count-next="true" aria-label="Later observation" disabled=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button></div><span data-count-label="true" role="status" aria-atomic="true"><span class="mono">Through 10:15:00 UTC</span><span>All connectors · jobs</span></span><button data-count-latest="true" class="btn btn--sm btn--ghost" hidden=""><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-rotate-ccw icon" aria-hidden="true"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path><path d="M3 3v5h5"></path></svg>Show latest</button></div><p class="job-count__note" data-count-gap="true">Shading marks time before the first job report.</p></div></div></section></div>',
    "Machines": '<div class="tile-grid__cell" data-tile-id="1" data-tile="{&quot;kind&quot;:&quot;Machines&quot;,&quot;id&quot;:&quot;1&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Machines&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Machines" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-1" data-maximize="true" aria-label="Maximize Machines" aria-pressed="false" title="Maximize Machines"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile" tabindex="0"><div class="console__head"><h2 class="panel__title">Machines</h2><button class="btn btn--sm btn--ghost">Manage</button></div><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Studio</span> <span class="text-caption mono">MC-07</span><span class="console__block text-caption">Prompts · Build v3.4 · Test v2.1</span><span class="console__block text-caption">2 outstanding claims</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--ok"></span><span data-feed-health="true">Online</span></span><span class="console__block mono text-muted" data-feed-age="10:14:57 UTC">3 s ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Air</span> <span class="text-caption mono">MC-12</span><span class="console__block text-caption">Prompts · Build v3.4</span><span class="console__block text-caption">1 outstanding claim</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--ok"></span><span data-feed-health="true">Online</span></span><span class="console__block mono text-muted" data-feed-age="10:14:52 UTC">8 s ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Mini</span> <span class="text-caption mono">MC-18</span><span class="console__block text-caption">Prompts · Build v3.4</span><span class="console__block text-caption">0 outstanding claims</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--offline"></span><span data-feed-health="true">Offline</span></span><span class="console__block mono text-muted" data-feed-age="10:11:22 UTC">3 min ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-monitor icon" aria-hidden="true"><rect width="20" height="14" x="2" y="3" rx="2"></rect><line x1="8" x2="16" y1="21" y2="21"></line><line x1="12" x2="12" y1="17" y2="21"></line></svg><span class="console__grow"><span class="mono mono--name">Pro</span> <span class="text-caption mono">MC-24</span><span class="console__block text-caption">Prompts · Test v2.0</span><span class="console__block text-caption">0 outstanding claims</span></span><span><span class="cluster cluster--sm"><span class="status-dot status-dot--offline"></span><span data-feed-health="true">API down</span></span><span class="console__block mono text-muted" data-feed-age="10:14:48 UTC">12 s ago</span></span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button></section></div>',
    "Runs": '<div class="tile-grid__cell" data-tile-id="2" data-tile="{&quot;kind&quot;:&quot;Runs&quot;,&quot;id&quot;:&quot;2&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Runs&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Runs" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-2" data-maximize="true" aria-label="Maximize Runs" aria-pressed="false" title="Maximize Runs"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile" tabindex="0"><div class="console__head"><h2 class="panel__title">Runs</h2><span data-run-count="true" class="badge badge--count">10</span></div><button class="console__row" data-run-row="34" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#34</span><span class="console__grow"><span class="job-list__title">Verify checkout flow</span><span class="console__block text-caption">Job · Queued · Waiting for capacity · <span class="mono">Studio</span></span></span><span class="status-label status-label--queued">Claimed</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="33" data-reporter="MC-12" aria-pressed="false"><span class="panel__meta panel__meta--mono">#33</span><span class="console__grow"><span class="job-list__title">Audit keyboard navigation</span><span class="console__block text-caption"><span class="mono">Air</span></span></span><span class="status-label status-label--running">Running</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="32" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#32</span><span class="console__grow"><span class="job-list__title">Build release package</span><span class="console__block text-caption"><span class="mono">Studio</span></span></span><span class="status-label status-label--running">Running</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="31" data-reporter="MC-24" aria-pressed="false"><span class="panel__meta panel__meta--mono">#31</span><span class="console__grow"><span class="job-list__title">Check deployment target</span><span class="console__block text-caption">Inspection required · <span class="mono">Pro</span></span></span><span class="status-label status-label--failed">Failed</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="30" data-reporter="MC-18" aria-pressed="false"><span class="panel__meta panel__meta--mono">#30</span><span class="console__grow"><span class="job-list__title">Generate release notes</span><span class="console__block text-caption"><span class="mono">Mini</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="29" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#29</span><span class="console__grow"><span class="job-list__title">Check asset sizes</span><span class="console__block text-caption"><span class="mono">Studio</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="28" data-reporter="MC-12" aria-pressed="false"><span class="panel__meta panel__meta--mono">#28</span><span class="console__grow"><span class="job-list__title">Test navigation</span><span class="console__block text-caption"><span class="mono">Air</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="27" data-reporter="MC-07" aria-pressed="false"><span class="panel__meta panel__meta--mono">#27</span><span class="console__grow"><span class="job-list__title">Build web preview</span><span class="console__block text-caption"><span class="mono">Studio</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="26" data-reporter="MC-12" aria-pressed="false"><span class="panel__meta panel__meta--mono">#26</span><span class="console__grow"><span class="job-list__title">Lint templates</span><span class="console__block text-caption"><span class="mono">Air</span></span></span><span class="status-label status-label--succeeded">Succeeded</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><button class="console__row" data-run-row="23" data-reporter="MC-18" aria-pressed="false"><span class="panel__meta panel__meta--mono">#23</span><span class="console__grow"><span class="job-list__title">Prepare weekly digest</span><span class="console__block text-caption">Awaiting claim · <span class="mono">Mini</span></span></span><span class="status-label status-label--queued">Ready</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></button><div class="empty" data-no-runs="true" hidden=""><p class="empty__text">No runs in this selection.</p></div></section></div>',
    "Events": '<div class="tile-grid__cell" data-tile-id="3" data-tile="{&quot;kind&quot;:&quot;Events&quot;,&quot;id&quot;:&quot;3&quot;,&quot;metric&quot;:&quot;Both&quot;,&quot;title&quot;:&quot;Events&quot;,&quot;format&quot;:&quot;Default&quot;,&quot;wide&quot;:false,&quot;tall&quot;:false}" data-wide="false" data-tall="false" data-kind="Events" data-focused="false"><div class="tile-grid__focus"><button class="btn btn--sm btn--icon btn--ghost" id="focus-3" data-maximize="true" aria-label="Maximize Events" aria-pressed="false" title="Maximize Events"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-maximize2 lucide-maximize-2 icon" aria-hidden="true"><path d="M15 3h6v6"></path><path d="m21 3-7 7"></path><path d="m3 21 7-7"></path><path d="M9 21H3v-6"></path></svg><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-minimize2 lucide-minimize-2 icon" aria-hidden="true"><path d="m14 10 7-7"></path><path d="M20 10h-6V4"></path><path d="m3 21 7-7"></path><path d="M4 14h6v6"></path></svg></button></div><section class="console__tile event-log" tabindex="0" data-event-log="true" data-event-from="0" data-event-until="900" data-event-source="" data-event-run="0" data-faults="false" data-event-choice="0"><div class="console__head"><h2 class="panel__title">Events</h2><div class="segmented" role="group" aria-label="Filter events"><button data-event-mode="all" aria-pressed="true">All</button><button data-event-mode="faults" aria-pressed="false">Faults</button></div></div><div class="event-log__strip"><span data-event-count="true" role="status">51 events · 2 faults</span><span>Newest first · UTC</span></div><p hidden="" data-events-status="true" role="status" class="event-log__hint"></p><div class="event-log__selected" data-event-selected="true" hidden=""><div class="event-log__note"><strong data-event-title="true" role="status" aria-atomic="true"></strong><button class="btn btn--icon btn--sm" data-clear-event="true" aria-label="Clear event selection"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><p data-event-detail="true"></p><div class="event-log__actions"><details><summary>Evidence</summary><p data-event-command="true"></p><p class="mono" data-event-meta="true"></p><p class="mono" data-event-receipt="true"></p></details><button class="btn btn--sm btn--ghost" data-next-tied="true">Same time</button><button class="btn btn--sm" data-event-locate="true">Locate in run</button></div></div><div data-event-list="true" class="event-log__list" role="group" aria-label="Observations, newest time first. Use Up, Down, Home and End to move, then Enter to select."><button class="console__row event-log__row" data-observed="840" data-related="34" data-reporter="MC-07" data-event-sequence="51" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7834 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="0"><span class="event-log__time mono"><time datetime="2026-12-22T10:14:00Z">10:14:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7834 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="836" data-related="34" data-reporter="MC-07" data-event-sequence="50" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7834 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:56Z">10:13:56</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7834 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="826" data-related="34" data-reporter="MC-07" data-event-sequence="49" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:46Z">10:13:46</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="820" data-related="34" data-reporter="MC-07" data-event-sequence="47" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:40Z">10:13:40</time><span data-tie="true">1 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#34 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="820" data-related="23" data-reporter="MC-18" data-event-sequence="48" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Target offline" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:40Z">10:13:40</time><span data-tie="true">2 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Target offline</span><span class="console__block text-caption mono">#23 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="780" data-related="31" data-reporter="MC-24" data-event-sequence="46" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Pro · MC-24" data-fault="true" data-explanation="Acceptance uncertain. Inspect Tutti before retrying." data-command="Failed" data-event-title="Command · Failed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:13:00Z">10:13:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label console__error"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>Command · Failed</span><span class="console__block text-caption">Acceptance uncertain. Inspect Tutti before retrying.</span><span class="console__block text-caption mono">#31 · Pro · MC-24</span></span></button><button class="console__row event-log__row" data-observed="745" data-related="31" data-reporter="MC-24" data-event-sequence="45" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Pro · MC-24" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:12:25Z">10:12:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#31 · Pro · MC-24</span></span></button><button class="console__row event-log__row" data-observed="730" data-related="31" data-reporter="MC-24" data-event-sequence="44" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Pro · MC-24" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:12:10Z">10:12:10</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#31 · Pro · MC-24</span></span></button><button class="console__row event-log__row" data-observed="720" data-related="33" data-reporter="MC-12" data-event-sequence="43" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:12:00Z">10:12:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="660" data-related="30" data-reporter="MC-18" data-event-sequence="42" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:11:00Z">10:11:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="650" data-related="33" data-reporter="MC-12" data-event-sequence="41" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7833 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:50Z">10:10:50</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7833 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="646" data-related="33" data-reporter="MC-12" data-event-sequence="40" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7833 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:46Z">10:10:46</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7833 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="625" data-related="32" data-reporter="MC-07" data-event-sequence="39" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:25Z">10:10:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="621" data-related="33" data-reporter="MC-12" data-event-sequence="38" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:21Z">10:10:21</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="615" data-related="33" data-reporter="MC-12" data-event-sequence="37" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:10:15Z">10:10:15</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#33 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="580" data-related="32" data-reporter="MC-07" data-event-sequence="36" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7832 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:40Z">10:09:40</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7832 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="576" data-related="32" data-reporter="MC-07" data-event-sequence="35" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7832 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:36Z">10:09:36</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7832 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="556" data-related="32" data-reporter="MC-07" data-event-sequence="34" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:16Z">10:09:16</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="550" data-related="32" data-reporter="MC-07" data-event-sequence="33" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:10Z">10:09:10</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#32 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="540" data-related="28" data-reporter="MC-12" data-event-sequence="32" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:09:00Z">10:09:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="480" data-related="27" data-reporter="MC-07" data-event-sequence="31" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:08:00Z">10:08:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="420" data-related="30" data-reporter="MC-18" data-event-sequence="30" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Verification job created" data-command="Running" data-event-title="T-7830B · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:07:00Z">10:07:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830B · Accepted</span><span class="console__block text-caption">Verification job created</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="380" data-related="28" data-reporter="MC-12" data-event-sequence="29" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:06:20Z">10:06:20</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="360" data-related="30" data-reporter="MC-18" data-event-sequence="28" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Job status reconciled" data-command="Running" data-event-title="Reporting · Resumed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:06:00Z">10:06:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Reporting · Resumed</span><span class="console__block text-caption">Job status reconciled</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="300" data-related="30" data-reporter="MC-18" data-event-sequence="26" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:05:00Z">10:05:00</time><span data-tie="true">1 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="300" data-related="29" data-reporter="MC-07" data-event-sequence="27" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:05:00Z">10:05:00</time><span data-tie="true">2 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="270" data-related="28" data-reporter="MC-12" data-event-sequence="25" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7828 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:30Z">10:04:30</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7828 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="266" data-related="28" data-reporter="MC-12" data-event-sequence="24" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7828 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:26Z">10:04:26</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7828 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="260" data-related="26" data-reporter="MC-12" data-event-sequence="23" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Work complete" data-command="Succeeded" data-event-title="Command · Succeeded" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:20Z">10:04:20</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Succeeded</span><span class="console__block text-caption">Work complete</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="246" data-related="28" data-reporter="MC-12" data-event-sequence="22" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:06Z">10:04:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="240" data-related="29" data-reporter="MC-07" data-event-sequence="20" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:00Z">10:04:00</time><span data-tie="true">1 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="240" data-related="28" data-reporter="MC-12" data-event-sequence="21" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:04:00Z">10:04:00</time><span data-tie="true">2 of 2</span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#28 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="200" data-related="29" data-reporter="MC-07" data-event-sequence="19" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7829 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:20Z">10:03:20</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7829 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="196" data-related="29" data-reporter="MC-07" data-event-sequence="18" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7829 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:16Z">10:03:16</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7829 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="186" data-related="29" data-reporter="MC-07" data-event-sequence="17" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:06Z">10:03:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="180" data-related="29" data-reporter="MC-07" data-event-sequence="16" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:03:00Z">10:03:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#29 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="170" data-related="30" data-reporter="MC-18" data-event-sequence="15" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="true" data-explanation="Telemetry gap" data-command="Claimed" data-event-title="Reporting · Interrupted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:02:50Z">10:02:50</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label console__error"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-circle-alert icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><line x1="12" x2="12" y1="8" y2="12"></line><line x1="12" x2="12.01" y1="16" y2="16"></line></svg>Reporting · Interrupted</span><span class="console__block text-caption">Telemetry gap</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="145" data-related="26" data-reporter="MC-12" data-event-sequence="14" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:02:25Z">10:02:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="120" data-related="30" data-reporter="MC-18" data-event-sequence="13" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7830 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:02:00Z">10:02:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="116" data-related="30" data-reporter="MC-18" data-event-sequence="12" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7830 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:56Z">10:01:56</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7830 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="85" data-related="26" data-reporter="MC-12" data-event-sequence="11" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7826 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:25Z">10:01:25</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7826 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="81" data-related="26" data-reporter="MC-12" data-event-sequence="10" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7826 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:21Z">10:01:21</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7826 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="75" data-related="27" data-reporter="MC-07" data-event-sequence="9" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Capacity available" data-command="Running" data-event-title="Command · Running" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:15Z">10:01:15</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Running</span><span class="console__block text-caption">Capacity available</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="66" data-related="26" data-reporter="MC-12" data-event-sequence="8" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:06Z">10:01:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="60" data-related="26" data-reporter="MC-12" data-event-sequence="7" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Air · MC-12" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:01:00Z">10:01:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#26 · Air · MC-12</span></span></button><button class="console__row event-log__row" data-observed="45" data-related="27" data-reporter="MC-07" data-event-sequence="6" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Waiting for capacity" data-command="Claimed" data-event-title="T-7827 · Queued" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:45Z">10:00:45</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7827 · Queued</span><span class="console__block text-caption">Waiting for capacity</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="41" data-related="27" data-reporter="MC-07" data-event-sequence="5" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Tutti job created" data-command="Claimed" data-event-title="T-7827 · Accepted" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:41Z">10:00:41</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">T-7827 · Accepted</span><span class="console__block text-caption">Tutti job created</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="21" data-related="27" data-reporter="MC-07" data-event-sequence="4" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:21Z">10:00:21</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="15" data-related="27" data-reporter="MC-07" data-event-sequence="3" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Studio · MC-07" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:15Z">10:00:15</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#27 · Studio · MC-07</span></span></button><button class="console__row event-log__row" data-observed="6" data-related="30" data-reporter="MC-18" data-event-sequence="2" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Connector confirmed" data-command="Claimed" data-event-title="Command · Claimed" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:06Z">10:00:06</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Claimed</span><span class="console__block text-caption">Connector confirmed</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button><button class="console__row event-log__row" data-observed="0" data-related="30" data-reporter="MC-18" data-event-sequence="1" aria-keyshortcuts="ArrowUp ArrowDown Home End" data-machine="Mini · MC-18" data-fault="false" data-explanation="Receipt saved" data-command="Ready" data-event-title="Command · Ready" data-receipt="2026-12-22 · Receipt time unavailable" aria-pressed="false" tabindex="-1"><span class="event-log__time mono"><time datetime="2026-12-22T10:00:00Z">10:00:00</time><span data-tie="true" hidden=""></span></span><span class="console__grow"><span class="event-log__label">Command · Ready</span><span class="console__block text-caption">Receipt saved</span><span class="console__block text-caption mono">#30 · Mini · MC-18</span></span></button></div><div class="empty" data-no-events="true" hidden=""><p class="empty__text" data-blank-events="true">No events in this interval.</p><button class="btn btn--sm" data-all-events="true" hidden="">Show all events</button></div></section></div>'
  };

  // layout-browser.ts
  var active = /* @__PURE__ */ new WeakSet();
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
    const get = (s) => shell.querySelector(s);
    const rows = () => Array.from(grid.querySelectorAll(":scope > [data-tile-id]"));
    const tiles = () => rows().map((row) => JSON.parse(row.dataset.tile));
    const opener = get('[aria-label="Edit layout"]');
    const scope = get('[aria-label="Machine filter"]'), span = get('[aria-label="Trailing range"]');
    const review = get("[data-playback]");
    const live = get("[data-live-return]");
    const board = get("[data-choose-board] bdi")?.textContent || "Home lab";
    const scene = grid.dataset.gridScene;
    const notice = get("[data-layout-notice]");
    const controls = bindGrid(grid, scene);
    const saved = readLayout(board);
    let revision = saved?.revision || 0;
    const base = /* @__PURE__ */ new Map();
    for (const row of rows()) if (!base.has(row.dataset.kind)) base.set(row.dataset.kind, row);
    function update(placement) {
      const old = new Map(rows().map((el) => [el.dataset.tileId, el]));
      const count = get("[data-count-panel]") || base.get("Job counts")?.querySelector("[data-count-panel]");
      const focus = grid.dataset.maximized;
      const next = [];
      for (const tile of placement) {
        const source = types.includes(tile.kind) && tile.format !== "Default" ? "Job counts" : tile.kind;
        let row = old.get(tile.id);
        const existing = row && row.dataset.kind === tile.kind;
        if (!existing) {
          const original = base.get(source) || template(samples[source] || samples["Job counts"]);
          row = original.cloneNode(true);
          row.querySelector("[data-maximize]").id = "focus-" + tile.id;
          row.removeAttribute("hidden");
          row.querySelectorAll("[data-rebind-counts]").forEach((el) => el.removeAttribute("data-rebind-counts"));
        }
        row.dataset.tileId = tile.id;
        row.dataset.tile = JSON.stringify(tile);
        row.dataset.kind = tile.kind;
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
          info.textContent = "This type is no longer installed. Its place and settings are kept. Use Edit layout to remove it.";
          section.append(name, note, info);
          row.querySelector(".console__tile")?.replaceWith(section);
        } else if (tile.format !== "Default") {
          const panel = row.querySelector("[data-count-panel]");
          const input = JSON.parse((count || panel).dataset.input);
          input.table = existing && JSON.parse(panel.dataset.input).table || false;
          input.metrics = tile.metric === "Active" ? ["active"] : tile.metric === "Waiting" ? ["waiting"] : ["active", "waiting"];
          input.format = tile.format;
          panel.dataset.input = JSON.stringify(input);
          panel.querySelector(".panel__title").textContent = tile.title;
        } else if (tile.kind !== tile.title) {
          const caption = document.createElement("strong");
          caption.className = "tile-grid__title";
          caption.textContent = tile.title;
          row.querySelector(".tile-grid__focus").after(caption);
        }
        old.delete(tile.id);
        next.push({ row, existing, requested: tile.format !== "Default" });
      }
      for (const row of old.values()) row.remove();
      for (const { row } of next) grid.append(row);
      controls.sync();
      for (const { row, existing, requested } of next) {
        if (!existing || requested) document.dispatchEvent(new CustomEvent("layout-mounted", { detail: row }));
      }
      return focus && !placement.some((t) => t.id === focus);
    }
    function showMessage() {
      if (!notice) return;
      notice.hidden = false;
      notice.dataset.warning = "false";
      notice.querySelector("[data-notice-body]").textContent = review ? "Layout saved. Review remains read-only." : "Layout saved for " + board + ".";
    }
    function edit(entry) {
      const view = entry ? entry.closest(".console__dialog") : template(layout_sample_default);
      if (!entry) shell.after(view);
      shell.inert = true;
      const editor = view.querySelector("[data-layout-editor]");
      const origin = new URLSearchParams(location.search);
      const selected = Number(get("[data-run-row][aria-pressed=true]")?.dataset.runRow || 0);
      const previous = live?.querySelector("[data-return-target]")?.textContent.includes("#34");
      const fields = entry ? JSON.parse(entry.dataset.setup) : {
        board,
        review: !!review,
        scene: "",
        time: get('[aria-label="Review time (UTC)"]')?.value || "",
        scope: review ? origin.get("liveMachine") || (previous ? "MC-07" : saved?.scope || "") : scope?.value || "",
        selected: review ? Number(origin.get("liveRun") || (previous ? 34 : saved?.selected || 0)) : selected,
        range: review ? Number(origin.get("liveRange") || (previous ? 300 : saved?.range || 900)) : Number(span?.value || 900),
        table: review ? origin.has("liveTable") ? origin.get("liveTable") === "1" : !!saved?.table : !!get('[data-kind="Job counts"] [data-count-view=table][aria-pressed=true]'),
        faults: review ? origin.has("liveFaults") ? origin.get("liveFaults") === "1" : !!saved?.faults : get("[data-event-log]")?.dataset.faults === "true"
      };
      const setup = { ...fields, tiles: tiles(), revision };
      editor.dataset.setup = JSON.stringify(setup);
      const stop = bindLayout(editor, setup, (placement, value) => {
        revision = value;
        const removed = update(placement);
        close(!!removed);
        showMessage();
      });
      const close = (removed = false) => {
        stop();
        view.remove();
        shell.inert = false;
        if (!removed) opener?.focus({ preventScroll: true });
      };
      view.addEventListener("change", (e) => e.stopPropagation());
      view.addEventListener("click", (e) => {
        e.stopPropagation();
        if (e.target.closest(".dialog__close,[data-layout-cancel]")) close();
      });
      view.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.preventDefault();
          e.stopPropagation();
          close();
          return;
        }
        if (e.key !== "Tab") return;
        e.stopPropagation();
        const controls2 = Array.from(view.querySelectorAll('button:enabled,input:enabled,textarea:enabled,select:enabled,[tabindex="0"]')).filter((el) => !el.closest("[inert]") && el.getClientRects().length);
        const first = controls2[0], last = controls2[controls2.length - 1];
        if (e.shiftKey && document.activeElement === first || !e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        }
      });
      if (!entry) view.querySelector("[data-tile-type]").focus();
    }
    const initial = shell.nextElementSibling?.querySelector("[data-layout-editor]");
    const query = new URLSearchParams(location.search);
    const restoreScope = scene === "Live" && query.get("focus") !== "review" && !query.has("allMachines");
    const standard = scene === "Live" || scene === "Local owner" || scene.startsWith("Live machine · ");
    if (saved && (standard || scene === "Layout" || scene === "Review" || !!review && !initial)) {
      update(saved.tiles);
      const restores = restoreScope && saved.scope && scope && saved.scope !== scope.value && Array.from(scope.options).some((o) => o.value === saved.scope);
      if (restores) {
        window.setTimeout(() => {
          if (!scope.isConnected) return;
          const screen = { "MC-07": "live/machine", "MC-12": "live/filter-air", "MC-18": "live/filter-mini", "MC-24": "live/filter-pro" }[saved.scope];
          if (screen) document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen } }));
        }, 0);
      } else if (!review && !initial && span) {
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
    if (initial) edit(initial);
    opener?.addEventListener("click", (e) => {
      e.stopPropagation();
      if (notice) notice.hidden = true;
      edit(null);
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
