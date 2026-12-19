const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createAccountDataController } = require('../controllers/accountDataController');
const { createAccountDataStore } = require('../utils/accountDataStore');

function createResponse() {
  return {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
    end() {
      return this;
    }
  };
}

test('account data endpoints use the authenticated user and reject unsupported keys', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'strategycom-account-controller-'));
  const store = createAccountDataStore(path.join(directory, 'account-data.json'));
  const controller = createAccountDataController(store);

  try {
    const putResponse = createResponse();
    await controller.put({
      user: { id: 'account-a' },
      params: { key: 'riskAnalysisData' },
      body: { value: '{"risks":[]}' }
    }, putResponse, (error) => { throw error; });

    const activePlanResponse = createResponse();
    await controller.put({
      user: { id: 'account-a' },
      params: { key: 'strategyCom_activeBusinessPlan' },
      body: { value: '"plan-winaz"' }
    }, activePlanResponse, (error) => { throw error; });

    const otherAccountResponse = createResponse();
    await controller.list({
      user: { id: 'account-b' }
    }, otherAccountResponse, (error) => { throw error; });

    assert.equal(putResponse.statusCode, 200);
    assert.equal(activePlanResponse.statusCode, 200);
    assert.deepEqual(otherAccountResponse.body, { items: {} });

    const invalidKeyResponse = createResponse();
    await controller.put({
      user: { id: 'account-a' },
      params: { key: 'auth-store.json' },
      body: { value: '{"unexpected":true}' }
    }, invalidKeyResponse, (error) => { throw error; });

    assert.equal(invalidKeyResponse.statusCode, 422);
    assert.deepEqual(await store.getItems('account-a'), {
      riskAnalysisData: '{"risks":[]}',
      strategyCom_activeBusinessPlan: '"plan-winaz"'
    });
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
