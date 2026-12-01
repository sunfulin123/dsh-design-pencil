# Specify Cobalt equivalents for basic HTML in Workspace page authoring guidance.

Record-Version: 2
Task-ID: bdc2777a-7831-45bf-bb6a-10f0df017b4b
Base-Ref: e74bae5d5da0ecf8717145dfc73ff15446f74f18
Started-At: 2026-11-30T15:26:40.750420+00:00
Type: docs
Status: complete

## Context

Specify Cobalt equivalents for basic HTML in Workspace page authoring guidance.

## Changes

The Cobalt Workspace summary links to one authoring reference at the point business JSX is written or changed. The component choices stay in the implementation. The guide maps semantic markup, typography, tables, actions and selections to Cobalt components, explains 4px spacing and provider theme tokens, and points to the matching component or recipe. Style selection and canvas continuation omit the detailed guide.

The real staffing case also exposed a frozen drawer link that could not navigate and a cold Studio host that advertised edits before restoring its draft. Pencil captures native drawer hit areas and distinguishes navigation-only changes from visual changes to the shared shell. Studio preserves that boundary, restores the existing draft, and detects panel-opening matrix buttons in the accepted page.

## Validation

- `PATH="$PATH:$HOME/.cargo/bin" bash packages/dsh-node-runtime/build-engine.sh` and `node packages/talkdesk-cobalt/tools/build-skill.mjs` built the local runtime and staged the guide. Studio used it via `DSHPLUGIN_DESIGN_SOURCE_RUNTIME`.
- `node --test --test-concurrency=1 packages/dsh-node-runtime/{html-skill-loading,cobalt-docs,poc-startup-guidance,prototype-authoring,workspace-template,draft-review-gate,package}.test.mjs packages/talkdesk-cobalt/test/export.test.mjs` ran 47 tests, 46 passed and one optional screenshot test skipped. The case itself separately rendered native boards using CanvasKit.
- From the Studio plugin, `pnpm build`, `pnpm typecheck` and `SYNAPSE_E2E_CHROME=1 node --test tests/{design-workspace-references,design-reviewed-grid,design-workspace-board,design-tool-phases,html-skill-budget,design-html-context,design-canvas-context,style-approval-continuation}.test.mjs` passed against the source runtime (38 tests). Studio's `pnpm run doc-check` passed (51 tests).
- `node "$(cat /private/tmp/cobalt-page-authoring-current)/check.cjs"` exercised the installed Dropdown, Table, semantic header/h1, and computed gap/padding (4px/16px). Supporting text followed the provider in light and dark mode.
- A complete GPT-6.2 Sol run in Studio, including deliberate restart and repair, used 19,185,201 reported tokens. The same task resumed its saved draft and published. A browser and independent native click simulation verified all 40 slot routes, exact people/counts, unchanged shell and working original drawer navigation.

- In the second run, the real model produced five groups with ten intervals each. The original HTML gate accepted the page with zero recognized dialog triggers. The pre-fix run stopped after 11,576,653 tokens (including the HTML prefix). A separate isolated Studio process replayed the same Chat up to the instant before acceptance, then ran the real model with the fixed gate. The input HTML and reviewed screenshots stayed byte-identical. The source directory was remapped to the new fixture. The guide was read once when authoring JSX and its body was absent in every canvas request. The final 111-byte accessibility clarification was added after the guide read.
- The model and provider were GPT-6.2 Sol via Copilot. From the repository root, `case_dir=$(cat /private/tmp/cobalt-verified-ws-path)`, `node "$case_dir/html-audit.mjs" "$case_dir"/case/staffing-coverage/.synapse/html-design/artifacts/*/project/delivery/index.html`, `node "$case_dir/canvas-audit.mjs"`, `node "$case_dir/verify-publish.mjs"`, and `node "$case_dir/render.mjs" "$case_dir"` exercise the accepted HTML and published OP. All 50 center hits and source keys opened 50 distinct, data-correct states. The menu worked and all 48 fixed shell nodes retained their visual data. Dashboard and details matched the accepted layout; some native Roboto weights appeared lighter. HTML SHA-256 `c6586e05e40a504a7b0f8eb5deb5ff93efc9448517885d37507b0ab93627285d`, task `403bd2317c6eb2d73dbf1ac23172bfac`.
- `python3 "$case_dir/metrics.py"` and `python3 "$case_dir/metrics.py" /private/tmp/ss-replay-ws.6rxsv0v4` sum actual response usage including cached tokens. Baseline and verified path respectively used 189 and 162 requests, 18,362,544 and 13,835,172 tokens. HTML fell from 11,975,356 to 7,388,772; canvas rose from 6,387,188 to 6,446,400. Canvas first request was 37,109 versus 34,035 tokens; first construction 61,051 versus 57,043; canvas peak 142,802 versus 150,400; global peak 151,594 versus 150,400. 751,005 tokens on the verified path were consumed after successful publication. The 6,998,984-token HTML prefix in the second run and its replay is counted once in the delivery figure. The historical baseline contained 40 cells, this case 50.
- Across exploratory runs and the successful delivery path, the distinct measured requests consumed 37,598,042 tokens. This includes cold-host debugging, the stopped pre-fix canvas, and the successful handoff replay.
- `PYTHON="$task_python" bash tools/check-maintenance.sh --base HEAD --task bdc2777a-7831-45bf-bb6a-10f0df017b4b --lint-js` passed. Use serial file execution for the combined JS suite: the staging and export tests rebuild a shared generated Cobalt reference directory.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Reviewed drawer links retain appearance and hit bounds when assigned a native destination. Navigation alone preserves instance visual checks.",
      "sha256": "f213fe9562352e7166e82af9b6830c277df58b8edbf16542a815b41c2daaa612"
    },
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Writing or revising Cobalt business JSX loads one reference for components, grid dialog semantics, 4px spacing and provider theme tokens.",
      "sha256": "ed92dd6653a659a3a10e9251b8d19d7d0b2b42ca1c62b59059148168425011a1"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Measurements include cached input reported by the provider. Compare the same staffing brief, model and Workspace route. Sample content and model tool choices vary between runs.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/SKILL.md",
      "before": "96ac2d3f7c58d5def44622e2f6d9478ff7a9bdb6fec180e0b8dff863f6e9b0ee",
      "after": "0bc269657c332afd87eda2f1cdc170ace02a3359576d64c253a7cd042002dc0d"
    },
    {
      "path": "docs/kb/product.md",
      "before": "6668775d9d36d8d8e42a00015a664050ba68ade8443364efb44b3503b1a5d80d",
      "after": "ed92dd6653a659a3a10e9251b8d19d7d0b2b42ca1c62b59059148168425011a1"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "26b83117db30f3c0da10446b4010f661a3542572cf41f0b463df3123e6fb1541",
      "after": "f213fe9562352e7166e82af9b6830c277df58b8edbf16542a815b41c2daaa612"
    },
    {
      "path": "packages/design-data/styles/talkdesk-cobalt/DESIGN.md",
      "before": "c50257bfebfa010868ddb0cff1c4f62146b4421f65aacf4f94567a0ebea2dd32",
      "after": "de4254e5f0c3f29776a910907ef2365f1f0f3f28fc599cb6cae1d3aa6548d973"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "f4e20e7e18c97f4d16c94eadaac22040a3a32fa19a1e6fd1b4cf65cdd8e630ea",
      "after": "a9a49f63c5a1632f55761d0d4e995cb0fb8fa4f6a0208e371dba3817409e170c"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-checks.mjs",
      "before": "90c22833ca032896339bc6a510bc1d140aadbf919c5af16d8cef87bf0e1aa65d",
      "after": "25f61b97e34477a8de6a507097f6b28ac048d14c37f2a18b7b3ca17b318832af"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-gate.test.mjs",
      "before": "c326cb762e2120a2818f333fe22489f371776aab00c81808f07753dc60f3611f",
      "after": "f96e40ab75e0837b8103222904df7d48298691701acd28abb345a903fad4d97b"
    },
    {
      "path": "packages/dsh-node-runtime/html-skill-loading.test.mjs",
      "before": "78fb614886f3c14d286bc70a170818a4c98753ae9be959c14a45634e9346064d",
      "after": "4ee0fda549bbd5470cda06b440063c11a7a8607ab8f36b9c6c6bababb855dfac"
    },
    {
      "path": "packages/dsh-node-runtime/skills/synapse-design-html/SKILL.md",
      "before": "96ac2d3f7c58d5def44622e2f6d9478ff7a9bdb6fec180e0b8dff863f6e9b0ee",
      "after": "0bc269657c332afd87eda2f1cdc170ace02a3359576d64c253a7cd042002dc0d"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.mjs",
      "before": "060417f9f904f35bf03041255a91c1cd1d4c5cbd4de451c32cb927d6b48d7da4",
      "after": "2380294cca47682917393f931129dbf618624a728f5a8ecf1e96065389ed076d"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.test.mjs",
      "before": "65854fa5d737993ca599fb73a2073d6b1a29bf260f77ba4dca08b80f00021dc1",
      "after": "327cfc6d9b4bbfaf1ffe18bc8ac34419d3ad843f5c76d4a875a0e4a187bef7f2"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-view.mjs",
      "before": "8c8901b66129b23d6fda9dc39a67f095e32cedfe02d5b36aa3c52401fc951278",
      "after": "cffb2ee189fbd1107d55822ee381fe4a4f90c630f0fe0a45f203a6f3c052326d"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/page-authoring.md",
      "before": null,
      "after": "61c90c67eeeb96ef73b672d08bb096cd6c484f3ec6870b43660e0af3dd682860"
    },
    {
      "path": "packages/talkdesk-cobalt/skill/references/cobalt-workspace/summary.md",
      "before": "90117ef8ef79d98957cceea7ab834aa82f32fde386be607d8f0be1e4585d5a52",
      "after": "5742c433b4539e00192985c600e694d7c47949f48acce24511591a48e506c871"
    }
  ]
}
```

Completed-At: 2026-11-30T16:51:33.612166+00:00
