import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const next = createRequire(new URL('../sidan-frontend/package.json', import.meta.url))('next');

/** El servidor financiero y Next comparten origen; la API se registra primero. */
export async function createNextFrontend({ dev = false } = {}) {
  const frontend = next({ dev, dir: fileURLToPath(new URL('../sidan-frontend', import.meta.url)) });
  await frontend.prepare();
  return {
    // Express entrega un tercer argumento `next`; Next espera una URL analizada.
    handle: (req, res) => frontend.getRequestHandler()(req, res),
    upgrade: dev ? frontend.getUpgradeHandler() : undefined,
    close: () => frontend.close(),
  };
}
