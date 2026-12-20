import { request } from './http.js';

/** 事务资源接口：与后端接口清单一一对应 */
export const affairsApi = {
  list(params = {}, signal) {
    return request('/api/affairs', { query: params, signal });
  },
  get(id) {
    return request(`/api/affairs/${id}`);
  },
  create(payload) {
    return request('/api/affairs', { method: 'POST', body: payload });
  },
  update(id, payload) {
    return request(`/api/affairs/${id}`, { method: 'PUT', body: payload });
  },
  remove(id) {
    return request(`/api/affairs/${id}`, { method: 'DELETE' });
  },
};

/** 认证接口（教学演示：选择演示账号登录） */
export const authApi = {
  users() {
    return request('/api/users');
  },
  login(userId) {
    return request('/api/auth/login', { method: 'POST', body: { userId } });
  },
  me() {
    return request('/api/auth/me');
  },
  logout() {
    return request('/api/auth/logout', { method: 'POST' });
  },
};

/** 健康检查接口：返回 { status, db, timestamp }（不带 data 包装） */
export const systemApi = {
  health() {
    return request('/api/health', { raw: true });
  },
};
