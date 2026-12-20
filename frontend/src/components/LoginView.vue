<script setup>
import { computed } from 'vue';
import Icon from './Icon.vue';
import { apiBase, apiUrl } from '../api/http.js';
import { ROLE_LABEL } from '../constants.js';
import { initials } from '../utils/format.js';

defineProps({
  users: { type: Array, default: () => [] },
  loading: { type: Boolean, default: false },
  submittingId: { type: Number, default: null },
  error: { type: String, default: '' },
});
const emit = defineEmits(['login', 'retry']);

const ROLE_DESC = {
  admin: '可管理全部事务',
  committee: '可发布、编辑自己发布的事务',
  student: '可发布、编辑自己发布的事务',
};

const columns = [
  { key: 'username', label: '账号' },
  { key: 'display_name', label: '姓名' },
  { key: 'role', label: '角色' },
  { key: 'created_at', label: '创建时间' },
];

const apiLabel = computed(() => {
  if (!apiBase) return '同源 /api';
  try {
    return new URL(apiBase).host;
  } catch {
    return apiBase;
  }
});
const healthUrl = computed(() => apiUrl('/api/health'));
</script>

<template>
  <main class="login">
    <section class="login__hero">
      <div class="login__hero-top">
        <span class="login__seal" aria-hidden="true">班</span>
        <div>
          <p class="login__brand">班务簿</p>
          <p class="login__brand-en">CLASS LEDGER</p>
        </div>
      </div>

      <div class="login__hero-mid">
        <p class="login__eyebrow">— 班级事务管理系统</p>
        <h1 class="login__h1">把班级的<br />每一件小事<br /><em>都记在心上。</em></h1>
        <p class="login__lead">
          通知公告、活动报名、请假条、值日安排——<br />
          一处发布，全班可见；有据可查，不再遗漏。
        </p>
      </div>

      <div class="login__posts" aria-hidden="true">
        <span class="login__post login__post--a"><Icon name="megaphone" :size="16" /> 通知</span>
        <span class="login__post login__post--b"><Icon name="flag" :size="16" /> 活动</span>
        <span class="login__post login__post--c"><Icon name="calendar" :size="16" /> 请假</span>
        <span class="login__post login__post--d"><Icon name="clipboardCheck" :size="16" /> 值日</span>
      </div>

      <div class="login__hero-foot">
        <span>智能软件工程 · 实验二</span>
        <span class="login__hero-dot"></span>
        <span>B/S 架构 · 前后端分离</span>
      </div>
    </section>

    <section class="login__panel">
      <div class="login__panel-inner">
        <header class="login__head">
          <p class="login__kicker">WELCOME BACK</p>
          <h2 class="login__title">选一个身份，开始使用</h2>
          <p class="login__hint">
            这是教学演示环境：无需密码，点击下方任一账号即可体验不同角色。
          </p>
        </header>

        <div v-if="error" class="login__alert" role="alert">
          <Icon name="alert" :size="16" />
          <span>{{ error }}</span>
          <button type="button" class="login__alert-retry" @click="emit('retry')">重试</button>
        </div>

        <ul v-if="loading" class="login__list" aria-busy="true">
          <li v-for="n in 4" :key="n" class="login__skeleton" aria-hidden="true">
            <span class="skeleton skeleton--avatar"></span>
            <span class="login__skeleton-lines">
              <span class="skeleton skeleton--line" style="width: 34%"></span>
              <span class="skeleton skeleton--line" style="width: 62%"></span>
            </span>
          </li>
        </ul>

        <ul v-else class="login__list">
          <li v-for="user in users" :key="user.id">
            <button
              type="button"
              class="login__card"
              :disabled="submittingId !== null"
              :aria-label="`以 ${user.displayName}（${ROLE_LABEL[user.role]}）身份登录`"
              @click="emit('login', user)"
            >
              <span class="login__avatar" :style="{ background: user.avatarColor }" aria-hidden="true">
                {{ initials(user.displayName) }}
              </span>
              <span class="login__who">
                <span class="login__name-row">
                  <span class="login__name">{{ user.displayName }}</span>
                  <span class="login__tag" :class="`login__tag--${user.role}`">{{ ROLE_LABEL[user.role] }}</span>
                </span>
                <span class="login__meta">@{{ user.username }} · {{ ROLE_DESC[user.role] }}</span>
              </span>
              <span class="login__go">
                <span v-if="submittingId === user.id" class="spinner spinner--sm" aria-hidden="true"></span>
                <Icon v-else name="arrowUpRight" :size="18" />
              </span>
            </button>
          </li>
        </ul>

        <footer class="login__foot">
          <span class="login__db">
            <span class="dot" :class="error ? 'dot--closed' : 'dot--open'"></span>
            后端接口 · {{ apiLabel }}
          </span>
          <a class="login__doc-link" :href="healthUrl" target="_blank" rel="noopener">健康检查</a>
        </footer>

        <details class="login__sample">
          <summary>查看演示数据表结构（user）</summary>
          <div class="login__sample-scroll">
            <table>
              <thead>
                <tr>
                  <th v-for="c in columns" :key="c.key">{{ c.label }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="user in users" :key="user.id">
                  <td>{{ user.username }}</td>
                  <td>{{ user.displayName }}</td>
                  <td>{{ user.role }}</td>
                  <td class="login__sample-date">{{ user.createdAt.slice(0, 10) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  </main>
</template>

<style scoped>
.login {
  display: grid;
  grid-template-columns: minmax(420px, 0.92fr) minmax(480px, 1.08fr);
  min-height: 100vh;
  background: var(--paper);
}

/* ---------- 左侧：墨绿封面 ---------- */
.login__hero {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 44px 52px 38px;
  overflow: hidden;
  color: #f3ecdc;
  background: radial-gradient(90% 60% at 85% 12%, #236350 0%, transparent 60%),
    radial-gradient(70% 50% at 0% 100%, #1b4c3e 0%, transparent 60%),
    linear-gradient(160deg, #143d32 0%, #0d2b23 100%);
}

/* 纸纹：叠加细点，增加印刷品质感 */
.login__hero::before {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  opacity: 0.5;
  background-image: radial-gradient(rgba(251, 243, 228, 0.09) 0.6px, transparent 0.6px);
  background-size: 5px 5px;
}

.login__hero::after {
  content: '';
  position: absolute;
  right: -160px;
  bottom: -170px;
  width: 460px;
  height: 460px;
  border-radius: 50%;
  border: 1px solid rgba(251, 243, 228, 0.09);
  box-shadow: 0 0 0 46px rgba(251, 243, 228, 0.03), 0 0 0 92px rgba(251, 243, 228, 0.022);
  pointer-events: none;
}

.login__hero-top {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 13px;
}

.login__seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 12px;
  background: var(--accent);
  color: #fbf3e4;
  font-family: var(--font-serif);
  font-size: 25px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: inset 0 0 0 1.5px rgba(251, 243, 228, 0.4), 0 8px 18px -8px rgba(0, 0, 0, 0.55);
}

.login__brand {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: 0.16em;
  line-height: 1.2;
  color: #fbf3e4;
}

.login__brand-en {
  margin-top: 3px;
  font-family: Georgia, serif;
  font-size: 9.5px;
  letter-spacing: 0.34em;
  color: rgba(251, 243, 228, 0.46);
}

.login__hero-mid {
  position: relative;
  z-index: 1;
  margin-top: auto;
  padding-bottom: 34px;
}

.login__eyebrow {
  margin-bottom: 20px;
  font-size: 13px;
  letter-spacing: 0.22em;
  color: var(--gold);
}

.login__h1 {
  font-family: var(--font-serif);
  font-size: clamp(34px, 3.6vw, 52px);
  font-weight: 700;
  line-height: 1.32;
  letter-spacing: 0.03em;
  color: #fbf5e9;
}

.login__h1 em {
  font-style: normal;
  color: #f2c57c;
}

.login__lead {
  margin-top: 22px;
  font-size: 14.5px;
  line-height: 1.9;
  color: rgba(243, 236, 220, 0.66);
}

.login__posts {
  position: relative;
  z-index: 1;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  padding-bottom: 36px;
}

.login__post {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 14px 7px 11px;
  border-radius: 999px;
  border: 1px solid rgba(251, 243, 228, 0.16);
  background: rgba(251, 243, 228, 0.05);
  font-size: 12.5px;
  letter-spacing: 0.04em;
  color: rgba(251, 243, 228, 0.82);
}

.login__post--b {
  transform: translateY(-5px);
}

.login__post--c {
  transform: translateY(4px);
}

.login__post--d {
  transform: translateY(-2px);
}

.login__hero-foot {
  position: relative;
  z-index: 1;
  display: flex;
  align-items: center;
  gap: 10px;
  padding-top: 18px;
  border-top: 1px solid rgba(251, 243, 228, 0.12);
  font-size: 11.5px;
  letter-spacing: 0.1em;
  color: rgba(251, 243, 228, 0.4);
}

.login__hero-dot {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: currentColor;
}

/* ---------- 右侧：登录面板 ---------- */
.login__panel {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px clamp(28px, 5vw, 72px);
}

.login__panel-inner {
  width: 100%;
  max-width: 520px;
  animation: fadeUp 0.5s ease both;
}

.login__head {
  margin-bottom: 26px;
}

.login__kicker {
  margin-bottom: 10px;
  font-family: Georgia, serif;
  font-size: 11px;
  letter-spacing: 0.32em;
  color: var(--accent);
}

.login__title {
  font-family: var(--font-serif);
  font-size: 27px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.login__hint {
  margin-top: 10px;
  font-size: 13.5px;
  line-height: 1.75;
  color: var(--ink-muted);
}

.login__alert {
  display: flex;
  align-items: center;
  gap: 9px;
  margin-bottom: 16px;
  padding: 11px 14px;
  border-radius: 12px;
  background: #fdf0ed;
  color: var(--danger);
  font-size: 13.5px;
  line-height: 1.5;
}

.login__alert span {
  flex: 1;
}

.login__alert-retry {
  font-size: 13px;
  font-weight: 700;
  text-decoration: underline;
  text-underline-offset: 3px;
  color: var(--danger);
  flex-shrink: 0;
}

.login__list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.login__card {
  display: flex;
  align-items: center;
  gap: 14px;
  width: 100%;
  padding: 13px 16px;
  border-radius: 16px;
  border: 1px solid var(--line);
  background: var(--card);
  text-align: left;
  box-shadow: 0 1px 0 rgba(27, 42, 36, 0.03);
  transition: border-color 0.18s ease, box-shadow 0.18s ease, transform 0.18s ease;
}

.login__card:not(:disabled):hover {
  border-color: rgba(196, 83, 45, 0.55);
  box-shadow: 0 14px 30px -18px rgba(20, 61, 50, 0.45);
  transform: translateY(-2px);
}

.login__card:disabled {
  cursor: default;
}

.login__card:disabled:not(:has(.spinner)) {
  opacity: 0.55;
}

.login__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  border-radius: 50%;
  color: #fffaf0;
  font-family: var(--font-serif);
  font-size: 20px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: inset 0 0 0 2px rgba(255, 255, 255, 0.18);
}

.login__who {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.login__name-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.login__name {
  font-size: 16px;
  font-weight: 700;
  color: var(--ink);
}

.login__tag {
  display: inline-flex;
  align-items: center;
  height: 21px;
  padding: 0 8px;
  border-radius: 6px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.04em;
}

.login__tag--admin {
  background: #f8e4da;
  color: var(--accent-strong);
}

.login__tag--committee {
  background: #ddebe4;
  color: #1e5b49;
}

.login__tag--student {
  background: #e8e4f0;
  color: #5b4a86;
}

.login__meta {
  font-size: 12.5px;
  color: var(--ink-muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.login__go {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--paper);
  color: var(--ink-soft);
  flex-shrink: 0;
  transition: background 0.18s ease, color 0.18s ease, transform 0.18s ease;
}

.login__card:not(:disabled):hover .login__go {
  background: var(--accent);
  color: #fff8ee;
  transform: rotate(45deg);
}

.login__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 22px;
  font-size: 12.5px;
  color: var(--ink-muted);
}

.login__db {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.login__doc-link {
  color: var(--ink-soft);
  text-decoration: none;
  border-bottom: 1px solid var(--line);
  padding-bottom: 1px;
}

.login__doc-link:hover {
  color: var(--accent);
  border-color: var(--accent);
}

/* ---------- 骨架屏 ---------- */
.skeleton {
  display: block;
  border-radius: 8px;
  background: linear-gradient(90deg, #ece5d6 25%, #f6f1e6 37%, #ece5d6 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}

.login__skeleton {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 13px 16px;
  border-radius: 16px;
  border: 1px solid var(--line-soft);
  background: var(--card);
}

.skeleton--avatar {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  flex-shrink: 0;
}

.login__skeleton-lines {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.skeleton--line {
  height: 11px;
}

/* ---------- 数据表展示 ---------- */
.login__sample {
  margin-top: 18px;
  padding: 12px 16px;
  border-radius: 14px;
  border: 1px dashed #d3c9b5;
  font-size: 12.5px;
  color: var(--ink-soft);
}

.login__sample summary {
  cursor: pointer;
  list-style: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  user-select: none;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.login__sample summary::-webkit-details-marker {
  display: none;
}

.login__sample summary::after {
  content: '+';
  font-family: Georgia, serif;
  font-size: 17px;
  line-height: 1;
  color: var(--ink-muted);
  transition: transform 0.2s ease;
}

.login__sample[open] summary::after {
  transform: rotate(45deg);
}

.login__sample-scroll {
  margin-top: 12px;
  overflow-x: auto;
}

.login__sample table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.login__sample th {
  padding: 6px 8px;
  text-align: left;
  font-weight: 600;
  color: var(--ink-muted);
  border-bottom: 1px solid var(--line);
  white-space: nowrap;
}

.login__sample td {
  padding: 7px 8px;
  border-bottom: 1px solid var(--line-soft);
  color: var(--ink-soft);
  white-space: nowrap;
}

.login__sample-date {
  font-family: 'Cascadia Mono', Consolas, monospace;
  font-size: 11.5px;
}

/* ---------- 响应式 ---------- */
@media (max-width: 900px) {
  .login {
    grid-template-columns: 1fr;
  }

  .login__hero {
    padding: 30px 28px 26px;
  }

  .login__hero-mid {
    margin-top: 34px;
    padding-bottom: 20px;
  }

  .login__posts {
    padding-bottom: 22px;
  }

  .login__panel {
    padding: 32px 24px 48px;
  }

  .login__hero::after {
    display: none;
  }
}
</style>
