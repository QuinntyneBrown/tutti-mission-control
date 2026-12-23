# Repeat the interface study

[Issue 060](../../../issues/060-mission-control-research.md) · [Tutti workflow file guide](https://github.com/QuinntyneBrown/tutti/blob/main/docs/workflows/README.md)

Use a public web connection and an agent that supports research. Each file is a self-contained Tutti workflow. Start with one file to review the cost and quality of results. Running a file consumes agent capacity. Opening it only creates a draft.

| File | Independent investigations | Cross-checks | Final review |
| --- | ---: | ---: | ---: |
| [Compare operational interfaces](01-interfaces.workflow.json) | 12 | 4 | 1 |
| [Choose charts](02-charts.workflow.json) | 15 | 5 | 1 |
| [Test operator decisions](03-decisions.workflow.json) | 15 | 5 | 1 |

The third workflow includes a description of [the measured Tutti behavior](../tutti.md) and its data limits. Its first fifteen cards turn these into design questions, including what a free slot proves, how to inspect anonymous rows as they refresh and why a fault can disappear in a group of simultaneous events. Refresh the scenario if the data model changes.

## Run and inspect

1. In Tutti, select **Jobs → Workflows → Upload workflow**. Choose a JSON file above. Review the prompts and graph. There is no repository checkout, branch publishing, automatic task generation or recurring loop.
2. Select **Run workflow**. Let the factory assign ready cards to available slots. A blocked review waits for evidence from its predecessors. Monitor the queue and available workers. Worker speed, web access and other jobs determine elapsed time.
3. Open the results of a few independent cards before running more. Verify that the cited primary pages exist and support the observation. A successful job can still report unavailable evidence. Read the first few paragraphs of each result as the handoff to the next card.
4. Open each review and its sources. Discard unverified links and treat competing proposals as alternatives. A short handoff can lose qualifiers, so revisit the full result before attributing a feature.
5. For a longer study, start another **different** batch while enough independent work remains to fill available slots. Stop adding batches once the target coverage is met. Let queued jobs and final reviews finish. Compare worker occupancy using the union of execution intervals on each machine, separately from total slot time. Do not infer research time from queue depth.

## Evidence checklist

- Name the decision an operator must make, the signal they read and what they can do next. Record the limitation that would reverse a recommendation.
- Use a clean browser profile. Capture the actual public interface or an official published figure. Label sample data, the version when known and the source page. Check the rendered image for overlays, clipping and private content. Record observations separately from documented behavior.
- Compare directly with the Angular implementation, [Factory design review](../../../design-iterations/057-factory.md) and [requirements](../../../specs/L2.md). Separate mock-only interactions from shipped behavior.
- Keep live job reports, identifiers, machine information and logs outside source control. Publish only the public references, the interpretation, synthetic examples and aggregate measurements.

The offline [acceptance test](../../../../tests/mission-control-research.test.mjs) checks the file structure, job bounds, dependencies and single final review. The Tutti workflow import validates the full format. The files use the version 1 envelope.
