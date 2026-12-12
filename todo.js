function addTodo(list, text) {
  var trimmed = String(text).trim();
  if (trimmed === "") return list;
  var maxId = 0;
  for (var i = 0; i < list.length; i++) {
    if (list[i].id > maxId) maxId = list[i].id;
  }
  return list.concat([{ id: maxId + 1, text: trimmed, done: false }]);
}
