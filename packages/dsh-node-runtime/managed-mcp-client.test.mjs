import assert from 'node:assert/strict';
import test from 'node:test';
import {
  callOpenPencilMcp,
  OpenPencilMcpToolError,
  OpenPencilMcpTransportError,
} from './managed-mcp-client.mjs';

test('MCP call distinguishes tool rejection and transport uncertainty from response structure', async () => {
  const request = { baseUrl: 'http://127.0.0.1:3000', token: 'private-test-token', tool: 'get_style_guide' };
  for (const payload of [
    { result: { isError: true, content: [{ type: 'text', text: 'ガイドの版が変わりました private-test-token' }],
      structuredContent: { error: 'asset-conflict' } } },
    { error: { code: 'asset-conflict', message: 'ガイドの版が変わりました private-test-token' } },
  ]) {
    await assert.rejects(callOpenPencilMcp({
      ...request, fetcher: async () => Response.json(payload),
    }), (error) => error instanceof OpenPencilMcpToolError &&
      error.code === 'asset-conflict' && !error.message.includes(request.token));
  }
  await assert.rejects(callOpenPencilMcp({
    ...request, fetcher: async () => { throw new Error('OpenPencil MCP get_style_guide failed unexpectedly'); },
  }), OpenPencilMcpTransportError);
});
