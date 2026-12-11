# ADR-0007: Own Three.js resources in SceneHost

**Status:** Accepted for AF-03

The framework-independent `SceneHost` owns scene, controls, observer, WebGL renderer, resize/context listeners and render loop. Angular owns only the viewport component and UI signals. This keeps GPU lifecycle out of components and allows the same engine contract to serve later avatar, rig and recording features. Renderer metrics are sampled from actual frames and Three.js renderer counters. Renderer context recovery is attempted using the browser restoration lifecycle; unavailable WebGL remains an explicit UI state.
