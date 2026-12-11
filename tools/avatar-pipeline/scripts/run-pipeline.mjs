import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';

function findBlenderExe() {
  if (process.env['BLENDER_BIN'] && existsSync(process.env['BLENDER_BIN'])) {
    return process.env['BLENDER_BIN'];
  }
  const portable = resolve('.tools/blender/blender-4.2.3-windows-x64/blender.exe');
  if (existsSync(portable)) return portable;
  return 'blender';
}

const STEP_SCRIPTS = {
  'inspect-bases': 'tools/avatar-pipeline/scripts/inspect_bases.py',
  build: 'tools/avatar-pipeline/scripts/build_zeca.py',
  render: 'tools/avatar-pipeline/scripts/render_zeca.py',
  export: 'tools/avatar-pipeline/scripts/export_zeca.py',
  validate: 'tools/avatar-pipeline/scripts/validate_zeca.py',
};

const step = process.argv[2];
if (step === 'setup') {
  execFileSync(process.execPath, [resolve('tools/avatar-pipeline/bootstrap/setup-blender.mjs')], {
    stdio: 'inherit',
  });
  process.exit(0);
}
if (!step || !(step in STEP_SCRIPTS)) {
  console.error(`Usage: node run-pipeline.mjs <setup|${Object.keys(STEP_SCRIPTS).join('|')}>`);
  process.exit(1);
}

const blenderExe = findBlenderExe();
const scriptPath = resolve(STEP_SCRIPTS[step]);
console.log(`Running [${step}] via ${blenderExe}...`);
execFileSync(blenderExe, ['--background', '--factory-startup', '--python', scriptPath], {
  stdio: 'inherit',
  env: { ...process.env, AF_PROJECT_ROOT: resolve('.') },
});
