/**
 * 业务异常：携带 HTTP 状态码、业务码与字段级错误信息，由统一错误处理中间件输出。
 */
export const ErrorCode = {
  VALIDATION: 40001,
  UNAUTHORIZED: 40101,
  FORBIDDEN: 40301,
  NOT_FOUND: 40401,
  INTERNAL: 50000,
};

export class HttpError extends Error {
  constructor(status, code, message, errors) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    if (errors) this.errors = errors;
  }
}

export function validationError(errors) {
  return new HttpError(400, ErrorCode.VALIDATION, '参数校验失败', errors);
}

export function notFound(message = '资源不存在') {
  return new HttpError(404, ErrorCode.NOT_FOUND, message);
}

export function unauthorized(message = '未登录或登录已过期，请重新登录') {
  return new HttpError(401, ErrorCode.UNAUTHORIZED, message);
}

export function forbidden(message = '没有权限执行该操作') {
  return new HttpError(403, ErrorCode.FORBIDDEN, message);
}
