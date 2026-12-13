function addTodo(list, text, due) {
  var trimmed = String(text).trim();
  if (trimmed === "") return list;
  var maxId = 0;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id > maxId) maxId = list[i].id;
  }
  var todo = { id: maxId + 1, text: trimmed, done: false };
  if (typeof due === "string" && /^\d{4}-\d{2}-\d{2}$/.test(due)) todo.due = due;
  return list.concat([todo]);
}

function isOverdue(todo, today) {
  return !todo.done && typeof todo.due === "string" && todo.due < today;
}

function toggleTodo(list, id) {
  return list.map(function (t) {
    return t.id === id ? Object.assign({}, t, { done: !t.done }) : t;
  });
}

function removeTodo(list, id) {
  return list.filter(function (t) { return t.id !== id; });
}

function loadTodos(storage) {
  try {
    var raw = storage.getItem("todos");
    if (raw === null || raw === undefined) return [];
    var data = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(function (t) {
      return t && typeof t === "object" && typeof t.id === "number" &&
        typeof t.text === "string" && typeof t.done === "boolean" &&
        (t.due === undefined || typeof t.due === "string");
    });
  } catch (e) {
    return [];
  }
}

function saveTodos(storage, list) {
  try {
    storage.setItem("todos", JSON.stringify(list));
  } catch (e) {
    // storage unavailable or full; keep working in memory
  }
}

function filterTodos(list, status) {
  if (status === "active") return list.filter(function (t) { return !t.done; });
  if (status === "done") return list.filter(function (t) { return t.done; });
  return list.slice();
}
