import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config.js';
import apiRouter from './routes/index.js';
import healthRouter from './routes/health.routes.js';
import { attachUser } from './middleware/auth.js';
import { notFoundHandler, errorHandler } from './utils/response.js';

export function createApp() {
  const app = express();

  app.disable('x-powered-by');

  // 跨域：仅放行配置中允许的来源（前后端分离部署在 5173 / 其他端口时需要）
  app.use(
    cors({
      origin(origin, callback) {
        // 无 Origin（curl、同源请求）或来源在白名单中则放行
        if (!origin || config.allowedOrigins.includes(origin)) return callback(null, true);
        return callback(null, false);
      },
      methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization'],
      maxAge: 600,
    }),
  );

  app.use(express.json({ limit: '100kb' }));
  app.use(attachUser);

  app.use('/api', healthRouter);
  app.use('/api', apiRouter);

  // 生产模式（同域部署）：直接托管前端构建产物，刷新任意前端路由都回退到 index.html
  const distIndex = path.join(config.frontendDist, 'index.html');
  if (fs.existsSync(distIndex)) {
    app.use(express.static(config.frontendDist));
    app.get(/^(?!\/api\/).*/, (req, res, next) => {
      if (req.method !== 'GET') return next();
      return res.sendFile(distIndex);
    });
  }

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
