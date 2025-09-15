/*
  js/script.js
  ES6 JavaScript for Teachable To-Do app
  Author: Teacher Example
  Date: 2025-09-09
  License: MIT

  Notes:
  - Uses modern ES6 syntax: const, let, arrow functions, template literals, array helpers.
  - The code is split into small functions for clarity and teaching.
  - localStorage key used: 'teachable_tasks_v1'
*/

/* =========================
   Module-level constants
   ========================= */
const STORAGE_KEY = 'teachable_tasks_v1'; // localStorage key for tasks

/* Get references to DOM elements.
   Teachers: explain why querySelector is used and why IDs are helpful.
*/
const form = document.getElementById('todo-form');
const input = document.getElementById('task-input');
const tasksList = document.getElementById('tasks-list');

/* Application state: array of task objects
   Example task shape: { id: 'uuid', text: 'Buy milk', completed: false }
*/
let tasks = []; // initial empty state

/* -------------------------
   Persistence helpers
   ------------------------- */
/**
 * Load tasks from localStorage into `tasks` array.
 * Returns: array of tasks (or empty array)
 */
const loadTasks = () => {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    // Basic validation: ensure it's an array
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    // If parse fails, return empty array and log for debugging
    console.error('Failed to parse tasks from localStorage', err);
    return [];
  }
};

/**
 * Save current tasks array to localStorage (stringify).
 * Side effects: writes to localStorage under STORAGE_KEY.
 */
const saveTasks = () => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
};

/* -------------------------
   Rendering helpers
   ------------------------- */
/**
 * Render the tasks list into the DOM.
 * Uses tasks array and replaces innerHTML of tasksList.
 * For teaching: we use template literals and array.map to build markup.
 */
const renderTasks = () => {
  // Use map to create list item markup and join into a single string
  tasksList.innerHTML = tasks.map(task => {
    // Each task item includes buttons for toggle and delete
    return `
      <li class="task-item ${task.completed ? 'completed' : ''}" data-id="${task.id}">
        <input type="checkbox" ${task.completed ? 'checked' : ''} aria-label="Mark task complete" />
        <span class="task-text">${escapeHtml(task.text)}</span>
        <div style="margin-left:auto">
          <button class="delete-btn" aria-label="Delete task">Delete</button>
        </div>
      </li>
    `;
  }).join('');
};

/* Small helper to escape HTML to prevent injection in this teaching example */
const escapeHtml = (str) => {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
};

/* -------------------------
   Task manipulation
   ------------------------- */
/**
 * Add a new task
 * @param {string} text - task text
 * @returns {object} created task
 */
const addTask = (text) => {
  const newTask = {
    id: cryptoRandomId(),
    text: text.trim(),
    completed: false
  };
  tasks.push(newTask);
  saveTasks();
  renderTasks();
  return newTask;
};

/**
 * Toggle completed state for a task by id
 * @param {string} id
 */
const toggleTask = (id) => {
  tasks = tasks.map(t => t.id === id ? {...t, completed: !t.completed} : t);
  saveTasks();
  renderTasks();
};

/**
 * Delete a task by id
 * @param {string} id
 */
const deleteTask = (id) => {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderTasks();
};

/* -------------------------
   Helpers & utilities
   ------------------------- */
/* Simple random id generator using crypto API if available */
const cryptoRandomId = () => {
  // Use crypto if available for stable IDs; fallback to Date + Math if not.
  if (window.crypto && window.crypto.randomUUID) {
    return window.crypto.randomUUID();
  }
  return 'id-' + Date.now() + '-' + Math.floor(Math.random()*10000);
};

/* -------------------------
   Event listeners
   ------------------------- */
/* Form submit handler: add task on submit or Enter.
   Teachers: explain event.preventDefault and why we read input.value.
*/
form.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const value = input.value;
  if (!value.trim()) return; // do not add empty tasks
  addTask(value);
  input.value = '';
  input.focus();
});

/* Event delegation on tasksList to handle toggle and delete with a single listener.
   Teachers: explain event.target, closest, and data attributes used for id mapping.
*/
tasksList.addEventListener('click', (ev) => {
  const li = ev.target.closest('.task-item');
  if (!li) return;
  const id = li.dataset.id;
  // If the clicked element is a checkbox, toggle
  if (ev.target.tagName === 'INPUT' && ev.target.type === 'checkbox') {
    toggleTask(id);
    return;
  }
  // If delete button clicked
  if (ev.target.classList.contains('delete-btn')) {
    deleteTask(id);
    return;
  }
});

/* Initialize app: load tasks (with optional demo data), render */
const init = () => {
  // Load from storage
  tasks = loadTasks();

  // If no tasks saved yet, add sample tasks for demo (teacher can remove)
  if (tasks.length === 0) {
    tasks = [
      { id: cryptoRandomId(), text: 'Try adding a task', completed: false },
      { id: cryptoRandomId(), text: 'Press Enter to add tasks', completed: false },
      { id: cryptoRandomId(), text: 'Mark tasks complete', completed: true }
    ];
    saveTasks();
  }

  renderTasks();
};

// Run init on DOMContentLoaded to ensure DOM nodes are available
document.addEventListener('DOMContentLoaded', init);

/* Debugging tip (teacher note): if tasks don't show, open the console and check
   localStorage.getItem(STORAGE_KEY) and ensure JSON.parse succeeds.
*/
