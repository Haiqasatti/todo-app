// 1. Cache DOM elements
const elements = {
  form: document.getElementById("task-form"),
  input: document.getElementById("task-input"),
  priority: document.getElementById("priority-select"),
  dueDate: document.getElementById("due-date-input"),
  list: document.getElementById("task-list"),
  emptyState: document.getElementById("empty-state"),
  search: document.getElementById("search-input"),
  filterBtns: document.querySelectorAll(".filter-btn"),
  sortSelect: document.getElementById("sort-select"),
  totalCount: document.getElementById("total-tasks-count"),
  completedCount: document.getElementById("completed-tasks-count"),
  remainingCount: document.getElementById("remaining-tasks-count"),
  successMsg: document.getElementById("success-message"),
  errorMsg: document.getElementById("error-message"),
  clearCompletedBtn: document.getElementById("clear-completed-btn"),
  clearAllBtn: document.getElementById("clear-all-btn"),
};

let tasks = JSON.parse(localStorage.getItem("taskflow-tasks")) || [];
let currentFilter = "all";
let currentSort = "newest";

const saveTasks = () => localStorage.setItem("taskflow-tasks", JSON.stringify(tasks));

// 2. Rendering Logic
function renderTasks() {
  let filtered = [...tasks];
  const query = elements.search.value.toLowerCase();
  
  filtered = filtered.filter(t => t.title.toLowerCase().includes(query));
  if (currentFilter === "active") filtered = filtered.filter(t => !t.completed);
  if (currentFilter === "completed") filtered = filtered.filter(t => t.completed);

  filtered.sort((a, b) => {
    if (currentSort === "oldest") return new Date(a.createdAt) - new Date(b.createdAt);
    if (currentSort === "priority") {
      const rank = { high: 0, medium: 1, low: 2 };
      return rank[a.priority] - rank[b.priority];
    }
    return new Date(b.createdAt) - new Date(a.createdAt);
  });

  elements.list.innerHTML = "";
  elements.emptyState.hidden = filtered.length > 0;

  filtered.forEach(task => {
    const li = document.createElement("li");
    li.className = `task-item ${task.completed ? "completed" : ""}`;
    li.innerHTML = `
      <div class="task-item__main">
        <input type="checkbox" class="task-checkbox" data-id="${task.id}" ${task.completed ? "checked" : ""}>
        <span>${task.title}</span>
      </div>
      <div class="task-item__actions">
        <button data-id="${task.id}" class="action-btn delete-btn">Delete</button>
      </div>`;
    elements.list.appendChild(li);
  });

  elements.totalCount.textContent = tasks.length;
  elements.completedCount.textContent = tasks.filter(t => t.completed).length;
  elements.remainingCount.textContent = tasks.filter(t => !t.completed).length;
}

// 3. Event Listeners
elements.form.addEventListener("submit", (e) => {
  e.preventDefault();
  tasks.unshift({
    id: Date.now().toString(),
    title: elements.input.value.trim(),
    priority: elements.priority.value,
    completed: false,
    createdAt: new Date().toISOString()
  });
  saveTasks();
  renderTasks();
  elements.form.reset();
});

elements.list.addEventListener("click", (e) => {
  const id = e.target.dataset.id;
  if (e.target.classList.contains("delete-btn")) {
    tasks = tasks.filter(t => t.id !== id);
    saveTasks();
    renderTasks();
  } else if (e.target.classList.contains("task-checkbox")) {
    const task = tasks.find(t => t.id === id);
    task.completed = !task.completed;
    saveTasks();
    renderTasks();
  }
});

// Direct Actions (No Modal)
elements.clearAllBtn.addEventListener("click", () => {
  tasks = [];
  saveTasks();
  renderTasks();
});

elements.clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed);
  saveTasks();
  renderTasks();
});

// Filters
elements.filterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    elements.filterBtns.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

elements.sortSelect.addEventListener("change", (e) => {
  currentSort = e.target.value;
  renderTasks();
});

elements.search.addEventListener("input", renderTasks);

renderTasks();