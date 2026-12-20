/**
 * 认证服务（教学演示版）：校验演示账号，签发随机令牌并保存在内存中。
 * 说明：真实系统需要校验加盐哈希密码，并把会话存入数据库或 Redis；本实验为突出三层架构与联调做了简化。
 */
import crypto from 'node:crypto';
import { config } from '../config.js';
import * as userDao from '../dao/user.dao.js';
import { notFound } from '../utils/http-error.js';
import { toPositiveInt } from '../utils/validate.js';
import { validationError } from '../utils/http-error.js';

// token -> { userId, expiresAt }
const sessions = new Map();

function purgeExpired() {
  const now = Date.now();
  for (const [token, session] of sessions) {
    if (session.expiresAt <= now) sessions.delete(token);
  }
}

export function login(body) {
  const userId = toPositiveInt(body?.userId);
  if (!userId) throw validationError({ userId: '请选择要登录的演示账号' });

  const user = userDao.findUserById(userId);
  if (!user) throw notFound('账号不存在');

  purgeExpired();
  const token = crypto.randomBytes(24).toString('hex');
  const expiresAt = Date.now() + config.tokenTtlHours * 60 * 60 * 1000;
  sessions.set(token, { userId: user.id, expiresAt });
  return { token, user, expiresAt: new Date(expiresAt).toISOString() };
}

/** 从 Authorization: Bearer <token> 中解析当前用户；无效或过期返回 null */
export function resolveUser(authorization) {
  const match = /^Bearer\s+([a-f0-9]{48})$/i.exec(authorization || '');
  if (!match) return null;
  const token = match[1];
  const session = sessions.get(token);
  if (!session) return null;
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return null;
  }
  const user = userDao.findUserById(session.userId);
  if (!user) {
    sessions.delete(token);
    return null;
  }
  return { ...user, token };
}

export function logout(token) {
  if (token) sessions.delete(token);
}

/** 角色权限：管理员可管理全部事务，其他角色只能管理自己发布的事务 */
export function canManageAffair(user, affair) {
  if (!user || !affair) return false;
  return user.role === 'admin' || affair.publisher.id === user.id;
}

export function listDemoAccounts() {
  return userDao.findAllUsers();
}
