var store = null;
try { store = localStorage; } catch (e) { store = null; }
var todos = store ? loadTodos(store) : [];
var listEl = document.getElementById("list");
var inputEl = document.getElementById("new-todo");
var dueEl = document.getElementById("new-due");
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
  var now = new Date();
  var today = now.getFullYear() + "-" + String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
  filterTodos(todos, filter).forEach(function (t) {
    var li = document.createElement("li");
    var classes = [];
    if (t.done) classes.push("done");
    if (isOverdue(t, today)) classes.push("overdue");
    li.className = classes.join(" ");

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
    if (t.due) {
      var due = document.createElement("span");
      due.className = "due";
      due.textContent = t.due;
      li.appendChild(due);
    }
    li.appendChild(del);
    listEl.appendChild(li);
  });
}

function addFromInput() {
  update(addTodo(todos, inputEl.value, dueEl.value));
  dueEl.value = "";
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
