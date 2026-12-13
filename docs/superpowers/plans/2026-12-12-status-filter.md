# Status Filter Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** All / Active / Done buttons filter the visible list.

**Architecture:** Pure `filterTodos` in todo.js; app.js keeps an in-memory `filter` variable and renders the filtered list.

**Tech Stack:** Plain HTML/CSS/JS, classic scripts, browser tests via tests.html (headless Edge for agents). No Node.

**Spec:** docs/superpowers/specs/2026-12-12-due-dates-and-filter-design.md

## Global Constraints

- No Node, frameworks or build step; classic scripts; todo.js has no DOM access.
- All 18 existing tests must keep passing.
- Filter is in-memory only (not saved); stored data is never changed by filtering.
- This plan runs in parallel with the due-dates plan (separate worktree/branch); touch only what this plan lists.

## Review Focus

- Unknown status string: behaves as "all".
- Toggling or deleting a task while a filter is active must act on the right task (ids, not positions) and keep the filter.
- Filter that matches nothing: empty list, no crash.

---

### Task 1: filterTodos logic

**Files:** Modify `todo.js`, `tests.js`

**Interfaces:** Produces `filterTodos(list, status: "all"|"active"|"done"): Todo[]` (non-mutating; unknown status returns all).

- [ ] **Step 1: Write failing tests:** `filter all returns everything`, `filter active returns only open`, `filter done returns only done`, `unknown status returns everything`, `filter does not mutate input`, `filter on empty list returns empty`.
- [ ] **Step 2: Run headless; confirm new tests FAIL** (old 18 pass).
- [ ] **Step 3: Implement** `filterTodos` in todo.js.
- [ ] **Step 4: Run; confirm all pass** (24 expected).
- [ ] **Step 5: Commit** `feat: filterTodos logic`.

### Task 2: Filter UI

**Files:** Modify `index.html`, `app.js`, `style.css`

**Interfaces:** Consumes `filterTodos(list, status)`.

- [ ] **Step 1:** index.html: a `<div id="filters">` with three buttons (`data-filter="all"`, `"active"`, `"done"`, labels All/Active/Done) between the add row and the list.
- [ ] **Step 2:** app.js: `var filter = "all"`; clicking a button sets it and re-renders; `render` iterates `filterTodos(todos, filter)` and marks the current button with class `current`. Checkbox/Delete handlers keep using `todos` and ids.
- [ ] **Step 3:** style.css: `#filters button.current` highlighted.
- [ ] **Step 4: Verify headless:** dump-dom index.html no script errors; tests.html all pass. Manual browser check left to the user.
- [ ] **Step 5: Commit** `feat: status filter UI`.
