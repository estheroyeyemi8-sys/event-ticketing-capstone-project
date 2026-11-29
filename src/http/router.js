export function createRouter() {
  const routes = [];

  function add(method, path, handler) {
    const keys = [];
    const pattern = path
      .split('/')
      .map((part) => {
        if (part.startsWith(':')) {
          keys.push(part.slice(1));
          return '([^/]+)';
        }

        return part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      })
      .join('/');

    routes.push({
      method: method.toUpperCase(),
      regex: new RegExp(`^${pattern}/?$`),
      keys,
      handler,
    });
  }

  return {
    get(path, handler) {
      add('GET', path, handler);
    },

    post(path, handler) {
      add('POST', path, handler);
    },

    put(path, handler) {
      add('PUT', path, handler);
    },

    delete(path, handler) {
      add('DELETE', path, handler);
    },

    async handle(req, res) {
      const pathname = new URL(req.url, 'http://localhost').pathname;

      for (const route of routes) {
        if (route.method !== req.method.toUpperCase()) continue;

        const match = pathname.match(route.regex);
        if (!match) continue;

        req.params = Object.fromEntries(
          route.keys.map((key, index) => [
            key,
            decodeURIComponent(match[index + 1]),
          ]),
        );

        return route.handler(req, res);
      }

      return false;
    },
  };
}