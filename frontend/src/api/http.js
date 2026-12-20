import { TOKEN_KEY } from '../constants.js';

/**
 * 接口基地址：
 * - 开发模式默认请求 http://<当前主机>:3000（前端在 5173，真实走跨域 + CORS）
 * - 生产构建后由后端同源托管，使用相对路径 /api
 * - 也可通过 VITE_API_BASE 显式指定
 */
export const apiBase = (
  import.meta.env.VITE_API_BASE ??
  (import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:3000` : '')
).replace(/\/+$/, '');

/** 拼接接口完整地址（用于展示 / 新窗口打开健康检查等） */
export function apiUrl(path) {
  return `${apiBase}${path}`;
}

export class ApiError extends Error {
  constructor(message, { status = 0, code = -1, errors = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

/**
 * 统一请求封装：
 * - 自动附加 Authorization: Bearer <token>
 * - 统一解析 { code, message, data } 响应，成功返回 data
 * - 将网络错误、HTTP 错误、业务错误统一转换为 ApiError
 */
export async function request(path, { method = 'GET', body, query, signal, raw = false } = {}) {
  const url = new URL(`${apiBase}${path}`, window.location.origin);
  if (query) {
    for (const [key, value] of Object.entries(query)) {
      if (value !== undefined && value !== null && value !== '') {
        url.searchParams.set(key, String(value));
      }
    }
  }

  const headers = { Accept: 'application/json' };
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  let res;
  try {
    res = await fetch(url, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new ApiError('无法连接服务器，请确认后端服务已启动（默认 http://localhost:3000）');
  }

  if (res.status === 204) return null;

  const text = await res.text();
  let payload = null;
  try {
    payload = text ? JSON.parse(text) : null;
  } catch {
    payload = null;
  }

  if (!res.ok) {
    throw new ApiError(payload?.message || `请求失败（HTTP ${res.status}）`, {
      status: res.status,
      code: payload?.code ?? -1,
      errors: payload?.errors ?? null,
    });
  }

  return raw ? payload : (payload?.data ?? null);
}
