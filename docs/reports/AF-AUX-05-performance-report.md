# AF-AUX-05 — Performance Report

- **Production Build**: `Initial total: 319.66 kB` (`85.22 kB` estimated transfer).
- **Test Execution**: 22 unit test files (75 tests) completed in 11.42s; E2E `zeca-inspection.spec.ts` completed in 6.1s.
- **Resource Disposal**: `disposeProceduralMascot` explicitly disposes all geometries, materials, and procedural textures (`iris`, `hairBump`).
