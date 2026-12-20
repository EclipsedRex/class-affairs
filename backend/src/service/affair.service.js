/**
 * 事务业务逻辑层：参数校验后的业务规则（存在性、权限、状态、名额），
 * 通过 DAO 访问数据库；不直接接触 req / res。
 */
import * as affairDao from '../dao/affair.dao.js';
import { canManageAffair } from './auth.service.js';
import { notFound, forbidden, validationError } from '../utils/http-error.js';
import { validateAffairPayload } from '../utils/validate.js';

export function listAffairs(query) {
  const affairs = affairDao.findAffairs(query);
  return { items: affairs, total: affairs.length };
}

export function getAffair(id) {
  const affair = affairDao.findAffairById(id);
  if (!affair) throw notFound('事务不存在');
  return affair;
}

export function createAffair(publisher, payload) {
  const data = validateAffairPayload(payload);
  checkCapacity(data);
  const id = affairDao.insertAffair({ ...data, publisherId: publisher.id });
  return getAffair(id);
}

export function updateAffair(user, id, payload) {
  const existing = getAffair(id);
  if (!canManageAffair(user, existing)) {
    throw forbidden('只能修改自己发布的事务（管理员除外）');
  }
  const data = validateAffairPayload(payload);
  checkCapacity(data);
  affairDao.updateAffairById(id, data);
  return getAffair(id);
}

export function removeAffair(user, id) {
  const existing = getAffair(id);
  if (!canManageAffair(user, existing)) {
    throw forbidden('只能删除自己发布的事务（管理员除外）');
  }
  affairDao.deleteAffairById(id);
  return existing;
}

/** 业务规则：名额必须为正整数（参数校验已保证 1~500），这里演示业务层规则入口 */
function checkCapacity(data) {
  if (data.capacity !== null && data.capacity <= 0) {
    throw validationError({ capacity: '名额必须大于 0' });
  }
}
