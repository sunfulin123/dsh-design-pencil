# Generate compact English task paths and continue existing design directories.

Record-Version: 2
Task-ID: 2d33ac28-7558-41ba-ab01-23fbc1b61bf1
Base-Ref: 446a4a7a0752307cbdc7a010acb9e2b1865c9539
Started-At: 2026-11-30T14:30:32.283582+00:00
Type: fix-bug
Status: complete

## Context

Generate compact English task paths and continue existing design directories.

## Changes

Derive compact ASCII slugs for new HTML artifacts, temporary review data and generated OP files. Preserve the exact historical naming algorithm for lookup of existing tasks and artifact/temp pairs.

## Validation

The multilingual regression failed before the change. `node --test packages/dsh-node-runtime/document-file.test.mjs` passed all five naming and compatibility tests after the change.

## Knowledge refresh

```json
{
  "status": "reviewed",
  "entries": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "action": "updated",
      "reason": "Document new ASCII design paths and historical folder lookup",
      "sha256": "0181a929d287d2b85491de6c236a6d904358252fdb25e9b2b85789ece1821e8a"
    }
  ],
  "none_reason": null
}
```

## Risks and follow-up

Existing folders keep literal paths. New tasks with a prose brief or non-ASCII title use a stable generic slug without an additional model request. The integration must consume the updated runtime.

## Changed files

```json
{
  "files": [
    {
      "path": "docs/kb/runtime-mcp.md",
      "before": "4b9eef6a48aa08b26339f9d094e9f3f8e6ed5bd568b04c336d05f04fb55226d4",
      "after": "0181a929d287d2b85491de6c236a6d904358252fdb25e9b2b85789ece1821e8a"
    },
    {
      "path": "packages/dsh-node-runtime/document-file.mjs",
      "before": "6597b4f3fac86513142eef9d19c8ff154724ec33925e6dad192f6e303da39add",
      "after": "7a065145cf8b752d3a1305bef905ad43529873d08a6f512dd2b13aa586c1eada"
    },
    {
      "path": "packages/dsh-node-runtime/document-file.test.mjs",
      "before": "eb1fcf71a89e56f9ab2152e502b2559b80ce795efff51700e160761e28319f8d",
      "after": "27c45189046d01d116ec6617a933c817e4186d3c6109124828bdfdb40c7c592e"
    }
  ]
}
```

Completed-At: 2026-11-30T14:34:07.276458+00:00
