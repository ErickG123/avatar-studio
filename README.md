# AvatarForge Studio

A local-first web studio for procedural 3D characters built with Angular, TypeScript, and Three.js. Procedural character generation does not require generative AI, Python, Blender, a paid service, or a backend. Optional MediaPipe tracking models are downloaded for local browser use and are not part of the procedural generator.

## Foundation

AF-00 establishes the Angular 22 standalone foundation, strict TypeScript, SCSS, routing, zoneless startup, governance, and validation workflows. AF-01 adds the responsive shell, lazy navigation, PT-BR/EN, and theme switching. AF-02 pins and locally provisions vision assets. AF-03 adds the Three.js renderer and inspection viewport. AF-04 defines canonical avatar/rig and coordinate contracts. AF-05 adds the procedural mascot, refined into modular face/hair/armor/limb generators. AF-06 adds bilateral hand pose contracts and a manual hand lab. AF-07 adds procedural expression composition and a Face Lab. AF-08 adds schema-versioned recipes and a local IndexedDB library. AF-09 adds local GLB/VRM import and static GLB export. AF-10 adds user-triggered local camera capture. AF-11 adds local hand inference; AF-12 adds calibrated finger/wrist retargeting and a procedural hand preview; AF-13 adds local face tracking and facial retargeting; AF-14 adds local pose inference, a real-landmark overlay, and tested upper-limb IK calculations; AF-15 adds a timestamp scheduler, lifecycle controller, metrics and camera-free replay; AF-16 adds palm-relative gesture rules and locally persisted, allow-listed bindings; AF-17 adds local microphone amplitude analysis and approximate mouth preview; AF-18 adds validated procedural scene recipes, local backgrounds and fullscreen presentation; AF-19 adds chunked local pose recordings, seek/playback, trimming and JSON interchange. See the [documentation index](docs/README.md), [phase reports](docs/reports/), and [specifications](docs/specifications/).

## Requirements

- Node.js 24.16.0 and npm 12.2.3; supported ranges are recorded in `package.json` and Node in `.nvmrc`.
- `referencias/mascote-original.png` is private local reference material, excluded from public assets and Git.

## Development setup

```sh
npm ci
npm run assets:prepare
npm start
```

`assets:prepare` needs network access on the first run. For offline machines, copy the manifest-listed files to `public/assets/vision/` and run `npm run assets:verify`. This directory is excluded from Git, so provision it again after a clean clone. The app serves these files same-origin and does not fetch model or WASM assets from a CDN at runtime. See [SPEC-AF-02](docs/specifications/SPEC-AF-02.md) for licensing and integrity details.

## Commands

```sh
npm run lint
npm run typecheck
npm test
npm run test:assets
npm run assets:verify
npm run test:e2e
npm run build
npm run build:pages
npm run check:governance
```

Pull requests run validation only. Tag-based workflows validate release candidates; no publishing or deployment is performed automatically.

## Project map

- `src/app/engines/`: framework-independent procedural geometry, avatar, rigging, tracking, and rendering algorithms.
- `src/app/features/`: Angular feature UI and orchestration.
- `.agents/`: repository rules, skills, and SDD workflow.
- `docs/`: specifications, architecture, ADRs, reports, audit records, traceability, and pending work.
- `scripts/`: asset provisioning and governance checks.

The private mascot reference is never published. AF-05's procedural mascot uses locally implemented Three.js geometry. Tracking images are processed on-device and are not uploaded.
