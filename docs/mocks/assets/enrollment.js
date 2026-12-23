// Offline handoff examples. DEMO is intentionally invalid. No enrollment uses a live endpoint.
"use strict";
(() => {
  // shared/mission/bindPair.ts
  function bindPair(root, actions) {
    const dialog = root.closest("[role=dialog]");
    const el = (s) => dialog.querySelector(s);
    const btn = (name) => el('[data-pair="' + name + '"]');
    const scene = (root.dataset.scene || "").replace("Pairing · ", "");
    const notice = el("[data-pair-status]");
    const code = el("[data-pair-value]");
    const info = el("[data-copy-note]");
    const controller = new AbortController();
    const options = { signal: controller.signal };
    let stage = scene;
    let revision = Number(root.dataset.issue || 0) + (scene === "new code" ? 1 : 0);
    let visible = ["revealed", "copied", "manual selection"].includes(scene);
    let confirmation = stage === "check replacement";
    let copied = scene === "copied";
    let manual = scene === "manual selection";
    let closed = false;
    const success = () => ["identity confirmed", "first installation confirmed", "first report pending", "matching name", "redeemed"].includes(stage);
    function draw() {
      const ready = success();
      const expired = stage === "expired";
      const busy = ["creating", "checking list"].includes(stage);
      const blocked = stage === "board inaccessible";
      const unsafe = ["replacement uncertain", "rejected", "already used", "lost connection", "generation failed"].includes(stage);
      const waiting = ["no enrollment yet", "first installation pending"].includes(stage);
      const active = !(ready || expired || busy || unsafe || blocked || confirmation);
      const sample = "DEMO" + String(8123 + revision).padStart(4, "0") + "6B" + String(101117 + revision);
      const message = confirmation ? "Review the impact before replacing the code." : ready ? stage === "first report pending" ? "Paired · Waiting for the first advertisement." : "Pairing confirmed. Check the installation." : busy ? stage === "creating" ? "Generating one code…" : "Checking the machine list…" : blocked ? "Board access is no longer available. Close this panel and choose an accessible board." : expired ? "This code expired at 10:15:00 UTC. Generate a new one to continue." : stage === "generation failed" ? "Could not generate a code. No new pairing was confirmed." : stage === "replacement uncertain" ? "Replacement could not be confirmed. Do not use the previous code. Generate a new one when connected." : stage === "lost connection" ? "Connection lost. Check the machine list before requesting another code." : stage === "already used" ? "This code was already redeemed. Check Machines before pairing another installation." : stage === "rejected" ? "The connector did not enroll. The code may be expired, replaced or already used. Check this board before trying again." : stage === "lookup failed" ? "The check failed. Retry the lookup without replacing the code." : stage === "last minute" ? "Less than one minute remains. Replace the code if setup needs longer." : stage === "new code" ? "Replacement ready. The old code is invalid." : stage === "second installation" ? "Use a new code and a separate journal for the next installation." : waiting ? "Waiting for the connector. No new machine has appeared." : "A code is ready. Only successful redemption adds a machine.";
      notice.textContent = message;
      notice.dataset.tone = ready ? "success" : blocked || unsafe || expired || stage === "lookup failed" ? "danger" : stage === "last minute" ? "warning" : "normal";
      notice.setAttribute("role", notice.dataset.tone === "danger" ? "alert" : "status");
      root.setAttribute("aria-busy", String(busy));
      el(".pair-machine__handoff").hidden = !active;
      el(".pair-machine__verified").hidden = !ready;
      el(".pair-machine__replace").hidden = !confirmation;
      code.hidden = !active || !visible;
      code.textContent = code.hidden ? "" : sample;
      el("[data-pair-mask]").hidden = visible;
      btn("reveal").textContent = visible ? "Hide code" : "Reveal code";
      const expires = stage === "last minute" ? "10:15:42" : "10:" + String(25 + revision % 30).padStart(2, "0") + ":00";
      el("[data-pair-expiration]").textContent = "Expires " + expires + " UTC";
      info.hidden = !copied && !manual;
      info.textContent = copied ? "Example code copied. Keep it private." : manual ? "Copy unavailable. Select the example code and copy it manually." : "";
      btn("leave").hidden = confirmation || ready;
      btn("check").hidden = !active && stage !== "lost connection";
      btn("check").textContent = waiting ? "Check again" : stage === "lookup failed" || stage === "lost connection" ? "Retry check" : "Check pairing";
      btn("generate").hidden = !(expired || unsafe && stage !== "lost connection");
      btn("generate").textContent = stage === "generation failed" ? "Retry generation" : "Generate new code";
      btn("done").hidden = !(ready || stage === "already used" || stage === "rejected");
      btn("keep").hidden = btn("replace").hidden = !confirmation;
    }
    function focus(name) {
      btn(name).focus();
    }
    function hide() {
      visible = copied = manual = false;
      code.textContent = "";
    }
    function keep() {
      confirmation = false;
      if (stage === "check replacement") stage = "Pair machine";
      draw();
      focus("ask");
    }
    function leave() {
      if (confirmation) return keep();
      closed = true;
      hide();
      if (success()) actions.done();
      else actions.close();
    }
    const setup = el(".pair-machine__setup");
    setup.open = scene === "connector setup" || scene === "private handoff";
    dialog.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.stopPropagation();
      e.preventDefault();
      leave();
    }, options);
    dialog.addEventListener("click", async (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      e.stopPropagation();
      if (b.matches(".dialog__close") || b === btn("leave")) return leave();
      if (b === btn("done")) return actions.done();
      if (b === btn("keep")) return keep();
      if (b === btn("ask")) {
        hide();
        confirmation = true;
        draw();
        focus("keep");
        return;
      }
      if (b === btn("replace") || b === btn("generate")) {
        actions.replace();
        revision++;
        hide();
        confirmation = false;
        stage = "new code";
        draw();
        focus("reveal");
        return;
      }
      if (b === btn("reveal")) {
        visible = !visible;
        if (!visible) hide();
        draw();
      }
      if (b === btn("copy")) {
        const stamp = revision;
        const value = "DEMO" + String(8123 + revision).padStart(4, "0") + "6B" + String(101117 + revision);
        try {
          if (!navigator.clipboard) throw new Error("unavailable");
          await navigator.clipboard.writeText(value);
          if (closed || controller.signal.aborted || confirmation || stamp !== revision || success()) return;
          copied = true;
          manual = false;
          draw();
        } catch {
          if (closed || controller.signal.aborted || confirmation || stamp !== revision || success()) return;
          visible = manual = true;
          copied = false;
          draw();
          code.focus();
          const range = document.createRange();
          range.selectNodeContents(code);
          const selection = window.getSelection();
          selection?.removeAllRanges();
          selection?.addRange(range);
        }
      }
      if (b === btn("check")) {
        hide();
        if (["no enrollment yet", "first installation pending"].includes(stage)) {
          stage = "identity confirmed";
          actions.confirm();
          draw();
          focus("done");
        } else {
          stage = "no enrollment yet";
          draw();
          focus("check");
        }
      }
    }, options);
    draw();
    return () => {
      closed = true;
      controller.abort();
    };
  }

  // shared/mission/bindRevocation.ts
  function bindRevocation(root, actions) {
    const dialog = root.closest("[role=dialog]");
    const find2 = (selector) => dialog.querySelector(selector);
    const button = (key) => find2('[data-revoke="' + key + '"]');
    const events = new AbortController();
    const cfg = { signal: events.signal };
    const state2 = root.dataset.scene?.replace("Revocation · ", "") || "";
    const missing = root.dataset.missing === "true";
    let completed = state2 === "access revoked";
    let checking = state2 === "result unknown" || state2 === "disconnected";
    let reviewed = false;
    const unavailable = state2 === "revoking";
    const msg = find2("[data-revoke-status]");
    function draw() {
      const done = completed || missing;
      const failed = state2 === "refused" && !reviewed;
      msg.textContent = completed ? "Access revoked. This installation can no longer check in, claim work or report progress." : missing ? state2 === "different installation" ? "The original ID is gone. The machine with the same name is a different installation. Its access is unchanged." : "Already removed. No further change is needed." : unavailable ? "Removing access for this installation…" : checking ? state2 === "result unknown" ? "The response was lost. Check the pairing before deciding whether to try again." : "Connection interrupted. Check this pairing again before confirming." : failed ? "Could not revoke access. This pairing is still active. Check the installation and try again." : reviewed ? "Still paired. Review the impact before confirming." : "This stops future access on this board. It cannot cancel work already accepted by Tutti.";
      msg.dataset.tone = completed ? "success" : missing ? "normal" : failed || checking ? "danger" : "warning";
      msg.setAttribute("role", failed || checking ? "alert" : "status");
      root.setAttribute("aria-busy", String(unavailable));
      find2("[data-revoke-effect]").hidden = done;
      find2("[data-revoke-after]").hidden = !done;
      button("confirm").hidden = done || checking;
      button("confirm").disabled = unavailable;
      button("confirm").textContent = unavailable ? "Revoking…" : "Confirm revocation";
      button("refresh").hidden = !checking || done;
      button("cancel").hidden = done;
      button("cancel").textContent = unavailable ? "Close" : "Cancel";
      button("done").hidden = !done;
      button("work").hidden = !done || !["MC-07", "MC-12", "MC-18", "MC-24"].includes(find2("[data-revoke-id]").textContent || "");
    }
    const close = () => completed || missing || unavailable ? actions.done() : actions.cancel();
    dialog.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      e.preventDefault();
      e.stopPropagation();
      close();
    }, cfg);
    dialog.addEventListener("click", (e) => {
      const b = e.target.closest("button");
      if (!b || b.disabled) return;
      e.stopPropagation();
      if (b.matches(".dialog__close") || b === button("cancel")) return close();
      if (b === button("work")) return actions.work();
      if (b === button("done")) return actions.done();
      if (b === button("refresh") && checking) {
        checking = false;
        reviewed = true;
        draw();
        button("cancel").focus();
      } else if (b === button("confirm") && !completed && !missing && !checking && !unavailable) {
        completed = true;
        draw();
        actions.confirm();
        button("done").focus();
      }
    }, cfg);
    draw();
    return () => events.abort();
  }

  // enrollment-browser.ts
  var find = (s) => document.querySelector(s);
  var state = find('[name="mock:state"]').content;
  var go = (screen) => document.dispatchEvent(new CustomEvent("mock-go", { detail: { screen } }));
  var pairing = find(".pair-machine");
  var revocation = find(".revoke-machine");
  if (pairing) {
    const first = state === "first" || state.startsWith("first-");
    const paired = first ? "machines/paired" : state === "new" ? "machines/waiting" : state === "same-name" ? "machines/duplicate-pair" : state === "another" ? "machines/second" : "machines/enrolled";
    let confirmed = ["success", "new", "same-name", "first-success", "used"].includes(state);
    const previous = state === "blocked" ? "boards/empty" : first ? "machines/first" : state === "another" ? "machines/enrolled" : "machines";
    bindPair(pairing, {
      close: () => go(previous),
      done: () => go(confirmed ? paired : previous),
      confirm: () => {
        confirmed = true;
      },
      replace: () => {
      }
    });
  }
  if (revocation) {
    const id = find("[data-revoke-id]").textContent;
    const profile = { "MC-07": "machine", "MC-12": "machine/air", "MC-18": "machine/offline", "MC-24": "machine/unreachable", "MC-46": "machine/first" };
    const suffix = { "MC-07": "", "MC-12": "-air", "MC-18": "-mini", "MC-24": "-pro", "MC-46": "-cedar" };
    let confirmed = revocation.dataset.missing === "true";
    bindRevocation(revocation, {
      work: () => go("board/after-" + { "MC-07": "studio", "MC-12": "air", "MC-18": "mini", "MC-24": "pro" }[id]),
      cancel: () => go(state === "renamed" ? "machine/renamed" : state === "duplicate" ? "machine/same-name" : profile[id]),
      done: () => go(!confirmed ? "machines" : state === "first" ? "machines/last-removed" : "machines/removed" + suffix[id]),
      confirm: () => {
        confirmed = true;
      }
    });
  }
})();
