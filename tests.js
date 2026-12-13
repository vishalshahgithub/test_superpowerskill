var passed = 0, failed = 0;

function report(cls, text) {
  var div = document.createElement("div");
  div.className = cls;
  div.textContent = text;
  document.body.appendChild(div);
}

function test(name, fn) {
  try {
    fn();
    passed++;
    report("pass", "PASS " + name);
  } catch (e) {
    failed++;
    report("fail", "FAIL " + name + ": " + e.message);
  }
}

function assertEqual(actual, expected) {
  var a = JSON.stringify(actual), b = JSON.stringify(expected);
  if (a !== b) throw new Error("expected " + b + " but got " + a);
}

test("adds a todo with id 1 and done false", function () {
  assertEqual(addTodo([], "milk"), [{ id: 1, text: "milk", done: false }]);
});

test("new id is max+1", function () {
  var list = [{ id: 1, text: "a", done: false }, { id: 5, text: "b", done: true }];
  assertEqual(addTodo(list, "c")[2].id, 6);
});

test("trims text", function () {
  assertEqual(addTodo([], "  milk ")[0].text, "milk");
});

test("ignores empty text", function () {
  var list = [{ id: 1, text: "a", done: false }];
  assertEqual(addTodo(list, ""), list);
  assertEqual(addTodo(list, "   "), list);
});

test("toggle flips done to true", function () {
  var list = [{ id: 1, text: "a", done: false }, { id: 2, text: "b", done: false }];
  assertEqual(toggleTodo(list, 2), [{ id: 1, text: "a", done: false }, { id: 2, text: "b", done: true }]);
});

test("toggle twice returns to false", function () {
  var list = [{ id: 1, text: "a", done: false }];
  assertEqual(toggleTodo(toggleTodo(list, 1), 1)[0].done, false);
});

test("toggle unknown id leaves list unchanged", function () {
  var list = [{ id: 1, text: "a", done: false }];
  assertEqual(toggleTodo(list, 99), list);
});

test("remove deletes matching todo", function () {
  var list = [{ id: 1, text: "a", done: false }, { id: 2, text: "b", done: true }];
  assertEqual(removeTodo(list, 1), [{ id: 2, text: "b", done: true }]);
});

test("remove unknown id leaves list unchanged", function () {
  var list = [{ id: 1, text: "a", done: false }];
  assertEqual(removeTodo(list, 99), list);
});

test("does not mutate the input list", function () {
  var list = [{ id: 1, text: "a", done: false }, { id: 2, text: "b", done: true }];
  var snapshot = JSON.stringify(list);
  addTodo(list, "c");
  assertEqual(JSON.stringify(list), snapshot);
  toggleTodo(list, 1);
  assertEqual(JSON.stringify(list), snapshot);
  removeTodo(list, 2);
  assertEqual(JSON.stringify(list), snapshot);
});

function fakeStorage(initial) {
  var data = {};
  if (initial !== undefined) data.todos = initial;
  return {
    getItem: function (k) { return Object.prototype.hasOwnProperty.call(data, k) ? data[k] : null; },
    setItem: function (k, v) { data[k] = String(v); }
  };
}

test("load returns [] when nothing saved", function () {
  assertEqual(loadTodos(fakeStorage()), []);
});

test("load returns [] on corrupt JSON", function () {
  assertEqual(loadTodos(fakeStorage("{not json")), []);
});

test("load returns [] when data is not an array", function () {
  assertEqual(loadTodos(fakeStorage('{"a":1}')), []);
});

test("save then load round-trips", function () {
  var s = fakeStorage();
  var list = [{ id: 1, text: "a", done: false }, { id: 2, text: "b", done: true }];
  saveTodos(s, list);
  assertEqual(loadTodos(s), list);
});

test("load drops invalid items", function () {
  var s = fakeStorage('[null, 1, {}, {"id":1,"text":"a","done":false}]');
  assertEqual(loadTodos(s), [{ id: 1, text: "a", done: false }]);
});

test("load returns [] when getItem throws", function () {
  var s = { getItem: function () { throw new Error("denied"); }, setItem: function () {} };
  assertEqual(loadTodos(s), []);
});

test("save does not throw when setItem throws", function () {
  var s = { getItem: function () { return null; }, setItem: function () { throw new Error("quota"); } };
  saveTodos(s, [{ id: 1, text: "a", done: false }]);
});

test("toggle preserves extra properties", function () {
  var list = [{ id: 1, text: "a", done: false, due: "2026-01-01" }];
  assertEqual(toggleTodo(list, 1), [{ id: 1, text: "a", done: true, due: "2026-01-01" }]);
});

var filterSample = [{ id: 1, text: "a", done: false }, { id: 2, text: "b", done: true }, { id: 3, text: "c", done: false }];

test("filter all returns everything", function () {
  assertEqual(filterTodos(filterSample, "all"), filterSample);
});

test("filter active returns only open", function () {
  assertEqual(filterTodos(filterSample, "active"), [filterSample[0], filterSample[2]]);
});

test("filter done returns only done", function () {
  assertEqual(filterTodos(filterSample, "done"), [filterSample[1]]);
});

test("unknown status returns everything", function () {
  assertEqual(filterTodos(filterSample, "bogus"), filterSample);
  assertEqual(filterTodos(filterSample, undefined), filterSample);
});

test("filter does not mutate input", function () {
  var snapshot = JSON.stringify(filterSample);
  filterTodos(filterSample, "active");
  filterTodos(filterSample, "done");
  filterTodos(filterSample, "all");
  assertEqual(JSON.stringify(filterSample), snapshot);
});

test("filter on empty list returns empty", function () {
  assertEqual(filterTodos([], "active"), []);
  assertEqual(filterTodos([], "all"), []);
});

test("add stores a valid due date", function () {
  assertEqual(addTodo([], "a", "2026-12-25"), [{ id: 1, text: "a", done: false, due: "2026-12-25" }]);
});

test("add ignores empty due", function () {
  assertEqual(addTodo([], "a", ""), [{ id: 1, text: "a", done: false }]);
});

test("add ignores malformed due", function () {
  assertEqual(addTodo([], "a", "tomorrow"), [{ id: 1, text: "a", done: false }]);
});

test("two-arg addTodo still works", function () {
  assertEqual(addTodo([], "a"), [{ id: 1, text: "a", done: false }]);
});

test("overdue when open and past", function () {
  assertEqual(isOverdue({ id: 1, text: "a", done: false, due: "2026-12-01" }, "2026-12-12"), true);
});

test("not overdue when done", function () {
  assertEqual(isOverdue({ id: 1, text: "a", done: true, due: "2026-12-01" }, "2026-12-12"), false);
});

test("not overdue when due today", function () {
  assertEqual(isOverdue({ id: 1, text: "a", done: false, due: "2026-12-12" }, "2026-12-12"), false);
});

test("not overdue without due", function () {
  assertEqual(isOverdue({ id: 1, text: "a", done: false }, "2026-12-12"), false);
});

test("load keeps todo without due", function () {
  var s = fakeStorage('[{"id":1,"text":"a","done":false}]');
  assertEqual(loadTodos(s), [{ id: 1, text: "a", done: false }]);
});

test("load drops todo with non-string due", function () {
  var s = fakeStorage('[{"id":1,"text":"a","done":false,"due":5}]');
  assertEqual(loadTodos(s), []);
});

var summary = document.createElement("div");
summary.id = "summary";
summary.textContent = passed + " passed, " + failed + " failed";
document.body.appendChild(summary);
