/* =========================================================
   HCDC TaskTrack - Group Members / Author Info
   Member 1: [Full Name]
   Member 2: [Full Name] (if working in a group)
   Member 3: [Full Name] (if working in a group)
   ========================================================= */

const STORAGE_KEY = "hcdc_tasktrack_tasks_v1";

const SAMPLE_TASKS = [
  {
    id: 1,
    title: "DOM & Event Listeners Lab",
    subject: "Web Development",
    type: "Laboratory Activity",
    status: "Pending"
  },
  {
    id: 2,
    title: "Algorithms & Complexity Quiz 2",
    subject: "Data Structures and Algorithms",
    type: "Quiz",
    status: "Completed"
  },
  {
    id: 3,
    title: "Relational Schema & SQL Queries",
    subject: "Information Management",
    type: "Assignment",
    status: "Pending"
  }
];

let tasks = loadTasks();
let currentFilter = "All";

// DOM Elements
const taskForm = document.getElementById("taskForm");
const taskTitleInput = document.getElementById("taskTitle");
const subjectNameInput = document.getElementById("subjectName");
const taskTypeSelect = document.getElementById("taskType");
const errorMsg = document.getElementById("errorMsg");
const taskListEl = document.getElementById("taskList");
const totalCountEl = document.getElementById("totalCount");
const pendingCountEl = document.getElementById("pendingCount");
const completedCountEl = document.getElementById("completedCount");
const filterButtons = document.querySelectorAll(".filter-btn");

function loadTasks() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch {
      return [...SAMPLE_TASKS];
    }
  }
  return [...SAMPLE_TASKS];
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function updateDashboard() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "Completed").length;
  const pending = total - completed;

  totalCountEl.textContent = total;
  pendingCountEl.textContent = pending;
  completedCountEl.textContent = completed;
}

function getFilteredTasks() {
  if (currentFilter === "Pending") {
    return tasks.filter((t) => t.status === "Pending");
  }
  if (currentFilter === "Completed") {
    return tasks.filter((t) => t.status === "Completed");
  }
  return tasks;
}

function escapeHTML(str) {
  return str
    .replaceAll("&", "&")
    .replaceAll("<", "<")
    .replaceAll(">", ">")
    .replaceAll('"', """)
    .replaceAll("'", "'");
}

function renderTasks() {
  const filtered = getFilteredTasks();
  taskListEl.innerHTML = "";

  if (filtered.length === 0) {
    const emptyMessage =
      tasks.length === 0
        ? "No academic tasks added yet. Use the form to add your first task."
        : `No ${currentFilter.toLowerCase()} tasks to display.`;

    taskListEl.innerHTML = `<div class="empty-state">${emptyMessage}</div>`;
    updateDashboard();
    return;
  }

  filtered.forEach((task) => {
    const isCompleted = task.status === "Completed";
    const card = document.createElement("div");
    card.className = `task-item ${isCompleted ? "completed" : ""}`;

    card.innerHTML = `
      <div class="task-info">
        <div class="task-title">${escapeHTML(task.title)}</div>
        <div class="task-meta">
          <span><strong>Subject:</strong> ${escapeHTML(task.subject)}</span>
          <span class="badge badge-type">${escapeHTML(task.type)}</span>
          <span class="badge ${isCompleted ? "badge-completed" : "badge-pending"}">
            ${task.status}
          </span>
        </div>
      </div>
      <div class="task-actions">
        <button
          type="button"
          class="btn btn-complete"
          onclick="toggleTaskStatus(${task.id})"
        >
          ${isCompleted ? "Mark Pending" : "Mark Completed"}
        </button>
        <button
          type="button"
          class="btn btn-delete"
          onclick="deleteTask(${task.id})"
        >
          Delete
        </button>
      </div>
    `;

    taskListEl.appendChild(card);
  });

  updateDashboard();
}

function handleAddTask(event) {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const subject = subjectNameInput.value.trim();
  const type = taskTypeSelect.value;

  if (!title || !subject || !type) {
    errorMsg.textContent = "Please fill out the task title, subject name, and task type.";
    return;
  }

  errorMsg.textContent = "";

  const newTask = {
    id: Date.now(),
    title,
    subject,
    type,
    status: "Pending"
  };

  tasks.unshift(newTask);
  saveTasks();
  renderTasks();

  taskForm.reset();
  taskTitleInput.focus();
}

function toggleTaskStatus(id) {
  tasks = tasks.map((task) => {
    if (task.id === id) {
      return {
        ...task,
        status: task.status === "Completed" ? "Pending" : "Completed"
      };
    }
    return task;
  });

  saveTasks();
  renderTasks();
}

function deleteTask(id) {
  tasks = tasks.filter((task) => task.id !== id);
  saveTasks();
  renderTasks();
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterButtons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    currentFilter = btn.dataset.filter;
    renderTasks();
  });
});

taskForm.addEventListener("submit", handleAddTask);

// Initial render
renderTasks();