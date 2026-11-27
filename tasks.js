let tasks = [];
let nextId = 1;

function addTask(title) {
  if (typeof title !== 'string' || title.trim() === '') {
    throw new Error('Title is required');
  }
  const task = { id: nextId++, title: title.trim(), done: false };
  tasks.push(task);
  return { ...task };
}

function listTasks() {
  return tasks.map((t) => ({ ...t }));
}

function completeTask(id) {
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error('Task not found');
  task.done = true;
  return { ...task };
}

function deleteTask(id) {
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) throw new Error('Task not found');
  tasks.splice(index, 1);
}

function resetTasks() {
  tasks = [];
  nextId = 1;
}

module.exports = { addTask, listTasks, completeTask, deleteTask, resetTasks };
