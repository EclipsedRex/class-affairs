# 班务簿 · 班级事务管理系统

实验二「班级事务管理系统」：B/S 架构 + 三层架构 + RESTful + 前后端分离，简单实现。

- **后端**：Node.js 24 + Express 5 + 内置 `node:sqlite`（三层：`controller / service / dao`）
- **前端**：Vue 3 + Vite
- **数据库**：SQLite（建表脚本 `database/schema.sql`，演示数据 `database/seed.sql`）

## 快速开始

```bash
# 1. 安装依赖（已安装可跳过）
npm --prefix backend install
npm --prefix frontend install

# 2. 启动（同时启动后端 3000 与前端 5173）
npm run dev
```

浏览器打开 **http://127.0.0.1:5173**，在登录页点击任一演示账号（无需密码）即可使用。

```
账号        姓名     角色
admin      张老师   管理员（可管理全部事务）
linyy      林晓雨   班委
chenza     陈子昂   班委
wangzh     王梓涵   同学
lisiqi     李思琪   同学
```

- 后端接口：http://127.0.0.1:3000/api/health
- 重置演示数据：`npm run db:reset`
- 生产模式（后端同域托管前端构建产物）：`npm run build && npm start`，访问 http://127.0.0.1:3000
- 接口测试：`npm test`（20 个用例，内存数据库）

## 目录结构

```
frontend/              表现层：Vue 3 页面与 fetch 异步请求
backend/src/
  controller/          接口层：接收请求、返回响应
  service/             业务逻辑层：权限、校验规则、事务处理
  dao/                 数据访问层：SQL 读写
  middleware/          登录令牌解析
  routes/              RESTful 路由
database/              建表脚本 schema.sql、演示数据 seed.sql
docs/                  界面截图与浏览器联调记录
```

## 接口清单

| 方法 | URI | 说明 | 成功状态码 |
| --- | --- | --- | --- |
| GET | `/api/health` | 服务与数据库健康检查 | 200 |
| GET | `/api/users` | 演示账号列表 | 200 |
| POST | `/api/auth/login` | 选择演示账号，签发令牌 | 200 |
| GET | `/api/auth/me` | 获取当前登录用户 | 200 |
| POST | `/api/auth/logout` | 注销令牌 | 200 |
| GET | `/api/affairs` | 事务列表，支持 `type` / `status` / `keyword` | 200 |
| GET | `/api/affairs/{id}` | 单条查询 | 200 |
| POST | `/api/affairs` | 新增事务（需登录） | 201 |
| PUT | `/api/affairs/{id}` | 修改事务（需登录，仅发布者或管理员） | 200 |
| DELETE | `/api/affairs/{id}` | 删除事务（需登录，仅发布者或管理员） | 204 |

统一响应：`{ "code": 0, "message": "ok", "data": ... }`；错误时 `code` 非 0，并带 `message`（校验失败另有 `errors` 字段级信息）。
状态码：400 参数错误 / 401 未登录或令牌失效 / 403 无权限 / 404 不存在 / 500 服务异常。

## 说明

- 登录为教学演示：点击演示账号即签发 48 位随机令牌，前端通过 `Authorization: Bearer <token>` 携带；真实系统应校验密码哈希。
- 前后端分离运行时（5173 → 3000）真实触发跨域，由后端 `ALLOWED_ORIGINS` 白名单放行（见 `backend/.env.example`）。
- 截图与 Network 记录在 `docs/screenshots/`、`docs/evidence/network-log.json`。
