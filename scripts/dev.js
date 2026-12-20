/**
 * 一键启动开发环境：同一个进程内同时启动后端接口服务与 Vite 前端开发服务器。
 * 优点：不依赖 concurrently，也不需要额外开两个终端，Ctrl+C 一起退出。
 *
 * 用法：npm run dev
 *   - 后端：http://127.0.0.1:3000（端口 / 数据库路径读取 backend/.env）
 *   - 前端：http://127.0.0.1:5173（跨域请求后端，由后端 CORS 白名单放行）
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const envFile = path.join(root, 'backend', '.env');

// 先加载 backend/.env，再动态导入后端模块（config.js 在导入时读取环境变量，便于测试与多环境）
if (fs.existsSync(envFile)) {
  process.loadEnvFile(envFile);
}

const { createApp } = await import(pathToFileURL(path.join(root, 'backend', 'src', 'app.js')).href);
const { config } = await import(pathToFileURL(path.join(root, 'backend', 'src', 'config.js')).href);
const { getDb, closeDb } = await import(pathToFileURL(path.join(root, 'backend', 'src', 'db', 'index.js')).href);
// vite 安装在前端目录，这里按路径直接引入，避免额外根依赖
const { createServer } = await import(
  pathToFileURL(path.join(root, 'frontend', 'node_modules', 'vite', 'dist', 'node', 'index.js')).href
);

getDb();
const apiServer = createApp().listen(config.port, config.host, () => {
  console.log(`[api] 后端服务已启动  http://${config.host}:${config.port}`);
});

const vite = await createServer({
  root: path.join(root, 'frontend'),
  configFile: path.join(root, 'frontend', 'vite.config.js'),
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
});
await vite.listen();
vite.printUrls();

let closing = false;
async function shutdown() {
  if (closing) return;
  closing = true;
  await vite.close().catch(() => {});
  apiServer.close(() => {
    closeDb();
    process.exit(0);
  });
  setTimeout(() => process.exit(0), 1500).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
