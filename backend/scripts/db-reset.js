/**
 * 重置数据库：删除现有 SQLite 文件，重新执行 database/schema.sql 与 database/seed.sql。
 * 用法：npm run db:reset
 */
import { resetDatabase, closeDb } from '../src/db/index.js';
import { config } from '../src/config.js';

const db = resetDatabase();
const count = (table) => db.prepare(`SELECT COUNT(*) AS c FROM ${table}`).get().c;

console.log('数据库已重置：', config.dbPath);
console.log(`  user   = ${count('user')} 条`);
console.log(`  affair = ${count('affair')} 条`);
closeDb();
