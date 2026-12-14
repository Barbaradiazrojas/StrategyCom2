const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createAccountDataStore } = require('../utils/accountDataStore');

test('stores account data separately and does not overwrite existing data during import', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'strategycom-account-data-'));
  const store = createAccountDataStore(path.join(directory, 'account-data.json'));

  try {
    await store.putItem('account-a', 'riskAnalysisData', '{"risks":["A"]}');
    await store.putItem('account-b', 'riskAnalysisData', '{"risks":["B"]}');

    const result = await store.importItems('account-a', {
      riskAnalysisData: '{"risks":["legacy"]}',
      marketSegmentation: '{"segments":["legacy"]}'
    });

    assert.deepEqual(await store.getItems('account-a'), {
      riskAnalysisData: '{"risks":["A"]}',
      marketSegmentation: '{"segments":["legacy"]}'
    });
    assert.deepEqual(await store.getItems('account-b'), {
      riskAnalysisData: '{"risks":["B"]}'
    });
    assert.deepEqual(result.importedKeys, ['marketSegmentation']);
    assert.deepEqual(result.skippedKeys, ['riskAnalysisData']);

    await store.removeItem('account-a', 'marketSegmentation');
    const reopenedStore = createAccountDataStore(path.join(directory, 'account-data.json'));
    assert.deepEqual(await store.getItems('account-a'), {
      riskAnalysisData: '{"risks":["A"]}'
    });
    assert.deepEqual(await reopenedStore.getItems('account-a'), {
      riskAnalysisData: '{"risks":["A"]}'
    });
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
