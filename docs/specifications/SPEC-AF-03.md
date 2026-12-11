# SPEC-AF-03 — Three.js renderer and inspection viewport

## Requirements

1. **AF03-01 SceneHost:** own a framework-independent Three.js scene, WebGLRenderer, PerspectiveCamera, OrbitControls, lights, ground, grid, axes, and the named sample object.
2. **AF03-02 Render lifecycle:** limit DPR to 2, use sRGB output and ACES filmic tone mapping, resize through ResizeObserver, cap frame delta at 50 ms, pause while the document is hidden, and maintain one RAF loop.
3. **AF03-03 Context handling:** report unavailable WebGL and context loss; reset renderer state and resume after the context restored event.
4. **AF03-04 Camera:** expose front, side, back, and three-quarter presets, reset/framing by Box3 bounding sphere, and reasonable near/far clipping bounds.
5. **AF03-05 Selection:** raycast named selectable objects and highlight the current selection.
6. **AF03-06 Helpers and shadows:** allow grid, axes and shadow settings to be changed without rebuilding the scene.
7. **AF03-07 Metrics:** expose measured average FPS, latest frame time, renderer draw calls, and triangles, distinct from inference metrics.
8. **AF03-08 Disposal:** cancel RAF, disconnect ResizeObserver, remove event listeners, dispose controls, geometries, materials and renderer.
9. **AF03-09 UI:** dashboard contains an accessible, localized viewport toolbar, canvas, actual runtime status, selection and metrics.

## Contracts and error cases

- Engine contract lives in `src/app/engines/rendering/*.ts`; it imports Three.js but not Angular.
- UI orchestration lives in `src/app/features/viewport`; templates and styles are separate.
- If WebGL initialization fails, the UI explains that WebGL is unavailable. It does not invent metrics.
- On context loss, prevent default to allow restoration, stop rendering, and show a recovery message. On restoration, resize and resume.
- `RendererMetrics` values come from RAF elapsed time and `WebGLRenderer.info.render`; no synthetic avatar/tracking values are shown.

## Acceptance

- Build and browser test render a real Three.js sample object in available WebGL, otherwise show the unsupported state.
- Camera controls, helper/shadow toggles, object selection, metrics, resize and route lifecycle function.
- Test context lost/restored event handler behavior and run axe against the viewport.
- No horizontal overflow at the two target desktop sizes; no accumulated canvas or RAF loop on route navigation.

## Non-goals

No procedural avatar, persistent asset loading, camera tracking, postprocessing, timeline, scene editor, GPU benchmarking, export, or cross-device quality calibration. The sample sphere is temporary renderer test geometry, not an avatar placeholder.
