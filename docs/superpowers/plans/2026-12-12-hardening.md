# Hardening Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** CSP, automated UI tests, a one-command check script, and CI.

**Architecture:** ui-tests.html reuses tests.js helpers' style but is a separate page loading todo.js + app.js against a markup copy; scripts/check.sh drives both pages headless and parses the "N passed, M failed" line; CI runs check.sh.

**Tech Stack:** Plain HTML/JS, bash, GitHub Actions. No Node.

**Spec:** docs/superpowers/specs/2026-12-12-hardening-design.md

## Global Constraints

- No Node; classic scripts; todo.js has no DOM access.
- The existing 34 tests in tests.html must keep passing.
- Never push or create remotes; CI file is only committed locally.
- Headless runs: `--headless=new --disable-gpu --dump-dom <file:// URL>`; result line format `N passed, M failed`.

## Review Focus

- CSP must not block the app itself from file:// (verify scripts and styles still run, not just that the tag exists).
- check.sh must exit non-zero when a test fails, and when no browser is found or no summary line appears (never a silent pass).
- UI tests must start from clean localStorage and not leak into each other.
- Markup copy drift: test fails if ui-tests.html markup differs from index.html's body markup.
- check.sh works on Windows Git Bash and Linux (browser path discovery).

---

### Task 1: UI tests page

**Files:** Create `ui-tests.html`

**Interfaces:** Produces a page that prints PASS/FAIL lines and a final `N passed, M failed`. Loads `todo.js` then `app.js` after the markup copy. Because app.js runs at load, each test must reset by clearing localStorage, rebuilding the markup, and re-evaluating app.js (re-inject via a fresh `<script>` or reload an iframe-free fixture); the builder picks the mechanism.

- [ ] **Step 1: Write tests (each must fail first against a deliberately broken app, or be shown to fail by temporarily breaking it):** `add shows task`, `blank add ignored`, `toggle marks done`, `delete removes`, `filter active/done/all`, `overdue class on past open task`, `done past task not overdue`, `html in text shown literally`, `persists across simulated reload`, `corrupt storage starts empty`, `markup copy matches index.html` (fetch is blocked on file://, so compare against a string of index.html's body markup embedded in the test and have the check script grep both).
- [ ] **Step 2: Implement the page; run headless; expect all pass.**
- [ ] **Step 3: Prove it detects breakage:** temporarily change app.js (e.g. use innerHTML), see a test FAIL, revert. Record in report.
- [ ] **Step 4: Commit** `test: automated UI tests`.

### Task 2: CSP and check script

**Files:** Modify `index.html`; Create `scripts/check.sh`

**Interfaces:** `scripts/check.sh` runs `tests.html` and `ui-tests.html`; prints each summary; exit 0 only if both report `0 failed` and a summary line was seen.

- [ ] **Step 1:** Add a UI test `index.html has CSP meta` (script-src/style-src limited, `default-src 'none'`); see it fail.
- [ ] **Step 2:** Add the CSP `<meta http-equiv="Content-Security-Policy">` to index.html; confirm via dump-dom that the app still renders and tests still pass (adjust directives if file:// blocks 'self'; document what you chose and why).
- [ ] **Step 3:** Write `scripts/check.sh` (bash, `set -u`; find Edge/Chrome/chromium on Windows and Linux paths; fail clearly if none). Also verify the two copies of the page markup are identical (grep/diff).
- [ ] **Step 4: Verify:** run check.sh → exit 0; break one test temporarily → exit non-zero; revert.
- [ ] **Step 5: Commit** `chore: CSP and check script`.

### Task 3: CI workflow

**Files:** Create `.github/workflows/ci.yml`

- [ ] **Step 1:** Workflow triggers on push and pull_request; runs on `ubuntu-latest`; checks out the repo and runs `bash scripts/check.sh` (Chrome is preinstalled; make check.sh find `google-chrome`).
- [ ] **Step 2:** Validate YAML parses (e.g. Python `yaml.safe_load` if available, else careful re-read) and that check.sh is executable in git (`git update-index --chmod=+x`).
- [ ] **Step 3: Commit** `ci: run checks on push`.
