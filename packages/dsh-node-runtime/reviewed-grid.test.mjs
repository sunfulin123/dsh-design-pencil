import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reviewedGridDiagnostics, reviewedGridReceipt } from './reviewed-grid.mjs';

const board = (id, children) => ({ id, type: 'frame', children });
const cell = (key, destinationId) => ({
  id: key, name: 'review:' + key, type: 'text', reactions: [{ trigger: { type: 'ON_CLICK' },
    actions: [{ type: 'NODE', navigation: 'NAVIGATE', destinationId }] }],
});
const text = (content, visible = true) => ({ type: 'text', content, visible });
const cells = [
  { key: 'morning', state: 0, detail: 'Coverage\nMorning: 19\nClose' },
  { key: 'afternoon', state: 1, detail: 'Coverage\nAfternoon: 27\nClose' },
];
function diagnostics(first, second, morning = text('Morning: 19')) {
  const children = [
    board('root', [cell('morning', first)]), board('second-screen', [cell('afternoon', second)]),
    board('morning', [morning]), board('afternoon', [text('Afternoon: 27')]),
  ];
  return reviewedGridDiagnostics(JSON.stringify({ children }), 'root', cells);
}

test('verifies corresponding visible details on OP boards across screens', () => {
  assert.deepEqual(diagnostics('morning', 'afternoon'), []);
  assert.match(diagnostics('afternoon', 'morning')[0], /morning.*afternoon/u);
  assert.match(diagnostics('morning', 'afternoon', text('Morning: 19', false))[0], /morning/u);
  assert.deepEqual(reviewedGridReceipt([...cells, { ...cells[0], key: 'same-morning' }]).reviewedGrid.details,
    [{ keys: ['morning', 'same-morning'], detail: cells[0].detail }, { keys: ['afternoon'], detail: cells[1].detail }]);
});
