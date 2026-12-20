/**
 * 数据访问基础设施：打开 SQLite 连接，并在需要时建表、写入演示数据。
 * 本实验直接使用 Node.js 内置的 node:sqlite（同步 API），无需额外安装数据库服务。
 */
import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import { config } from '../config.js';

let db = null;

function schemaPath() {
  return path.join(config.projectRoot, 'database', 'schema.sql');
}

function seedPath() {
  return path.join(config.projectRoot, 'database', 'seed.sql');
}

function execInTransaction(database, fn) {
  database.exec('BEGIN');
  try {
    fn();
    database.exec('COMMIT');
  } catch (error) {
    database.exec('ROLLBACK');
    throw error;
  }
}

function initIfNeeded(database) {
  database.exec('PRAGMA foreign_keys = ON;');
  database.exec(fs.readFileSync(schemaPath(), 'utf8'));
  const { count } = database.prepare('SELECT COUNT(*) AS count FROM user').get();
  if (Number(count) === 0) {
    execInTransaction(database, () => {
      database.exec(fs.readFileSync(seedPath(), 'utf8'));
    });
  }
}

export function getDb() {
  if (db) return db;

  const isMemory = config.dbPath === ':memory:';
  if (!isMemory) {
    fs.mkdirSync(path.dirname(config.dbPath), { recursive: true });
    const exists = fs.existsSync(config.dbPath);
    if (!exists && !config.autoInit) {
      throw new Error(`数据库文件不存在：${config.dbPath}，请先运行 npm run db:reset`);
    }
  }

  db = new DatabaseSync(config.dbPath);
  db.exec('PRAGMA foreign_keys = ON;');
  db.exec('PRAGMA busy_timeout = 3000;');
  if (isMemory || config.autoInit) initIfNeeded(db);
  return db;
}

export function closeDb() {
  if (db) {
    db.close();
    db = null;
  }
}

/** 删除现有数据库文件并重新建表、写入演示数据（用于一键重置） */
export function resetDatabase() {
  const isMemory = config.dbPath === ':memory:';
  closeDb();
  if (!isMemory) {
    for (const suffix of ['', '-wal', '-shm', '-journal']) {
      const file = `${config.dbPath}${suffix}`;
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
  }
  return getDb();
}
