# To-do App Design (Superpowers learning project)

## Intent
A deliberately simple web app whose real purpose is to let the user practice every Superpowers plugin skill. The app is a vehicle; the workflow is the goal.

## Goals
- Working to-do list: add, complete, delete tasks; saved in localStorage.
- Later practice features: due dates, filter by status (independent, so they suit parallel agents).
- Each Superpowers skill gets used naturally, with an explanation of which skill is running.

## Non-goals / anti-goals
- No Node.js, no frameworks, no build step (user does not want to install Node).
- Not a polished product. A version that is too complex to follow defeats the learning purpose.

## Constraints
- Plain HTML/CSS/JS, opened by double-clicking `index.html`.
- Tests run in the browser via `tests.html` (green/red per test).
- Git is installed (2.53); repo to be initialised with `git init`.

## Approaches considered
1. **Plain JS + browser test page (chosen):** zero install, real TDD loop.
2. Framework (React etc.): needs Node, rejected.
3. Single HTML file, no tests: leaves TDD and verification skills nothing to do, rejected.

## Design
- `todo.js`: pure logic (add, toggle, remove, filter), no DOM access.
- `app.js`: DOM and localStorage glue.
- `index.html`, `style.css`: UI.
- `tests.html` + `tests.js`: tiny assert helper and tests for `todo.js`.

## Left to the builder
Visual styling, exact test helper shape, file naming details. (My calls, not the user's.)
