const assert = require('node:assert/strict');
const test = require('node:test');
const { createAiController, TASK_MAX_TOKENS } = require('../controllers/aiController');

function createMockResponse() {
  return {
    statusCode: 200,
    body: null,
    headers: {},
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

test('proxies an allowlisted task with the server key and fixed model settings', async () => {
  let requestUrl;
  let requestOptions;
  const controller = createAiController({
    getApiKey: () => 'server-only-key',
    fetchImpl: async (url, options) => {
      requestUrl = url;
      requestOptions = options;
      return {
        ok: true,
        async json() {
          return {
            content: [
              { type: 'text', text: '{"score":90}' },
              { type: 'tool_use', id: 'ignored' }
            ]
          };
        }
      };
    }
  });
  const response = createMockResponse();

  await controller.generate({
    user: { id: 'account-a' },
    body: { task: 'marketing-mix', prompt: 'Analyze this plan' }
  }, response, (error) => { throw error; });

  assert.equal(requestUrl, 'https://api.anthropic.com/v1/messages');
  assert.equal(requestOptions.headers['x-api-key'], 'server-only-key');
  assert.equal(requestOptions.headers['anthropic-version'], '2023-06-01');
  assert.deepEqual(JSON.parse(requestOptions.body), {
    model: 'claude-sonnet-5-5',
    max_tokens: 4500,
    messages: [{ role: 'user', content: 'Analyze this plan' }]
  });
  assert.deepEqual(response.body, { text: '{"score":90}' });
  assert.equal(JSON.stringify(response.body).includes('server-only-key'), false);
});

test('allows the problem analysis assistant task', () => {
  assert.equal(TASK_MAX_TOKENS['problem-analysis'], 3000);
});

test('does not contact Anthropic when configuration or task is invalid', async () => {
  let fetchCalls = 0;
  const controller = createAiController({
    getApiKey: () => '',
    fetchImpl: async () => {
      fetchCalls += 1;
      throw new Error('Must not contact provider');
    }
  });

  const missingKeyResponse = createMockResponse();
  await controller.generate({
    user: { id: 'account-a' },
    body: { task: 'positioning', prompt: 'Analyze this plan' }
  }, missingKeyResponse, (error) => { throw error; });

  const invalidTaskResponse = createMockResponse();
  await controller.generate({
    user: { id: 'account-a' },
    body: { task: 'custom-task', prompt: 'Analyze this plan' }
  }, invalidTaskResponse, (error) => { throw error; });

  assert.equal(missingKeyResponse.statusCode, 503);
  assert.equal(invalidTaskResponse.statusCode, 422);
  assert.equal(fetchCalls, 0);
});

test('limits AI requests independently for each authenticated account', async () => {
  let now = 10_000;
  let fetchCalls = 0;
  const controller = createAiController({
    getApiKey: () => 'server-only-key',
    now: () => now,
    requestLimit: 1,
    fetchImpl: async () => {
      fetchCalls += 1;
      return {
        ok: true,
        async json() {
          return { content: [{ type: 'text', text: '{"ok":true}' }] };
        }
      };
    }
  });
  const request = (userId) => ({
    user: { id: userId },
    body: { task: 'positioning', prompt: 'Analyze this plan' }
  });

  const firstResponse = createMockResponse();
  await controller.generate(request('account-a'), firstResponse, (error) => { throw error; });
  const limitedResponse = createMockResponse();
  await controller.generate(request('account-a'), limitedResponse, (error) => { throw error; });
  const otherAccountResponse = createMockResponse();
  await controller.generate(request('account-b'), otherAccountResponse, (error) => { throw error; });

  assert.equal(firstResponse.statusCode, 200);
  assert.equal(limitedResponse.statusCode, 429);
  assert.equal(limitedResponse.headers['Retry-After'], '60');
  assert.equal(otherAccountResponse.statusCode, 200);
  assert.equal(fetchCalls, 2);

  now += 60_001;
  const afterWindowResponse = createMockResponse();
  await controller.generate(request('account-a'), afterWindowResponse, (error) => { throw error; });
  assert.equal(afterWindowResponse.statusCode, 200);
});
