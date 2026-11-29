
import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRouter } from '../src/http/router.js';
import { createApp } from '../src/http/app.js';

test('router matches a route and extracts URL parameters', async () => {
  const router = createRouter();

  router.get('/events/:eventId', (req, res) => {
    res.end(req.params.eventId);
  });

  const req = {
    method: 'GET',
    url: '/events/123',
  };

  let responseBody = '';

  const res = {
    end(value) {
      responseBody = value;
    },
  };

  const handled = await router.handle(req, res);

  assert.equal(handled, undefined);
  assert.equal(responseBody, '123');
});

test('router returns false when no route matches', async () => {
  const router = createRouter();

  const handled = await router.handle(
    { method: 'GET', url: '/missing' },
    {},
  );

  assert.equal(handled, false);
});

test('router matches the correct HTTP method', async () => {
  const router = createRouter();

  router.post('/events', (req, res) => {
    res.end('created');
  });

  const handled = await router.handle(
    { method: 'GET', url: '/events' },
    {},
  );

  assert.equal(handled, false);
});

test('GET /health returns HTTP 200 and status ok', async () => {
  const server = createApp();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const port = server.address().port;
    const response = await fetch(`http://127.0.0.1:${port}/health`);

    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { status: 'ok' });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test('unknown API routes return JSON 404', async () => {
  const server = createApp();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/missing`,
    );

    assert.equal(response.status, 404);
    assert.deepEqual(await response.json(), {
      error: {
        code: 'NOT_FOUND',
        message: 'API route not found',
      },
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test('invalid JSON returns JSON 400', async () => {
  const server = createApp();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/api/test`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: '{invalid json}',
      },
    );

    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), {
      error: {
        code: 'BAD_JSON',
        message: 'Request body contains invalid JSON',
      },
    });
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});

test('GET / serves the public index.html file', async () => {
  const server = createApp();

  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', resolve);
  });

  try {
    const response = await fetch(
      `http://127.0.0.1:${server.address().port}/`,
    );

    assert.equal(response.status, 200);
    assert.match(await response.text(), /Event Ticketing System/);
  } finally {
    await new Promise((resolve, reject) => {
      server.close((error) => error ? reject(error) : resolve());
    });
  }
});
