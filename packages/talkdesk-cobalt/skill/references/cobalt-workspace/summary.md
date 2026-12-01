# Cobalt Workspace summary

Stage summary of [the Cobalt Workspace guide](../cobalt-workspace.md), used when the confirmed style id is `talkdesk-cobalt`. The HTML Skill's requirements, content states, layout judgement and evidence review still apply. Each paragraph names the section with the detail.

**Business pages.** When about to write or revise Workspace business JSX, read [the page authoring rules](page-authoring.md) once for this task. Use the chosen component or recipe's local documentation for that part of the page.

**Build mode and project** ([02](02-choose-the-build-mode.md), [04](04-create-and-extend-the-project.md)): default to Workspace with the copied shell and preserve its top bar, Dock, drawer, themes, size presets, feature flags and SDK stand-ins; skip it only for an explicitly standalone page or flow. Use the project the host prepared, or create one with `cobalt-project.mjs create --out <task-dir>/project --spec <apps.json>` (`add` for another app). Replace every scaffold page with business UI; register pages in `talkdesk-prototype.json`; route with `useWorkspaceState`/`workspace.navigate`; leave `src/workspace-shell/` and `src/prototype-runtime/` unchanged and add no ThemeProvider.

**Run and review** ([05](05-run-review-and-deliver.md)): install only with `synapse_design_prototype` `install`, never a shell package manager; report a real private-registry or VPN failure instead of substituting controls. Use `usePrototypeScenario()` for host review states; derive business states from actual user actions and data. Follow the selected page recipe; for full-width lists, keep the table flush and use its detail panel. Use recipe spacing props and verify layout inside the app frame. Check every app through its Dock entry and drawer page, app switching, theme via the avatar menu and frame widths from 360px; target business controls with `frame: "iframe[data-primary-frame]"`.

**Deliver** ([05](05-run-review-and-deliver.md)): build with `run build` to `project/delivery/index.html`; run the final review with `--project <task-dir>/project --scope app`; hand off with entry `<task-dir>/project/delivery/index.html` and all built HTML/CSS/JS/assets in `files`. A Cobalt prototype never authorizes production changes.

**Before changing behaviour** ([06](06-local-cobalt-extensions-and-executable-recipes.md)–[11](11-protected-shell-and-popup-behavior.md)): read the recipe or wrapper source first; reuse copied dropdown, popup and calendar wrappers instead of document listeners; use the toolbar locators in section 07.
