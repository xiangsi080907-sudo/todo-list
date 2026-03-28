import test from "node:test";
import assert from "node:assert/strict";

import {
  addTodo,
  getTodoStats,
  removeTodo,
  sanitizeStoredTodos,
  toggleTodo,
  updateTodo,
  validateTodoTitle,
} from "../src/todoLogic.js";

test("validates and trims todo titles", () => {
  assert.deepEqual(validateTodoTitle("  Buy milk  "), {
    isValid: true,
    value: "Buy milk",
  });
  assert.equal(validateTodoTitle("   ").isValid, false);
});

test("adds a todo to the start of the list", () => {
  const todos = addTodo(
    [{ id: "2", title: "Existing", completed: false, createdAt: 2 }],
    "New task",
    () => "1"
  );

  assert.equal(todos[0].id, "1");
  assert.equal(todos[0].title, "New task");
  assert.equal(todos[1].id, "2");
});

test("updates the matching todo title", () => {
  const todos = updateTodo(
    [{ id: "1", title: "Old", completed: false, createdAt: 1 }],
    "1",
    "  New  "
  );

  assert.equal(todos[0].title, "New");
});

test("toggles completion state", () => {
  const todos = toggleTodo(
    [{ id: "1", title: "Task", completed: false, createdAt: 1 }],
    "1"
  );

  assert.equal(todos[0].completed, true);
});

test("removes the selected todo", () => {
  const todos = removeTodo(
    [
      { id: "1", title: "Keep", completed: false, createdAt: 1 },
      { id: "2", title: "Delete", completed: false, createdAt: 2 },
    ],
    "2"
  );

  assert.deepEqual(todos.map((todo) => todo.id), ["1"]);
});

test("computes remaining and completed stats", () => {
  const stats = getTodoStats([
    { id: "1", title: "One", completed: false, createdAt: 1 },
    { id: "2", title: "Two", completed: true, createdAt: 2 },
  ]);

  assert.deepEqual(stats, {
    total: 2,
    completed: 1,
    remaining: 1,
  });
});

test("sanitizes invalid stored values", () => {
  const todos = sanitizeStoredTodos([
    { id: "1", title: " Saved ", completed: 1, createdAt: 1 },
    { id: "2", title: "   ", completed: false, createdAt: 2 },
    { nope: true },
  ]);

  assert.deepEqual(todos, [
    { id: "1", title: "Saved", completed: true, createdAt: 1 },
  ]);
});
