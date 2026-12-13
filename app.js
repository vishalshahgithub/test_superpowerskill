var store = null;
try { store = localStorage; } catch (e) { store = null; }
var todos = store ? loadTodos(store) : [];
var listEl = document.getElementById("list");
var inputEl = document.getElementById("new-todo");
var addBtn = document.getElementById("add-btn");
var filterBtns = document.querySelectorAll("#filters button");
var filter = "all";

function update(newTodos) {
  todos = newTodos;
  if (store) saveTodos(store, todos);
  render();
}

function render() {
  listEl.textContent = "";
  for (var i = 0; i < filterBtns.length; i++) {
    filterBtns[i].className = filterBtns[i].getAttribute("data-filter") === filter ? "current" : "";
  }
  filterTodos(todos, filter).forEach(function (t) {
    var li = document.createElement("li");
    if (t.done) li.className = "done";

    var cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = t.done;
    cb.addEventListener("change", function () { update(toggleTodo(todos, t.id)); });

    var span = document.createElement("span");
    span.textContent = t.text;

    var del = document.createElement("button");
    del.type = "button";
    del.textContent = "Delete";
    del.addEventListener("click", function () { update(removeTodo(todos, t.id)); });

    li.appendChild(cb);
    li.appendChild(span);
    li.appendChild(del);
    listEl.appendChild(li);
  });
}

function addFromInput() {
  update(addTodo(todos, inputEl.value));
  inputEl.value = "";
  inputEl.focus();
}

for (var i = 0; i < filterBtns.length; i++) {
  filterBtns[i].addEventListener("click", function (e) {
    filter = e.currentTarget.getAttribute("data-filter");
    render();
  });
}

addBtn.addEventListener("click", addFromInput);
inputEl.addEventListener("keydown", function (e) {
  if (e.key === "Enter") addFromInput();
});

render();
