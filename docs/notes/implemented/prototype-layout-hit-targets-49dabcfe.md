# Place prototype hit targets at their resolved layout coordinates

Record-Version: 2
Task-ID: 49dabcfe-60fc-4e23-bfea-ac947f43cfb2
Base-Ref: 915440161339320c061b7378e0f48c14cf10d75b
Started-At: 2026-11-30T12:14:06.938127+00:00
Type: fix-bug
Status: complete

## Context

Place prototype hit targets at their resolved layout coordinates

## Changes

Resolve pointer targets from the rendered layout relative to their own screen. Apply the same helper when entering Present, loading a lazy preview page, and replaying a coordinate click in the engine. ID-based replay keeps its existing behavior.

## Validation

- The published staffing matrix initially passed all 40 ID clicks and failed all 40 center-coordinate clicks. After rebuilding the Node WASM, replay on the identical file passed 40/40 ID clicks, 40/40 center-coordinate clicks, and 40/40 comparisons to reviewed browser details.
- `cargo test --locked -p op-dsh-engine --lib pointer_click_reaches_the_rendered_row_in_an_auto_layout_stack` passed the translated-screen stack regression.

- `cargo test --locked -p op-host-web --lib --features canvaskit` passed 794 tests, with 29 ignored.
- `cargo fmt --all -- --check` and `bash tools/check-maintenance.sh --base 91544016 --task 49dabcfe-60fc-4e23-bfea-ac947f43cfb2 --lint-js` passed.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/product.md",
      "action": "updated",
      "reason": "Present resolves auto-layout hit bounds from the same scene used for rendering.",
      "sha256": "eb84ccb037b3a93c228fa3814ab2e2bde08c7126e9a77087a932f245414a49a7"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Visual authoring and saved OP bytes are independent of this player correction. The replay verifies centers of axis-aligned controls in this case.

## Changed files

```json
{
  "files": [
    {
      "path": "crates/op-dsh-engine/src/prototype_tests.rs",
      "before": "61b1f38574603546fcdb0529b7d9be4dd1ea2553ff3b4491931f80876da4b0d5",
      "after": "bd704f1732d7c771ddb1fc973cb6e88744327e0b55cdc7c46ad4f8590b3b8669"
    },
    {
      "path": "crates/op-dsh-engine/src/prototype_tools.rs",
      "before": "d906208d1c2bca63a328d34b8beb47cc28b9a44ac5ab5e4de4e3e380a0f4d82d",
      "after": "e7525c157c89ed664b7db3e3bc55d151aad9a8a8252e0feee624402ceac4a724"
    },
    {
      "path": "crates/op-host-web/src/widget_host/preview_browser.rs",
      "before": "dd973e4ad8e0efe4cd9005ce40109801d26f7473cddcb58ad10d5216ee09659b",
      "after": "5d8aeee40d9a727b46adfc6f5b90befa994fea8b2c9adcf9798b176bcba96176"
    },
    {
      "path": "crates/op-host-web/src/widget_host/preview_slideshow.rs",
      "before": "f8f5bf6096b0ca7845a559875f3c16370edcea90f125106250f209d56a39d723",
      "after": "7bc7d031672dbcf50b559c746132f99e8f23e2c33868aac62e6fccd2d69a4581"
    },
    {
      "path": "crates/op-pen-loader/src/lib.rs",
      "before": "2ca3db61c71d47b4d0a1b199cecc052a61f31952e4da4bd7f40ef4b552d38549",
      "after": "e10a3e2359f36d67fdca277c7cc6d613e6e76c9b5d061ce836b98516e13e53b7"
    },
    {
      "path": "crates/op-pen-loader/src/prototype_layout.rs",
      "before": null,
      "after": "47fa30628e6f142389c33bad679907cff49a2fc7cf991fa30722e0fa338bd758"
    },
    {
      "path": "docs/kb/product.md",
      "before": "9bc5950fd299e6ce77a393dbfe20072b8ad14543f1970c56745b8b9f824282e2",
      "after": "eb84ccb037b3a93c228fa3814ab2e2bde08c7126e9a77087a932f245414a49a7"
    }
  ]
}
```

Completed-At: 2026-11-30T12:26:04.756291+00:00
