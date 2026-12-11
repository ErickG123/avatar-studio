# SDD phase workflow

1. Read the prompt, dependency reports, root instructions, and `.agents` rules.
2. Audit current files and run baseline checks before editing.
3. Write/update `docs/specifications/SPEC-AF-XX.md` with numbered requirements, contracts, error cases, acceptance criteria, and non-goals.
4. Implement a coherent, testable slice only for the current phase.
5. Run real relevant checks; record commands and output in `docs/reports/AF-XX-implementation-report.md`.
6. Update architecture, traceability, and pending work.
7. Stop if an essential gate fails and report the blocker. Never start a dependent phase without passing its gates.
8. Do not commit, push, deploy, or publish unless explicitly authorized.
