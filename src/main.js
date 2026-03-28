import {
  addTodo,
  getTodoStats,
  removeTodo,
  sanitizeStoredTodos,
  toggleTodo,
  updateTodo,
  validateTodoTitle,
} from "./todoLogic.js";

const STORAGE_KEY = "todo-list-app:v1";

const form = document.querySelector("#todo-form");
const input = document.querySelector("#todo-input");
const list = document.querySelector("#todo-list");
const summary = document.querySelector("#summary");
const errorMessage = document.querySelector("#error-message");
const emptyState = document.querySelector("#empty-state");
const listSection = document.querySelector("#list-section");

let todos = loadTodos();
let editingId = null;

function render() {
  const stats = getTodoStats(todos);
  summary.textContent =
    stats.total === 0
      ? "No tasks yet"
      : `${stats.remaining} left · ${stats.completed} done`;

  emptyState.hidden = todos.length > 0;
  listSection.hidden = todos.length === 0;

  const items = todos.map((todo) => createTodoItem(todo));
  list.replaceChildren(...items);
}

function createTodoItem(todo) {
  const item = document.createElement("li");
  item.className = "todo-item";
  item.dataset.todoId = todo.id;

  const isEditing = editingId === todo.id;
  if (isEditing) {
    item.classList.add("todo-item--editing");
  }

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "todo-toggle";
  checkbox.checked = todo.completed;
  checkbox.setAttribute(
    "aria-label",
    todo.completed ? "Mark task as incomplete" : "Mark task as complete"
  );
  checkbox.addEventListener("change", () => {
    todos = toggleTodo(todos, todo.id);
    saveTodos();
    render();
  });

  const content = document.createElement("div");
  content.className = "todo-content";

  if (isEditing) {
    const editForm = document.createElement("form");
    editForm.className = "todo-edit-form";

    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.name = "title";
    editInput.value = todo.title;
    editInput.maxLength = 120;
    editInput.required = true;
    editInput.setAttribute("aria-label", "Edit task");

    const saveButton = document.createElement("button");
    saveButton.type = "submit";
    saveButton.className = "ghost-button";
    saveButton.textContent = "Save";

    const cancelButton = document.createElement("button");
    cancelButton.type = "button";
    cancelButton.className = "ghost-button";
    cancelButton.textContent = "Cancel";
    cancelButton.addEventListener("click", () => {
      editingId = null;
      clearError();
      render();
    });

    editForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const formData = new FormData(editForm);
      const nextTitle = formData.get("title");
      const validation = validateTodoTitle(nextTitle);
      if (!validation.isValid) {
        showError(validation.error);
        editInput.focus();
        return;
      }

      todos = updateTodo(todos, todo.id, validation.value);
      editingId = null;
      clearError();
      saveTodos();
      render();
    });

    editForm.append(editInput, saveButton, cancelButton);
    content.append(editForm);

    queueMicrotask(() => {
      editInput.focus();
      editInput.setSelectionRange(editInput.value.length, editInput.value.length);
    });
  } else {
    const title = document.createElement("p");
    title.className = "todo-title";
    title.textContent = todo.title;
    if (todo.completed) {
      title.classList.add("todo-title--completed");
    }

    const meta = document.createElement("span");
    meta.className = "todo-meta";
    meta.textContent = todo.completed ? "Completed" : "Pending";

    content.append(title, meta);
  }

  const actions = document.createElement("div");
  actions.className = "todo-actions";

  if (!isEditing) {
    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.className = "ghost-button";
    editButton.textContent = "Edit";
    editButton.addEventListener("click", () => {
      editingId = todo.id;
      clearError();
      render();
    });

    actions.append(editButton);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "ghost-button ghost-button--danger";
  deleteButton.textContent = "Delete";
  deleteButton.addEventListener("click", () => {
    todos = removeTodo(todos, todo.id);
    if (editingId === todo.id) {
      editingId = null;
    }
    saveTodos();
    render();
  });

  actions.append(deleteButton);
  item.append(checkbox, content, actions);
  return item;
}

function handleSubmit(event) {
  event.preventDefault();

  const formData = new FormData(form);
  const title = formData.get("title");
  const validation = validateTodoTitle(title);
  if (!validation.isValid) {
    showError(validation.error);
    input.focus();
    return;
  }

  todos = addTodo(todos, validation.value);
  form.reset();
  clearError();
  saveTodos();
  render();
  input.focus();
}

function loadTodos() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }

    return sanitizeStoredTodos(JSON.parse(raw));
  } catch (error) {
    showError("Saved tasks could not be loaded. Starting fresh.");
    return [];
  }
}

function saveTodos() {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    showError("Tasks could not be saved on this device.");
  }
}

function showError(message) {
  errorMessage.hidden = false;
  errorMessage.textContent = message;
}

function clearError() {
  errorMessage.hidden = true;
  errorMessage.textContent = "";
}

form.addEventListener("submit", handleSubmit);
render();
