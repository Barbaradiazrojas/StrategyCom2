const assert = require('node:assert/strict');
const test = require('node:test');
const { createAuthRateLimit } = require('../middleware/authRateLimit');

function createResponse() {
  return {
    statusCode: 200,
    headers: {},
    body: null,
    set(name, value) {
      this.headers[name] = value;
      return this;
    },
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

test('limits attempts by IP and resets the bucket after its window', async () => {
  let now = 1_000;
  const limit = createAuthRateLimit({
    limit: 2,
    windowMs: 1_000,
    now: () => now,
    databaseEnabled: false
  });
  const request = { ip: '192.0.2.1' };
  const invoke = async (ip = request.ip) => {
    const response = createResponse();
    let nextCalled = false;
    await limit({ ip }, response, () => { nextCalled = true; });
    return { response, nextCalled };
  };

  assert.equal((await invoke()).nextCalled, true);
  assert.equal((await invoke()).nextCalled, true);
  const blocked = await invoke();
  assert.equal(blocked.nextCalled, false);
  assert.equal(blocked.response.statusCode, 429);
  assert.equal(blocked.response.headers['Retry-After'], '1');
  assert.equal((await invoke('192.0.2.2')).nextCalled, true);

  now += 1_001;
  assert.equal((await invoke()).nextCalled, true);
});

test('uses the shared database counter when configured', async () => {
  const queryCalls = [];
  const limit = createAuthRateLimit({
    databaseEnabled: true,
    database: {
      async query(sql, values) {
        queryCalls.push({ sql, values });
        return { rows: [{ count: 1, reset_at: 20_000 }] };
      }
    },
    now: () => 10_000,
    keyPrefix: 'login'
  });
  const response = createResponse();
  let nextCalled = false;

  await limit({ ip: '198.51.100.3' }, response, () => { nextCalled = true; });

  assert.equal(nextCalled, true);
  assert.match(queryCalls[0].sql, /ON CONFLICT \(bucket\) DO UPDATE/);
  assert.match(queryCalls[0].values[0], /^login:[a-f0-9]{64}$/);
  assert.equal(queryCalls[0].values[0].includes('198.51.100.3'), false);
});
