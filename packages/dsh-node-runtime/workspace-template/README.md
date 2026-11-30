# Cobalt Workspace board

Run `node workspace-board-cli.mjs <new-file.op>` from the installed runtime to create an editable 1440 × 900 Workspace board offline. The bundled example uses the canonical Workspace with a generic Application and Overview page. The content frame is empty.

Canvas construction reads the shell geometry recorded by the HTML review. Matching layers come from `default.op`. Changed labels, theme, drawer state and dimensions use the recorded view and local vectors. State boards reference the same shell master and have separate content frames.

The product SVG sources are recorded in `sources.json`. The Material Icons TD font comes from the Cobalt 3.6.0 font assets used by `@talkdesk/cobalt-react-icon`. The font and product marks originate from Talkdesk. The host already ships Roboto in `web-bundle/assets/fonts`. Rebuild the vector atlas with `python tools/build_workspace_vectors.py` from the runtime repository with fontTools installed. The baked board and layer index represent the same default view. Neither contains business-page data.
