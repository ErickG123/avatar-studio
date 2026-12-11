import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const failures = [];
const required = [
  'docs/specifications/SPEC-AF-00.md',
  'docs/architecture/overview.md',
  'docs/traceability.md',
  'docs/pending-work.md',
  'docs/governance/rules.md',
  'docs/governance/sdd-workflow.md',
  'docs/governance/angular-feature-skill.md',
  'docs/adr/0001-procedural-first.md',
  'docs/adr/0002-web-first.md',
  'docs/adr/0003-offline-after-provisioning.md',
  'docs/adr/0004-private-tracking.md',
  'docs/adr/0005-avatar-formats.md',
  '.github/workflows/validate.yml',
  '.github/workflows/release.yml',
  '.agents/rules/repository.md',
  '.agents/rules/architecture.md',
  '.agents/workflows/sdd-phase.md',
  '.agents/skills/angular-feature.md',
  '.agents/skills/procedural-3d.md',
];
for (const path of required) if (!existsSync(path)) failures.push(`Missing required file: ${path}`);
const packageJson = JSON.parse(
  readFileSync('package.json', 'utf8').replace(String.fromCharCode(0xfeff), ''),
);
if (packageJson.dependencies?.['zone.js'] || packageJson.devDependencies?.['zone.js'])
  failures.push('zone.js must not be installed');
for (const forbidden of ['python', 'three-mesh-ai', 'blender']) {
  if (JSON.stringify(packageJson).toLowerCase().includes(forbidden))
    failures.push(`Prohibited dependency found: ${forbidden}`);
}
const enginesRoot = 'src/app/engines';
if (existsSync(enginesRoot)) {
  const walk = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
      const path = join(dir, entry.name);
      return entry.isDirectory() ? walk(path) : path.endsWith('.ts') ? [path] : [];
    });
  for (const path of walk(enginesRoot))
    if (/from\s+['"]@angular\//.test(readFileSync(path, 'utf8')))
      failures.push(`Angular import inside pure engine: ${path}`);
}
const gitignore = readFileSync('.gitignore', 'utf8');
if (!gitignore.includes('referencias/mascote-original.png'))
  failures.push('Private mascot reference must be gitignored');
if (existsSync('public/mascote-original.png'))
  failures.push('Private mascot reference must not be copied into public assets');
if (!existsSync('AGENTS.md')) failures.push('Missing root AGENTS.md');
if (failures.length) {
  console.error(`Governance check failed (${failures.length}):\n- ${failures.join('\n- ')}`);
  process.exitCode = 1;
} else {
  console.log(
    `Governance check passed: ${required.length} documents/workflows, architecture boundary, privacy ignore, dependency policy, and repository instructions.`,
  );
}
