const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createBusinessPlanController } = require('../controllers/businessPlanController');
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
    },
    end() {
      return this;
    }
  };
}

test('business plan endpoints enforce account ownership and reject protected fields', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'strategycom-business-plan-controller-'));
  const storage = createAccountDataStore(path.join(directory, 'account-data.json'));
  const controller = createBusinessPlanController(createBusinessPlanStore(storage));
  const next = (error) => { throw error; };

  try {
    const createResponse = createMockResponse();
    await controller.create({
      user: { id: 'account-a' },
      body: { id: 'plan-a', name: 'Mi emprendimiento', marketing: { channel: 'online' } }
    }, createResponse, next);

    const forbiddenUpdateResponse = createMockResponse();
    await controller.update({
      user: { id: 'account-a' },
      params: { id: 'plan-a' },
      body: { ownerId: 'account-b' }
    }, forbiddenUpdateResponse, next);

    const otherAccountResponse = createMockResponse();
    await controller.get({
      user: { id: 'account-b' },
      params: { id: 'plan-a' }
    }, otherAccountResponse, next);

    assert.equal(createResponse.statusCode, 201);
    assert.equal(createResponse.body.id, 'plan-a');
    assert.equal(forbiddenUpdateResponse.statusCode, 422);
    assert.equal(otherAccountResponse.statusCode, 404);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
