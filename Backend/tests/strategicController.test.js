const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createStrategicController } = require('../controllers/strategicController');
const { createAccountDataStore } = require('../utils/accountDataStore');
const { createBusinessPlanStore } = require('../utils/businessPlanStore');

function createMockResponse() {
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
    }
  };
}

test('strategic analyses are saved on an owned business plan', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'strategycom-strategic-controller-'));
  const accountData = createAccountDataStore(path.join(directory, 'account-data.json'));
  const planStore = createBusinessPlanStore(accountData);
  const controller = createStrategicController(planStore);

  try {
    await planStore.create('account-a', {
      id: 'plan-a',
      name: 'Mi plan',
      status: 'draft'
    });

    const saveResponse = createMockResponse();
    await controller.saveAnalysis({
      user: { id: 'account-a' },
      params: { analysisType: 'canvas-method' },
      body: { businessPlanId: 'plan-a', valuePropositions: ['calidad'] }
    }, saveResponse, (error) => { throw error; });

    const getResponse = createMockResponse();
    await controller.getAnalysis({
      user: { id: 'account-a' },
      params: { analysisType: 'canvas-method', businessPlanId: 'plan-a' }
    }, getResponse, (error) => { throw error; });

    const otherAccountResponse = createMockResponse();
    await controller.getAnalysis({
      user: { id: 'account-b' },
      params: { analysisType: 'canvas-method', businessPlanId: 'plan-a' }
    }, otherAccountResponse, (error) => { throw error; });

    assert.equal(saveResponse.statusCode, 201);
    assert.deepEqual(getResponse.body.valuePropositions, ['calidad']);
    assert.equal(otherAccountResponse.statusCode, 404);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
