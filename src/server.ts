import { buildApp } from './app.js';
import { loadConfig } from './core/config.js';

export async function startServer() {
  const config = loadConfig();
  const server = await buildApp({ config });

  try {
    await server.listen({ port: config.port, host: config.host });
  } catch (err) {
    server.log.error(err);
    process.exit(1);
  }
}
