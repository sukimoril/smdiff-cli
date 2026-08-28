import test from 'node:test';
import assert from 'node:assert/strict';
import { diffUrls, formatJson, formatText } from '../src/diff.ts';
import { parseArgs } from '../src/cli.ts';

test('diffUrls finds added and removed urls', () => {
  const result = diffUrls(
    ['https://demo.test/a', 'https://demo.test/b'],
    ['https://demo.test/b', 'https://demo.test/c'],
  );
  assert.deepEqual(result.added, ['https://demo.test/c']);
  assert.deepEqual(result.removed, ['https://demo.test/a']);
  assert.equal(result.unchanged, 1);
});

test('diffUrls collapses duplicates and sorts output', () => {
  const result = diffUrls(
    ['https://demo.test/z', 'https://demo.test/z'],
    ['https://demo.test/b', 'https://demo.test/a', 'https://demo.test/a'],
  );
  assert.deepEqual(result.added, ['https://demo.test/a', 'https://demo.test/b']);
  assert.deepEqual(result.removed, ['https://demo.test/z']);
});

test('formatText renders sections and summary', () => {
  const text = formatText({ added: ['https://demo.test/a'], removed: [], unchanged: 2 });
  const newline = String.fromCharCode(10);
  assert.equal(text, ['added (1)', '+ https://demo.test/a', 'removed (0)', 'unchanged 2', ''].join(newline));
});

test('formatJson is valid JSON with a trailing newline', () => {
  const text = formatJson({ added: [], removed: ['https://demo.test/old'], unchanged: 0 });
  assert.equal(text.endsWith(String.fromCharCode(10)), true);
  assert.deepEqual(JSON.parse(text), { added: [], removed: ['https://demo.test/old'], unchanged: 0 });
});

test('parseArgs accepts paths and json flag', () => {
  assert.deepEqual(parseArgs(['old.xml', 'new.xml', '--json']), {
    oldPath: 'old.xml',
    newPath: 'new.xml',
    json: true,
  });
});

test('parseArgs rejects missing paths', () => {
  assert.throws(() => parseArgs(['old.xml']), /expected exactly two/);
});
