# Package reusable offline Cobalt Workspace chrome for editable OP drafts

Record-Version: 2
Task-ID: e4597a80-eb30-46ff-8b4d-220e85ec493b
Base-Ref: 3e504b08f9cc46fc72dd10278d1008a06a81a5b8
Started-At: 2026-11-30T09:49:36.554926+00:00
Type: feature
Status: complete

## Context

Package reusable offline Cobalt Workspace chrome for editable OP drafts

## Changes

Packaged an editable Cobalt Workspace OP, Roboto and local Cobalt icon sources. The runtime projects reviewed shell layers and exposes a separate business content frame. State boards reuse the original master. New browser evidence stores the Workspace view, and older reviews can resolve canonical shell geometry in local Chromium.

## Validation

- `node --test --test-concurrency=2 packages/dsh-node-runtime/*.test.mjs scripts/check-dsh-runtime.test.mjs` passed 348 cases with 50 conditional skips before adding the browser regression.
- `DSH_E2E_CHROME=1 node --test packages/dsh-node-runtime/workspace-template.test.mjs` passed all four cases. Real CanvasKit screenshot pixels verified the title bar, vector icon, dock and visible business content. The test caught a paint-order issue where an opaque background hid the shell.
- `node --test packages/dsh-node-runtime/package.test.mjs` staged the release payload with its manifest and checked the package inventory.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Document the offline Workspace master, content slot and native state-board reuse.",
      "sha256": "5900df3ab3c9c11298e94721f7ba7770a1086f79af4fe2bced938b04a0d8c14c"
    },
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "The Node/WASM archive now includes editable Workspace defaults and bundled offline shell resources.",
      "sha256": "fcf5a950d70547a0197a093ef0e3f0ad9f0bbbd2b93c6196cbce3e8acbb18597"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The template targets the canonical Cobalt Workspace and its bundled product icon set. Business content and state interactions are authored separately. Token consumption is measured in the consuming Studio workflow.

## Changed files

```json
{
  "files": [
    {
      "path": ".github/workflows/dsh-runtime-release.yml",
      "before": "ad1103405506d51496e6a8d9de21964ebc2b29f652a95724e1d783b260bf1260",
      "after": "7c430646f9c7858cbbaf4fb332f11eec40d2f951a9a8367aa3e8c396fd69c3ee"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-browser-runner.mjs",
      "before": "498597e5dedf6a6a5d5bfa72b4376d6f9ca568f94baa6aa07ef3bc8b6f5af2f9",
      "after": "3fed2f8f240ae9bc6d787e1bf6d38399ada8b70324880d42917691bfc5f838d8"
    },
    {
      "path": "crates/op-ai-skills/skills/synapse-design-html/scripts/poc-review-evidence.mjs",
      "before": "b8f96b9f54578d23046ec5831197e8b9ac9d194b0610c8c19d4cb28b4827936f",
      "after": "53b33c927428dfa251ad8e974443fbc864eb76797170e4b1175ec4da0da3eddf"
    },
    {
      "path": "docs/kb/product.md",
      "before": "c17fc68815212fa3dcafd256b6b04843707416296fc7f2d1d5873d050ee83b6b",
      "after": "fcf5a950d70547a0197a093ef0e3f0ad9f0bbbd2b93c6196cbce3e8acbb18597"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "1ccb67d3d46130d56ac8026c4add95f2a09d22181717314f0bb1b255919d8ad9",
      "after": "5900df3ab3c9c11298e94721f7ba7770a1086f79af4fe2bced938b04a0d8c14c"
    },
    {
      "path": "packages/bun.lock",
      "before": "d0a55ce6306ebeba781dce4af8a3a2d65141b26fe41baa7259f197b914035bd1",
      "after": "6eae3e2787b24f6eb2951ba0435301782aa88893b396518478f672d7f2e40623"
    },
    {
      "path": "packages/dsh-node-runtime/package.json",
      "before": "f8870ab422b9a31deceb5ad639efe1d92ee4f0f48d39234b45478f3a72d4fba4",
      "after": "67e8d8ea8f959cb49e538d50bf33a53f7d94ebffda53c02cf3f5eb2fe1d754a2"
    },
    {
      "path": "packages/dsh-node-runtime/package.test.mjs",
      "before": "4a64df3c5431f4e977bc202d266635c5b569154641de29d2a9cdd63a35e7d7ef",
      "after": "57c26fcf7574541b62671826eb3ae9abc7ef2fce301764b03ca33b12b49d0c96"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-board-cli.mjs",
      "before": null,
      "after": "77a479b37c2013e0d10921ed20a0e3d918af2bbb9ff7b18d18e297447c47b928"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-capture.mjs",
      "before": null,
      "after": "44a9da74dccf378cfc6bb7ed30d0c5a40251ea91722d04327c9fc41102314f47"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.mjs",
      "before": null,
      "after": "6428ff0b4ea3acebba3b0a8af35b60b84fc78f98e16b9e0baf7faa05215f8489"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template.test.mjs",
      "before": null,
      "after": "0c9b10700815a74e3a5d2b8b03fac9e32ec6f1f20d766b8950a481cdac690aab"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/Material-Icons-TD-3.6.0.ttf",
      "before": null,
      "after": "4dcecc7bb222405eb8a882072eb99ee8bf1d04a626348002fb12b1e39511b2ad"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/QM.svg",
      "before": null,
      "after": "fcbfe72c9b12999e9d99b43224e1474ade0dc0888c9571c21478df6869b8535b"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/README.md",
      "before": null,
      "after": "bf658b256e849527f0be7057f1e2aa706b59c87bf166937d199a2c42abb2f13a"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/WFM.svg",
      "before": null,
      "after": "ca48dc0696330a88c408ee92f2f4b29b64203d0e350c80c32eb43f69b8bb5b8c"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/activity.svg",
      "before": null,
      "after": "18645687a3f1a860e869d936df13d33d7ff017ac9bdc85e9502a41bed4f91b3d"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/agent-assistant.svg",
      "before": null,
      "after": "c6a355af37258a85c1872469ef43eab60a73eea59dfa90c5dfeb4d5b83a7072d"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/app_helper.svg",
      "before": null,
      "after": "ae99aac0e1957f1685967994285f84e808f8ff253bb01a7dc89f86c2d6071255"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/contacts.svg",
      "before": null,
      "after": "0d5ec7e30db9e7dd78a6d500d3970ae7dfd8b7c7d7d52d9aa183ef60ca62c6f3"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/conversation.svg",
      "before": null,
      "after": "82dad77936d9eec933d2e31ba639552ec9ae5ca978d412eb7be9d916f0d7f5c4"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/default.op",
      "before": null,
      "after": "1709aa3bf45f1c01eae79379170880d0e86cdf437efcb170faad633312223af4"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/explore.svg",
      "before": null,
      "after": "b6c804efddb8da2ab880389fc7d0ab8909382726b19fafeebd232f857cd82223"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/home.svg",
      "before": null,
      "after": "b8dc967d93c8f81f290687df68029a7dc8ac60f3247c806a12b39dfda94a53ce"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/interaction-analytics.svg",
      "before": null,
      "after": "a120c5798221a02f3dd348923bde83db37d5f44f15d6092396a11bd5ce0c4473"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/layers.json",
      "before": null,
      "after": "3cc3896bdefc53257730de69ea7554eb8f3856fdc27f62b79888c43386836c54"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/settings.svg",
      "before": null,
      "after": "1b01eb5d4977fab4efdcaaa9f7ebe7d1f794158e8ca104ab58b39714bb29e926"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/sources.json",
      "before": null,
      "after": "a2a7bc60cf5b376462f48ddad4eb6fe074dfe30af14038e72c3482d3fe3d2885"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/talkdesk_icon.svg",
      "before": null,
      "after": "ce1d7ca2c951200c47f97c0965e24b9f03bedaac572d5ea5423f6e5a2afaa6dd"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/talkdesk_icon_white.svg",
      "before": null,
      "after": "09294518dd669c6804af35c9e81312a2cbcdbaa5170a40434300dcedb0f11922"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/vectors.json",
      "before": null,
      "after": "ea9d9c85575a5a3139d1a9fde0381c82aa92004563c06d8f7387aa252f323d47"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/voicemails.svg",
      "before": null,
      "after": "1438c809517c9614ddf3bad48a1a19073a2452e43601c1b1ada80f7ad9039775"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-template/workspace_designer_dashboard.svg",
      "before": null,
      "after": "28c617c02d7c6256798e7f96a8816b4409d0f0fb27da474227167e7828b0e909"
    },
    {
      "path": "packages/dsh-node-runtime/workspace-view.mjs",
      "before": null,
      "after": "c07e022828695c531e7482b286cbc014eb9d518e1c34122705122dd9809a0823"
    },
    {
      "path": "scripts/check-dsh-runtime.test.mjs",
      "before": "f74da3e5dc7d97de35a1294dd1bb57bebf15cf671120ad36102029f4c2e71406",
      "after": "05bb1d65c3c4016fafc5a9409d3ee2b661384238be3de22752123f7be194d9a2"
    },
    {
      "path": "scripts/stage-dsh-runtime.mjs",
      "before": "bba05df06c22238965d555277ac5d5058315dac905a709a1c8ffc2bd20661cdb",
      "after": "9a6c5ae637b0ec26a7ce58743c5bcd39eda6034e2ad7174136c07cecb4243917"
    },
    {
      "path": "tools/build_workspace_vectors.py",
      "before": null,
      "after": "72e602980a05176a6e998e588f45327fda8835592cb6888222741a660319d3bd"
    }
  ]
}
```

Completed-At: 2026-11-30T10:20:41.461533+00:00
