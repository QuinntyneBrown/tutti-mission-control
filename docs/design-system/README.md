# Tutti design system

Open the [Mission Control patterns](patterns/mission-control.html) to trace a private draft, its authorization, the resulting work and recorded observations. Each group links to a working example, the first numbered review check and the corresponding stylesheet. The [gallery](../mocks/index.html) pairs 988 named states across 20 screens with the [Magic Patterns walkthrough](../designs.md).

The shared primitives come from the **Tutti App** design in *Tutti Peer Network Branding*. That source includes features from the parent application. Reference numbers in those specimens belong to that project. Use the [Mission Control criteria](../specs/L2.md) and [owner journeys](../journeys.md) for this product. In the component pages, **Mission Control examples** links to related owner tasks. Original specimen actions without a local destination appear as static examples.

Open [index.html](index.html) directly from disk. The guide and mocks use the bundled [Inter](assets/fonts/Inter-LICENSE.txt) and [JetBrains Mono](assets/fonts/JetBrains-Mono-LICENSE.txt) fonts. The theme button switches palettes and carries the selection into a linked example.

Use **Find a guide page** to filter the sidebar by title. **Escape** clears the search. On narrow screens, tab to an overflowing code sample or table and use the arrow keys to read it. The three sections still open with scripting disabled.

In [Color](foundations/color.html), compare the two colors in a swatch and read the measured ratio beside it. The verdict identifies the applicable minimum or marks a decorative pair. In [Network ring](components/network-ring.html#anatomy), open **Read all 5 computer statuses** to read the labels at normal text size.

## Foundations

| Page | Covers |
|---|---|
| [Color](foundations/color.html) | Night, Paper, Ink, Signal; roles in both themes; status colours |
| [Typography](foundations/typography.html) | Inter for words, JetBrains Mono for machine facts |
| [Spacing](foundations/spacing.html) | The 4px scale and control heights |
| [Layout](foundations/layout.html) | Breakpoints, 12-column dashboard grid, 5:7 factory grid, 1px panel lines |
| [Elevation](foundations/elevation.html) | Flat surfaces, three shadows, z-order |
| [Shape](foundations/shape.html) | Radii 4/6/8/12, control heights 28/32/36 |
| [Motion](foundations/motion.html) | One ease, 150/200/220 ms, reduced motion |
| [Iconography](foundations/iconography.html) | Lucide-style 2px stroke icons at 16px |
| [Theming](foundations/theming.html) | Dark by default, light by OS or toggle |
| [Responsive](foundations/responsive.html) | What changes at 576, 640, 768, 992 and 1200 px |
| [Accessibility](foundations/accessibility.html) | The WCAG 2.2 AA commitments |
| [Content](foundations/content.html) | Voice, casing, numbers, microcopy |

## Components

### Actions

| Component | What it is | Variants | States |
|---|---|---|---|
| [Button](components/button.html) | Buttons start an action | primary, secondary, ghost, danger, quiet danger, icon, pill, link; sm/md | hover, focus, active, disabled, busy |
| [Button group](components/button-group.html) | Joined buttons for one choice among a few | joined group | off, hover, focus, on, disabled |
| [Segmented control](components/segmented-control.html) | One-of-few choice: kind, priority, attempts, slots | text, mono | hover, focus, selected, disabled |
| [Theme toggle](components/theme-toggle.html) | Sun/moon icon button that switches dark and light | dark, light | hover, focus |
| [Link](components/link.html) | Inline links and text actions | inline, external, text action | hover, focus |
| [Menu](components/menu.html) | A list of actions behind a button | icons, shortcut, divider, danger item | hover, disabled, open |

### Inputs

| Component | What it is | Variants | States |
|---|---|---|---|
| [Suggestion field](components/suggestion-field.html) | Local choices | Suggestion field | free text, suggested |
| [Local date and time](components/local-date-time.html) | Local choices | Local date and time | set, cleared |
| [File field](components/file-field.html) | Local choices | File field | selected, empty |
| [Destination picker](components/destination-picker.html) | Local choices | Destination picker | eligible, blocked |
| [Range slider](components/range-slider.html) | Bounded numeric adjustment with reset | with bounds, unit, reset | modified, at default, focus, disabled |
| [Swatch picker](components/swatch-picker.html) | Named constrained colour palette | fixed palette, with clear | selected, unselected, focus, disabled |
| [Number field](components/number-field.html) | Optional numeric quantities | signed decimals | zero, empty, invalid, focus |
| [Text field](components/text-field.html) | Single-line text, mono for machine values | text, mono, search 32px; sm/md | hover, focus, invalid, disabled |
| [Textarea](components/textarea.html) | Multi-line text: the prompt and the join code | plain, mono, with counter | focus, invalid, disabled |
| [Select](components/select.html) | Native select, used for the kind filter | default, sm mono | focus, invalid, disabled |
| [Checkbox](components/checkbox.html) | Independent on/off choices in a list | single, group, with description | hover, focus, checked, indeterminate, invalid, disabled |
| [Radio group](components/radio-group.html) | One choice among a few, stacked | vertical, horizontal | hover, focus, checked, invalid, disabled |
| [Switch](components/switch.html) | An instant on/off setting | button role=switch, checkbox | off, on, focus, disabled |
| [Form field](components/form-field.html) | Label, control, help or error | required, optional, with help, with error | default, invalid, disabled |
| [Form layout](components/form-layout.html) | Fields in a dialog: rows, gaps, actions | one column, form rows | submitting, failed |
| [Tag input](components/tag-input.html) | Capabilities and labels as removable mono tags | with help, with warning | empty, focus, disabled |
| [SelectionInspector](components/inspector.html) | Inspect and annotate an item | [Workspace](patterns/navigation.html#inspector) | empty, reading, image, saving, rejected |
| [SplitWorkspace and StatusStrip](components/workspace.html) | Size panes and read ordered entries | [Workspace](patterns/navigation.html#workspace) | wide, stacked, resized, empty |
| [Dashboard canvas](components/dashboard-canvas.html) | Arrange embedded views | [Dashboard editing](patterns/navigation.html#dashboard-canvas) | saved, selected, draft, unavailable, empty |
| [Tile grid](components/tile-grid.html) | 12-column, unlimited-row guttered dashboard grid and inert edit chrome | Live, Edit, Maximized, Unavailable plugin | default, hover, focus, active, dragging, missing |
| [Edit toolbar](components/edit-toolbar.html) | Sticky in-place draft, Live settings, Undo/Redo, and save bar | Live, Review | clean, dirty, live settings open, conflict, empty |
| [Card settings](components/card-settings.html) | Focused per-card geometry, Events filter, and telemetry configuration modal | Telemetry chart/table/list, Events, Unavailable repair | default, invalid, limit error, dark, light |
| [Object browser](components/object-browser.html) | Browse folders and preview a selection | [Folder layouts](patterns/navigation.html#object-browser) | cards, list, loading, empty, retry, preview, fallback |
| [Object tree, Selectable and Splitter](components/object-tree.html) | Navigate paths and resize the pane | [Tree pane](patterns/navigation.html#object-tree) | selected, loading, empty, retry, actions, resizing |
| [NotebookView](components/notebook-view.html) | Record notes and inspect snapshots. | [Capture](patterns/notebook.html) | See states in example |
| [TimeConductor](components/time-conductor.html) | Choose a live reading or apply a fixed interval. | [Time](patterns/dashboard-time.html) | See states in example |
| [ClockView](components/clock-view.html) | Show the same instant in two time zones. | [Time](patterns/dashboard-time.html) | See states in example |
| [TimerView](components/timer-view.html) | Measure elapsed time or count down a duration. | [Time](patterns/dashboard-time.html) | See states in example |
| [Workspace search](components/workspace-search.html) | Open one object or its annotation | [Search results](patterns/data-tables-and-lists.html#workspace-search) | empty, pending, active, failed, no matches, dismissed |
| [Job picker](components/job-picker.html) | Pick the jobs a new job runs after, by title | open list, no matches | empty, picked, disabled |

### Navigation

| Component | What it is | Variants | States |
|---|---|---|---|
| [Top bar](components/top-bar.html) | The factory header: lockup, factory, sync, actions | in sync, looking, isolated, welcome | responsive |
| [Sync pill](components/sync-pill.html) | Multicast group and how many peers are in sync | in sync, looking, isolated | live pulse |
| [Status tabs](components/status-tabs.html) | All · Blocked · Queued · Running · Done with counts | with counts, loading | hover, focus, selected |
| [Sidebar navigation](components/sidebar-navigation.html) | Vertical navigation for docs and tools | grouped, icons | hover, focus, current |
| [Tabs](components/tabs.html) | Underlined tabs for sections in a panel | underline | hover, focus, selected |
| [Breadcrumb](components/breadcrumb.html) | Where a page sits in a hierarchy | full, collapsed | hover, focus, current |
| [Pagination](components/pagination.html) | Pages and Show more | numbered, show more | focus, current, disabled |
| [Skip link](components/skip-link.html) | Jump past the header | — | focused |

### Containers and overlays

| Component | What it is | Variants | States |
|---|---|---|---|
| [Card](components/card.html) | A bordered surface that groups content | default, interactive, selected, flush, well | hover, selected |
| [Dialog](components/dialog.html) | Centred modal over the scrim | sm, md, lg; form, confirm, consent | open, busy, invalid, failed |
| [Drawer](components/drawer.html) | Panel from the right: job detail and settings | default, wide | open, busy, failed |
| [Tooltip](components/tooltip.html) | A short label on hover or focus | text | visible |
| [Divider](components/divider.html) | A 1px line between groups | horizontal | — |
| [Layout primitives](components/layout.html) | App shell, factory grid, panels, stack, cluster | app, factory layout, panel, stack, cluster | — |

### Data display

| Component | What it is | Variants | States |
|---|---|---|---|
| [Table](components/table.html) | Rows of facts with quiet heads and 1px lines | default, numeric | hover, selected |
| [Streaming table](components/streaming-table.html) | Streaming telemetry rows around unchanged Table | live, paused, filtered, column order, datum detail | nominal, warning, critical, stale, missing |
| [Latest values and autoflow](components/latest-values.html) | Single/grouped latest-value tables and flowing columns | LatestTable, LatestTableSet, AutoflowView | nominal, warning, critical, stale, missing |
| [List](components/list.html) | Rows of items with a title and meta | two-line, interactive | hover, focus |
| [Description list](components/description-list.html) | Facts: a subtle term and its value | default, narrow, mono values | — |
| [Avatar](components/avatar.html) | Initials or an icon in a rounded tile | sm, md, lg | — |
| [Badge](components/badge.html) | A small toned label | neutral, info, success, warning, danger, count | — |
| [Chip](components/chip.html) | A small toggleable label | filter | hover, focus, selected |
| [Kind tag](components/kind-tag.html) | The job's kind as a quiet mono tag | spec, design, implement, test, review, custom | — |
| [Priority tag](components/priority-tag.html) | High or Low priority; hidden for normal | high, low | — |
| [Status label](components/status-label.html) | A job's status in toned words | blocked, queued, running, succeeded, failed, cancelled, cancelling | — |
| [Steps](components/steps.html) | Numbered steps for a task done once, with a note | with or without a note | — |
| [Status track](components/status-track.html) | Four segments: Blocked, Queued, Running, Done | blocked, queued, running, succeeded, failed, cancelled; with or without dependencies | running sheen |
| [Status dot](components/status-dot.html) | A computer's state as a 10px dot | running, idle, paused, offline, incompatible | — |
| [Meter](components/meter.html) | CPU as a thin bar and a mono percentage | normal, hot, none | — |
| [Slots](components/slots.html) | One pip per job slot, filled when busy | 1–8 slots | — |
| [Latency](components/latency.html) | Three rising bars and the round trip in ms | 3, 2, 1 bars; local; none | — |
| [Code block and output](components/code-block.html) | Inline code and preformatted output | inline, block, output, with Copy | — |

### Feedback

| Component | What it is | Variants | States |
|---|---|---|---|
| [Toast](components/toast.html) | A short-lived update, bottom right | info, success, warning, danger; with action | stacked, leaving |
| [Banner](components/banner.html) | Factory-wide news under the header | info, success, warning, danger; with action | persistent |
| [Alert](components/alert.html) | A bordered message with a toned edge | info, success, warning, danger | — |
| [Inline message](components/inline-message.html) | A message inside a dialog or panel | info, success, warning, danger | — |
| [Progress bar](components/progress.html) | Determinate and indeterminate progress | determinate, indeterminate, success | — |
| [Spinner](components/spinner.html) | A small busy indicator | sm, lg | — |
| [Skeleton](components/skeleton.html) | Pulsing placeholders in the shape of the content | text, tag, track, ring | pulse |
| [Empty state](components/empty-state.html) | No jobs yet, no jobs match, could not load | start-aligned in a panel, centred | — |
| [Entry list](components/entry-list.html) | Values the owner adds and removes, one per row | with values, empty | — |
| [Error page](components/error-page.html) | When a whole page cannot be shown | service unreachable | — |

### Tutti

| Component | What it is | Variants | States |
|---|---|---|---|
| [Brand lockup](components/brand-lockup.html) | The mark and wordmark, drawn in theme colours | lockup, mark; 24/64px | — |
| [Network ring](components/network-ring.html) | The mark made live: computers around the running count | live, looking for peers, isolated, selected | link pulse, beacon |
| [Computers table](components/computers-table.html) | One row per computer: status, slots, CPU, latency | self, running, idle, paused, offline, incompatible | hover, selected, loading |
| [Job list](components/job-list.html) | One row per job: kind, title, computer, track, time | blocked, queued, running, succeeded, failed, cancelled | hover, focus, dimmed, loading |
| [Job filters](components/toolbar.html) | Search and kind filter above the job list | search, kind select | filtered |
| [Activity feed](components/activity-feed.html) | Newest factory events with a clock time | claim, pass, fail, leave, info, queue | loading |
| [Output log](components/output-log.html) | Live agent output with clock times | live, finished, failed | streaming, scrolled up |
| [Settings parts](components/settings-parts.html) | Setting row, toggle tags, agent check, join code | setting row, toggle tags, agent check, join code | on/off, masked/revealed |
| [Settings layout](components/settings-layout.html) | The Settings page frame: back link, sections, heading | side nav, tabs | current section |
| [Settings section](components/settings-section.html) | A part of a section: heading and hint beside the content | last | loading |
| [Address field](components/address-field.html) | The address a client uses, in mono, with Copy | empty | copied |
| [Access list](components/access-list.html) | Who may reach Tutti: a switch or a fixed answer | switch row, fixed row | off, on, busy, saved |
| [Page layout](components/page-layout.html) | A page of its own under the factory: the Jobs link back and one column | — | back link hover |
| [Schema check](components/schema-check.html) | Whether a job's JSON output matched the schema it asked for | — | no schema, not checked yet, matched, didn't match, not checked |
| [Callback status](components/callback-status.html) | Where a job sends its signed callback, and whether the client heard | — | no callback, not sent yet, sent, failed, failed without sending |
| [Copy button](components/copy-button.html) | Copies a text and says so for a moment | default, compact | copied |
| [Token status](components/token-status.html) | A client token's status | active, never used, revoked | — |
| [Consent list](components/consent-list.html) | What accepting jobs means, item by item | three items | — |
| [Welcome parts](components/welcome-parts.html) | Choice cards and Factories on this network | choice cards, nearby list, empty | — |

## Patterns

| Pattern | Covers |
|---|---|
| [Mission Control patterns](patterns/mission-control.html) | Owner workflows, data boundaries and keyboard checks |
| [Forms](patterns/forms.html) | Fields in dialogs and drawers, validation, busy and failed |
| [Feedback and loading](patterns/feedback-and-loading.html) | Which feedback for which event; skeletons in the shape of content |
| [Empty and error states](patterns/empty-and-error-states.html) | Left-aligned states inside panels; alone and isolated |
| [Navigation and page structure](patterns/navigation.html) | One factory page, the welcome page, overlays on top |
| [Dialogs and overlays](patterns/dialogs-and-overlays.html) | Dialog vs drawer; scrim, focus, Escape |
| [Data tables and lists](patterns/data-tables-and-lists.html) | Computers table, job list, activity feed, [artifact downloads](patterns/data-tables-and-lists.html#artifacts), [workflow files](patterns/data-tables-and-lists.html#workflow-files), [workspace search](patterns/data-tables-and-lists.html#workspace-search) |
| [Notifications](patterns/notifications.html) | Toast vs banner; tone, persistence, actions |
| [Content and tone](patterns/content-and-tone.html) | Voice, verbs, numbers, the error formula |

## Tokens

- [`tokens/tokens.css`](tokens/tokens.css) — the source of truth: primitives, semantic tokens (`--color-*`, `--text-*`, `--radius-*`, `--shadow-*`, `--duration-*`, `--z-*`, `--layout-*`, `--control-height-*`), dark on `:root`, light via `[data-theme="light"]` or the OS, and reduced-motion, more-contrast and forced-colours overrides.
- [`tokens/tokens.json`](tokens/tokens.json) — DTCG export generated by `tokens_to_json.py`. Do not edit by hand.
- [`tokens/contrast-pairs.json`](tokens/contrast-pairs.json) — every foreground/background pair the components rely on, checked in both themes.
- [`assets/components.css`](assets/components.css) — the product stylesheet: BEM, token-driven, no raw colours.
- [`assets/ds.css`](assets/ds.css), [`assets/ds.js`](assets/ds.js) — documentation chrome only.

## Differences from the original Tutti App design

| Where | Magic Patterns | Here | Why |
|---|---|---|---|
| Light ok text | `#1F7F55` | `#1E7C53` | 4.49:1 on Paper; now 4.6:1 |
| Light warn text | `#9A6512` | `#976311` | 4.47:1 on Paper; now 4.6:1 |
| Dark subtle text | `#827C73` | `#8A847A` | 4.5:1 on the raised ground |
| Breakpoints | 640 / 768 / 1024 / 1280 | 576 / 768 / 992 / 1200 for layout; 640 for padding | L2-055 |
| CPU column | hidden under 640 px | hidden under 768 px | L2-055 AC5 |
| Running job titles | rows only select | links to the job drawer | L2-039 AC2 |
| High priority ground | Signal at 15% | `--color-accent-subtle` | keeps 11px text at 4.5:1 |

## Verification

Recheck the current catalog from the repository root.

```sh
python3 .agents/skills/extracting-design-systems/scripts/check_design_system.py docs/design-system
python3 .agents/skills/extracting-design-systems/scripts/check_contrast.py docs/design-system/tokens/tokens.css
node --test tests/mission-patterns.test.mjs tests/design-gallery.test.mjs tests/guide-accessibility.test.mjs
npm run test:design
```

The [Mission Control review](../issues/080-mission-patterns.md) covers the current guide and mock links. The [accessibility review](../issues/083-readable-examples.md) covers contrast, spoken labels, keyboard access and the text alternatives for small diagrams.

### Original extraction on 19 December 2026

| Check | Result |
|---|---|
| `check_design_system.py docs/design-system` | 84 pages (12 foundations, 63 components, 8 patterns, index) |
| `check_contrast.py tokens/tokens.css --theme dark` / `--theme light` | 78 passed, 0 failed, 0 unresolved in each theme |
| `tokens_to_json.py tokens/tokens.css` | 262 tokens written to `tokens.json` |

## Changelog

- 2026-12-23 · Connected the local examples to the owner checks, removed unresolved links to the parent application and made the font files available offline.

- 2026-12-19: first extraction from the mocks.
- 2026-12-19: merged with `main`; the Issues Viewer uses this system. Requirement IDs renumbered (L1 +1, L2 +3).
- 2026-12-19: reworked to implement the Magic Patterns design "Tutti App": dark-first theme, Inter + JetBrains Mono, 1px panel lines, the factory page (network ring, computers table, job list with status tracks, activity feed), new drawers and dialogs. New pages: network ring, computers table, status track, status dot, meter, slots (replaces slot meter), latency, kind tag, priority tag, status label, sync pill, status tabs, segmented control, activity feed, banner, job list, output log, settings parts, consent list, theme toggle, welcome parts. Retired: job board, job card, peer card, node pill, slot meter. Light ok and warn text darkened slightly for contrast.
- 2026-12-21 · Added the workflow card, connection ports, canvas, inspector and Workflows shortcut using existing tokens.
- 2026-12-21 · Added the workflow template row, inline delete confirmation and save actions to cards and forms.
- 2026-12-21 · Documented loop cards, interval feedback, repeat scope and the active schedule.
- 2026-12-21 · Added task generation controls and review and result rows for workflow jobs.
- 2026-12-21 · Added shared and job parameter fields, insert controls and a run dialog with a prompt preview. All use existing tokens.
- 2026-12-21 · Added grouped artifact downloads to Data tables and lists for Job Detail and Workflows. Existing type, space, button, border and feedback tokens cover all states. Underline producer links to distinguish them without colour.
- 2026-12-21 · [Description lists](components/description-list.html#variants) and job prompts wrap long values inside their columns, including file paths and JSON.
- 2026-12-21 · Added upload and download icons and extended the workflow list pattern to cover file selection, template actions and draft review.
- 2026-12-22 · Added workspace search, match highlighting and active options using existing tokens.

## Mission Control design updates

- [057 · Factory activity](../design-iterations/057-factory.md) uses the existing status, surface, typography and focus tokens in [activity.css](assets/activity.css). The matrix combines glyphs, outcome names, totals and row links. Small status text on shaded surfaces uses the matching semantic background. [Computers](components/computers-table.html#content) distinguishes measured idle time from missing CPU data. No base token value changed.
- [058 · Owner access](../design-iterations/058-access.md) uses [owner-access.css](assets/owner-access.css) to keep public checks, password feedback and connection recovery in the same column. Status text accompanies every icon. A short viewport removes the decorative seal so the form can scroll above the keyboard.
- [059 · Private boards](../design-iterations/059-boards.md) adds [choose-board.css](assets/choose-board.css). The picker pairs independent list scrolling with a persistent creation action. The empty Live panel leads to a private draft before pairing.
- [061 · Find work and understand a claim](../design-iterations/061-lanes.md) uses [work-board.css](assets/work-board.css). The four lanes keep item status separate from a job’s waiting reason. Compact jump controls, keyboard search and scoped result counts work with the same card component at each width.
- [062 · Write a private issue](../design-iterations/062-drafts.md) uses [draft.css](assets/draft.css). The editor separates composing, preview, correction and discard decisions. A fixed footer keeps the available action visible above a scrolling draft.
- [063 · Authorize one saved issue](../design-iterations/063-release.md) uses [release.css](assets/release.css). Review the original prompt and both assignment identities before release. The receipt separates Ready, a later claim and execution. A filtered Live view waits for evidence before displaying a chart.
- [064 · Run one standalone job](../design-iterations/064-jobs.md) uses [command.css](assets/command.css). The prompt, derived title, target comparison and sharing decision are visible together on wider screens. The exact input, target and sharing choice control retry availability.
- [065 · Choose a versioned workflow](../design-iterations/065-workflows.md) uses [workflow-editor.css](assets/workflow-editor.css). The assignment picker, catalog and workflow fields share one form with per-version validation, input review, explicit replacement and receipt recovery.
- [066 · Follow a claim and inspect local jobs](../design-iterations/066-inspection.md) uses [run-inspection.css](assets/run-inspection.css). The run panel separates confirmed milestones and per-job timing. Sticky section jumps, fault filtering and a private result disclosure work within the dialog.
- [067 · Find a machine and check peer capacity](../design-iterations/067-machines.md) uses [machine-directory.css](assets/machine-directory.css). Machine rows, profiles and peer groups keep authorization separate from observed capacity. The selected row and search survive inspection.
- [068 · Pair a connector and review revocation](../design-iterations/068-enrollment.md) uses [enrollment.css](assets/enrollment.css). The handoff conceals the code and verifies the reported identity. The revocation review separates pinned work, open claims and local effects.
- [069 · Resume a private dashboard and respond to changes](../design-iterations/069-live.md) uses [live-feed.css](assets/live-feed.css). The connection control shows a dated update and per-board delivery status. Persistent warnings survive view changes. Messages link directly to the affected work.
- [070 · Explain job counts and inspect observations](../design-iterations/070-counts.md) uses [job-count.css](assets/job-count.css). The chart, table and keyboard inspector share real observation times, independent coverage and a trace back to each contributing job or measurement.
- [071 · Separate open, repeated and incomplete waits](../design-iterations/071-waits.md) uses [wait-evidence.css](assets/wait-evidence.css). Job timing separates measured queue visits, ongoing ages and incomplete evidence. The local job filter can move focus through equally long waits.
- [072 · Find a report when several jobs change together](../design-iterations/072-events.md) uses [event-log.css](assets/event-log.css). The event list separates the selected delivery from the playhead. It keeps simultaneous job reports visible, identifies the command independently and locates the chosen report in its history.
- [073 · Choose and recover a UTC interval](../design-iterations/073-interval.md) uses [archive-interval.css](assets/archive-interval.css). The UTC editor compares the loaded window and proposed interval, reports linked field errors and preserves the proposed scope through a retry.
- [074 · Move through a recorded run](../design-iterations/074-playback.md) uses [replay-bar.css](assets/replay-bar.css). The clock, direction, speeds, event steps and fault control update all historical evidence together. The hosted design now imports the same grid and stroke dimensions as the gallery.
- [075 · Cross an archive boundary and resume Live](../design-iterations/075-continuity.md) uses [history-window.css](assets/history-window.css). History coverage identifies the next bounded read. Returning to Live keeps the selected board, machine, run and range separate from the archived view and waits for a snapshot, live delivery and eligible targets.
- [076 · Arrange and restore dashboard tiles](../design-iterations/076-layout.md) uses [layout-editor.css](assets/layout-editor.css). Use the same ordered preview, per-instance controls, temporary focus, validation and recovery messages in Live and Review.
- [077 · Configure and compare independent telemetry tiles](../design-iterations/077-series.md) uses [telemetry.css](assets/telemetry.css). The two-step editor previews one source and ordered series at a time. A chart retains individual observations. Compact tables and lists show the latest bucket, age, contributors and coverage.
- [078 · Inspect a dated Factory report and evaluate capacity](../design-iterations/078-factory-inspection.md) uses [factory-review.css](assets/factory-review.css). A held anonymous report, a table with a selectable timing column and a separate capacity panel share the same source. Show latest clears positions. Expiry removes the sample.

- [085 · Verify the five monitoring findings](../designs.md#five-checks-for-monitoring-and-review) updates the count, event, wait and Factory [inspection patterns](patterns/mission-control.html#reports). Partial coverage uses the warning text token. Selection, keyboard focus and held report time are independent. Existing tokens and component names are unchanged.
- [095–099 · 12-column guttered dashboard grid & in-place editing](../issues/095-twelve-column-grid-alignment.md) aligned L1/L2 specs and all 988 HTML mocks with the 12-cell-wide, unlimited-row dashboard grid, inert edit mode, move/resize handles, and focused Card settings modal.
- [100 · Design system extraction and detailed design alignment](../issues/100-design-system-and-detailed-designs-alignment.md) extracted `--layout-dashboard-gutter` (`var(--space-3)` / `12px`) and `--layout-dashboard-row-unit` (`5.25rem` / `84px`) into `tokens/tokens.css` and regenerated `tokens/tokens.json`; added edit-mode contrast pairs (`--color-brand` on `--color-accent-subtle`, `--color-border-strong` on `--color-bg-subtle`); removed unused legacy `.layout-plan*`, `.layout-editor__split`, `.layout-editor__controls`, and `[data-placement="..."]` CSS rules; tokenized handle/select sizing with `[data-state]` hooks in `assets/layout-editor.css`; updated `foundations/layout.html`, `responsive.html`, `elevation.html`, and `accessibility.html`; added [Tile grid](components/tile-grid.html), [Edit toolbar](components/edit-toolbar.html), and [Card settings](components/card-settings.html) (`121 pages`, `97 components`, `11 patterns`); and updated the shared sidebar navigation on every page.

## Drift log and verification record

| Area | Finding | Resolution |
| --- | --- | --- |
| Dashboard grid tokens | `12px` gutter and `5.25rem` row unit were hardcoded in `layout-editor.css` and `mission-control.css`. | Added `--layout-dashboard-gutter` and `--layout-dashboard-row-unit` in `tokens/tokens.css`, regenerated `tokens/tokens.json`, and updated both stylesheets and `foundations/layout.html`. |
| Legacy modal CSS | Unused `.layout-plan*`, `.layout-editor__split`, `.layout-editor__controls`, and `[data-placement="..."]` rules remained after mocks moved to in-place editing (0 mock usages). | Removed dead selectors from `assets/layout-editor.css` and `assets/mission-control.css`; kept active `.layout-editor__live*`, `.layout-editor__field`, `.layout-editor__hint`, `.layout-editor__state`, `.layout-editor__empty`, `.layout-editor__problem`, `.layout-editor__line`, and `.layout-notice` rules. |
| Resize handle offsets | Raw `rem` values (`2.75rem`, `0.875rem`, `1.25rem`, `9rem`) sat directly inside `assets/layout-editor.css`. | Tokenized via component custom properties referencing `--control-height-lg`, `--space-3`, `--space-5`, and `--space-16`/`--space-20`, and added `data-state="hover|focus|active"` hooks. |
| Edit-mode component docs | 15 BEM classes used across 54–747 mocks had no component pages. | Added `components/tile-grid.html`, `components/edit-toolbar.html`, and `components/card-settings.html`, preserving `components/dashboard-canvas.html` intact. |
| Verification | Automated checkers & visual review | `check_contrast.py`: 162 passed, 0 failed; `check_design_system.py`: 121 pages (97 components, 11 patterns), 0 errors, 0 warnings; `check_mocks.py`: 20 screens, 988 mocks, 0 errors, 0 warnings. |
