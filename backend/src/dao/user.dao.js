import { getDb } from '../db/index.js';

function mapUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    displayName: row.display_name,
    role: row.role,
    avatarColor: row.avatar_color,
    createdAt: row.created_at,
  };
}

export function findAllUsers() {
  const rows = getDb()
    .prepare('SELECT id, username, display_name, role, avatar_color, created_at FROM user ORDER BY id')
    .all();
  return rows.map(mapUser);
}

export function findUserById(id) {
  const row = getDb()
    .prepare('SELECT id, username, display_name, role, avatar_color, created_at FROM user WHERE id = ?')
    .get(id);
  return mapUser(row);
}

export function findUserByUsername(username) {
  const row = getDb()
    .prepare('SELECT id, username, display_name, role, avatar_color, created_at FROM user WHERE username = ?')
    .get(username);
  return mapUser(row);
}
