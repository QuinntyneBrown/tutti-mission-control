# Mission Control design iterations

Open [Mission Control](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=c5jbDAHNsXNxZ64dDENjmT) and choose a view in the [dashboard state selector](https://www.magicpatterns.com/os/dwmg5h7uEto7UKdTWDrc7E?file=oquEHxdkgfpHqpiGKioMaj). The [HTML gallery](../mocks/index.html) opens offline. The [state map](../mocks/README.md#visual-checks) pairs the two.

Each numbered entry describes one owner task or failure mode, its design change, the relevant acceptance criterion and a way to check the result. Related changes share a design update and a tested Git checkpoint. A different viewport, theme, export, code refactor or check on its own does not earn another entry.

| Iterations | Journey | Review notes |
| --- | --- | --- |
| 0001–0040 | J02 · Check a target | [Factory activity](057-factory.md) |
| 0041–0071 | J01 · Sign in remotely | [Recover private owner access](058-access.md) |
| 0072–0115 | J01 · Choose a board | [Choose a private board](059-boards.md) |
| 0116–0170 | J01 and J02 · Inspect Board | [Find work and understand a claim](061-lanes.md) |
| 0171–0212 | J01 · Save an issue | [Write a private issue](062-drafts.md) |
| 0213–0255 | J01 · Move an issue to Ready | [Authorize one saved issue](063-release.md) |
| 0256–0308 | J01 · Run a job | [Run one standalone job](064-jobs.md) |
| 0309–0369 | J01 · Run a workflow | [Choose a versioned workflow](065-workflows.md) |
| 0370–0437 | J01 and J02 · Check a run | [Follow a claim and inspect local jobs](066-inspection.md) |
| 0438–0503 | J02 · Inspect machines | [Find a machine and check peer capacity](067-machines.md) |
| 0504–0564 | J01 · Manage access | [Pair a connector and review revocation](068-enrollment.md) |
| 0565–0624 | J02 · Follow Live | [Resume a private dashboard and respond to changes](069-live.md) |
| 0625–0687 | J02 · Understand demand | [Explain job counts and inspect observations](070-counts.md) |
| 0688–0720 | J02 · Explain a wait | [Separate open, repeated and incomplete waits](071-waits.md) |
| 0721–0764 | J02 · Inspect events | [Find a report when several jobs change together](072-events.md) |
| 0765–0807 | J02 · Read an archive | [Choose and recover a UTC interval](073-interval.md) |
| 0808–0843 | J02 · Review playback | [Move through a recorded run](074-playback.md) |
| 0844–0879 | J02 · Continue or leave Review | [Cross an archive boundary and resume Live](075-continuity.md) |
| 0880–0918 | J02 · Edit the dashboard | [Arrange and restore dashboard tiles](076-layout.md) |
| 0919–0962 | J02 · Compare measurements | [Configure and compare independent telemetry tiles](077-series.md) |
| 0963–1000 | J02 · Check Factory | [Inspect a dated Factory report and evaluate capacity](078-factory-inspection.md) |
