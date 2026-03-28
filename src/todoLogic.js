export const MAX_TODO_LENGTH = 120;

export function validateTodoTitle(title) {
  const normalizedTitle = String(title ?? "").trim();

  if (!normalizedTitle) {
    return {
      isValid: false,
      error: "Enter a task before saving.",
    };
  }

  if (normalizedTitle.length > MAX_TODO_LENGTH) {
    return {
      isValid: false,
      error: `Keep tasks under ${MAX_TODO_LENGTH} characters.`,
    };
  }

  return {
    isValid: true,
    value: normalizedTitle,
  };
}

export function createTodo(title, idFactory = defaultIdFactory) {
  const validation = validateTodoTitle(title);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  return {
    id: idFactory(),
    title: validation.value,
    completed: false,
    createdAt: Date.now(),
  };
}

export function addTodo(todos, title, idFactory = defaultIdFactory) {
  return [createTodo(title, idFactory), ...todos];
}

export function updateTodo(todos, id, title) {
  const validation = validateTodoTitle(title);
  if (!validation.isValid) {
    throw new Error(validation.error);
  }

  return todos.map((todo) =>
    todo.id === id
      ? {
          ...todo,
          title: validation.value,
        }
      : todo
  );
}

export function toggleTodo(todos, id) {
  return todos.map((todo) =>
    todo.id === id
      ? {
          ...todo,
          completed: !todo.completed,
        }
      : todo
  );
}

export function removeTodo(todos, id) {
  return todos.filter((todo) => todo.id !== id);
}

export function getTodoStats(todos) {
  const total = todos.length;
  const completed = todos.filter((todo) => todo.completed).length;

  return {
    total,
    completed,
    remaining: total - completed,
  };
}

export function sanitizeStoredTodos(value) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((todo) => todo && typeof todo.id === "string")
    .map((todo) => ({
      id: todo.id,
      title: String(todo.title ?? "").trim(),
      completed: Boolean(todo.completed),
      createdAt: Number.isFinite(todo.createdAt) ? todo.createdAt : Date.now(),
    }))
    .filter((todo) => validateTodoTitle(todo.title).isValid);
}

function defaultIdFactory() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `todo-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}
