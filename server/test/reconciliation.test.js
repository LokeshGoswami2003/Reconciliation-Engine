const assert = require('node:assert/strict');
const test = require('node:test');
const { createReconciliationRun } = require('../src/reconciliationService');

test('default reconciliation handles aliases, transfer perspective, conflicts, and bad rows', async () => {
  const run = await createReconciliationRun();

  assert.equal(run.summary.matched, 21);
  assert.equal(run.summary.conflicting, 1);
  assert.equal(run.summary.unmatchedUser, 4);
  assert.equal(run.summary.unmatchedExchange, 3);
  assert.equal(run.summary.total, 29);

  const aliasMatch = run.report.find((item) => item.userTransactionId === 'USR-005');
  assert.equal(aliasMatch.category, 'Matched');
  assert.equal(aliasMatch.exchangeTransactionId, 'EXC-1005');

  const transferMatch = run.report.find((item) => item.userTransactionId === 'USR-004');
  assert.equal(transferMatch.category, 'Matched');
  assert.equal(transferMatch.exchangeTransactionId, 'EXC-1004');

  const quantityConflict = run.report.find((item) => item.userTransactionId === 'USR-012');
  assert.equal(quantityConflict.category, 'Conflicting');
  assert.match(quantityConflict.reason, /quantity differs/);

  const badRows = run.report.filter((item) => item.reason.startsWith('Data quality issue'));
  assert.equal(badRows.length, 4);
});

test('quantity tolerance override can resolve near-quantity conflict', async () => {
  const run = await createReconciliationRun({ quantityTolerancePct: 0.05 });
  const quantityConflict = run.report.find((item) => item.userTransactionId === 'USR-012');

  assert.equal(quantityConflict.category, 'Matched');
});
