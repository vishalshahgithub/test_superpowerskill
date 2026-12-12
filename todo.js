function addTodo(list, text) {
  var trimmed = String(text).trim();
  if (trimmed === "") return list;
  var maxId = 0;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id > maxId) maxId = list[i].id;
  }
  return list.concat([{ id: maxId + 1, text: trimmed, done: false }]);
}

function toggleTodo(list, id) {
  return list.map(function (t) {
    return t.id === id ? { id: t.id, text: t.text, done: !t.done } : t;
  });
}

function removeTodo(list, id) {
  return list.filter(function (t) { return t.id !== id; });
}

function loadTodos(storage) {
  var raw = storage.getItem("todos");
  if (raw === null || raw === undefined) return [];
  try {
    var data = JSON.parse(raw);
    return Array.isArray(data) ? data : [];
  } catch (e) {
    return [];
  }
}

function saveTodos(storage, list) {
  storage.setItem("todos", JSON.stringify(list));
}
