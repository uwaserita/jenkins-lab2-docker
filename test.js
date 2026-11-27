const { test, beforeEach, after } = require('node:test');
const assert = require('node:assert');
const taskStore = require('./tasks');
const server = require('./app');

beforeEach(() => taskStore.resetTasks());

// ---------- Unit tests ----------
test('addTask adds a task with an id and done=false', () => {
  const task = taskStore.addTask('Learn Jenkins');
  assert.strictEqual(task.id, 1);
  assert.strictEqual(task.title, 'Learn Jenkins');
  assert.strictEqual(task.done, false);
});

test('addTask rejects an empty title', () => {
  assert.throws(() => taskStore.addTask('   '), /Title is required/);
});

test('completeTask marks a task as done', () => {
  const task = taskStore.addTask('Write Jenkinsfile');
  const updated = taskStore.completeTask(task.id);
  assert.strictEqual(updated.done, true);
});

test('deleteTask removes a task', () => {
  const task = taskStore.addTask('Temporary task');
  taskStore.deleteTask(task.id);
  assert.strictEqual(taskStore.listTasks().length, 0);
});

test('completeTask throws for an unknown id', () => {
  assert.throws(() => taskStore.completeTask(99), /Task not found/);
});

// ---------- HTTP tests ----------
let baseUrl;
test('start server', async () => {
  await new Promise((resolve) => server.listen(0, resolve));
  baseUrl = `http://localhost:${server.address().port}`;
});

test('GET /health returns ok', async () => {
  const res = await fetch(`${baseUrl}/health`);
  assert.strictEqual(res.status, 200);
  assert.deepStrictEqual(await res.json(), { status: 'ok' });
});

test('POST then GET /api/tasks returns the new task', async () => {
  const post = await fetch(`${baseUrl}/api/tasks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title: 'Deploy to staging' })
  });
  assert.strictEqual(post.status, 201);

  const list = await (await fetch(`${baseUrl}/api/tasks`)).json();
  assert.strictEqual(list.length, 1);
  assert.strictEqual(list[0].title, 'Deploy to staging');
});

test('GET / serves the HTML page', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.strictEqual(res.status, 200);
  assert.match(await res.text(), /Task List/);
});

after(() => server.close());
