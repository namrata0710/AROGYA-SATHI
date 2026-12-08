import test from 'node:test';
import assert from 'node:assert/strict';
import { commonRules, validateFields, validateIdParam, validateRequestShape } from '../middleware/validation.mjs';

test('validates required fields, email, and password limits', () => {
  assert.equal(validateFields({ email: 'person@example.com', password: 'long-password' }, {
    email: commonRules.email,
    password: commonRules.password,
  }), null);
  assert.match(validateFields({ email: 'not-an-email', password: 'short' }, {
    email: commonRules.email,
    password: commonRules.password,
  }), /valid email/);
});

test('rejects invalid numbers and out-of-range values', () => {
  assert.match(validateFields({ age: '121' }, { age: { type: 'integer', min: 1, max: 120 } }), /no more than 120/);
  assert.match(validateFields({ age: '1.5' }, { age: { type: 'integer', min: 1, max: 120 } }), /whole number/);
  assert.match(validateFields({ mobile: '----------' }, { mobile: commonRules.mobile }), /valid phone number/);
});

test('rejects non-object bodies and validates positive integer route IDs', () => {
  assert.match(validateFields([], {}), /JSON object/);
  let status;
  let message;
  validateIdParam({}, { status: (code) => { status = code; return { json: (body) => { message = body.error; } }; } }, () => {}, '0');
  assert.equal(status, 400);
  assert.match(message, /positive integer/);
});

test('rejects oversized JSON values and repeated query parameters', () => {
  const runValidation = (req) => {
    let status;
    let error;
    let continued = false;
    const res = {
      status: (code) => {
        status = code;
        return { json: (body) => { error = body.error; } };
      },
    };
    validateRequestShape(req, res, () => { continued = true; });
    return { status, error, continued };
  };

  assert.equal(runValidation({ body: { value: 'x'.repeat(20001) }, query: {} }).status, 400);
  assert.equal(runValidation({ body: {}, query: { search: ['a', 'b'] } }).status, 400);
  assert.equal(runValidation({ body: { name: 'Valid' }, query: {} }).continued, true);
});
