const http = require('http');
const fs = require('fs');
const path = require('path');
const taskStore = require('./tasks');

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1e6) req.destroy();
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (err) {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const route = new URL(req.url, 'http://localhost').pathname;

  try {
    if (req.method === 'GET' && route === '/') {
      const html = fs.readFileSync(path.join(__dirname, 'index.html'));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      return res.end(html);
    }

    if (req.method === 'GET' && route === '/health') {
      return sendJson(res, 200, { status: 'ok' });
    }

    if (req.method === 'GET' && route === '/api/tasks') {
      return sendJson(res, 200, taskStore.listTasks());
    }

    if (req.method === 'POST' && route === '/api/tasks') {
      const body = await readBody(req);
      return sendJson(res, 201, taskStore.addTask(body.title));
    }

    const match = route.match(/^\/api\/tasks\/(\d+)(\/done)?$/);
    if (match) {
      const id = Number(match[1]);
      if (req.method === 'PUT' && match[2]) {
        return sendJson(res, 200, taskStore.completeTask(id));
      }
      if (req.method === 'DELETE' && !match[2]) {
        taskStore.deleteTask(id);
        return sendJson(res, 200, { deleted: id });
      }
    }

    return sendJson(res, 404, { error: 'Not found' });
  } catch (err) {
    const status = err.message === 'Task not found' ? 404 : 400;
    return sendJson(res, status, { error: err.message });
  }
});

if (require.main === module) {
  const port = process.env.PORT || 3000;
  server.listen(port, () => console.log(`Task List app running on port ${port}`));
}

module.exports = server;
