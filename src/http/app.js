import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRouter } from './router.js';

const router = createRouter();

const publicDirectory = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../public',
);

const contentTypes = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8',
};

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
  });
  res.end(JSON.stringify(data));
}

router.get('/health', (req, res) => {
  sendJson(res, 200, { status: 'ok' });
});

async function parseJsonBody(req) {
  const contentType = req.headers['content-type'] || '';

  if (!contentType.includes('application/json')) {
    return;
  }

  let body = '';

  for await (const chunk of req) {
    body += chunk;

    if (body.length > 1_000_000) {
      const error = new Error('Request body is too large');
      error.statusCode = 413;
      error.code = 'PAYLOAD_TOO_LARGE';
      throw error;
    }
  }

  if (body.trim() === '') {
    return;
  }

  try {
    req.body = JSON.parse(body);
  } catch {
    const error = new Error('Request body contains invalid JSON');
    error.statusCode = 400;
    error.code = 'BAD_JSON';
    throw error;
  }
}

async function serveStaticFile(req, res) {
  let decodedPath;

  try {
    decodedPath = decodeURIComponent(
      new URL(req.url, 'http://localhost').pathname,
    );
  } catch {
    return sendJson(res, 400, {
      error: {
        code: 'INVALID_PATH',
        message: 'Invalid request path',
      },
    });
  }

  const requestedPath =
    decodedPath === '/' ? '/index.html' : decodedPath;

  const filePath = path.resolve(
    publicDirectory,
    `.${requestedPath}`,
  );

  if (
    filePath !== publicDirectory &&
    !filePath.startsWith(publicDirectory + path.sep)
  ) {
    return sendJson(res, 403, {
      error: {
        code: 'FORBIDDEN',
        message: 'Access to this file is not allowed',
      },
    });
  }

  try {
    const file = await readFile(filePath);
    const extension = path.extname(filePath).toLowerCase();

    res.writeHead(200, {
      'Content-Type':
        contentTypes[extension] || 'application/octet-stream',
    });

    res.end(file);
  } catch {
    sendJson(res, 404, {
      error: {
        code: 'NOT_FOUND',
        message: 'File not found',
      },
    });
  }
}

export function createApp() {
  return createServer(async (req, res) => {
    try {
      await parseJsonBody(req);

      const handled = await router.handle(req, res);

      if (handled !== false) {
        return;
      }

      const pathname = new URL(req.url, 'http://localhost').pathname;

      if (pathname.startsWith('/api')) {
        return sendJson(res, 404, {
          error: {
            code: 'NOT_FOUND',
            message: 'API route not found',
          },
        });
      }

      if (req.method !== 'GET' && req.method !== 'HEAD') {
        return sendJson(res, 405, {
          error: {
            code: 'METHOD_NOT_ALLOWED',
            message: 'Method not allowed',
          },
        });
      }

      await serveStaticFile(req, res);
    } catch (error) {
      if (res.headersSent) {
        res.destroy();
        return;
      }

      sendJson(res, error.statusCode || 500, {
        error: {
          code: error.code || 'INTERNAL_ERROR',
          message:
            error.statusCode && error.statusCode < 500
              ? error.message
              : 'An unexpected server error occurred',
        },
      });
    }
  });
}