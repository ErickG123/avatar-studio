import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const BLENDER_VERSION = '4.2.3';
const BLENDER_DIR_NAME = `blender-${BLENDER_VERSION}-windows-x64`;
const BLENDER_ZIP_NAME = `${BLENDER_DIR_NAME}.zip`;
const BLENDER_URL = `https://download.blender.org/release/Blender4.2/${BLENDER_ZIP_NAME}`;

const toolsDir = resolve('.tools/blender');
const zipPath = join(toolsDir, BLENDER_ZIP_NAME);
const exePath = join(toolsDir, BLENDER_DIR_NAME, 'blender.exe');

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
  if (process.platform !== 'win32') {
    console.log('Non-Windows platform detected; checking system blender binary...');
    const version = execFileSync('blender', ['--background', '--version'], { encoding: 'utf8' });
    console.log(version.trim());
    return;
  }

  mkdirSync(toolsDir, { recursive: true });

  if (!existsSync(exePath)) {
    if (!existsSync(zipPath)) {
      console.log(`Downloading portable Blender ${BLENDER_VERSION} from ${BLENDER_URL}...`);
      execFileSync('curl.exe', ['-fL', '--retry', '3', '-o', zipPath, BLENDER_URL], {
        stdio: 'inherit',
      });
    }
    console.log(`Extracting ${BLENDER_ZIP_NAME} into ${toolsDir}...`);
    execFileSync(
      'powershell.exe',
      [
        '-NoProfile',
        '-Command',
        `Expand-Archive -Path '${zipPath}' -DestinationPath '${toolsDir}' -Force`,
      ],
      { stdio: 'inherit' },
    );
  }

  const versionOut = execFileSync(exePath, ['--background', '--version'], { encoding: 'utf8' });
  const hash = existsSync(zipPath) ? await sha256(zipPath) : 'cached-extracted';
  const manifest = {
    tool: 'Blender Portable LTS',
    version: BLENDER_VERSION,
    license: 'GPL-3.0-or-later',
    url: BLENDER_URL,
    sha256: hash,
    executable: exePath,
    verifiedOutput: versionOut.trim(),
    updatedAt: new Date().toISOString(),
  };
  writeFileSync(join(toolsDir, 'tool-manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  console.log(`Blender ready: ${versionOut.trim()}`);
}

main().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
