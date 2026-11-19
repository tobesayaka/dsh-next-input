import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanSuggestion } from '../src/index.js';

test('keeps a short plain prediction', () => {
  assert.equal(cleanSuggestion('Run the tests again.'), 'Run the tests again.');
});

test('strips wrapping quotes and a user label', () => {
  assert.equal(cleanSuggestion('  "User: continue with the migration"  '), 'continue with the migration');
  assert.equal(cleanSuggestion('用户：先跑一下单测'), '先跑一下单测');
});

test('unwraps a fenced block', () => {
  assert.equal(cleanSuggestion('```text\nplease continue\n```'), 'please continue');
});

test('collapses newlines for the inline ghost', () => {
  assert.equal(cleanSuggestion('first line\n\nsecond line'), 'first line second line');
});

test('caps the suggestion without cutting a word when possible', () => {
  const result = cleanSuggestion('alpha beta gamma delta epsilon zeta', 22);
  assert.ok(result.length <= 22);
  assert.equal(result, 'alpha beta gamma');
});

test('a long single paragraph is cut at a sentence end, not mid-sentence', () => {
  const sentence = '这是一个很长的说明句子，用来测试截断是否落在句末而不是句中。';
  const source = sentence.repeat(20);
  const result = cleanSuggestion(source, 400, true);
  assert.ok(result.length <= 400);
  assert.ok(source.startsWith(result), 'the cut keeps a prefix of the prediction');
  assert.match(result, /[。！？；]$/u, 'the budget drops whole sentences');
});

test('a long list is still cut between items', () => {
  const items = Array.from({ length: 12 }, (_, i) => `${i + 1}. 第 ${i + 1} 条说明文字，用来把这段预测撑过预算。`);
  const source = items.join('\n');
  const result = cleanSuggestion(source, 120, true);
  assert.ok(result.length <= 120);
  assert.ok(source.startsWith(result + '\n'), 'the cut lands between two items');
  for (const [index, line] of result.split('\n').entries()) {
    assert.equal(line, items[index], 'every surviving line is a whole item');
  }
});

test('empty model output stays empty', () => {
  assert.equal(cleanSuggestion('   \n\t'), '');
  assert.equal(cleanSuggestion(null), '');
});
