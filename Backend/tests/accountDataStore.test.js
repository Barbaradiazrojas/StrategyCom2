const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const {
  createAccountDataStore,
  createPostgresAccountDataStore
} = require('../utils/accountDataStore');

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

test('PostgreSQL account data imports preserve existing values per account', async () => {
  const statements = [];
  const client = {
    async query(sql, values) {
      statements.push({ sql, values });
      if (sql.startsWith('INSERT')) {
        return { rowCount: values[1] === 'existing' ? 0 : 1 };
      }
      if (sql.startsWith('SELECT')) {
        return {
          rows: [
            { key: 'existing', value: 'server-value' },
            { key: 'new', value: 'legacy-value' }
          ]
        };
      }
      return { rowCount: 0 };
    },
    release() {}
  };
  const store = createPostgresAccountDataStore({
    async connect() {
      return client;
    }
  });

  const result = await store.importItems('account-a', {
    existing: 'browser-value',
    new: 'legacy-value'
  });

  assert.deepEqual(result, {
    items: { existing: 'server-value', new: 'legacy-value' },
    importedKeys: ['new'],
    skippedKeys: ['existing']
  });
  assert.equal(statements[0].sql, 'BEGIN');
  assert.match(statements[1].sql, /ON CONFLICT \(user_id, key\) DO NOTHING/);
  assert.equal(statements[statements.length - 1].sql, 'COMMIT');
});

test('PostgreSQL compare-and-swap updates only the expected account value', async () => {
  const statements = [];
  const store = createPostgresAccountDataStore({
    async query(sql, values) {
      statements.push({ sql, values });
      return { rowCount: statements.length === 1 ? 1 : 0 };
    }
  });
  assert.equal(await store.compareAndSwap('account-a', 'strategyCom_businessPlans', 'old', 'new'), true);
  assert.equal(await store.compareAndSwap('account-a', 'strategyCom_businessPlans', 'old', 'other'), false);
  assert.match(statements[0].sql, /WHERE user_id = \$1 AND key = \$2 AND value = \$3/);
  assert.deepEqual(statements[0].values, ['account-a', 'strategyCom_businessPlans', 'old', 'new']);
});
