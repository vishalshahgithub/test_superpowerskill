# Hardening Design (CSP, UI tests, check script, CI)

## Intent
Make the to-do app safe to extend: one command verifies everything and every push is checked automatically. Also a learning exercise in production habits.

## Goals
1. Content-Security-Policy `<meta>` in index.html (own scripts/styles only, no inline script, no network).
2. `ui-tests.html`: tests the real app.js against a copy of the page markup: add/toggle/delete, 3 filters, overdue red, `<b>x</b>` shown as text, persistence after simulated reload, CSP tag present, markup copy matches index.html.
3. `scripts/check.sh`: runs tests.html and ui-tests.html headless (Chrome or Edge, whichever found); non-zero exit on any failure.
4. `.github/workflows/ci.yml`: runs check.sh on push and pull_request (ubuntu-latest).

## Non-goals
Backend, accounts, error reporting, hosting. No Node.

## Constraints
Plain HTML/JS, classic scripts, no Node. Existing 34 tests keep passing. Repo: https://github.com/vishalshahgithub/test_superpowerskill (nothing is pushed without the user's explicit OK).

## Approaches
- UI test page with its own markup copy + a drift test (chosen): works from file://. Rejected: iframe of index.html (blocked from file://), adding Node/jsdom (not allowed).

## Left to builder
CSP exact directive list (must be verified to still let the app run from file:// and from https), script details, workflow naming.
