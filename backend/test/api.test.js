import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../src/app.js';
import { closeDb } from '../src/db/index.js';

// 说明：测试通过 .env.test 使用内存数据库，不会改动开发数据文件。
// 本文件包含「事务 CRUD 完整闭环」与「异常路径」用例，对照接口清单即可逐个核对。

let server;
let base;

before(async () => {
  server = createApp().listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  base = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  closeDb();
});

async function api(path, { method = 'GET', token, body } = {}) {
  const res = await fetch(`${base}${path}`, {
    method,
    headers: {
      ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  });
  const text = await res.text();
  let json = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = { raw: text };
  }
  return { status: res.status, body: json, headers: res.headers };
}

async function loginAs(userId) {
  const res = await api('/api/auth/login', { method: 'POST', body: { userId } });
  assert.equal(res.status, 200);
  return res.body.data.token;
}

describe('健康检查与错误格式', () => {
  it('GET /api/health 返回 200 且 db=connected', async () => {
    const { status, body } = await api('/api/health');
    assert.equal(status, 200);
    assert.equal(body.status, 'ok');
    assert.equal(body.db, 'connected');
  });

  it('未知接口返回 404 与统一格式', async () => {
    const { status, body } = await api('/api/does-not-exist');
    assert.equal(status, 404);
    assert.deepEqual({ code: body.code, data: body.data }, { code: 40401, data: null });
    assert.match(body.message, /接口不存在/);
  });

  it('非法 JSON 请求体返回 400', async () => {
    const { status, body } = await api('/api/auth/login', { method: 'POST', body: '{bad json' });
    assert.equal(status, 400);
    assert.equal(body.code, 40001);
    assert.equal(body.message, '请求体不是合法的 JSON');
  });
});

describe('事务资源 CRUD（完整闭环）', () => {
  let adminToken;
  let studentToken;

  before(async () => {
    adminToken = await loginAs(1); // 张老师 admin
    studentToken = await loginAs(4); // 王梓涵 student
  });

  it('GET /api/affairs 返回列表（含演示数据）', async () => {
    const { status, body } = await api('/api/affairs');
    assert.equal(status, 200);
    assert.equal(body.code, 0);
    assert.ok(Array.isArray(body.data.items));
    assert.ok(body.data.total >= 3);
    const first = body.data.items[0];
    for (const key of ['id', 'title', 'type', 'publisher', 'status', 'createdAt']) {
      assert.ok(key in first, `缺少字段 ${key}`);
    }
  });

  it('GET /api/affairs/:id 命中与 404', async () => {
    const found = await api('/api/affairs/1');
    assert.equal(found.status, 200);
    assert.equal(found.body.data.id, 1);

    const missing = await api('/api/affairs/9999');
    assert.equal(missing.status, 404);
    assert.equal(missing.body.code, 40401);

    const bad = await api('/api/affairs/abc');
    assert.equal(bad.status, 400);
  });

  it('GET /api/affairs 支持 type / status / keyword 过滤', async () => {
    const byType = await api('/api/affairs?type=leave');
    assert.equal(byType.status, 200);
    assert.ok(byType.body.data.items.length >= 2);
    assert.ok(byType.body.data.items.every((it) => it.type === 'leave'));

    const byStatus = await api('/api/affairs?status=closed');
    assert.ok(byStatus.body.data.items.every((it) => it.status === 'closed'));

    const byKeyword = await api('/api/affairs?keyword=' + encodeURIComponent('运动会'));
    assert.ok(byKeyword.body.data.items.some((it) => it.title.includes('运动会')));

    const bad = await api('/api/affairs?type=unknown');
    assert.equal(bad.status, 400);
  });

  it('POST /api/affairs 未登录返回 401', async () => {
    const { status, body } = await api('/api/affairs', {
      method: 'POST',
      body: { title: '无令牌创建', type: 'notice' },
    });
    assert.equal(status, 401);
    assert.equal(body.code, 40101);
  });

  it('POST /api/affairs 参数校验失败返回 400 与字段错误', async () => {
    const { status, body } = await api('/api/affairs', {
      method: 'POST',
      token: adminToken,
      body: { title: '   ', type: 'party', capacity: 0 },
    });
    assert.equal(status, 400);
    assert.equal(body.code, 40001);
    assert.ok(body.errors.title);
    assert.ok(body.errors.type);
    assert.ok(body.errors.capacity);
  });

  it('新增 → 查询 → 修改 → 删除 完整闭环', async () => {
    const created = await api('/api/affairs', {
      method: 'POST',
      token: studentToken,
      body: {
        title: '  期中复习答疑会  ',
        description: '带上自己的错题本',
        type: 'activity',
        location: 'A305 教室',
        startsAt: '2027-01-05T10:00:00.000Z',
        deadline: '2027-01-03T10:00:00.000Z',
        capacity: 40,
      },
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.message, '创建成功');
    const affair = created.body.data;
    assert.equal(affair.title, '期中复习答疑会');
    assert.equal(affair.publisher.id, 4);
    assert.equal(affair.status, 'open');
    assert.equal(affair.canManage, true);
    const id = affair.id;

    const fetched = await api(`/api/affairs/${id}`);
    assert.equal(fetched.status, 200);
    assert.equal(fetched.body.data.publisher.displayName, '王梓涵');

    const updated = await api(`/api/affairs/${id}`, {
      method: 'PUT',
      token: studentToken,
      body: { title: '期中复习答疑会（改期）', type: 'activity', status: 'closed', capacity: null },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.title, '期中复习答疑会（改期）');
    assert.equal(updated.body.data.status, 'closed');
    assert.equal(updated.body.data.capacity, null);

    const removed = await api(`/api/affairs/${id}`, { method: 'DELETE', token: studentToken });
    assert.equal(removed.status, 204);
    assert.equal(removed.body, null);

    const gone = await api(`/api/affairs/${id}`);
    assert.equal(gone.status, 404);
  });

  it('非本人且非管理员修改 / 删除返回 403', async () => {
    const created = await api('/api/affairs', {
      method: 'POST',
      token: studentToken,
      body: { title: '学生发布的测试事务', type: 'notice' },
    });
    const id = created.body.data.id;

    const otherStudentToken = await loginAs(5); // 李思琪 student
    const forbiddenPut = await api(`/api/affairs/${id}`, {
      method: 'PUT',
      token: otherStudentToken,
      body: { title: '越权修改', type: 'notice' },
    });
    assert.equal(forbiddenPut.status, 403);
    assert.equal(forbiddenPut.body.code, 40301);

    const forbiddenDelete = await api(`/api/affairs/${id}`, {
      method: 'DELETE',
      token: otherStudentToken,
    });
    assert.equal(forbiddenDelete.status, 403);

    // 管理员可以管理任意事务
    const adminDelete = await api(`/api/affairs/${id}`, { method: 'DELETE', token: adminToken });
    assert.equal(adminDelete.status, 204);
  });

  it('PUT 不存在的 id 返回 404', async () => {
    const { status } = await api('/api/affairs/99999', {
      method: 'PUT',
      token: adminToken,
      body: { title: '不存在的事务', type: 'notice' },
    });
    assert.equal(status, 404);
  });

  it('DELETE 不存在的 id 返回 404', async () => {
    const { status } = await api('/api/affairs/99999', { method: 'DELETE', token: adminToken });
    assert.equal(status, 404);
  });

  it('PUT / POST 校验时间与名额', async () => {
    const res = await api('/api/affairs', {
      method: 'POST',
      token: adminToken,
      body: {
        title: '时间非法的事务',
        type: 'activity',
        startsAt: 'not-a-date',
        deadline: '2027-01-01T00:00:00.000Z',
        capacity: 1.5,
      },
    });
    assert.equal(res.status, 400);
    assert.ok(res.body.errors.startsAt);
    assert.ok(res.body.errors.capacity);

    const inverted = await api('/api/affairs', {
      method: 'POST',
      token: adminToken,
      body: {
        title: '截止晚于开始',
        type: 'activity',
        startsAt: '2027-01-01T00:00:00.000Z',
        deadline: '2027-01-02T00:00:00.000Z',
      },
    });
    assert.equal(inverted.status, 400);
    assert.ok(inverted.body.errors.deadline);
  });

  it('POST 仅传必填字段也能创建（其他字段取默认值）', async () => {
    const res = await api('/api/affairs', {
      method: 'POST',
      token: adminToken,
      body: { title: '只有必填字段', type: 'notice' },
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.description, '');
    assert.equal(res.body.data.status, 'open');
    assert.equal(res.body.data.deadline, null);
    await api(`/api/affairs/${res.body.data.id}`, { method: 'DELETE', token: adminToken });
  });
});

describe('登录 / 令牌', () => {
  it('GET /api/users 返回演示账号（不含任何密码字段）', async () => {
    const { status, body } = await api('/api/users');
    assert.equal(status, 200);
    assert.ok(body.data.length >= 3);
    for (const user of body.data) {
      for (const key of ['id', 'username', 'displayName', 'role']) assert.ok(key in user);
      assert.ok(!('password' in user) && !('passwordHash' in user));
    }
  });

  it('POST /api/auth/login 校验 userId，成功返回 token 与用户', async () => {
    const bad = await api('/api/auth/login', { method: 'POST', body: { userId: 'abc' } });
    assert.equal(bad.status, 400);

    const missing = await api('/api/auth/login', { method: 'POST', body: { userId: 9999 } });
    assert.equal(missing.status, 404);

    const ok = await api('/api/auth/login', { method: 'POST', body: { userId: 1 } });
    assert.equal(ok.status, 200);
    assert.match(ok.body.data.token, /^[a-f0-9]{48}$/);
    assert.equal(ok.body.data.user.role, 'admin');
    assert.ok(!('password' in ok.body.data.user));
  });

  it('无效令牌访问写接口返回 401', async () => {
    const res = await api('/api/affairs', {
      method: 'POST',
      token: 'f'.repeat(48),
      body: { title: '无效令牌', type: 'notice' },
    });
    assert.equal(res.status, 401);
  });

  it('POST /api/auth/logout 后令牌失效', async () => {
    const token = await loginAs(2);
    const me = await api('/api/auth/me', { token });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.id, 2);
    assert.ok(!('token' in me.body.data.user));

    const out = await api('/api/auth/logout', { method: 'POST', token });
    assert.equal(out.status, 200);
    const after = await api('/api/auth/me', { token });
    assert.equal(after.status, 401);
  });
});

describe('CORS 跨域放行', () => {
  it('白名单来源的预检请求返回 Access-Control-Allow-Origin 与允许的方法', async () => {
    const res = await fetch(`${base}/api/affairs/1`, {
      method: 'OPTIONS',
      headers: {
        Origin: 'http://localhost:5173',
        'Access-Control-Request-Method': 'PUT',
        'Access-Control-Request-Headers': 'content-type,authorization',
      },
    });
    assert.equal(res.status, 204);
    assert.equal(res.headers.get('access-control-allow-origin'), 'http://localhost:5173');
    assert.match(res.headers.get('access-control-allow-methods'), /GET,POST,PUT,DELETE,OPTIONS/);
    assert.match(res.headers.get('access-control-allow-headers'), /Content-Type/i);
  });

  it('非白名单来源不返回 Access-Control-Allow-Origin', async () => {
    const res = await fetch(`${base}/api/affairs`, { headers: { Origin: 'http://evil.example.com' } });
    assert.equal(res.status, 200);
    assert.equal(res.headers.get('access-control-allow-origin'), null);
  });
});
