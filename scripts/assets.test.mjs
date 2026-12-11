import { spawnSync } from 'node:child_process';
import { appendFile, readFile, rm, stat } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const model = resolve(root, 'public/assets/vision/hand_landmarker.task');
const script = resolve(root, 'scripts/assets.mjs');

function run(mode) {
  return spawnSync(process.execPath, [script, mode], { cwd: root, encoding: 'utf8' });
}

test(
  'asset verification detects corruption and prepare repairs it idempotently',
  async () => {
    const initial = await readFile(model);
    const baseline = await stat(model);
    const prepared = run('prepare');
    assert.equal(prepared.status, 0, prepared.stderr);
    assert.match(prepared.stdout, /Using verified hand_landmarker\.task/);
    const reused = await stat(model);
    assert.equal(reused.mtimeMs, baseline.mtimeMs, 'valid asset was rewritten');

    await appendFile(model, Buffer.from([0]));
    const corrupted = run('verify');
    assert.notEqual(corrupted.status, 0);
    assert.match(corrupted.stderr, /hand_landmarker\.task/);

    const repaired = run('prepare');
    assert.equal(repaired.status, 0, repaired.stderr);
    assert.deepEqual(await readFile(model), initial);
  },
  { timeout: 90_000 },
);

test('verifier gives manual provisioning guidance for missing files', async () => {
  const original = await readFile(model);
  await rm(model);
  try {
    const result = run('verify');
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /place the pinned files manually/);
  } finally {
    const result = run('prepare');
    assert.equal(result.status, 0, result.stderr);
    assert.deepEqual(await readFile(model), original);
  }
});
