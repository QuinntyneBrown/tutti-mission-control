# Tutti Mission Control mocks

Static HTML mocks for every page, dialog and notification, in every state. Open [index.html](index.html) locally to browse them.

The [local state](pages/board/local.html) shows Home on first use. The local installation skips Login and omits Sign out on every board. Use `?theme=dark&chrome=0` to see the dark theme without gallery controls.

## Shared styles

The gallery and all 35 states load the [Tutti catalog](../design-system/index.html)
fonts, tokens and component styles directly. The board layout and review
controls live in `assets/mock.css`. The screens use fictional data. Run
`npm run test:design` to check both themes at 360, 768 and 1280 px.

The catalog mirrors [Tutti at ec917db](https://github.com/QuinntyneBrown/tutti/tree/ec917db5e6ee280346b61186eff65c70fddf024f/docs/design-system).
Links outside that directory refer to the Tutti checkout, including its own
mocks, issues, detailed designs and frontend sources.

## Coverage

<!-- coverage:start -->

Legend: ✅ mock exists · ➖ not applicable (reason in manifest) · ❌ missing

### Pages

| Screen | default | loading | empty | error | local | Requirements |
|---|---|---|---|---|---|---|
| Login (`login`) | [✅](pages/login/default.html) | [✅](pages/login/loading.html) | ➖ | [✅](pages/login/error.html) |  | `L2-006`, `L2-004` |
| Board (`board`) | [✅](pages/board/default.html) | [✅](pages/board/loading.html) | [✅](pages/board/empty.html) | [✅](pages/board/error.html) | [✅](pages/board/local.html) | `L2-006`, `L2-004`, `L2-008` |

### Dialogs

| Screen | default | busy | invalid | Requirements |
|---|---|---|---|---|
| Boards (`boards`) | [✅](dialogs/boards/default.html) | [✅](dialogs/boards/busy.html) | [✅](dialogs/boards/invalid.html) | `L2-006`, `L2-001` |
| Machines (`machines`) | [✅](dialogs/machines/default.html) | [✅](dialogs/machines/busy.html) | [✅](dialogs/machines/invalid.html) | `L2-006`, `L2-001` |
| Remove (`remove`) | [✅](dialogs/remove/default.html) | [✅](dialogs/remove/busy.html) | [✅](dialogs/remove/invalid.html) | `L2-006`, `L2-001` |
| Pair (`pair`) | [✅](dialogs/pair/default.html) | [✅](dialogs/pair/busy.html) | [✅](dialogs/pair/invalid.html) | `L2-006`, `L2-001` |
| Issue (`issue`) | [✅](dialogs/issue/default.html) | [✅](dialogs/issue/busy.html) | [✅](dialogs/issue/invalid.html) | `L2-006`, `L2-001` |
| Job (`job`) | [✅](dialogs/job/default.html) | [✅](dialogs/job/busy.html) | [✅](dialogs/job/invalid.html) | `L2-006`, `L2-001` |
| Workflow (`workflow`) | [✅](dialogs/workflow/default.html) | [✅](dialogs/workflow/busy.html) | [✅](dialogs/workflow/invalid.html) | `L2-006`, `L2-001` |
| Detail (`detail`) | [✅](dialogs/detail/default.html) | [✅](dialogs/detail/busy.html) | [✅](dialogs/detail/invalid.html) | `L2-006`, `L2-001` |
| Result (`result`) | [✅](dialogs/result/default.html) | [✅](dialogs/result/busy.html) | [✅](dialogs/result/invalid.html) | `L2-006`, `L2-001` |

<!-- coverage:end -->
