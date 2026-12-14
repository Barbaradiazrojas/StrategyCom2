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
