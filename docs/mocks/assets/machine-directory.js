// Machine directory and read-only peer interactions shared with the Magic Patterns source.
"use strict";
(() => {
  // pair-review.html
  var pair_review_default = '<div class="dialog console__dialog">\n<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header">\n<h2 class="dialog__heading dialog__title" id="modal-title">Pair machine</h2>\n<button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div data-scene="Pair machine" class="pair-machine" data-issue="0" aria-busy="false"><div class="pair-machine__scope"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-link2 lucide-link-2 icon" aria-hidden="true"><path d="M9 17H7A5 5 0 0 1 7 7h2"></path><path d="M15 7h2a5 5 0 1 1 0 10h-2"></path><line x1="8" x2="16" y1="12" y2="12"></line></svg><bdi data-command-board="true">Home lab</bdi><span>One installation</span></div><div class="pair-machine__notice" role="status" data-pair-status="true" data-tone="normal">A code is ready. Only successful redemption adds a machine.</div><div class="pair-machine__handoff">\n<h3>Use once on the home connector</h3><div class="pair-machine__code"><span>Example pairing code</span><code class="mono" data-pair-value="true" tabindex="0" hidden=""></code><span class="mono" data-pair-mask="true" aria-label="Pairing code hidden">•••• •••• •••• ••••</span><div class="pair-machine__controls">\n<button class="btn btn--sm" data-pair="reveal">Reveal code</button>\n<button class="btn btn--sm" data-pair="copy"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clipboard icon" aria-hidden="true"><rect width="8" height="4" x="8" y="2" rx="1" ry="1"></rect><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path></svg>Copy code</button></div>\n<p role="status" data-copy-note="true" hidden=""></p><div class="pair-machine__expires"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-clock3 lucide-clock-3 icon" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><path d="M12 6v6h4"></path></svg><span data-pair-expiration="true">Expires 10:25:00 UTC</span></div></div>\n<ol class="pair-machine__steps">\n<li>Verify the private HTTPS connection and board on the home machine.</li>\n<li>Give the code to that connector privately. Set its display name there.</li>\n<li>Start the connector, then check this board for its name and ID.</li></ol>\n<details class="pair-machine__setup"><summary>Connector setup <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary>\n<p>Set the board origin with <code>DISPATCH_URL</code> and the name with <code>DISPATCH_NAME</code>. Use a dedicated private journal for this installation.</p>\n<p>Use <code>DISPATCH_PAIR_CODE</code> for its first connection. Remove the code after enrollment and keep the journal for reconnection.</p>\n<p>Check the private certificate and hostname before pairing. Confirm the identity before enabling work polling.</p></details>\n<p class="pair-machine__hint">Use the code within ten minutes. Closing this panel hides it. A new code invalidates the previous one on this board.</p>\n<button class="btn btn--ghost btn--sm" data-pair="ask">Replace code</button></div><div class="pair-machine__replace" hidden="">\n<h3>Replace this board’s code?</h3>\n<p>The previous code will stop working immediately. A connector still waiting to enroll will need the replacement.</p>\n<p>Already paired machines keep their access.</p></div><div class="pair-machine__verified" hidden=""><div class="pair-machine__identity"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-check icon" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg>\n<h3><bdi>Cedar</bdi></h3><span class="mono" data-pair-id="true">MC-46</span></div>\n<p data-contact-result="true">Check-in received. Confirm this ID matches the intended connector before enabling work.</p>\n<p>Remove the used code from the connector and retain its private journal. The code cannot be used twice.</p></div>\n<p class="pair-machine__example">Practice pairing · This sample cannot connect a device.</p></div></div><div class="dialog__footer">\n<button class="btn btn--ghost" data-pair="leave">Close</button>\n<button class="btn btn--primary" data-pair="check">Check pairing</button>\n<button class="btn btn--primary" data-pair="generate" hidden="">Generate new code</button>\n<button class="btn btn--ghost" data-pair="keep" hidden="">Keep existing code</button>\n<button class="btn btn--primary" data-pair="replace" hidden="">Confirm replacement</button>\n<button class="btn btn--primary" data-pair="done" hidden="">View machines</button></div></section></div>';

  // approved-machine.html
  var approved_machine_default = '<div class="machine-directory__row">\n<button data-paired-machine="MC-46" data-find="Cedar MC-46" data-conditions="available    " class="machine-directory__open"><span class="machine-directory__identity"><bdi>Cedar</bdi> <span class="mono">MC-46</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-right icon" aria-hidden="true"><path d="m9 18 6-6-6-6"></path></svg></span><span class="machine-directory__checks"><strong data-tone="normal">Online</strong><span>Tutti <!---->reachable</span><span>1s ago</span></span><span class="machine-directory__summary">Prompts allowed<!----> · <!---->0<!----> <!---->workflows<!----> · <!---->0<!----> <!---->claims</span></button>\n<details class="peer-group" data-source-peer="MC-46"><summary><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network icon" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg><span>Tutti peers · <!---->Unknown</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary><div class="peer-group__content">\n<p>Reported by <bdi>Cedar</bdi> · <span class="mono">MC-46</span></p><div data-peer-list="true" role="list" aria-label="Tutti peers reported by Cedar · MC-46">\n<p role="listitem">No peer data reported. Discovery may be off or the read may have failed. Commands use the connector independently.</p></div></div></details></div><section class="machine-profile" data-machine-detail="MC-46" hidden="" aria-labelledby="machine-MC-46"><div class="machine-profile__id"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-server icon" aria-hidden="true"><rect width="20" height="8" x="2" y="2" rx="2" ry="2"></rect><rect width="20" height="8" x="2" y="14" rx="2" ry="2"></rect><line x1="6" x2="6.01" y1="6" y2="6"></line><line x1="6" x2="6.01" y1="18" y2="18"></line></svg>\n<h3 id="machine-MC-46" tabindex="-1"><bdi>Cedar</bdi></h3><span class="mono">MC-46</span></div>\n<dl class="machine-profile__facts"><div><dt>Connector</dt><dd data-connector="true">Online</dd></div><div><dt>Last check-in</dt><dd class="mono">2026-12-22 · 10:14:59 UTC</dd></div><div><dt>Local Tutti</dt><dd data-api="true">Reachable</dd></div><div><dt>Local origin</dt><dd class="mono">https://tutti.local</dd></div></dl>\n<p class="machine-profile__message" data-tone="normal">Prompts are allowed. No one-time workflows are advertised.</p><div class="machine-profile__permissions">\n<h4>Advertised capabilities</h4>\n<dl class="machine-profile__facts"><div><dt>Prompts</dt><dd>Allowed</dd></div><div><dt>Workflows</dt><dd>None advertised</dd></div></dl></div>\n<section class="machine-profile__work" aria-label="Outstanding work">\n<h4>Outstanding claims<!----> · <!---->0</h4>\n<p>No outstanding claims.</p></section>\n<details class="peer-group" data-source-peer="MC-46"><summary><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-network icon" aria-hidden="true"><rect x="16" y="16" width="6" height="6" rx="1"></rect><rect x="2" y="16" width="6" height="6" rx="1"></rect><rect x="9" y="2" width="6" height="6" rx="1"></rect><path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path><path d="M12 12V8"></path></svg><span>Tutti peers · <!---->Unknown</span><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary><div class="peer-group__content">\n<p>Reported by <bdi>Cedar</bdi> · <span class="mono">MC-46</span></p><div data-peer-list="true" role="list" aria-label="Tutti peers reported by Cedar · MC-46">\n<p role="listitem">No peer data reported. Discovery may be off or the read may have failed. Commands use the connector independently.</p></div></div></details>\n<details class="machine-profile__help"><summary>How does this connection work? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary>\n<p>The connector checks in with Mission Control. Only that installation contacts its local Tutti. After 60 seconds without a report, the connector appears offline.</p></details>\n<button class="btn btn--danger-quiet" data-machine-remove="MC-46">Revoke access</button></section>';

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

  // access-review.html
  var access_review_default = '<div class="dialog console__dialog">\n<section class="dialog__panel" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="dialog__header">\n<h2 class="dialog__heading dialog__title" id="modal-title">Revoke access</h2>\n<button class="dialog__close" aria-label="Close"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-x icon" aria-hidden="true"><path d="M18 6 6 18"></path><path d="m6 6 12 12"></path></svg></button></div><div class="dialog__body form" tabindex="0"><div class="revoke-machine" data-scene="Revoke access" data-missing="false" aria-busy="false"><div class="revoke-machine__identity"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-shield-x icon" aria-hidden="true"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m14.5 9.5-5 5"></path><path d="m9.5 9.5 5 5"></path></svg>\n<h3><bdi>Studio</bdi></h3><span class="mono" data-revoke-id="true">MC-07</span></div>\n<p class="revoke-machine__board">Board · <bdi data-command-board="true">Home lab</bdi></p><div class="pair-machine__notice" role="status" data-revoke-status="true" data-tone="warning">This stops future access on this board. It cannot cancel work already accepted by Tutti.</div><div data-revoke-effect="true">\n<h4>What changes</h4><ul class="pair-machine__steps">\n<li>This installation loses permission to check in, claim work and report on existing claims.</li>\n<li>History stays here. Work assigned to this ID stays pinned.</li>\n<li>Other pairings and their permissions are unchanged.</li></ul></div>\n<p data-revoke-after="true" hidden="">Recorded history remains available. Pairing again creates a new identity. Previous assignments stay with the old ID.</p>\n<section class="revoke-machine__work" aria-label="Affected work">\n<h4>Work tied to this ID · <!---->3</h4><ul>\n<li><bdi>#<!---->34<!----> · <!---->Verify checkout flow</bdi><span>Claimed · Reports will stop</span></li>\n<li><bdi>#<!---->32<!----> · <!---->Build release package</bdi><span>Running · Reports will stop</span></li>\n<li><bdi>#<!---->24<!----> · <!---->Review translations</bdi><span>Backlog · Assigned to this ID</span></li></ul></section>\n<details class="pair-machine__setup"><summary>What happens on the machine? <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-chevron-down icon" aria-hidden="true"><path d="m6 9 6 6 6-6"></path></svg></summary>\n<p>Inspect local Tutti for accepted jobs. Revocation cannot stop them. Check the local result before authorizing a replacement.</p></details></div></div><div class="dialog__footer">\n<button class="btn btn--ghost" data-revoke="cancel">Cancel</button>\n<button class="btn btn--danger" data-revoke="confirm">Confirm revocation</button>\n<button class="btn btn--primary" data-revoke="refresh" hidden="">Check pairing</button>\n<button class="btn" data-revoke="work" hidden="">Inspect work</button>\n<button class="btn btn--primary" data-revoke="done" hidden="">View machines</button></div></section></div>';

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

  // shared/mission/bindDirectory.ts
  function bindDirectory(root, actions) {
    const dialog = root.closest("[role=dialog]");
    const find2 = (selector) => dialog.querySelector(selector);
    const panels = () => [...root.querySelectorAll("[data-machine-detail]")];
    const rows = () => [...root.querySelectorAll("[data-paired-machine]")];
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
      for (const row of rows()) {
        const shown = matches(query.value, row.dataset.find || "") && (!filter.value || row.dataset.conditions?.split(" ").includes(filter.value));
        row.closest(".machine-directory__row").hidden = !shown;
        if (shown) total++;
      }
      summary.textContent = total + " of " + rows().length + " paired";
      clear.hidden = !query.value && !filter.value;
      find2("[data-no-machines]").hidden = total > 0 || !rows().length;
    }
    function show(selected, focus = true) {
      active = selected;
      root.dataset.active = selected;
      const detail = !!selected;
      const missing = detail && !panels().some((p) => p.dataset.machineDetail === selected);
      title.textContent = detail ? "Machine details" : "Manage machines";
      list.hidden = detail || !!pending;
      paired.hidden = detail || !!pending;
      back.hidden = !detail || !!pending || root.dataset.review === "true";
      apply.hidden = !detail || missing || !!pending || root.dataset.review === "true";
      close.hidden = detail && !back.hidden && !apply.hidden;
      find2("[data-machine-missing]").hidden = !missing || !!pending;
      for (const panel of panels()) panel.hidden = !!pending || panel.dataset.machineDetail !== selected;
      if (!focus) return;
      if (detail && !missing) find2('[data-machine-detail="' + selected + '"] h3').focus();
      else if (selected) back.focus();
      else (query?.getClientRects().length ? query : close).focus();
    }
    const previous = () => {
      const id = active;
      returnToList = false;
      show("", false);
      const from = rows().find((row) => row.dataset.pairedMachine === id && !row.closest(".machine-directory__row").hidden);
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
  var first = ["first", "paired", "last-removed"].includes(state);
  var profile = { "MC-07": "machine", "MC-12": "machine/air", "MC-18": "machine/offline", "MC-24": "machine/unreachable", "MC-46": "machine/first" };
  var filters = { "MC-07": "live/machine", "MC-12": "live/filter-air", "MC-18": "live/filter-mini", "MC-24": "live/filter-pro", "MC-46": "live/paired" };
  var source = directory?.dataset.scene || "";
  bindPeers(document.body);
  if (directory) {
    let remove2 = function(id) {
      const selected = directory.querySelector('[data-machine-detail="' + id + '"]');
      if (!selected) return;
      const template = document.createElement("template");
      template.innerHTML = access_review_default;
      const view = template.content.firstElementChild;
      const get = (s) => view.querySelector(s);
      const active = document.activeElement;
      get("[data-command-board]").textContent = directory.querySelector("[data-command-board]").textContent;
      get(".revoke-machine__identity bdi").textContent = selected.querySelector("h3").textContent;
      get("[data-revoke-id]").textContent = id;
      const jobs = [...selected.querySelectorAll("[data-claim-id]")].map((entry) => {
        const name = entry.querySelector("b").textContent;
        const state2 = entry.querySelector("span > span").textContent.split(" · ")[0];
        return [name, state2 === "Ready" ? "Ready · Stays pinned" : state2 + " · Reports will stop"];
      });
      if (id === "MC-07") jobs.push(["#24 · Review translations", "Backlog · Assigned to this ID"]);
      get(".revoke-machine__work h4").textContent = "Work tied to this ID · " + jobs.length;
      const list = get(".revoke-machine__work ul");
      list.replaceChildren();
      for (const [name, state2] of jobs) {
        const row = document.createElement("li");
        for (const [tag, value] of [["bdi", name], ["span", state2]]) {
          const child = document.createElement(tag);
          child.textContent = value;
          row.append(child);
        }
        list.append(row);
      }
      if (!jobs.length) {
        const none = document.createElement("p");
        none.textContent = "No open claims or assigned work on this board.";
        list.replaceWith(none);
      }
      const restore = () => {
        view.replaceWith(overlay);
        active?.focus({ preventScroll: true });
      };
      const revealInventory = () => {
        const total = directory.querySelectorAll("[data-paired-machine]").length - 1;
        const current = Number(id.slice(3));
        if (Number.isInteger(current) && current >= serial) serial = current + 1;
        restore();
        directory.querySelector('[data-paired-machine="' + id + '"]').closest(".machine-directory__row").remove();
        selected.remove();
        directory.querySelector(".machine-directory__scope span").textContent = total + " paired";
        directory.querySelector("#machine-search").value = "";
        directory.querySelector("#machine-condition").value = "";
        overlay.querySelector("[data-directory-back]").click();
        directory.querySelector("#machine-search").dispatchEvent(new Event("input", { bubbles: true }));
        if (!total) {
          const empty = document.createElement("div");
          empty.className = "machine-directory__empty";
          const heading = document.createElement("h3");
          heading.textContent = "No paired machines";
          const note = document.createElement("p");
          note.textContent = "Pair a home connector to receive work. Private issues can wait in Backlog.";
          empty.append(heading, note);
          directory.querySelector("[data-directory-list]").prepend(empty);
          directory.querySelector(".machine-directory__tools").hidden = true;
          overlay.querySelector("[data-directory-pair]").focus();
        } else directory.querySelector("#machine-search").focus();
      };
      overlay.replaceWith(view);
      bindRevocation(get(".revoke-machine"), { work: () => go("board/after-" + { "MC-07": "studio", "MC-12": "air", "MC-18": "mini", "MC-24": "pro" }[id]), cancel: restore, done: revealInventory, confirm: () => {
      } });
      view.addEventListener("keydown", (e) => {
        if (e.key !== "Tab") return;
        const items = [...view.querySelectorAll('button:enabled,summary,[tabindex="0"]')].filter((el) => el.getClientRects().length);
        if (e.target === items[e.shiftKey ? 0 : items.length - 1]) {
          e.preventDefault();
          items[e.shiftKey ? items.length - 1 : 0].focus();
        }
      });
      get('[data-revoke="cancel"]').focus();
    };
    remove = remove2;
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
    let serial = state === "last-removed" || state === "removed-cedar" ? 47 : 46;
    let generation = 0;
    const pair = () => {
      while (directory.querySelector('[data-paired-machine="MC-' + serial + '"]')) serial++;
      const id = "MC-" + serial++;
      const name = id === "MC-46" ? "Cedar" : "Spruce";
      const template = document.createElement("template");
      template.innerHTML = pair_review_default;
      const view = template.content.firstElementChild;
      const get = (s) => view.querySelector(s);
      const root = get(".pair-machine");
      root.dataset.issue = String(++generation);
      if (id !== "MC-46") root.dataset.scene = "Pairing · second installation";
      get("[data-pair-id]").textContent = id;
      get(".pair-machine__identity bdi").textContent = name;
      get("[data-command-board]").textContent = directory.querySelector("[data-command-board]").textContent;
      const previous = document.activeElement;
      overlay.replaceWith(view);
      let confirmed = false;
      const restore = () => {
        view.replaceWith(overlay);
        previous?.focus({ preventScroll: true });
      };
      bindPair(root, {
        close: restore,
        replace: () => generation++,
        confirm: () => {
          confirmed = true;
        },
        done: () => {
          restore();
          if (!confirmed) return;
          const parts = document.createElement("template");
          parts.innerHTML = approved_machine_default.replaceAll("MC-46", id).replaceAll("Cedar", name);
          const row = parts.content.querySelector(".machine-directory__row");
          const profile2 = parts.content.querySelector("[data-machine-detail]");
          directory.querySelector(".machine-directory__empty")?.remove();
          directory.querySelector(".machine-directory__tools").hidden = false;
          directory.querySelector("[data-directory-list]").append(row);
          directory.append(profile2);
          directory.querySelector(".machine-directory__scope span").textContent = directory.querySelectorAll("[data-paired-machine]").length + " paired";
          directory.querySelector("#machine-search").value = "";
          directory.querySelector("#machine-condition").value = "";
          directory.querySelector("#machine-search").dispatchEvent(new Event("input", { bubbles: true }));
          row.querySelector("[data-paired-machine]").focus();
        }
      });
      view.addEventListener("keydown", (e) => {
        if (e.key !== "Tab") return;
        const items = [...view.querySelectorAll('button:enabled,summary,[tabindex="0"]')].filter((el) => el.getClientRects().length);
        if (e.target === items[e.shiftKey ? 0 : items.length - 1]) {
          e.preventDefault();
          items[e.shiftKey ? items.length - 1 : 0].focus();
        }
      });
      get('[data-pair="reveal"]').focus();
    };
    bindDirectory(directory, {
      close: () => go(source === "Machines · access changed" ? "boards/empty" : first ? directory.querySelector("[data-paired-machine]") ? "live/paired" : "live/empty" : directory.dataset.review === "true" ? "review" : "live"),
      pair,
      remove: remove2,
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
  var remove;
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
