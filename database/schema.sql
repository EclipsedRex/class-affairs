-- =============================================================
-- 班级事务管理系统 · 建表脚本（SQLite 3）
--
-- 关系模式：
--   user(id, username, display_name, role, avatar_color, created_at)
--   affair(id, title, description, type, location, starts_at, deadline,
--          capacity, publisher_id, status, created_at, updated_at)
--   外键：affair.publisher_id -> user.id（一个用户可发布多条事务，一对多）
-- =============================================================

PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS user (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,           -- 主键，自增
  username     VARCHAR(50)  NOT NULL UNIQUE,                -- 登录名，唯一
  display_name VARCHAR(50)  NOT NULL,                       -- 显示姓名
  role         VARCHAR(20)  NOT NULL DEFAULT 'student'      -- 角色：管理员 / 班委 / 普通学生
               CHECK (role IN ('admin', 'committee', 'student')),
  avatar_color VARCHAR(20)  NOT NULL DEFAULT '#1F6F5C',     -- 头像底色（仅用于前端展示）
  created_at   DATETIME     NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE TABLE IF NOT EXISTS affair (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,           -- 主键，自增
  title        VARCHAR(100) NOT NULL CHECK (length(trim(title)) > 0),  -- 标题，非空
  description  TEXT         NOT NULL DEFAULT '',            -- 详细说明
  type         VARCHAR(20)  NOT NULL                        -- 事务类型
               CHECK (type IN ('notice', 'leave', 'activity', 'duty')),
  location     VARCHAR(100) NOT NULL DEFAULT '',            -- 地点（可选）
  starts_at    DATETIME,                                    -- 开始 / 活动时间（可选，ISO 8601 UTC）
  deadline     DATETIME,                                    -- 报名截止时间（可选，ISO 8601 UTC）
  capacity     INTEGER      CHECK (capacity IS NULL OR (capacity > 0 AND capacity <= 500)),  -- 名额（可选）
  publisher_id INTEGER      NOT NULL,                       -- 发布人，外键
  status       VARCHAR(20)  NOT NULL DEFAULT 'open'         -- 状态：进行中 / 已截止
               CHECK (status IN ('open', 'closed')),
  created_at   DATETIME     NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at   DATETIME     NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  FOREIGN KEY (publisher_id) REFERENCES user(id) ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_affair_publisher ON affair (publisher_id);
CREATE INDEX IF NOT EXISTS idx_affair_type      ON affair (type);
CREATE INDEX IF NOT EXISTS idx_affair_status    ON affair (status);
