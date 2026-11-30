# Expose the canonical simulated action target in canvas review receipts

Record-Version: 2
Task-ID: e2dfae18-668a-4a12-b136-96e98eefe611
Base-Ref: 915440161339320c061b7378e0f48c14cf10d75b
Started-At: 2026-11-30T12:03:22.103533+00:00
Type: fix-bug
Status: complete

## Context

Expose the canonical simulated action target in canvas review receipts

## Changes

Spell out the action object and destination property in the construction checklist, review contract and validation response. The host exposes the same field through its tool schema.

## Validation

A real model supplied the correct source and destination identifiers under three different target field names, exhausting its three review attempts. The production validator expects reaches.

- `node --test packages/dsh-node-runtime/draft-review-gate.test.mjs` passed 13 tests including valid navigation, no-op rejection, review limits and the canonical action shape.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "unchanged",
      "reason": "The published evidence requirement remains a simulated control and destination; the receipt now identifies its existing destination field precisely.",
      "sha256": "3c315152b258ce3148b8fcbfec25ef25055ccd7aac266a025aa06444fb23246d"
    },
    {
      "path": "docs/kb/product.md",
      "action": "unchanged",
      "reason": "The same current-version simulation is required to publish a verifiable action. Only the advertised receipt field names changed.",
      "sha256": "9bc5950fd299e6ce77a393dbfe20072b8ad14543f1970c56745b8b9f824282e2"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

The action verification rules and retry limit are retained. The consumer measures full-session costs separately.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/product.md",
      "before": "fcf5a950d70547a0197a093ef0e3f0ad9f0bbbd2b93c6196cbce3e8acbb18597",
      "after": "9bc5950fd299e6ce77a393dbfe20072b8ad14543f1970c56745b8b9f824282e2"
    },
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "c650fe53fdfa2ca2bad16af23c2bc4548f450137882ba0159f4a0eeb5477e733",
      "after": "3c315152b258ce3148b8fcbfec25ef25055ccd7aac266a025aa06444fb23246d"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-checks.mjs",
      "before": "56fdf0db600f48b98fe5806ced4d46c5c64fef16965ac1a29c62e043d2d797e2",
      "after": "90c22833ca032896339bc6a510bc1d140aadbf919c5af16d8cef87bf0e1aa65d"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-gate.mjs",
      "before": "e73282d119171b72a771c9c3e4507d324bf25623ea1474fec7869bcc6a9e0128",
      "after": "7c99e71f2464e3d61091a3e81636b95a90cf74c67ee06e2221b47a6457613ffe"
    },
    {
      "path": "packages/dsh-node-runtime/draft-review-gate.test.mjs",
      "before": "539790d45398aacdc6dd3ffc6f201173b48b1cebf1703cd8a62fa0777e858d25",
      "after": "c326cb762e2120a2818f333fe22489f371776aab00c81808f07753dc60f3611f"
    }
  ]
}
```

Completed-At: 2026-11-30T12:06:32.416128+00:00
