// Workflow walkthrough shared with Magic Patterns. Only fixture keys and choices follow this tab.
"use strict";
(() => {
  // shared/mission/workflowCatalog.ts
  var definitions = {
    "Build v3.4": [["repo", "Repository", true], ["revision", "Revision", false]],
    "Build v3.5": [["repo", "Repository", true], ["branch", "Branch", true]],
    "Test v2.1": [["repo", "Repository", true], ["suite", "Suite", true], ["env", "Environment", false]],
    "Test v2.0": [["repo", "Repository", true], ["tests", "Test filter", false]],
    "Report v1.0": [],
    "Release v4.0": [
      ["repo", "Repository", true],
      ["revision", "Revision", true],
      ["tag", "Release tag", true],
      ["channel", "Distribution channel", true],
      ["description", "Release note", false],
      ["region", "Region", false],
      ["owner", "Reviewer", false]
    ]
  };
  var advertised = (m, key2) => !!key2 && m.cap.split(" · ").includes(key2);
  var isNewVersion = (scene) => [
    "Workflow · choose replacement",
    "Workflow · new required branch",
    "Workflow · replacement validated",
    "Workflow · workflow withdrawn"
  ].includes(scene) || scene.endsWith("replacement");
  function workflowFleet(scene, machines, fresh = isNewVersion(scene)) {
    if (!scene.startsWith("Workflow") && !["Command", "Conflicting retry", "Lost response", "Version changed", "Offline target"].includes(scene)) return machines;
    return machines.filter((m) => scene !== "Workflow · removed machine" || m.id !== "MC-07").map((m) => {
      let { cap, health, name } = m;
      if (m.id === "MC-07") {
        if (!cap.includes("Report v1.0") && cap !== "Prompts") cap += " · Report v1.0 · Release v4.0";
        if (fresh) cap = cap.replace("Build v3.4 · ", scene === "Workflow · workflow withdrawn" ? "" : "Build v3.5 · ");
        if (scene === "Workflow · workflows only") cap = cap.replace("Prompts · ", "");
      }
      if (scene === "Workflow · nothing approved" || scene === "Workflow · prompts only" && m.id === "MC-12") cap = "Prompts";
      if (scene === "Workflow · no available matches") health = "Offline";
      if (scene === "Workflow · renamed target") name = m.id === "MC-07" ? "Office" : m.id === "MC-12" ? "Studio" : m.name;
      return { ...m, cap, name, health };
    });
  }
  function catalogFor(machines, pin) {
    return Object.keys(definitions).filter((key2) => machines.some((m) => (!pin || m.id === pin) && advertised(m, key2)));
  }
  var retained = (values, version) => Object.fromEntries(
    (definitions[version] || []).map(([key2]) => [key2, values[key2] || ""])
  );

  // shared/mission/workflowViews.ts
  var recoveringFlow = (s) => s === "Lost response" || s === "Conflicting retry" || s === "Workflow · recovering" || s === "Workflow · retry ready" || s.startsWith("Workflow · changed ");

  // shared/mission/workflowDraft.ts
  function exampleWorkflow(scene) {
    const state2 = scene.replace("Workflow · ", "");
    const pin = {
      "Offline target": "MC-18",
      "API unavailable": "MC-24",
      "mismatched target": "MC-12",
      "workflows only": "MC-07",
      "removed machine": "MC-07",
      "fixed target": "MC-07",
      "renamed target": "MC-07",
      "changed pin": "MC-12",
      "prompts only": "MC-12",
      "Version changed": "MC-07",
      "catalog unavailable": "MC-07",
      "refreshing catalog": "MC-07",
      "choose replacement": "MC-07",
      "new required branch": "MC-07",
      "replacement validated": "MC-07",
      "workflow withdrawn": "MC-07"
    }[state2] || "";
    const empty = ["Command", "local owner", "another request", "No workflows yet", "nothing approved", "prompts only", "workflow withdrawn", "choose replacement"].includes(state2);
    const version = empty ? "" : state2 === "many inputs" ? "Release v4.0" : state2 === "no inputs" ? "Report v1.0" : state2 === "API unavailable" ? "Test v2.0" : ["multiple required fields", "blank suite", "mismatched target", "changed version"].includes(state2) ? "Test v2.1" : ["new required branch", "replacement validated"].includes(state2) ? "Build v3.5" : "Build v3.4";
    const repo = state2 === "missing repository" ? "  " : state2 === "changed inputs" || state2 === "Conflicting retry" ? "team/native" : state2 === "long value" ? "engineering/desktop-tools-integration-checks-for-extended-release-verification" : state2 === "translated value" ? "فريق/الواجهة" : "team/web";
    const values = retained({
      repo,
      revision: "a45b2c",
      suite: state2 === "blank suite" ? "  " : "smoke",
      branch: state2 === "replacement validated" ? "main" : "",
      tag: "v1.0",
      channel: "preview",
      description: "Verify mobile keyboard controls",
      owner: "Design review"
    }, version || (["choose replacement", "workflow withdrawn"].includes(state2) ? "Build v3.4" : ""));
    return { pin, version, values, share: ["changed sharing", "final answer requested"].includes(state2) };
  }

  // shared/mission/bindWorkflow.ts
  function bindWorkflow(root, actions) {
    const dialog = root.closest("[role=dialog]");
    const el2 = (s) => dialog.querySelector(s);
    const button = (action) => el2("[data-flow-" + action + "]");
    const scene = root.dataset.scene;
    let fleet = workflowFleet(scene, JSON.parse(root.dataset.fleet));
    let { pin, version, values, share } = exampleWorkflow(scene);
    const assignment = el2("#workflow-target");
    const picker = el2("#workflow-version");
    const policy = el2("#answer-share");
    const fields = el2("[data-flow-fields]");
    const list = el2("[data-flow-pool]");
    const message = el2(".workflow-editor__message");
    const match = el2("#flow-match");
    const run = button("run");
    const refresh = button("refresh");
    const busy = ["Workflow · sending", "Workflow · recovering"].includes(scene);
    const conflict = scene === "Conflicting retry";
    const recovering = recoveringFlow(scene);
    const empty = catalogFor(fleet, "").length === 0 && !recovering;
    const original = exampleWorkflow("Lost response");
    let stale = ["Version changed", "Workflow · refreshing catalog", "Workflow · catalog unavailable"].includes(scene);
    let fresh = isNewVersion(scene);
    let loading = scene === "Workflow · refreshing catalog";
    let interrupted = scene === "Workflow · connection interrupted";
    let failed = scene === "Workflow · not saved";
    let confirm = scene === "Workflow · unsaved changes";
    let edited = confirm;
    let note = scene === "Workflow · workflow withdrawn" ? "Build was withdrawn. Choose another approved workflow or close this form." : fresh && !version ? "Build v3.4 was replaced. Choose a version to review its inputs." : fresh ? "Repository retained. Revision removed. Branch is now required." : "";
    const wrong = scene === "Workflow · incompatible inputs";
    const invalid = new Set(["Workflow · blank suite", "Workflow · missing repository"].includes(scene) ? [scene === "Workflow · blank suite" ? "suite" : "repo"] : []);
    const events = new AbortController();
    const option = (name, key2, disabled = false) => {
      const op = new Option(name, key2);
      op.disabled = disabled;
      return op;
    };
    const make = (tag, text) => {
      const element = document.createElement(tag);
      element.textContent = text;
      return element;
    };
    let prev = null;
    const input = (key2) => el2("#wf-" + key2);
    const definition = () => wrong && pin === "MC-12" && version === "Build v3.4" ? definitions["Build v3.5"] : definitions[version] || [];
    const differences = () => [
      pin !== original.pin ? "assignment" : "",
      version !== original.version ? "version" : "",
      JSON.stringify(values) !== JSON.stringify(original.values) ? "inputs" : "",
      share !== original.share ? "sharing" : ""
    ].filter(Boolean);
    function drawFields() {
      fields.replaceChildren();
      for (const [key2, label, required] of definition()) {
        const group = document.createElement("div");
        group.className = "field";
        const field = document.createElement("input");
        field.type = "text";
        field.autocomplete = "off";
        field.spellcheck = false;
        field.dir = "auto";
        field.id = "wf-" + key2;
        field.dataset.field = key2;
        field.value = values[key2] || "";
        field.className = "input input--mono";
        field.required = required;
        const caption = make("label", label + (required ? " (required)" : " (optional)"));
        caption.className = "field__label";
        caption.setAttribute("for", field.id);
        const error = make("span", "Enter " + label.toLowerCase() + ". Spaces alone do not count.");
        error.id = field.id + "-error";
        error.className = "workflow-editor__error";
        error.hidden = true;
        group.append(caption, field, error);
        fields.append(group);
      }
    }
    function drawCatalog() {
      const machines = fleet.map((m) => option(m.name + " · " + m.id, m.id));
      if (pin && !fleet.some((m) => m.id === pin)) machines.push(option("Removed · " + pin, pin, true));
      assignment.replaceChildren(option("Any eligible", ""), ...machines);
      assignment.value = pin;
      const versions = catalogFor(fleet, pin);
      const removed = !!version && !versions.includes(version);
      const choices = versions.map((key2) => option(key2, key2));
      if (removed) choices.push(option(version + " · unavailable", version, true));
      picker.replaceChildren(option(versions.length ? "Choose a version" : "None advertised", "", true), ...choices);
      picker.value = version;
      const shortcuts = el2(".workflow-editor__options");
      shortcuts.hidden = !!version || !versions.length;
      shortcuts.replaceChildren();
      if (!version) for (const key2 of versions) {
        const pool2 = fleet.filter((m) => (!pin || pin === m.id) && advertised(m, key2));
        const b = document.createElement("button");
        b.className = "workflow-editor__choice";
        b.dataset.version = key2;
        const inputs = definitions[key2].filter((field) => field[2]).map((field) => field[1]);
        const availability = pool2.filter((m) => m.health === "Online").length;
        b.append(
          make("strong", key2),
          make("span", availability + " of " + pool2.length + " online"),
          make("small", inputs.length ? inputs.length + " required · " + inputs.join(", ") : "No inputs required")
        );
        shortcuts.append(b);
      }
      const pool = fleet.filter((m) => advertised(m, version));
      list.replaceChildren();
      for (const m of pool) {
        const b = document.createElement("button");
        b.className = "workflow-editor__machine";
        b.dataset.choose = m.id;
        b.setAttribute("aria-pressed", String(m.id === pin));
        const name = make("span", m.name + " · " + m.id);
        name.className = "mono";
        b.append(name, make("span", m.health === "Unreachable" ? "Tutti unavailable" : m.health));
        list.append(b);
      }
      el2("[data-match-count]").textContent = pool.length + " matching " + (pool.length === 1 ? "machine" : "machines") + " · " + pool.filter((m) => m.health === "Online").length + " online";
      el2(".workflow-editor__pool").hidden = pool.length === 0 || stale;
      policy.checked = share;
      drawFields();
      update();
    }
    function update() {
      const machine = fleet.find((m) => m.id === pin);
      const missingPin = !!pin && !machine;
      const catalog = catalogFor(fleet, pin);
      const removed = !!version && !catalog.includes(version);
      const inconsistent = wrong && version === "Build v3.4" && !pin;
      const locked = busy || loading || conflict;
      const changed = recovering ? differences() : [];
      const same = recovering && !changed.length;
      const options = definition();
      const required = options.filter((x) => x[2]);
      const missing = required.filter(([key2]) => !values[key2]?.trim());
      const blocked = !!(locked || missingPin || !version || removed || inconsistent || missing.length || stale || interrupted || changed.length);
      const shareNote = share ? "Request only the final step’s explicit answer. Local policy can still block sharing." : "Answer stays local. Only status and job references return.";
      el2("[data-flow-policy]").textContent = shareNote;
      const alert = conflict ? "This request was already saved with different content. Inspect the original on Board before starting a new request." : busy ? recovering ? "Recovering the original receipt…" : "Sending one request…" : loading ? "Refreshing approved versions. No work will start." : interrupted ? "Connection lost. Refresh the catalog before running. Your entries are here." : stale ? scene === "Workflow · catalog unavailable" ? "Catalog refresh failed. Retry when connected. Your entries are here." : "Studio no longer advertises Build v3.4. Refresh the catalog to see replacements." : failed ? "The board did not save this request. Check the retained inputs and try again." : recovering ? same ? "No response received. Retry the same request to recover its receipt." : "This edited request cannot recover the original receipt." : note;
      message.hidden = !alert;
      message.textContent = alert;
      message.setAttribute("role", conflict || failed || stale && !loading || interrupted ? "alert" : "status");
      el2(".workflow-editor__retry").hidden = conflict || !changed.length;
      el2("[data-flow-changes]").textContent = "Changed " + changed.join(", ") + ".";
      const waiting = !!version && !removed && !fleet.some((m) => (!pin || pin === m.id) && advertised(m, version) && m.health === "Online");
      match.textContent = missingPin ? "The assigned machine was removed. Choose another target." : stale ? "The last advertised inputs are shown below." : !catalog.length ? "This machine has no approved workflows. Choose another assignment." : removed ? (machine?.name || "This board") + " does not advertise " + version + ". Choose a matching version or machine." : inconsistent ? "The machines disagree on required inputs for this version. Select one machine to inspect its fields." : !version ? catalog.length + (catalog.length === 1 ? " approved version." : " approved versions.") + " Choose one to see all inputs." : waiting ? machine?.health === "Offline" ? machine.name + " is offline. Work will wait for " + machine.name + "." : machine ? "Local Tutti is unreachable. Work will stay pinned to " + machine.name + "." : "No matching machine is online. Work will wait for " + version + "." : machine ? machine.name + " advertises " + version + ". Only this machine can claim it." : "Any matching machine on this board can claim " + version + ".";
      match.dataset.tone = missingPin || removed || inconsistent || !catalog.length ? "danger" : waiting || stale ? "warning" : "normal";
      el2(".workflow-editor__blank").hidden = !empty;
      el2("[data-flow-help]").textContent = fleet.length ? "No approved one-time workflows are available. Check the machine catalog or save an issue to Backlog." : "Pair a machine that offers an approved workflow. You can still save an issue in Backlog.";
      el2(".workflow-editor__form").hidden = confirm || empty;
      el2(".workflow-editor__confirm").hidden = !confirm;
      el2(".workflow-editor__inputs").hidden = !version;
      el2(".answer-policy").hidden = !version;
      el2(".workflow-editor__review").hidden = !version || !options.length;
      el2("[data-flow-progress]").textContent = options.length ? required.length - missing.length + " of " + required.length + " required" : "No inputs required";
      button("first").hidden = !missing.length || locked || stale || removed;
      const preview = el2("[data-flow-preview]");
      preview.replaceChildren();
      for (const [key2, name, needed] of options) {
        const field = input(key2);
        field.disabled = locked || stale;
        const problem = needed && !values[key2]?.trim() && invalid.has(key2);
        field.setAttribute("aria-invalid", String(problem));
        el2("#wf-" + key2 + "-error").hidden = !problem;
        if (problem) field.setAttribute("aria-describedby", field.id + "-error");
        else field.removeAttribute("aria-describedby");
        const value = make("dd", values[key2] || (needed ? "Missing" : "Omitted"));
        value.dir = "auto";
        preview.append(make("dt", name), value);
      }
      assignment.disabled = locked || stale;
      picker.disabled = locked || stale || !catalog.length;
      for (const b of list.querySelectorAll("button")) b.disabled = locked;
      policy.disabled = locked || stale;
      refresh.hidden = !stale && !interrupted || conflict;
      refresh.disabled = locked;
      button("keep").hidden = button("discard").hidden = !confirm;
      button("cancel").hidden = confirm;
      button("cancel").textContent = busy || conflict || empty ? "Close" : "Cancel";
      button("inspect").hidden = !conflict;
      run.hidden = confirm || conflict || empty;
      run.disabled = blocked;
      run.textContent = busy ? recovering ? "Recovering…" : "Sending…" : same ? "Retry request" : "Run";
      root.setAttribute("aria-busy", String(busy || loading));
      const summary = el2(".workflow-editor__summary");
      summary.hidden = !version || locked || stale || removed || !!changed.length;
      summary.textContent = missing.length ? "Complete " + missing.map((x) => x[1]).join(" and ") + " to continue." : inconsistent || interrupted || missingPin ? "Resolve the assignment or catalog before running." : same ? "Retry uses the original request ID and inputs." : "Run sends " + version + " to Ready · " + (pin ? machine?.name + " · " + pin : "Any eligible") + ".";
    }
    function keep() {
      confirm = false;
      update();
      (prev && prev.isConnected && prev.getClientRects().length ? prev : assignment).focus();
    }
    function cancel() {
      if (confirm) return keep();
      if (!edited || conflict || busy || recovering) return actions.close();
      prev = document.activeElement;
      confirm = true;
      update();
      button("keep").focus();
    }
    const config = { signal: events.signal };
    dialog.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      cancel();
    }, config);
    dialog.addEventListener("input", (event) => {
      const field = event.target;
      const key2 = field.dataset.field;
      if (!key2 || !definition().some(([name]) => key2 === name)) return;
      edited = true;
      failed = false;
      invalid.add(key2);
      values[key2] = field.value;
      update();
    }, config);
    dialog.addEventListener("change", (event) => {
      if (event.target === assignment) pin = assignment.value;
      else if (event.target === picker) {
        const previous = version;
        version = picker.value;
        const prior = Object.keys(values);
        const old = definitions[previous] || definitions["Build v3.4"];
        const retired = old.filter(([key2]) => prior.includes(key2) && !!values[key2] && !definition().some((x) => x[0] === key2)).map((x) => x[1]);
        values = retained(values, version);
        invalid.clear();
        note = version === "Build v3.5" && fresh ? "Repository retained. Revision removed. Branch is now required." : retired.length ? "Removed " + retired.join(", ") + ". Only fields for " + version + " are included." : "";
      } else if (event.target === policy) share = policy.checked;
      else return;
      edited = true;
      failed = false;
      if (event.target === assignment && wrong) values = Object.fromEntries(definition().map(([key2]) => [key2, values[key2] || ""]));
      if (event.target === policy) update();
      else drawCatalog();
    }, config);
    dialog.addEventListener("click", (event) => {
      const b = event.target.closest("button");
      if (!b || b.disabled) return;
      event.stopPropagation();
      if (b === button("keep")) return keep();
      if (b === button("discard")) return actions.close();
      if (b.matches(".dialog__close,[data-flow-cancel]")) return cancel();
      if (b === button("inspect") || b === button("check")) return actions.inspect();
      if (b === button("machines")) return actions.machines();
      if (b === button("issue")) return actions.issue();
      if (b === button("restore")) {
        ;
        ({ pin, version, values, share } = exampleWorkflow("Lost response"));
        invalid.clear();
        note = "";
        drawCatalog();
        run.focus();
      }
      if (b.dataset.version) {
        picker.value = b.dataset.version;
        picker.dispatchEvent(new Event("change", { bubbles: true }));
        (fields.querySelector("input") || policy).focus();
      }
      if (b.dataset.choose) {
        pin = b.dataset.choose;
        if (wrong) values = Object.fromEntries(definition().map(([key2]) => [key2, values[key2] || ""]));
        edited = true;
        drawCatalog();
        assignment.focus();
      }
      if (b === refresh) {
        if (!interrupted) {
          fleet = workflowFleet(scene, fleet, true);
          fresh = true;
          version = "";
          note = "Build v3.4 was replaced. Choose a version to review its inputs.";
        } else note = "Catalog verified. Check the retained values before running.";
        stale = false;
        interrupted = false;
        loading = false;
        drawCatalog();
        picker.focus();
      }
      if (b === button("first")) {
        const missing = definition().find(([key2, , required]) => required && !values[key2]?.trim());
        if (missing) {
          invalid.add(missing[0]);
          update();
          input(missing[0]).focus();
        }
      }
      if (b === run && !run.disabled) {
        run.disabled = true;
        actions.send(version, pin, share, recovering, fleet);
      }
    }, config);
    el2(".workflow-editor__review").open = ["Workflow · review inputs", "Workflow · long value", "Workflow · translated value"].includes(scene);
    el2(".workflow-editor__pool").open = scene === "Workflow · matching machines";
    drawCatalog();
    if (confirm) button("keep").focus();
    return () => events.abort();
  }

  // flow-browser.ts
  if (window !== window.top && new URLSearchParams(location.search).get("preview") === "1") document.body.inert = true;
  var el = (s) => document.querySelector(s);
  var state = el('[name="mock:state"]').content;
  var screen = el('[name="mock:screen"]').content;
  var go = (screen2, command = false) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen: screen2, command } }));
  var form = el(".workflow-editor");
  var key = "mission.gallery.command";
  var names = { "MC-07": "Studio", "MC-12": "Air", "MC-18": "Mini", "MC-24": "Pro" };
  var suffix = { "Test v2.0": "-pro", "Test v2.1": "-test", "Report v1.0": "-report", "Release v4.0": "-large", "Build v3.5": "-updated" };
  if (form) {
    const first = state === "empty";
    bindWorkflow(form, {
      close: () => go(first ? "live/empty" : "live"),
      inspect: () => go("board/flow"),
      issue: () => go(first ? "issue/first" : "issue"),
      machines: () => go(first ? "machines/first" : "machines"),
      send: (version, target, share, recovered, fleet) => {
        const match = fleet.find((m) => m.id === target);
        const waiting = !fleet.some((m) => (!target || m.id === target) && m.cap.includes(version) && m.health === "Online");
        try {
          sessionStorage.setItem(key, JSON.stringify({ kind: "flow", target, share, version, recovered, waiting, name: match?.name }));
        } catch {
        }
        const screen2 = state === "another" ? "-another" : suffix[version] || (recovered ? "-recovered" : target === "MC-18" ? "-mini" : target === "MC-07" ? "-studio" : target === "MC-12" ? "-air" : share ? "-shared" : "");
        go("receipt/flow" + screen2, true);
      }
    });
  } else {
    let route2 = function(e, url) {
      e.stopImmediatePropagation();
      go(url, true);
    };
    route = route2;
    let record;
    try {
      if (new URLSearchParams(location.search).get("command") === "1") record = JSON.parse(sessionStorage.getItem(key));
    } catch {
    }
    const another = state === "flow-another";
    const id = another ? 36 : 35;
    const endpoint = ["flow-mini", "flow-test", "flow-pro", "flow-large", "flow-report", "flow-updated", "flow-another"].includes(state) ? state : "flow";
    const board = "board/" + endpoint;
    const live = "live/" + endpoint;
    const inspect = "result/" + endpoint;
    if (record?.kind === "flow") {
      const { target, share, recovered, name, waiting, version } = record;
      const label = target ? (name || names[target]) + " · " + target : "Any eligible";
      const put = (s, t) => {
        const x = el(s);
        if (x) x.textContent = t;
      };
      put("[data-command-policy]", share ? "Requested · Local policy applies" : "Off");
      put("[data-command-pin]", label);
      put("[data-flow-receipt]", version);
      if (recovered) put(".command-receipt__message", "Original receipt recovered. No second workflow was created.");
      put("[data-command-wait]", target ? waiting ? target === "MC-24" ? "Local Tutti is unavailable. The workflow remains pinned." : "Target offline. Ready work will wait for " + name + "." : "Waiting for this machine to claim " + version + "." : waiting ? "Waiting for a machine advertising " + version + "." : "No machine has claimed this version.");
      const card = el('[data-work="' + id + '"]');
      if (card) {
        card.querySelector(".work-card__assign .mono").textContent = label;
        card.dataset.target = target;
        card.dataset.search = card.textContent.toLowerCase();
      }
      if (screen === "live" || screen === "result") {
        for (const m of document.querySelectorAll("[data-release-machine]")) m.hidden = target ? target !== m.dataset.releaseMachine : m.dataset.eligible !== "true";
        put('.console__row[aria-pressed="true"] .text-caption .mono', label);
        put(".console__tile .empty__text", "Run #" + id + " · " + label + ". No job observations yet.");
        put("[data-claim-note]", target ? "Assigned target · Waiting for its claim." : "No claim yet. An eligible machine must accept this work.");
        for (const item of document.querySelectorAll(".console__row .console__grow")) {
          if (item.textContent.startsWith("Ready · ")) item.lastElementChild.textContent = "#" + id + " · " + label;
        }
      }
    }
    el('[data-work="' + id + '"]')?.addEventListener("click", (e) => route2(e, inspect));
    const from = new URLSearchParams(location.search).get("from");
    const back = screen === "result" && from === board ? board : live;
    if (screen === "result" || screen === "receipt") document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") route2(e, back);
    });
    document.addEventListener("click", (e) => {
      const b = e.target.closest("button:enabled");
      if (!b) return;
      const action = (b.getAttribute("aria-label") || b.textContent).trim();
      if (action === "Run workflow") return route2(e, "workflow/another");
      if (action === "Show on Board" || action === "Board") return route2(e, board);
      if (action === "Live" || action === "Follow run") return route2(e, live);
      if (action === "Close") return route2(e, back);
      if (b.closest("main") && (action === "Open timeline" || action.includes("#" + id))) route2(e, inspect);
    });
  }
  var route;
})();
