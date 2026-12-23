# Recover private owner access

[Issue 058](../issues/058-owner-access-design.md) · [Magic Patterns](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj) · [Acceptance criteria](../specs/L2.md)

The original password panel also appeared on denial and while waiting for a session check. The public screen now identifies which operation needs attention. Use only fictional input. The gallery freezes the busy examples so their controls and accessible names can be inspected.

| Iteration | Criterion | Owner task and change | Check in the mock |
| --- | --- | --- | --- |
| 0041 | L2-004 AC1 | Check an existing session before asking for a password or mounting private content. | [Checking access](../mocks/pages/login/loading.html) · The pending check contains no form or board. |
| 0042 | L2-008 AC8 | Give an unanswered startup check a way out without inviting repeated password attempts. | [Waiting for connection](../mocks/pages/login/slow.html) · Retry connection performs a check first. |
| 0043 | L2-008 AC6 | Separate a service failure from an incorrect password and direct retry at the service. | [Connection failed](../mocks/pages/login/error.html) · Retry once to reach the password prompt. |
| 0044 | L2-015 AC4 | Explain why a disconnected owner cannot work from a cached board. | [Offline sign-in](../mocks/pages/login/offline.html) · The only recovery action is a connection check. |
| 0045 | L2-015 AC4 | Withhold previously observed jobs and events during reauthorization. | [Reconnecting session](../mocks/pages/login/reconnecting.html) · Only the session status and theme remain. |
| 0046 | L2-008 AC8 | End the sign-in loop on a board denial with an explicit exit. | [Access denied](../mocks/pages/login/forbidden.html) · Sign out without entering another password. |
| 0047 | L2-015 AC3 | Replace the Live route with a public denial before showing any counts or event controls. | [Live dashboard · forbidden](../mocks/pages/live/forbidden.html) · Verify the heading and absence of telemetry. |
| 0048 | L2-004 AC4 | Explain why connector pairing cannot authorize the owner interface. | [Owner access required](../mocks/pages/login/machine.html) · Use the owner sign-in route without a pairing field. |
| 0049 | L2-008 AC6 | Distinguish a server pause after repeated failures from a rejected password. | [Too many attempts](../mocks/pages/login/limited.html) · The wait instruction gives a one-minute interval and offers no immediate submission. |
| 0050 | L2-006 AC2 | Give remote access one clearly labelled entry point with keyboard focus in the owner field. | [Sign in](../mocks/pages/login/default.html) · Type sample text immediately after opening the page. |
| 0051 | L2-004 AC1 | Make the example safe to try by labelling its offline boundary and keeping entries out of the URL, form data and storage. | [Sign in](../mocks/pages/login/default.html) · Type sample text and verify that the next file URL contains no input. |
| 0052 | L2-006 AC10 | Allow a keyboard or touch user to inspect a mistyped entry without losing the value. | [Sign in](../mocks/pages/login/default.html) · Show and hide the sample with the adjacent control. |
| 0053 | L2-008 AC6 | Conceal a revealed value immediately with Escape and return to the editor. | [Sign in](../mocks/pages/login/default.html) · Press Escape from the visibility control. |
| 0054 | L2-004 AC1 | Mask a visible entry when the window loses visibility so it stays concealed on return. | [Sign in](../mocks/pages/login/default.html) · Switch away from the preview, then return. |
| 0055 | L2-006 AC9 | Reject blank and whitespace-only entries locally and associate the correction with the owner field. | [Password required](../mocks/pages/login/invalid.html) · Enter spaces and submit. The field stays invalid. |
| 0056 | L2-006 AC10 | Move keyboard focus to an actionable error summary on submission. | [Password required](../mocks/pages/login/invalid.html) · Follow the summary link to correct the field. |
| 0057 | L2-008 AC6 | Distinguish a rejected password from an empty field without revealing anything about the board. | [Invalid password](../mocks/pages/login/incorrect.html) · Type a replacement to dismiss the previous rejection. |
| 0058 | L2-006 AC11 | Warn when Caps Lock may change a password and stop warning when focus leaves the field. | [Sign in](../mocks/pages/login/default.html) · Press a key with Caps Lock on, then Tab. |
| 0059 | L2-006 AC18 | Preserve a partially typed password and access feedback through theme changes. | [Sign in](../mocks/pages/login/default.html) · Switch themes and inspect the sample again. |
| 0060 | L2-006 AC1 | Keep the access action reachable when a phone keyboard takes up much of the viewport. | [Session expired](../mocks/pages/login/expired.html) · At short heights the leading icon yields space and content scrolls. |
| 0061 | L2-006 AC10 | Prevent a second sign-in during submission and expose a busy status to screen readers. | [Signing in](../mocks/pages/login/submitting.html) · Editing, revealing and submitting again are unavailable. |
| 0062 | L2-008 AC6 | Give an unconfirmed sign-in its own retry guidance without claiming the password was wrong. | [Sign-in interrupted](../mocks/pages/login/interrupted.html) · Check the connection message and enter a new sample. |
| 0063 | L2-008 AC8 | Explain that live updates stopped and ask for fresh access after expiry. | [Session expired](../mocks/pages/login/expired.html) · Only sign-in and the public session explanation remain. |
| 0064 | L2-008 AC7 | Help an owner avoid dispatching the same work after a service restart. | [Session ended on restart](../mocks/pages/login/restart.html) · The return path directs the owner to inspect saved work first. |
| 0065 | L2-008 AC7 | Put the session lifetime and shared-device advice behind a disclosure near the decision to sign in. | [Sign in](../mocks/pages/login/default.html) · Expand About owner access. |
| 0066 | L2-008 AC1 | Explain how local entry differs from pairing without offering a switch that grants local access. | [Sign in](../mocks/pages/login/default.html) · The disclosure describes installation policy. |
| 0067 | L2-008 AC1 | Carry the trusted local presentation through navigation, including dialogs and the factory view. | [Local owner](../mocks/pages/live/local.html) · Open Machines, return to Live and verify the absence of Sign out. |
| 0068 | L2-015 AC4 | Close private views as soon as sign-out starts and reserve confirmation for the response. | [Signing out](../mocks/pages/login/signing-out.html) · No active board or password form remains. |
| 0069 | L2-008 AC7 | Make an interrupted logout explicit so a shared device is not assumed safe. | [Sign-out interrupted](../mocks/pages/login/logout-failed.html) · Retry sign-out to reach the confirmed state. |
| 0070 | L2-015 AC4 | Confirm that private views closed and subscription updates ended before another sign-in. | [Signed out](../mocks/pages/login/signed-out.html) · The returning owner gets a blank field. |
| 0071 | L2-006 AC2 | Open Live after one successful sample entry and carry the chosen palette across the boundary. | [Sign in](../mocks/pages/login/default.html) · Submit from light mode and check the dashboard. |
