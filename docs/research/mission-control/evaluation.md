# Would an owner make a better decision?

[Recommended changes](changes.md) · [Current behavior](tutti.md) · [Chart examples](examples.html) · [Evaluation workflow](workflows/04-validation.workflow.json)

**This is a plan for a future study.** No participants have been recruited or observed. The reproducible findings establish what appeared on a screen. They cannot tell us how often an owner would be misled, which layout works best for touch or how much time a change would save.

## What to compare

Use a disposable, read-only simulation with a fixed clock and three fictional computers. Build the variants with equivalent underlying records and controls. The screenshots and teaching figures here contain answers, so keep them out of participants’ instructions.

Before any session, seed distinctive fictional job IDs, titles, prompts, repository names, outputs and private machine details. Check that those values stay out of Factory responses, rendered text, accessible names, tooltips and logs. Switch boards, expire a source and revoke access. Stop the pilot if restricted data appears or a previous selection survives lost authorization.

| Decision | Current or comparison view A | Variant B to test | First measure |
| --- | --- | --- | --- |
| Trust a total | Current and combined counts | Coverage by metric, fresh subtotal, missing readings and ages | Correct interpretation of both counts, including true zeros |
| Find a fault | Jump changes the playhead | Jump also reveals the failed row and groups simultaneous changes | First deliberate opening of the correct job, event and second |
| Diagnose a wait | A single elapsed wait | Blocked and queued intervals, total and available reason | Correct durations and an evidence-based recommendation |
| Inspect a sample | Full-row list | Ten-column grid with equivalent row access | Correct count and exact entry reached without help |
| Evaluate capacity | Enabled slots and CPU | Explicit source, acceptance, configured and reported free slots | Distinguishes an opening from a guaranteed match |

Compare a large-target grid with the compact grid in a separate trial. Comparing the current hover-only plot against a keyboard grid confounds size with access. Use equivalent controls to isolate geometry. Test whether people can find the jump separately from whether it lands well.

## Prompts to read aloud

Choose one task family per participant for a first pilot. Keep the scoring guide hidden. Let the participant commit an answer before requesting an explanation.

1. **Counts.** “What would you report about active and waiting jobs on this board? What would you do next?”
2. **Fault.** “Open the job that triggered this alert. What happened, and when?”
3. **Delay.** “What explains the time before this job started? What would you change, if anything?” Ask about buying capacity only after the first answer.
4. **History.** “How many failed entries are in this sample?” After recording the count, ask the participant to locate a particular occurrence, open its row and return. Then refresh and ask what they can still confirm.
5. **Capacity.** “Can this queued job start now? Show the evidence you used.” Once the owner answers, expire the selected source. “What changed?”

## Scoring guide for the moderator

| Case | Evidence that supports an answer | Error to record |
| --- | --- | --- |
| Partial counts | In the [two-source board](tutti.md#live--a-fresh-reading-can-hide-a-stale-contributor), only the recent zero is current. The two are stale. Neither sent Waiting. Both board totals are unknown. Check coverage before declaring the queue clear. | Reporting a total of two or zero, treating missing Waiting as zero or inferring free slots from Active |
| Complete counts | All expected reporters have distinct coverage and both metrics are fresh. Use two controls, an all-zero board and a board reporting (2, 1) plus (0, 0) for (Active, Waiting). Correct answers are 0/0 and 2/1. | Withholding a supported answer or treating the stale test as a reason to distrust every zero |
| Tied events | The test harness ties one alert to B failing at 10:00:55 UTC. C starts at the same instant. The [count remains two](examples.html#fault). The command remains Claimed. | Opening C first, reporting a command failure, assuming C caused B to fail or reporting the correct time without the event |
| Job start | [285 seconds blocked, 120 queued](examples.html#wait), 405 total. No cause is established. With the queue boundary removed only the observed 405-second span remains. At +300 seconds in the complete case the job has been queued for 15 seconds so far. | Promising any particular saving from a new machine, inventing a missing boundary or using later events |
| Sample and refresh | [Five of 100 recent entries failed](tutti/factory.png). Nine of 124 finished failed. In a separate [refresh exercise](tutti.md#what-changes-under-a-stationary-pointer), the failed review moves from 91 to 90. Hold the old sample to inspect it. After replacement, a position alone cannot establish identity. | Treating five and nine as contradictory or assuming a job succeeded because the readout changed |
| Capacity and expiry | [One accepting peer reports an opening](charts.md#capacity-is-a-separate-question). Total free and job eligibility remain unknown. On [source expiry](tutti.md#did-a-failure-disappear-when-a-source-expired), a change of ledger can remove a visible failure while its earlier outcome remains unchanged. | Treating CPU as slots, counting paused capacity or equating loss of contact with a new job outcome |

For the fault case, invoke the jump from the harness before timing the landing. Neither variant opens the job automatically. Score deliberate actions only. Keep focus on the same navigation control in both. Swap the arrival order in a separate check. Use a different job and time in the second fixture. Match the position of the hidden event relative to the scroll area.

For delay, keep the timing fixed and vary the evidence shown at +285 seconds. Try no scheduler explanation, a reported slot shortage for another attempt and the same report for this attempt. Only the last supports a shortage at that instant. Even then, it does not establish how long the shortage lasted or what another computer would have saved. Use the report as a hypothetical input until Tutti records that evidence. If testing the phase bar alone, keep identical written durations and reasons in both views.

For history, give the same order in both views and specify oldest to newest. Count before giving any ordinal hint. Test an entry on a row boundary and a partially filled final row. Include two entries with identical public fields. They are two occurrences in the sample. Matching the fields across snapshots cannot prove they are the same jobs.

## Run the comparison

- Recruit consenting current or likely owners, including people who use keyboard navigation, touch, magnification and screen readers. Let them use their familiar equipment. Offer an unrelated practice task. Record only agreed, non-identifying measures. Keep private session notes outside the repository.
- Use matched scenarios X and Y with different answers. Balance A-X then B-Y, A-Y then B-X, B-X then A-Y and B-Y then A-X across relevant experience and access groups. Reset the view and defer coaching. Keep input method, width, theme, list order, filters and time bounds constant within a pair. If the first encounter teaches the answer, use first trials for comparison and the second for diagnosis.
- Start when the prompt and view are ready. Stop on the first committed answer or abandonment. Record the first deliberate target, final answer, evidence, help, abandonment, elapsed time and perceived success. Ask about reasoning afterward. Exclude automatic focus changes from deliberate actions. Separate assisted and corrected answers from first-try success.
- Compare correct unassisted answers over all assigned attempts. Also report wrong first openings, mistaken success, noncompletion and time among correct responses. Report small samples as counts with denominators. Avoid pooling different tasks or input modes into one speed score.

**A result that would change the design.** Score duration arithmetic separately from the decision to add capacity. If people consistently get the intervals right and still infer a shortage, test how the matching scheduler reason appears before revising the bars. Check that they also recognize a confirmed shortage. A design that encourages everyone to defer the decision fails this control.

**When to reconsider the order.** Address any loss of authorization or essential keyboard access before comparing speed. Favor a variant that reduces unsupported decisions without increasing missed real failures or suppressing valid zeros. If a candidate improves speed while increasing mistakes, revise it. If a comparison has too few cases or changes several features at once, treat it as a pilot. Plan the sample and meaningful effect before a confirmatory study.

The method draws on [GOV.UK’s neutral task guidance](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing), [benchmark measures](https://www.gov.uk/service-manual/measuring-success/usability-benchmarking-a-website-or-whole-service) and [MIT’s discussion of order effects, p. 18](https://ocw.mit.edu/courses/6-831-user-interface-design-and-implementation-spring-2011/7e721676578869e33403137f45d6926f_MIT6_831S11_lec14.pdf#page=18). Combine [evaluation with disabled users](https://www.w3.org/WAI/test-evaluate/involving-users/) with standards checks. Revisit [severity](https://www.nngroup.com/articles/how-to-rate-the-severity-of-usability-problems/) as frequency, impact and persistence become clearer.
