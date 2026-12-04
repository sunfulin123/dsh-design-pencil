# Align editable native Workspace header geometry and typography with the product reference and document the permitted edits.

Record-Version: 2
Task-ID: 639bce01-b825-4e49-8d7f-9771ab7480b3
Base-Ref: 1fed781f0231b7bc2aef9970d69d780c637023b8
Started-At: 2026-12-04T10:24:55.688476+00:00
Type: fix-bug
Status: complete

## Context

Align editable native Workspace header geometry and typography with the product reference and document the permitted edits.

## Changes

The native Workspace compiler reconstructs title-bar controls from recorded Cobalt geometry. Search, status and profile use pill or circular surfaces. The keycaps, unread count and initials have centered text. Brand, status and count colors and bounds match the product reference. Older reviews use the same compiler as the bundled board. The HTML shell retains the original Atlas button actions, theme colors and hover states.

Direct Workspace boards start with Copilot collapsed. Reviewed boards retain their observed state or take an explicit choice. The compiler keeps both states, the panel geometry and the bundled icons editable in the native document; its placeholder and divider are native elements. Authoring guidance permits existing secondary menu text and numeric business-slot dimensions.

## Validation

The previous CanvasKit raster showed a 294 px square-cornered search surface. The updated raster shows a 280 × 32 px pill with 16 px ends. Against the product screenshot at 1×, both keycap symbols center within 1 px. The reference search label has 497 dark pixels; the offline and post-processed boards both render 499 at the same baseline and horizontal bounds. The native logo and badge match the measured solid extents. The 24 px status disc keeps its white ring; rounding the corner radius during post-processing changes the antialiased green at its outer edge by up to five RGB levels.

`DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/{workspace-template,workspace-copilot,draft-review-gate,package}.test.mjs` passed all 30 tests, including native CanvasKit screenshots and startup of the staged runtime. The dedicated Workspace suites passed 13 tests, covering both the offline and post-processed title bars and expansion over opaque business content. `SYNAPSE_COBALT_TEST_URL=<local fixture> node --test packages/talkdesk-cobalt/test/{titlebar-theme-browser,chrome-layout}.test.mjs` passed in Chromium with a local Workspace project in light and dark mode, covering hover and expanded states.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Record the Workspace template edit boundary and the conditional Copilot state on direct and reviewed boards.",
      "sha256": "d9504636900e18c46e7c93934221dac744ebac0d4150ecd4e8180939e05450e3"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Record native title-bar capture normalization and the editable Workspace template properties.",
      "sha256": "227968e58775adfb92ed93fa2e379a3a5b3e6ba4e8b0b410987026b779bcc654"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The reviewed timer, unread count, initials, theme and viewport remain data-driven. Text rasterization can differ between the bundled native font and a browser screenshot. Tests compare component surfaces and glyph bounds on the canonical reference size.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/product.md",
      "before": "d9568e83385a7d9d065d9256b8e50db1a40fbe17046f684c38b5596fe21878b0",
      "after": "d9504636900e18c46e7c93934221dac744ebac0d4150ecd4e8180939e05450e3"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "c93c92271bfc83a0ce0a8257a64aafd865d13b07158305e1ab9b9c38c75a04bd",
      "after": "227968e58775adfb92ed93fa2e379a3a5b3e6ba4e8b0b410987026b779bcc654"
    },
    {
      "path": "packages/dsh-node-runtime/design-stage-text.mjs",
      "before": "a9a49f63c5a1632f55761d0d4e995cb0fb8fa4f6a0208e371dba3817409e170c",
      "after": "61f3b01e4e970c5ad0856b30084468d42f7040c93263497d92970ba3d7d49164"
    },
    {
      "path": "packages/dsh-node-runtime/design-workflow-text.mjs",
      "before": "ed80618391aea8ca4208baf7d9534d57461d415e41be9da72f026d153f05605e",
      "after": "5e61f60772a8bf01508e0d591d474f54bbd7c598db575e8dc9c756b2005f13ac"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-copilot.mjs",
      "before": null,
      "after": "17b3c5ae1084f2ba3e1566c675e6a34773a48bcdf5e6145f84d8c0c755927835"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-copilot.test.mjs",
      "before": null,
      "after": "36061e817c2d8905cc608ef7fa5a8144fc6920082b82274b851603dd1b0a7a37"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-header.mjs",
      "before": null,
      "after": "8949234b1a42a06c2497b3997c08fe8c5accf5348b5c35c4c7d2c2e32f9d4639"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.mjs",
      "before": "2380294cca47682917393f931129dbf618624a728f5a8ecf1e96065389ed076d",
      "after": "c7742a334e05d4135087067bed57dcb75572813836ffc945f8d6f720420873bf"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.test.mjs",
      "before": "327cfc6d9b4bbfaf1ffe18bc8ac34419d3ad843f5c76d4a875a0e4a187bef7f2",
      "after": "ce63a6eba0b5fa57014c24d7dfd3da5e17d3deb7375c12673855a3d7cb3fed39"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/README.md",
      "before": "f04bf7b58348dbd8ac9002e8284a6516e11ab14016c11e7ea0db2911c9c21f9a",
      "after": "d5f3e24bb9cbd2ed117e81c3debf26f12f26fbc906ac223477f9f95634a1101d"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/default.op",
      "before": "1d50ec124e7013d91409505f51a0c6f70d7a1cbe6caf13441fb81c5540f75ccc",
      "after": "dae4aedcc56b00d9eba35e19bfca06648adbcdd2af39ccdd2e8ec22cce3a9cb4"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-view.mjs",
      "before": "cffb2ee189fbd1107d55822ee381fe4a4f90c630f0fe0a45f203a6f3c052326d",
      "after": "d5e4d53b9e3780afd9a352a76cae477e35b2a168868ac0ac8f732c6b717ea5f5"
    },
    {
      "path": "packages/talkdesk-cobalt/templates/chrome/title-bar.tsx",
      "before": "0df735f907a0475f6de53c2f45481fc4b375062fc6c61700f6f087944a04f87f",
      "after": "b46cd3a2dfbc46df95fce51bd4e6a4bbe5111826d389b79c04e254ad5dfe0632"
    },
    {
      "path": "packages/talkdesk-cobalt/templates/chrome/workspace-chrome.css",
      "before": "6767db7ea455f0714e9f7f248b7ce1db9c088f90578f4d6ea5fd87d6370e57e3",
      "after": "521b6e33d87428ae1617af23992aa7df21a9624cdd18ba80433e821ea857ae4b"
    },
    {
      "path": "packages/talkdesk-cobalt/test/titlebar-theme-browser.test.mjs",
      "before": "d275a6febf4fd88b8ea8bd3bf31866163e36d216ba11c3e70abd00481f96e24a",
      "after": "ace27df6254c7c7708f93c92084b46a546f9afb130bb580f5c8681a653354231"
    }
  ]
}
```

Completed-At: 2026-12-04T10:49:02.773516+00:00
