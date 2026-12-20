import { Router } from 'express';
import * as affairController from '../controller/affair.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { parseId } from '../utils/response.js';

const router = Router();

// 认证相关（演示账号登录，签发 / 注销令牌）
router.get('/users', affairController.listUsers);
router.post('/auth/login', affairController.login);
router.get('/auth/me', requireAuth, affairController.me);
router.post('/auth/logout', affairController.logout);

// 事务资源：URI 标识资源，HTTP 方法表达操作
router.get('/affairs', affairController.listAffairs);
router.get('/affairs/:id', parseId, affairController.getAffair);
router.post('/affairs', requireAuth, affairController.createAffair);
router.put('/affairs/:id', requireAuth, parseId, affairController.updateAffair);
router.delete('/affairs/:id', requireAuth, parseId, affairController.deleteAffair);

export default router;
