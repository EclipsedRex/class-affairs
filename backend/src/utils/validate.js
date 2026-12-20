import { validationError } from './http-error.js';

export const AFFAIR_TYPES = ['notice', 'leave', 'activity', 'duty'];
export const AFFAIR_STATUSES = ['open', 'closed'];

export function toPositiveInt(value) {
  if (typeof value === 'number' && Number.isInteger(value) && value > 0) return value;
  if (typeof value === 'string' && /^\d+$/.test(value.trim())) {
    const num = Number(value.trim());
    if (Number.isSafeInteger(num) && num > 0) return num;
  }
  return null;
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : '';
}

/** 校验并规范化 ISO 时间字符串，空值返回 null，非法返回 undefined */
export function normalizeDate(value) {
  if (value === null || value === undefined || value === '') return null;
  if (typeof value !== 'string') return undefined;
  const time = Date.parse(value);
  if (Number.isNaN(time)) return undefined;
  return new Date(time).toISOString();
}

/**
 * 校验新增 / 修改事务的请求体。
 * 所有字段都在后端重新校验，不依赖前端表单；错误按字段归类返回。
 */
export function validateAffairPayload(payload) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw validationError({ body: '请求体必须是 JSON 对象' });
  }

  const errors = {};

  // title：必填，1~100 字
  const title = normalizeText(payload.title);
  if (!title) errors.title = '标题不能为空';
  else if (title.length > 100) errors.title = '标题不能超过 100 个字符';

  // description：选填，最多 1000 字
  const description = normalizeText(payload.description);
  if (description.length > 1000) errors.description = '详细说明不能超过 1000 个字符';

  // type：必填，必须是四种事务类型之一
  const type = normalizeText(payload.type);
  if (!type) errors.type = '请选择事务类型';
  else if (!AFFAIR_TYPES.includes(type)) errors.type = `事务类型只能是 ${AFFAIR_TYPES.join(' / ')}`;

  // location：选填，最多 100 字
  const location = normalizeText(payload.location);
  if (location.length > 100) errors.location = '地点不能超过 100 个字符';

  // startsAt / deadline：选填，必须是合法时间
  const startsAt = normalizeDate(payload.startsAt);
  if (startsAt === undefined) errors.startsAt = '开始时间格式不正确';
  const deadline = normalizeDate(payload.deadline);
  if (deadline === undefined) errors.deadline = '截止时间格式不正确';
  if (startsAt && deadline && deadline > startsAt) {
    errors.deadline = '截止时间不能晚于开始时间';
  }

  // capacity：选填，为空表示不限名额；填写时必须是 1~500 的整数
  let capacity = null;
  const rawCapacity = payload.capacity;
  if (rawCapacity !== null && rawCapacity !== undefined && rawCapacity !== '') {
    const num = typeof rawCapacity === 'string' && /^\d+$/.test(rawCapacity.trim()) ? Number(rawCapacity) : rawCapacity;
    if (typeof num !== 'number' || !Number.isInteger(num) || num < 1 || num > 500) {
      errors.capacity = '名额必须是 1~500 之间的整数';
    } else {
      capacity = num;
    }
  }

  // status：选填，默认 open；必须是 open / closed
  const rawStatus = payload.status === undefined || payload.status === null || payload.status === '' ? 'open' : payload.status;
  const status = normalizeText(rawStatus);
  if (!AFFAIR_STATUSES.includes(status)) errors.status = `状态只能是 ${AFFAIR_STATUSES.join(' / ')}`;

  if (Object.keys(errors).length > 0) throw validationError(errors);

  return { title, description, type, location, startsAt, deadline, capacity, status };
}

/** 校验列表查询参数（均为可选） */
export function validateListQuery(query) {
  const result = {};

  if (query.type !== undefined && query.type !== '') {
    const type = String(query.type);
    if (!AFFAIR_TYPES.includes(type)) throw validationError({ type: `事务类型只能是 ${AFFAIR_TYPES.join(' / ')}` });
    result.type = type;
  }
  if (query.status !== undefined && query.status !== '') {
    const status = String(query.status);
    if (!AFFAIR_STATUSES.includes(status)) {
      throw validationError({ status: `状态只能是 ${AFFAIR_STATUSES.join(' / ')}` });
    }
    result.status = status;
  }
  if (query.keyword !== undefined && query.keyword !== '') {
    const keyword = String(query.keyword).trim();
    if (keyword.length > 50) throw validationError({ keyword: '搜索关键词不能超过 50 个字符' });
    if (keyword) result.keyword = keyword;
  }
  return result;
}
