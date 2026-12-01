# Changelog

All notable changes to `botmiao/skills` will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.2.0] - 2026-12-01

### Breaking
- Prefixed all skill directories, YAML `name` fields, and primary slash triggers with `bm-` (`bm-paseo-orchestrate`, `bm-t3code-orchestrate`, `bm-agy-teamwork`, `bm-doc-review`, `bm-agents-maintain`, `bm-release-flow`, `bm-token-guard`) to prevent flat-namespace collisions with built-in or third-party skills.

### Added
- `bm-token-guard`: Git `pre-commit` staged file token limit skill (`/bm-token-guard`, `/bm-token-guard local`, `/bm-token-guard audit`) bundled with portable `scripts/check-staged-tokens.sh` (enforcing `5,000` tokens = `20,000` bytes on staged index blobs, 4-layer lockfile/codegen/binary filtering, isolated `--self-test`, and explicit file-splitting error instructions).
- Added structural `bm-` prefix enforcement to `scripts/validate-skills.mjs`.

### Changed
- Updated `scripts/install.sh` to automatically prune stale symlinks pointing to renamed or removed skills from this repository while leaving third-party skills untouched.

## [0.1.0] - 2026-11-21

### Added
- `release-flow`: general-purpose version release and Git sync skill supporting `mode1` (local temporary test release), `mode2` (cross-device code sync without version bumps or tags), and `mode3` (formal SemVer remote tag release with quality gates, CI/CD release-script detection, and `CHANGELOG.md` maintenance).
- `t3code-orchestrate`: 3-tier multi-agent orchestration skill for T3Code Orchestrator V2 (shared workspace, isolated Git worktrees, and cross-device Linked Environments) with per-role custom model selection and fallback routing.
- `paseo-orchestrate`: Paseo multi-agent orchestration skill with Agent Profile matching and 4-stage shared-workspace pipeline.
- `agy-teamwork`: Antigravity `teamwork` orchestration skill with Milestone Contracts and runnable verification gates.
- `doc-review`: holistic code-vs-documentation audit and alignment skill chaining `agents-maintain`.
- `agents-maintain`: `AGENTS.md` governance and historical pitfall archiving skill.
- Validation and installation scripts (`scripts/validate-skills.mjs` and `scripts/install.sh`).
