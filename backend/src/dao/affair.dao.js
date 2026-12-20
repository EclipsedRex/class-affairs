import { getDb } from '../db/index.js';

const BASE_SELECT = `
  SELECT a.id, a.title, a.description, a.type, a.location, a.starts_at, a.deadline, a.capacity,
         a.publisher_id, a.status, a.created_at, a.updated_at,
         u.display_name AS publisher_name, u.role AS publisher_role, u.avatar_color AS publisher_color
  FROM affair a
  JOIN user u ON u.id = a.publisher_id
`;

function mapAffair(row) {
  if (!row) return null;
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    type: row.type,
    location: row.location,
    startsAt: row.starts_at,
    deadline: row.deadline,
    capacity: row.capacity,
    publisherId: row.publisher_id,
    publisher: {
      id: row.publisher_id,
      displayName: row.publisher_name,
      role: row.publisher_role,
      avatarColor: row.publisher_color,
    },
    status: row.status,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export function findAffairs({ type, status, keyword } = {}) {
  const where = [];
  const params = [];

  if (type) {
    where.push('a.type = ?');
    params.push(type);
  }
  if (status) {
    where.push('a.status = ?');
    params.push(status);
  }
  if (keyword) {
    where.push("(a.title LIKE ? ESCAPE '\\' OR a.description LIKE ? ESCAPE '\\')");
    const like = `%${keyword.replace(/[\\%_]/g, (ch) => `\\${ch}`)}%`;
    params.push(like, like);
  }

  const sql = `${BASE_SELECT} ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
    ORDER BY a.created_at DESC, a.id DESC`;

  return getDb().prepare(sql).all(...params).map(mapAffair);
}

export function findAffairById(id) {
  const row = getDb().prepare(`${BASE_SELECT} WHERE a.id = ?`).get(id);
  return mapAffair(row);
}

export function insertAffair(data) {
  const now = new Date().toISOString();
  const info = getDb()
    .prepare(
      `INSERT INTO affair
         (title, description, type, location, starts_at, deadline, capacity, publisher_id, status, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .run(
      data.title,
      data.description,
      data.type,
      data.location,
      data.startsAt,
      data.deadline,
      data.capacity,
      data.publisherId,
      data.status,
      now,
      now,
    );
  return Number(info.lastInsertRowid);
}

export function updateAffairById(id, data) {
  const info = getDb()
    .prepare(
      `UPDATE affair
       SET title = ?, description = ?, type = ?, location = ?, starts_at = ?, deadline = ?,
           capacity = ?, status = ?, updated_at = ?
       WHERE id = ?`,
    )
    .run(
      data.title,
      data.description,
      data.type,
      data.location,
      data.startsAt,
      data.deadline,
      data.capacity,
      data.status,
      new Date().toISOString(),
      id,
    );
  return Number(info.changes);
}

export function deleteAffairById(id) {
  const info = getDb().prepare('DELETE FROM affair WHERE id = ?').run(id);
  return Number(info.changes);
}
