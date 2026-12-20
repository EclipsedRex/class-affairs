import { resolveUser } from '../service/auth.service.js';
import { unauthorized } from '../utils/http-error.js';

/** 认证中间件：解析 Authorization: Bearer <token>，把当前用户挂到 req.user（不强制登录） */
export function attachUser(req, res, next) {
  req.user = resolveUser(req.headers.authorization);
  next();
}

/** 要求已登录：未登录或令牌过期统一返回 401 */
export function requireAuth(req, res, next) {
  if (!req.user) return next(unauthorized());
  return next();
}
