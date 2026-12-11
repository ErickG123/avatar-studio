# Governance rules

- Conventional Commits only: feat, fix, docs, refactor, test, build, ci, chore, perf.
- Do not commit reference images, credentials, tracking recordings, or build outputs.
- PR workflows validate only. Release artifacts require gates; publication requires a separate approval.
- Pure algorithms belong in framework-independent `src/app/engines`; engines cannot import Angular or depend on features.
- Camera and tracking data stay local by default; explicit user action is required for camera permissions and external model provisioning.
- Follow SDD phase prompts and record actual evidence under `docs/reports`.
