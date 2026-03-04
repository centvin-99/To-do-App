/* ============================================================
   script.js — Vincent's To-Do App JavaScript
   Sections (in order):
   1. Element Selection
   2. Load Saved Tasks on Page Start
   3. Add Button — Click Event
   4. addTask()   — Creates and renders a task item
   5. saveTasks() — Saves all tasks to localStorage
   6. loadTasks() — Reads saved tasks from localStorage on page load
   7. updateEmptyMessage() — Shows/hides the "No tasks" message
============================================================ */


/* ============================================================
   1. ELEMENT SELECTION
   Grab the elements we need from the HTML
============================================================ */
const todoInput      = document.getElementById('todo-input');
const addButton      = document.getElementById('add-button');
const todoList       = document.getElementById('todo-list');
const emptyMessage   = document.getElementById('empty-message');


/* ============================================================
   2. LOAD SAVED TASKS ON PAGE START
   Runs immediately when the page loads.
   Reads any previously saved tasks from localStorage and
   renders them so they survive a page refresh.
============================================================ */
loadTasks();
updateEmptyMessage(); // Show "No tasks" message if there are no saved tasks


/* ============================================================
   3. ADD BUTTON — CLICK EVENT
   When the user clicks "Add":
   - Read the input value and trim whitespace
   - If the input is empty, do nothing
   - Otherwise create the task, save it, and clear the input
============================================================ */
addButton.addEventListener('click', function () {
  const taskText = todoInput.value.trim();

  // Stop here if the user typed nothing (or only spaces)
  if (taskText === '') return;

  addTask(taskText);   // Render the new task in the list
  saveTasks();         // Persist all tasks to localStorage
  todoInput.value = ''; // Clear the input field ready for the next task
  updateEmptyMessage(); // Hide "No tasks" message since we now have one
});

// Also allow pressing Enter to add a task (better UX)
todoInput.addEventListener('keydown', function (e) {
  if (e.key === 'Enter') {
    addButton.click();
  }
});


/* ============================================================
   4. addTask(text, completed)
   Creates a new task <li> element and adds it to the list.

   Parameters:
   - text      : the task string to display
   - completed : boolean — true if the task was already done
                 (used when restoring tasks from localStorage)
============================================================ */
function addTask(text, completed = false) {

  // Generate a unique ID for the checkbox/label pair
  // Date.now() gives the current timestamp in milliseconds — always unique
  const id = 'todo-' + Date.now();

  // Create the <li> element that will hold the whole task row
  const li = document.createElement('li');
  li.classList.add('todo');

  // Build the inner HTML of the task row:
  // - A hidden real checkbox (tracked by JS for state)
  // - A styled label that acts as the visible custom checkbox
  // - A label showing the task text (clicking it also toggles the checkbox)
  // - A delete button with a trash icon SVG
  li.innerHTML = `
    <input type="checkbox" id="${id}">

    <label class="custom-checkbox" for="${id}">
      <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3">
        <path d="M382-240 154-468l57-57 171 171 367-367 57 57-424 424Z"/>
      </svg>
    </label>

    <label for="${id}" class="todo-text">${text}</label>

    <button class="delete-button" aria-label="Delete task">
      <svg xmlns="http://www.w3.org/2000/svg" height="24px" viewBox="0 -960 960 960" width="24px" fill="#e3e3e3">
        <path d="M280-120q-33 0-56.5-23.5T200-200v-520h-40v-80h200v-40h240v40h200v80h-40v520q0 33-23.5 56.5T680-120H280Zm400-600H280v520h400v-520ZM360-280h80v-360h-80v360Zm160 0h80v-360h-80v360ZM280-720v520-520Z"/>
      </svg>
    </button>
  `;

  // --- DELETE BUTTON ---
  // When clicked, remove the task from the DOM and update localStorage
  const deleteButton = li.querySelector('.delete-button');
  deleteButton.addEventListener('click', function () {
    li.remove();
    saveTasks();
    updateEmptyMessage(); // Show "No tasks" message if the list is now empty
  });

  // --- CHECKBOX ---
  // Restore the checked state if the task was already completed (loaded from storage)
  const checkbox = li.querySelector('input[type="checkbox"]');

  if (completed) {
    checkbox.checked = true;    // Visually mark it as done
  }

  // When the checkbox state changes, save the updated list to localStorage
  checkbox.addEventListener('change', function () {
    saveTasks();
  });

  // Add the finished task row to the bottom of the list
  todoList.appendChild(li);
}


/* ============================================================
   5. saveTasks()
   Reads all current tasks from the DOM, packages them as an
   array of objects, and stores them in localStorage as JSON.

   localStorage only stores strings, so we use JSON.stringify()
   to convert the array, and JSON.parse() when reading it back.
============================================================ */
function saveTasks() {
  const tasks = [];

  // Loop through every task item currently in the list
  const allTodos = todoList.querySelectorAll('.todo');

  allTodos.forEach(function (todo) {
    const text      = todo.querySelector('.todo-text').textContent.trim();
    const completed = todo.querySelector('input[type="checkbox"]').checked;

    // Save each task as an object with its text and completion status
    tasks.push({ text: text, completed: completed });
  });

  // Store the array as a JSON string in the browser's localStorage
  localStorage.setItem('tasks', JSON.stringify(tasks));
}


/* ============================================================
   6. loadTasks()
   Called once on page load.
   Retrieves the saved tasks string from localStorage,
   parses it back into an array, and renders each task.
============================================================ */
function loadTasks() {
  const saved = localStorage.getItem('tasks');

  // If nothing has been saved yet, stop here — nothing to load
  if (saved === null) {
    updateEmptyMessage();
    return;
  }

  // Convert the JSON string back into a JavaScript array
  const tasks = JSON.parse(saved);

  // Recreate each task in the list with its saved state
  tasks.forEach(function (task) {
    addTask(task.text, task.completed);
  });

  updateEmptyMessage(); // Update message after restoring tasks
}


/* ============================================================
   7. updateEmptyMessage()
   Shows the "No tasks yet" paragraph when the list is empty,
   and hides it when there is at least one task.
============================================================ */
function updateEmptyMessage() {
  if (todoList.children.length === 0) {
    emptyMessage.style.display = 'block'; // Show the message
  } else {
    emptyMessage.style.display = 'none';  // Hide the message
  }
}
