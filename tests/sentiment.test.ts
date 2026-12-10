import assert from 'node:assert/strict';
import test from 'node:test';
import { analyzeSample } from '../src/social/sentiment.js';

test('analyzeSample scores positive, negative, and neutral texts', () => {
  const results = analyzeSample(['I love this', 'I hate this', 'This is terrible service.']);
  assert.equal(Array.isArray(results), true);
  assert.equal(results.length, 3);
  assert.deepEqual(results[0], { text: 'I love this', score: 0.9 });
  assert.deepEqual(results[1], { text: 'I hate this', score: 0.0 });
  assert.deepEqual(results[2], { text: 'This is terrible service.', score: -0.8 });
});
