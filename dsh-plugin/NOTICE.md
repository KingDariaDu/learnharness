# NOTICE

This package is a modified DSH port of LearnHarness.

- Original project: **LearnHarness** — https://github.com/amosblomqvist/learnharness
- Original author: Amos Blomqvist; upstream contributors as recorded in the upstream git history.
- Port baseline: upstream v0.9.2, commit `36068401b2eea463b955e7783ef20a6bb19dea66`.
- Port fork: https://github.com/KingDariaDu/learnharness (branch `dsh-port`).
- License: GNU Affero General Public License v3.0 only (`AGPL-3.0-only`).

## What was taken or adapted from upstream

- Teaching doctrine and prompt text under `dsh-plugin/prompts/` (copied from upstream `src/agent/prompts/`).
- Core question semantics in `src/core/question-core.ts` and their DSH adapter in `src/host/questions.ts`.
- Mermaid plan validation in `src/agent/tools/mermaid-plan.ts` and plan tree construction, reused by the host tool implementation.
- Product flow, knowledge-graph extraction concepts, practice pedagogy and learner-facing conventions.

## What was added or changed for DeepSeek Harness

- Native DSH bundle patch, host routes, preset-scoped dynamic tool and prompt registration, answer dock, workbench UI, file-backed persistence, DSH agent wake-up, LLM-backed graph extraction, PDF/research/demo/visual adapters and the associated tests and documentation.
- DSH-specific substitutions are described in `README.md` and in the runtime prompt adapter in `src/host/preset.ts`.

The original license text is included in this directory as `LICENSE` and at the repository root. No upstream golden-data or real-user data is bundled. This is an independent fork and is not an official upstream release or endorsed by the original author.
