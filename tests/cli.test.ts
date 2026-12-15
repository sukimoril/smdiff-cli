import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

test('cli emits json for changed urls', async () => {
  const dir = await mkdtemp(join(tmpdir(), 'smdiff-cli-'));
  try {
    const oldPath = join(dir, 'old.xml');
    const newPath = join(dir, 'new.xml');
    await writeFile(oldPath, '<urlset><url><loc>https://demo.test/a</loc></url></urlset>', 'utf8');
    await writeFile(newPath, '<urlset><url><loc>https://demo.test/b</loc></url></urlset>', 'utf8');
    const run = spawnSync(process.execPath, [
      '--experimental-strip-types',
      'src/cli.ts',
      oldPath,
      newPath,
      '--json',
    ], { encoding: 'utf8' });
    assert.equal(run.status, 0, run.stderr);
    assert.deepEqual(JSON.parse(run.stdout), {
      added: ['https://demo.test/b'],
      removed: ['https://demo.test/a'],
      unchanged: 0,
    });
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});
