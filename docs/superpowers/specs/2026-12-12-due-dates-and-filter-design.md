# Due Dates and Status Filter Design

## Intent
Two independent features for the to-do app, built mainly so the user can practise the parallel-agent, debugging, review and verification skills. Features stay deliberately small.

## Goals
- Due dates: optional date per task; shown beside the task; open tasks past due shown in red.
- Status filter: All / Active / Done buttons above the list.

## Non-goals / anti-goals
- No reordering by due date, no reminders, no saved filter state, no editing of existing tasks.
- Must not break existing behaviour or the 18 existing tests.

## Constraints
Same as the original design: plain HTML/CSS/JS, classic scripts, no Node; logic in todo.js (no DOM); tests in browser via tests.html (headless Edge for agents).

## Approaches
1. **Two plans, two worktrees, two agents in parallel (chosen):** independent features, exercises parallel-agents skill; app.js/tests.js conflicts are expected at merge and are the debugging/review practice.
2. One plan, built sequentially: no conflicts, but nothing new to practise.

## Design (user approved defaults)
- Due date: Todo gains optional `due: "YYYY-MM-DD"` string. `addTodo(list, text, due)` (third arg optional; invalid/empty means no `due`). New `isOverdue(todo, today: "YYYY-MM-DD"): boolean` (true only if not done, has due, due < today). loadTodos validation allows missing `due`, rejects non-string `due`. UI: `<input type="date">` next to text input; due date shown beside task; overdue gets class `overdue` (red).
- Filter: new `filterTodos(list, status: "all"|"active"|"done"): Todo[]` (unknown status behaves as "all"). UI: three buttons, current one highlighted; filter is in-memory only; render shows filtered list.
- Left to builder: styling, exact markup.
