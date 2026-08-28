import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decodeEntities, extractLocs, normalizeUrl, readSitemap } from '../src/sitemap.ts';

test('decodeEntities handles named and numeric entities', () => {
  assert.equal(decodeEntities('a &amp; b &#38; c &#x26;'), 'a & b & c &');
});

test('extractLocs trims and decodes loc bodies', () => {
  const xml = '<urlset><url><loc> https://demo.test/a?x=1&amp;y=2 </loc></url><url><loc></loc></url></urlset>';
  assert.deepEqual(extractLocs(xml), ['https://demo.test/a?x=1&y=2']);
});

test('normalizeUrl removes fragments and keeps query', () => {
  assert.equal(normalizeUrl('https://demo.test/a?x=1#top'), 'https://demo.test/a?x=1');
});

test('normalizeUrl leaves relative values alone', () => {
  assert.equal(normalizeUrl('/local/page'), '/local/page');
});

test('readSitemap reads and normalizes a file', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'smdiff-'));
  try {
    const path = join(dir, 'sitemap.xml');
    await writeFile(path, '<urlset><url><loc>https://demo.test/a#x</loc></url></urlset>', 'utf8');
    assert.deepEqual(await readSitemap(path), ['https://demo.test/a']);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
