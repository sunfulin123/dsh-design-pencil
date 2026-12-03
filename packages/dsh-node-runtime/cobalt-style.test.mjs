import assert from 'node:assert/strict'
import { test } from 'node:test'
import { EngineSession } from './engine-session.mjs'

test('the production WASM returns the migrated Cobalt design contract as the selected style', () => {
  const engine = new EngineSession({ version: '0.8.5', children: [] })
  try {
    const result = engine.callTool('get_style_guide', { id: 'talkdesk-cobalt' })
    assert.equal(result.isError, false)
    assert.match(result.structuredContent.content, /Talkdesk Product Design Contract/)
    assert.match(result.structuredContent.content, /Never install `@openpencil\/cobalt-extensions`/)
    assert.match(result.structuredContent.content, /generated pnpm project/)
    assert.match(result.structuredContent.content, /square edges/)
    assert.match(result.structuredContent.content, /src\/components\/cobalt-extensions/)
    assert.match(result.structuredContent.content, /references\/cobalt\/INDEX.md/)
    assert.match(result.structuredContent.content, /24px on large, 16px on medium and 12px on small/)
  } finally { engine.close() }
})
