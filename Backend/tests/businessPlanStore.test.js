const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const test = require('node:test');
const { createAccountDataStore } = require('../utils/accountDataStore');
const { createBusinessPlanStore } = require('../utils/businessPlanStore');

test('isolates plans per account and migrates a saved current plan once', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'strategycom-business-plans-'));
  const accountData = createAccountDataStore(path.join(directory, 'account-data.json'));
  const plans = createBusinessPlanStore(accountData);

  try {
    await accountData.putItem('account-a', 'strategyCom_currentPlan:account-a', JSON.stringify({
      id: 'legacy-plan',
      name: 'Plan anterior',
      status: 'draft',
      marketing: { channels: ['web'] }
    }));

    const migratedPlans = await plans.list('account-a');
    assert.equal(migratedPlans.length, 1);
    assert.equal(migratedPlans[0].id, 'legacy-plan');
    assert.deepEqual(migratedPlans[0].marketing, { channels: ['web'] });
    assert.deepEqual(await plans.list('account-b'), []);

    const createdPlan = await plans.create('account-a', {
      id: 'new-plan',
      name: 'Segundo plan',
      status: 'draft'
    });

    const updatedPlan = await plans.update('account-a', createdPlan.id, {
      financial: { currency: 'CLP' }
    });

    assert.deepEqual(updatedPlan.financial, { currency: 'CLP' });
    assert.equal(await plans.get('account-b', createdPlan.id), null);
    assert.equal(await plans.remove('account-b', createdPlan.id), false);
    assert.equal(await plans.remove('account-a', createdPlan.id), true);
    assert.equal((await plans.list('account-a')).length, 1);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});

test('rejects stale updates without overwriting a newer edit, including across store instances', async () => {
  const directory = await fs.mkdtemp(path.join(os.tmpdir(), 'strategycom-plan-conflict-'));
  const storage = createAccountDataStore(path.join(directory, 'account-data.json'));
  const first = createBusinessPlanStore(storage);
  const second = createBusinessPlanStore(storage);
  try {
    const plan = await first.create('account-a', { id: 'winaz', name: 'Winaz' });
    const outcomes = await Promise.allSettled([
      first.update('account-a', plan.id, { strategic: { canvas: 'editado' } }, { expectedUpdatedAt: plan.updatedAt }),
      second.update('account-a', plan.id, { strategic: { mission: 'editada' } }, { expectedUpdatedAt: plan.updatedAt })
    ]);
    assert.equal(outcomes.filter((result) => result.status === 'fulfilled').length, 1);
    const conflict = outcomes.find((result) => result.status === 'rejected');
    assert.equal(conflict.reason.status, 409);
    const saved = await first.get('account-a', plan.id);
    assert.notEqual(saved.updatedAt, plan.updatedAt);
    assert.equal(Object.keys(saved.strategic).length, 1);
    await assert.rejects(
      first.update('account-a', plan.id, { strategic: {} }, { expectedUpdatedAt: plan.updatedAt }),
      (error) => error.status === 409
    );
    assert.deepEqual(await first.get('account-a', plan.id), saved);
  } finally {
    await fs.rm(directory, { recursive: true, force: true });
  }
});
