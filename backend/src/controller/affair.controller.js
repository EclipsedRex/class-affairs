import { ok } from '../utils/response.js';
import * as authService from '../service/auth.service.js';
import * as affairService from '../service/affair.service.js';
import { validateListQuery } from '../utils/validate.js';

/** 给事务附加 canManage 字段，方便前端决定编辑 / 删除按钮是否可用 */
function withPermission(affair, user) {
  return { ...affair, canManage: authService.canManageAffair(user, affair) };
}

export function listUsers(req, res) {
  return ok(res, authService.listDemoAccounts());
}

export function login(req, res) {
  return ok(res, authService.login(req.body), '登录成功');
}

export function logout(req, res) {
  authService.logout(req.user?.token);
  return ok(res, null, '已退出登录');
}

/** 会话恢复：前端刷新后凭本地令牌获取当前用户 */
export function me(req, res) {
  const { token, ...user } = req.user;
  return ok(res, { user });
}

export function listAffairs(req, res) {
  const query = validateListQuery(req.query);
  const { items, total } = affairService.listAffairs(query);
  return ok(res, { items: items.map((item) => withPermission(item, req.user)), total });
}

export function getAffair(req, res) {
  return ok(res, withPermission(affairService.getAffair(req.affairId), req.user));
}

export function createAffair(req, res) {
  const affair = affairService.createAffair(req.user, req.body);
  return ok(res, withPermission(affair, req.user), '创建成功', 201);
}

export function updateAffair(req, res) {
  const affair = affairService.updateAffair(req.user, req.affairId, req.body);
  return ok(res, withPermission(affair, req.user), '更新成功');
}

export function deleteAffair(req, res) {
  affairService.removeAffair(req.user, req.affairId);
  // 使用 204 No Content 表达「删除成功且无响应体」，符合 RESTful 约定
  return res.status(204).end();
}
