export const designCatalogDescription =
  'Design UI through an HTML proof of concept or an editable Synapse canvas. ' +
  'Use when the user wants to draw, design, mock up, wireframe or prototype a screen, page, app, dashboard or flow; ' +
  'asks for a POC, an HTML design or prototype, or a high-fidelity design; ' +
  'says e.g. "画一个设计", "画个 POC", "生成 HTML 设计", "做个原型/设计稿"; or accepts an offer to prototype. ' +
  'Not for implementing application code or reviewing an existing design unless a design artifact is also wanted.'

export function entrySkill(version) {
  return [
    `# Synapse Design (${version})`,
    'For a new design call synapse_design_discovery (stage: start, brief: original request). Use newTask only for a genuinely new design. Inspect available project context, summarize the audience, screens and actions in the user’s language, then send stage: context with a business-specific English taskName in kebab-case. Ask only for material information that is still missing.',
    'For a requested clickable prototype, POC or live Preview set route html on start and context even if the user did not say HTML. Set route synapse for an explicitly requested editable canvas. For a prototype use the named style or reuse the existing project style and components. Pass styleMode explicit and styleId for a known catalogue style, including the style evidenced by the project. Leave styleMode unset for a prototype with no known style so discovery can apply the default. Ask about style or route only when it matters and the request and project leave it open. Follow the native question IDs and option order returned by discovery, with localized labels. A standalone format choice covers preview, review and subsequent canvas on this task.',
    'For the HTML route load synapse-design-html once and use the business and review paths from discovery. For direct canvas, resolve discovery and call synapse_design_pipeline_begin. Begin supplies the build instructions and checklist. An existing accepted HTML receipt continues directly through its nextTool without loading another skill.',
    'For an existing canvas or supplied file or URL to open, inspect, edit or import, load synapse-design-document. For an unfinished draft, resume through discovery and continue with its draftId.',
  ].join('\n\n')
}

export const STANDALONE_REQUEST = 'Use standalone only for a direct user request for that format in any language. Supply its complete original user message as prototypeEvidence. When a format question is needed, use the returned standaloneOption.questionId as the native question id and present its optionOrder in the user’s language. A submitted choice needs only resolve on the same task.'

export const STANDALONE_HANDOFF = [
  '## Standalone HTML in Synapse Studio',
  STANDALONE_REQUEST,
  'A submitted standalone HTML option is the format decision for the active task. Resolve discovery on that task. A static-html receipt supplies the business entry, preview entry, and final review source. Author the business entry and prepare its review wrapper on the live server. When discovery review.mode is dev, wait for live acceptance and export approval before capturing and recording static files on the same task.',
  'For this format, present the recorded page and screenshot. When the request includes a canvas, set autoContinue on record and immediately resolve the handoff. For an HTML-only request, finish with the preview. A later canvas request resumes that record directly. Use its business page, screens, and actions in the editable canvas. Skip the format, continuation, and fidelity questions for this handoff.',
].join('\n\n')

export const HTML_POC_BROWSER_GUIDANCE = [
  '## Workspace POC Browser Verification',
  'For workspace POCs, open an already-running local URL directly with `browser_open`; Preview service configuration is not required.',
  'Follow the Stage D review and retest sequence. Reuse current screenshots and request `browser_screenshot` with `quality=original`, `viewport=true`, and no annotations only for missing acceptance images.',
  'For an evidenced Studio Preview Comment batch, run a separate workspace code check after all edits. Use `preview_review_batch` with the changed files and grouped Comment numbers and expected results. In the existing Comment tab, obtain one focused observation of the updated page and pass its evidenceId as confirmEvidenceId before page input. Reuse the receipt and request only remaining evidence.',
  'After `browser_open`, inspect meaningful page content; address-bar text alone is not navigation evidence. On open failure, inspect its stage and reuse its `surfaceId` rather than creating blank tabs.',
  'For long content read document/frame/container scroll geometry, capture overlapping views while scrolling about 80% of viewport height, and reread refs. Limit each target to 20 screenshots and report remaining or virtual content as unverified.',
  '`fullPage=true` with `quality=original` provides an additional root-document overview, exclusive with `viewport` and `annotated`; it does not expand iframe or internal table content.',
  'If required tools, exact viewport capture, or final evidence export are unavailable, retain the existing headless fallback and report its coverage. Never replay an uncertain business action when changing engines.',
].join('\n\n')

export const workspaceInstructions = 'Pages and detail states within an existing app share the reviewed Workspace shell. Edit an existing secondary menu label using only its text content. Resize the business content slot using only finite positive numeric width and height. New state boards inherit the master slot dimensions. Wire accepted drawer navigation with an ON_CLICK NODE/NAVIGATE reaction on the existing menu link (use its existing text layer in older boards). All other template properties are fixed. Only an explicitly requested new top-level navigation entry needs menuIcon. Build business UI in workspace.contentId using the product-area references. Exclude the prototype review toolbar from every state board. For additional state boards call workspaceBoard(name, x, y, copilotExpanded?) inside batch. Omit the optional boolean to inherit the initial Copilot state, or pass true or false to expand or collapse its panel and adjust the available business width; its screen and content handles are editable. Each board reuses the same shell.'
export const handoffInstructions = 'Canvas handoff is active. Follow nextTool directly on this task. This receipt and pipeline_begin supply the current instructions; skip skill loading and discovery. The initially empty canvas root is intentional. Reproduce the accepted page in editable nodes, preserving its sample data, layout and actions. Use English for the canvas unless the user explicitly requests another screen or canvas language. Finish that draft with its review. A standalone import creates a separate document.'
export function constructionInstructions(workspace) {
  return (workspace ? workspaceInstructions : 'Populate this seeded root with editable nodes.') + ' Use English for the high-fidelity canvas by default. An explicit user instruction about screen or canvas language takes precedence, including one given in the original brief. The conversation or prototype language alone does not select the canvas language. Preserve the reviewed data, people, layout and states in the requested output language. Wire all accepted interactive targets during construction. Reuse the accepted HTML evidence. After an edit, focus inspection on changed roots and their linked states. Call finish for full document checks and compare a representative detail against the accepted screenshot. Inspect and finish this draftId at the returned path. Delivery completes when this draft is published.'
}
export const menuIconDescription = 'Append one bundled Cobalt glyph only for a requested new top-level menu. Omit for a page inside an existing menu. The template sets all styling.'
export const actionNodeDescription = 'For a verifiable action, the simulated control node ID.'
export const actionTargetDescription = 'For a verifiable action, the destination node ID observed in that simulation.'
