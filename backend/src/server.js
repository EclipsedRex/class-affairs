import { createApp } from './app.js';
import { config } from './config.js';
import { getDb } from './db/index.js';

// 启动前先确认数据库可用（首次运行会自动建表并写入演示数据）
getDb();

const app = createApp();
const server = app.listen(config.port, config.host, () => {
  console.log(`\n  班级事务管理系统 · 后端服务已启动`);
  console.log(`  → http://${config.host}:${config.port}`);
  console.log(`  → 健康检查：http://${config.host}:${config.port}/api/health`);
  console.log(`  → 数据库：${config.dbPath}\n`);
});

function shutdown() {
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 2000).unref();
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
