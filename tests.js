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

var summary = document.createElement("div");
summary.id = "summary";
summary.textContent = passed + " passed, " + failed + " failed";
document.body.appendChild(summary);
