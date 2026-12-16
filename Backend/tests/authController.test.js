const assert = require('node:assert/strict');
const test = require('node:test');
const { cookieOptions, SESSION_COOKIE } = require('../controllers/authController');

test('production session cookie is HttpOnly, Secure, and scoped to the API', () => {
  const previousEnvironment = process.env.NODE_ENV;
  const previousSameSite = process.env.COOKIE_SAME_SITE;
  process.env.NODE_ENV = 'production';
  delete process.env.COOKIE_SAME_SITE;

  try {
    const options = cookieOptions();
    assert.equal(SESSION_COOKIE, 'strategycom_session');
    assert.equal(options.httpOnly, true);
    assert.equal(options.secure, true);
    assert.equal(options.sameSite, 'none');
    assert.equal(options.path, '/api');
  } finally {
    if (previousEnvironment === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousEnvironment;
    if (previousSameSite === undefined) delete process.env.COOKIE_SAME_SITE;
    else process.env.COOKIE_SAME_SITE = previousSameSite;
  }
});
