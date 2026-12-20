import { HttpError, ErrorCode } from '../utils/http-error.js';

/** 统一成功响应：{ code: 0, message: 'ok', data } */
export function ok(res, data = null, message = 'ok', status = 200) {
  return res.status(status).json({ code: 0, message, data });
}

/** 解析路径中的 id，非法直接返回 400 */
export function parseId(req, res, next) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    return next(new HttpError(400, ErrorCode.VALIDATION, 'id 必须是正整数'));
  }
  req.affairId = id;
  return next();
}

/** 路由未匹配 */
export function notFoundHandler(req, res) {
  return res.status(404).json({ code: ErrorCode.NOT_FOUND, message: `接口不存在：${req.method} ${req.originalUrl}`, data: null });
}

/** 统一错误处理：业务异常按状态码输出，其余按 500 处理并记录日志 */
export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  if (err instanceof HttpError) {
    const body = { code: err.code, message: err.message, data: null };
    if (err.errors) body.errors = err.errors;
    return res.status(err.status).json(body);
  }

  if (err?.type === 'entity.parse.failed') {
    return res.status(400).json({ code: ErrorCode.VALIDATION, message: '请求体不是合法的 JSON', data: null });
  }
  if (err?.type === 'entity.too.large') {
    return res.status(413).json({ code: 41300, message: '请求体过大', data: null });
  }

  console.error('[error]', req.method, req.originalUrl, err);
  return res.status(500).json({ code: ErrorCode.INTERNAL, message: '服务器内部错误', data: null });
}
