(() => {
  const STORAGE_KEY = "tasks.v1";

  const form = document.getElementById("add-form");
  const input = document.getElementById("task-input");
  const list = document.getElementById("task-list");
  const empty = document.getElementById("empty");
  const summary = document.getElementById("summary");
  const clearBtn = document.getElementById("clear-done");
  const filterBtns = document.querySelectorAll(".filter");

  let tasks = load();
  let filter = "all";

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function save() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  }

  function visibleTasks() {
    if (filter === "active") return tasks.filter(t => !t.done);
    if (filter === "done") return tasks.filter(t => t.done);
    return tasks;
  }

  function render() {
    const shown = visibleTasks();
    list.innerHTML = "";

    shown.forEach(task => {
      const li = document.createElement("li");
      li.className = "task" + (task.done ? " is-done" : "");
      li.dataset.id = task.id;

      const check = document.createElement("button");
      check.className = "check";
      check.type = "button";
      check.setAttribute("aria-label", task.done ? "Mark as open" : "Mark as done");
      check.textContent = "✓";

      const text = document.createElement("span");
      text.className = "task-text";
      text.textContent = task.text;

      const remove = document.createElement("button");
      remove.className = "remove";
      remove.type = "button";
      remove.setAttribute("aria-label", "Delete task");
      remove.textContent = "×";

      li.append(check, text, remove);
      list.appendChild(li);
    });

    empty.hidden = shown.length > 0;
    empty.textContent = tasks.length === 0
      ? "Nothing here. Add a task above to begin."
      : "No tasks match this filter.";

    const open = tasks.filter(t => !t.done).length;
    summary.textContent = tasks.length === 0
      ? "No tasks yet."
      : `${open} open, ${tasks.length - open} done.`;

    clearBtn.disabled = tasks.every(t => !t.done);
    filterBtns.forEach(b => b.classList.toggle("is-active", b.dataset.filter === filter));
  }

  form.addEventListener("submit", e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text) return;
    tasks.unshift({ id: crypto.randomUUID(), text, done: false });
    input.value = "";
    save();
    render();
  });

  list.addEventListener("click", e => {
    const row = e.target.closest(".task");
    if (!row) return;
    const task = tasks.find(t => t.id === row.dataset.id);
    if (!task) return;

    if (e.target.closest(".check")) {
      task.done = !task.done;
    } else if (e.target.closest(".remove")) {
      tasks = tasks.filter(t => t.id !== task.id);
    } else {
      return;
    }
    save();
    render();
  });

  filterBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      render();
    });
  });

  clearBtn.addEventListener("click", () => {
    tasks = tasks.filter(t => !t.done);
    save();
    render();
  });

  render();
})();
