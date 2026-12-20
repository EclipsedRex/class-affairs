import path from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const projectRoot = path.resolve(backendRoot, '..');

function resolveDbPath(raw) {
  if (raw === ':memory:') return raw;
  return path.isAbsolute(raw) ? raw : path.resolve(projectRoot, raw);
}

function parseOrigins(raw) {
  return String(raw || 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export const config = {
  projectRoot,
  backendRoot,
  host: process.env.HOST || '127.0.0.1',
  port: Number(process.env.PORT) || 3000,
  dbPath: resolveDbPath(process.env.DB_PATH || 'database/class_affairs.db'),
  autoInit: process.env.DB_AUTO_INIT !== 'false',
  allowedOrigins: parseOrigins(process.env.ALLOWED_ORIGINS),
  tokenTtlHours: Number(process.env.TOKEN_TTL_HOURS) || 12,
  frontendDist: path.join(projectRoot, 'frontend', 'dist'),
};
