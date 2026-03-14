import type { AppConfig } from './config.js';

export function createLogger(config: AppConfig) {
  return {
    level: config.logLevel,
    redact: {
      paths: ['req.headers.authorization'],
      remove: true,
    },
  };
}
