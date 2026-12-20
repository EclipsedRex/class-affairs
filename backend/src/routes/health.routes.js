import { Router } from 'express';
import { getDb } from '../db/index.js';

const router = Router();

/** 健康检查：服务与数据库可用状态（直接返回约定格式，不包 data 字段） */
router.get('/health', (req, res) => {
  let dbStatus = 'connected';
  try {
    const row = getDb().prepare('SELECT 1 AS ok').get();
    if (row?.ok !== 1) dbStatus = 'error';
  } catch {
    dbStatus = 'disconnected';
  }
  res.status(dbStatus === 'connected' ? 200 : 503).json({
    status: dbStatus === 'connected' ? 'ok' : 'degraded',
    db: dbStatus,
    timestamp: new Date().toISOString(),
  });
});

export default router;
