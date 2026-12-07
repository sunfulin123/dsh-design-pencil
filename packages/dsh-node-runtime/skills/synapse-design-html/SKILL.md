---
name: synapse-design-html
metadata:
  version: synapse-design-html/3
user-invocable: false
description: Internal HTML proof-of-concept sub-skill loaded by synapse-design after context, style, and route selection, using the selected product style guide and evidence ledger.
---

# Synapse Design HTML POC

Build the planned screens and states as a clickable prototype in the task directory. Keep production changes scoped to explicit requests.

**Rule Precedence:** User instructions > Selected DESIGN specification > This skill > References selected by the loading table below.

## Reference Loading

Use this table at style binding, build and review. Read matching files once per task and reuse them in later stages and revisions. If context was lost or the source changed, recover only the section needed. Record the matched rows in `<temp-dir>/evidence-report.json` as `contextSelection: [{row, stage, files}]`, with only newly read paths in each row. Use the discovery receipt, screen plan and user's words to match conditions.

| Row | Condition | Stage | Read |
|---|---|---|---|
| `judgement` | always | B | `references/judgement-summary.md`, `references/direction/surface-modes-summary.md` |
| `poc-review` | always | build | `references/poc-review/summary.md` |
| `cobalt` | selected style is `talkdesk-cobalt`; in D only for a business JSX edit without an earlier read | build, D | `references/cobalt-workspace/summary.md` |
| `html-review` | selected style id is not `talkdesk-cobalt`, or the user explicitly asked for a standalone page | build | `references/html-review/summary.md` |
| `forms` | the screen plan contains a form, input field, validation or settings screen | build | `references/craft/harden-and-edge-cases.md` |
| `layout` | the screen plan contains a card grid, dashboard or section-based page | build | `references/layout-sections-and-cards.md`, `references/craft/craft-floor.md` |
| `direction` | the surface mode from row `judgement` is `Persuade` or `Experience` | B | `references/direction/_index.md` |
| `motion` | the user mentions animation, transitions, motion or micro-interactions | build | `references/motion/_index.md` |
| `imagery` | the plan needs generated, sourced or photographic images | build | `references/imagery/_index.md` |
| `webgl` | the user mentions 3D, WebGL, shaders or Three.js | build | `references/webgl-3d/_index.md` |
| `review` | the user gives revision feedback on an existing prototype | D | `references/review/_index.md` |
| `detail` | a summary paragraph you are applying links its detail, or a judgement or evidence question is not settled by the summary | B, build, D | the linked file, or `references/judgement.md` |

A file named by an index you read is loaded only when its routing rule matches the plan. Record every file read in its row's `files`.

## Stage A — Three-Layer Context & Screen Plan

Follow the same three-layer conversation, project/document, and requirements/style funnel as `synapse-design`:

1. Call `synapse_design_discovery` (`stage: "start"`).
2. On `needs_context`, read relevant project/document files, ask only material unanswered business questions via `ask_user_question`, and call `synapse_design_discovery` (`stage: "context"`) with `taskId`, a substantive `contextSummary` (`>= 40` chars) naming the user, their task and what counts as success, verified `sourceReferences`, `openQuestions`, and the complete `screens` plan (`[{name, states?}]`).
3. Wait for real answers when `needs_questions` or `needs_route` is returned. Never invent user answers or cite unread sources.

**Discover state transitions before submitting the screen plan.** Inspect supplied designs, prototypes and relevant route or event handlers for state controls, including tabs, filters, overlays and alternate data or permission views. Add each meaningful state to its screen's `states` plan, with the trigger and expected visible result in the review plan. An explicit state in the request or reference is in scope even if it is hidden by default.

## Stage B — Style Binding & Mandatory Craft Floor

- Reuse the task directory and entry. Git retains prototype source and DESIGN.md. Store review outputs and scratch data in `temporaryDirectory` (fall back to `<task-dir>/review/`). If the receipt supplies `prototype.designMd`, read the prepared file. Otherwise save the exact inline `design` to `<task-dir>/DESIGN.md` and reuse the bytes already read. Keep the same style binding across revisions.
- Bind the task-local style context:
  `node scripts/resolve-theme.mjs --style-id <guideId> --design-md <task-dir>/DESIGN.md --sha256 <contentHash> --out <task-dir>`
  Set `SYNAPSE_DESIGN_TASK_DIR=<task-dir>` whenever invoking bundled helper scripts.
- **Before authoring HTML,** apply the Stage B rows: classify each screen's surface mode, plan all six content states, settle structure and the three levels of space, and apply the quality floor and evidence rules. Ignore legacy instructions in reference files about alternate palettes, mandatory surveys or other hosts.

## Build the Clickable Prototype

Apply the build rows before implementation. Start the development server yourself, keep the confirmed business scope, establish shared sample data and action results first, and read pinned component sources before changing their behavior.

**Cobalt (`talkdesk-cobalt`):** reuse the prepared Workspace project and hash-bound DESIGN.md. Use bundled Cobalt docs when MCP is absent unless explicitly required. Use `synapse_design_prototype` to prepare, install and check. **Never run `pnpm`, `npm` or `yarn` `install`/`add`/`i` in a shell while `synapse_design_prototype` is available**. Use its host `install` action to use the user’s package store. Retry that same action after diagnosing failure and removing a reported project-local `.pnpm-store/`. Keep project dependencies and build configuration. Only an explicit standalone request selects the ordinary review chrome. Serve the live app. Its optional export entry is `project/delivery/index.html`.

Use the supplied reference or nearest working project page for layout. Calibrate its spacing, alignment and responsive behavior against the bound DESIGN. For each affected region, put its user purpose in the review plan and use it to decide grouping, hierarchy and alignment. Before writing Cobalt business UI, read the bound DESIGN and use the bundled lookup with a bounded query and `--id <id> --paths-only`. Read the chosen recipe contract and relevant project-local implementation, the official component APIs used by the affected flow, and the APIs and copied source of its Extensions. Resolve planned official imports in one `--packages <pkg,pkg>` call. Open the returned API paths before writing; a failed read leaves that API unresolved. If lookup cannot resolve an import, confirm it with a bounded query or choose a documented control. Implement using the matching project recipe or region and copied Extensions. Preserve their layout, styles and interactions while adapting business content. When no full recipe fits, compose the actual local Extensions and record why. Record reused paths and departures once. During review, reuse the sections already read and open only missing or changed material.

- Author clean HTML/CSS/JavaScript in `<task-dir>` for every planned screen and applicable state. **Connect every exposed state** to distinct business content: Cobalt routes use `usePrototypeScenario()` for Ready, Loading, Empty, Error, Partial and No access; ordinary pages expose states through the review adapter and keep every state shown in the reference.
- **Ordinary HTML review chrome:** following the `html-review` row, copy the fixed code library with `scripts/prepare-html-review.mjs`; never handwrite, redraw or reimplement its toolbar, and add no Feature flags. Serve the generated `preview.html` with Size, Page state and Reset outside the business iframe from the same development server.
- Apply the selected DESIGN’s typography, spacing, colors and anatomy. Label sample data. Write in English unless the user specifies another language. Use semantic markup, persistent labels, visible focus and `min-width: 0` on flex/grid children. Verify every exposed state and primary action. For styled native selects, use `appearance: none` and a visible inset chevron.


## Stage D — Live Preview and user acceptance

When discovery reports `review.mode: "dev"`, use this sequence for development and acceptance:

1. Use Browser Use for visible review. Before any review browser call, inspect the current source and supplied evidence, including Comment screenshots, and group the unresolved checks by page, region and state. Open the clickable primary flow with `browser_open` on the server’s loopback URL. Apply the POC review summary’s batched layout checks before asking for acceptance. Reference current evidence by ID or path and cite reused source.
2. Label screens, states and primary-action assertions in the review plan. Keep full views alongside crops. Call `synapse_design_poc_handoff` with `action: "review"`, `taskId`, `devUrl` and available run bindings. Group related edits. When the supplied evidence is enough, make zero browser calls before finishing the edits. Group any essential pre-edit inspection. Finish the full batch, run source checks and wait for hot updates to settle. Run one focused retest on the existing Preview tab. Restart a stopped task server from its original directory and command.
3. After live acceptance, use `action: "resolve"` with the existing task and discovery binding when the user asks for OP, including after `poc_export_declined`. Reuse the source, DESIGN and server. After restart, call `review` with the recovered run. In a new chat, bind the same source and DESIGN via `prototypeDirectory` and establish live acceptance once. Handle HTML export separately using the original task ID.

## Stage E — Editable canvas from Live Preview

- On `poc_live_evidence_needed`, group the returned missing screens, states and actions at the requested viewport, including the Workspace or grid evidence when requested. Run `scripts/review-poc.mjs dev` once with the receipt's source, URL and temp directory. Use `--sessions` to select the missing groups if the plan has more than three sessions. Label full screenshot steps with `screen` and `state` where applicable. Give the assertion after a key action a `label` and its `screen` so the canvas has an observed outcome. Capture a full Workspace shell only if requested. Keep other reviewed screenshots and assertions by reference.
- Call `resolve` again and follow `nextTool`. Exclude all prototype-only Size, Page state, Reset, Feature flags and Preview chrome from OP. Preserve the business navigation, requested Workspace shell and running Preview. Report unobserved interactions as unverified.

## Stage F — Optional static export and legacy handoff

For a live-first task, start static delivery only after `poc_export_approved`. Existing static tasks follow their recorded route.

1. Run `scripts/review-poc.mjs final` as described in the POC review summary. Use the receipt's `--temp` path when available. Exercise the planned states and actions, including Reset where provided. Inspect the complete screenshots, focused details and layout evidence. Record observed results in the temporary ledger printed by the review command and confirm `GATE: PASS` with `verify-surface.mjs --check-evidence <report>`. Use the documented unverified path if Chromium fails after retry.
2. After a source edit, return to live review and renew export approval. A development report or an old screenshot cannot verify a new export.
3. Call `synapse_design_poc_handoff` with `action: "record"`, the task and discovery IDs, the static `entry`, prototype `files`, `evidence` and structured `screenshots`. Use task-local absolute paths. Include the sources and assets needed for playback, excluding generated verification metadata. End the tool batch after recording.
4. Link the export, show a verified screenshot when available and summarize verified and unverified behavior. Keep the live tab on its development URL. Follow the returned continuation for a previously recorded static task or an explicitly requested canvas.
