import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, readFile, rename, rm, stat, copyFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const manifest = JSON.parse(await readFile(resolve(root, 'scripts/assets-manifest.json'), 'utf8'));
const destination = resolve(root, 'public/assets/vision');
const timeoutMs = 45_000;
const retries = 2;
const maxDownloadBytes = 50 * 1024 * 1024;

async function digest(path) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest('hex');
}

async function validate(path, asset) {
  let info;
  try {
    info = await stat(path);
  } catch {
    return false;
  }
  return info.isFile() && info.size === asset.bytes && (await digest(path)) === asset.sha256;
}

async function download(asset, target) {
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const temp = `${target}.download-${process.pid}-${attempt}`;
    try {
      const response = await fetch(asset.url, {
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'error',
      });
      if (!response.ok || !response.body) throw new Error(`HTTP ${response.status}`);
      const declaredSize = Number(response.headers.get('content-length'));
      if (Number.isFinite(declaredSize) && declaredSize > maxDownloadBytes)
        throw new Error('response exceeds 50 MiB limit');
      const chunks = [];
      let receivedBytes = 0;
      for await (const chunk of response.body) {
        const bytes = Buffer.from(chunk);
        receivedBytes += bytes.length;
        if (receivedBytes > maxDownloadBytes) throw new Error('response exceeds 50 MiB limit');
        chunks.push(bytes);
      }
      const bytes = Buffer.concat(chunks);
      await writeFile(temp, bytes, { flag: 'wx' });
      if (
        bytes.length !== asset.bytes ||
        createHash('sha256').update(bytes).digest('hex') !== asset.sha256
      )
        throw new Error('download size or SHA-256 mismatch');
      await rename(temp, target);
      return;
    } catch (error) {
      await rm(temp, { force: true });
      if (attempt === retries)
        throw new Error(`${asset.file}: ${error instanceof Error ? error.message : String(error)}`);
    }
  }
}

async function verify() {
  const failures = [];
  for (const asset of manifest.models) {
    if (!(await validate(resolve(destination, asset.file), asset))) failures.push(asset.file);
  }
  for (const file of manifest.runtime.wasmFiles) {
    try {
      await stat(resolve(destination, file));
    } catch {
      failures.push(file);
    }
  }
  if (failures.length)
    throw new Error(
      `Required vision assets are missing or invalid: ${failures.join(', ')}. Run npm run assets:prepare or place the pinned files manually in public/assets/vision.`,
    );
  console.log(
    `Verified ${manifest.models.length} pinned models and ${manifest.runtime.wasmFiles.length} local WASM files.`,
  );
}

try {
  const mode = process.argv[2] ?? 'prepare';
  if (mode === 'verify') await verify();
  else if (mode === 'prepare') {
    await mkdir(destination, { recursive: true });
    const runtimeRoot = resolve(root, 'node_modules/@mediapipe/tasks-vision/wasm');
    for (const file of manifest.runtime.wasmFiles) {
      const source = resolve(runtimeRoot, file);
      try {
        await copyFile(source, resolve(destination, file));
      } catch {
        throw new Error(
          `Missing WASM file ${source}; reinstall @mediapipe/tasks-vision@${manifest.runtime.version}.`,
        );
      }
    }
    for (const asset of manifest.models) {
      const target = resolve(destination, asset.file);
      if (await validate(target, asset)) {
        console.log(`Using verified ${asset.file}`);
        continue;
      }
      await rm(target, { force: true });
      console.log(`Downloading pinned ${asset.file}`);
      await download(asset, target);
    }
    await verify();
  } else throw new Error(`Unknown mode "${mode}". Use prepare or verify.`);
} catch (error) {
  console.error(`[assets] ${error instanceof Error ? error.message : String(error)}`);
  process.exitCode = 1;
}
