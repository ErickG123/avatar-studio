import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BUNDLE_VERSION = 'v1.4.1';
const BUNDLE_ZIP = `human-base-meshes-bundle-${BUNDLE_VERSION}.zip`;
const BUNDLE_URL = `https://mirror.blender.org/demo/asset-bundles/human-base-meshes/${BUNDLE_ZIP}`;

const baseDir = resolve('assets-source/base-meshes');
const extractDir = join(baseDir, 'human-base-meshes');
const zipPath = join(baseDir, BUNDLE_ZIP);
const licensesDir = resolve('assets-source/licenses');
const manifestsDir = resolve('assets-source/manifests');

async function sha256(filePath) {
  return new Promise((res, rej) => {
    const hash = createHash('sha256');
    const stream = createReadStream(filePath);
    stream.on('data', (chunk) => hash.update(chunk));
    stream.on('end', () => res(hash.digest('hex')));
    stream.on('error', rej);
  });
}

async function main() {
  mkdirSync(baseDir, { recursive: true });
  mkdirSync(extractDir, { recursive: true });
  mkdirSync(licensesDir, { recursive: true });
  mkdirSync(manifestsDir, { recursive: true });

  if (readdirSync(extractDir).length === 0) {
    if (!existsSync(zipPath)) {
      console.log(`Downloading CC0 Human Base Meshes (${BUNDLE_VERSION}) from ${BUNDLE_URL}...`);
      execFileSync('curl.exe', ['-fL', '--retry', '3', '-o', zipPath, BUNDLE_URL], {
        stdio: 'inherit',
      });
    }
    console.log(`Extracting ${BUNDLE_ZIP} into ${extractDir}...`);
    execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        `Expand-Archive -Path '${zipPath}' -DestinationPath '${extractDir}' -Force`,
      ],
      { stdio: 'inherit' },
    );
  }

  const hash = existsSync(zipPath) ? await sha256(zipPath) : 'cached-extracted';
  const manifest = {
    asset: 'Blender Studio Human Base Meshes',
    version: BUNDLE_VERSION,
    license: 'CC0-1.0',
    url: BUNDLE_URL,
    sha256: hash,
    extractedDir: 'assets-source/base-meshes/human-base-meshes',
    updatedAt: new Date().toISOString(),
  };
  writeFileSync(
    join(manifestsDir, 'assets.manifest.json'),
    `${JSON.stringify(manifest, null, 2)}\n`,
  );
  writeFileSync(
    join(licensesDir, 'human-base-meshes.md'),
    `# Blender Studio Human Base Meshes (${BUNDLE_VERSION})\n\n- **Source**: ${BUNDLE_URL}\n- **License**: CC0 1.0 Universal (Public Domain Dedication)\n- **SHA-256**: \`${hash}\`\n- **Scope**: Base anatomical meshes used as starting topology in the offline asset pipeline.\n`,
  );
  console.log(`Assets ready in ${extractDir}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
