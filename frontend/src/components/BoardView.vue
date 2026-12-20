<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import Icon from './Icon.vue';
import { TYPE_LIST, TYPE_META, ROLE_LABEL, STATUS_LABEL } from '../constants.js';
import { initials, formatShortDateTime, formatFullDateTime, timeAgo, truncate } from '../utils/format.js';

const props = defineProps({
  items: { type: Array, default: () => [] },
  total: { type: Number, default: 0 },
  loading: { type: Boolean, default: false },
  error: { type: String, default: '' },
  user: { type: Object, default: null },
  type: { type: String, required: true },
  status: { type: String, required: true },
  keyword: { type: String, default: '' },
});
const emit = defineEmits([
  'change-type',
  'change-status',
  'update:keyword',
  'search',
  'refresh',
  'create',
  'edit',
  'remove',
  'logout',
]);

const typeMeta = computed(() => TYPE_LIST.find((t) => t.value === props.type) || null);

const title = computed(() => {
  if (typeMeta.value) return typeMeta.value.label;
  return '全部事务';
});

const subtitle = computed(() => {
  if (props.keyword) return `搜索「${props.keyword}」· 共 ${props.total} 条`;
  if (typeMeta.value) return `${typeMeta.value.label} · 共 ${props.total} 条`;
  return `班级里正在发生的每一件事 · 共 ${props.total} 条`;
});

const typeTabs = computed(() => [
  { value: 'all', label: '全部' },
  ...TYPE_LIST.map((t) => ({ value: t.value, label: t.label })),
]);

const searchInput = ref(props.keyword);

function submitSearch() {
  emit('search', searchInput.value.trim());
}

function clearSearch() {
  searchInput.value = '';
  emit('search', '');
}

onMounted(() => {
  searchInput.value = props.keyword;
});

defineExpose({
  focusSearch() {
    document.getElementById('affair-search')?.focus();
  },
});
</script>

<template>
  <div class="board">
    <!-- 顶部栏 -->
    <header class="topbar">
      <div class="topbar__crumb">
        <span class="topbar__crumb-root">班级事务</span>
        <Icon name="chevronRight" :size="13" />
        <span class="topbar__crumb-current">{{ typeMeta ? typeMeta.label : '全部事务' }}</span>
      </div>

      <div class="topbar__right">
        <button type="button" class="status-pill" :class="`status-pill--${status}`" title="点击切换状态筛选" @click="emit('change-status', status === 'all' ? 'open' : status === 'open' ? 'closed' : 'all')">
          <span class="dot" :class="status === 'closed' ? 'dot--closed' : 'dot--open'"></span>
          {{ status === 'all' ? '全部状态' : STATUS_LABEL[status] }}
        </button>

        <span v-if="user" class="topbar__user">
          <span class="topbar__avatar" :style="{ background: user.avatarColor }" aria-hidden="true">
            {{ initials(user.displayName) }}
          </span>
          <span class="topbar__user-text">
            <span class="topbar__user-name">{{ user.displayName }}</span>
            <span class="topbar__user-role">{{ ROLE_LABEL[user.role] }}</span>
          </span>
        </span>

        <button type="button" class="icon-btn" title="退出登录" aria-label="退出登录" @click="emit('logout')">
          <Icon name="logout" :size="18" />
        </button>
      </div>
    </header>

    <div class="board__scroll">
      <div class="board__inner">
        <!-- 标题区 -->
        <section class="board__head">
          <div class="board__head-text">
            <p class="board__kicker">
              <span class="board__kicker-line"></span>
              {{ typeMeta ? `TYPE · ${typeMeta.value.toUpperCase()}` : 'ALL AFFAIRS' }}
            </p>
            <h1 class="board__title">{{ title }}</h1>
            <p class="board__subtitle">{{ subtitle }}</p>
          </div>
          <button type="button" class="btn btn--primary board__new" @click="emit('create')">
            <Icon name="plus" :size="17" :stroke-width="2.2" />
            发布事务
          </button>
        </section>

        <!-- 搜索 + 类型切换 + 刷新 -->
        <section class="toolbar" aria-label="筛选与搜索">
          <form class="search" role="search" @submit.prevent="submitSearch">
            <span class="search__icon"><Icon name="search" :size="17" /></span>
            <input
              id="affair-search"
              v-model="searchInput"
              type="search"
              placeholder="搜索标题或内容…"
              autocomplete="off"
              aria-label="搜索事务"
            />
            <button v-if="searchInput || keyword" type="button" class="search__clear" aria-label="清空搜索" @click="clearSearch">
              <Icon name="close" :size="14" />
            </button>
            <button type="submit" class="search__submit">搜索</button>
          </form>

          <div class="tabs" role="tablist" aria-label="事务类型">
            <button
              v-for="tab in typeTabs"
              :key="tab.value"
              type="button"
              role="tab"
              class="tabs__item"
              :class="{ 'is-active': type === tab.value }"
              :aria-selected="type === tab.value"
              @click="emit('change-type', tab.value)"
            >
              {{ tab.label }}
            </button>
          </div>

          <button type="button" class="icon-btn toolbar__refresh" title="刷新列表" aria-label="刷新列表" :disabled="loading" @click="emit('refresh')">
            <span v-if="loading" class="spinner spinner--sm" aria-hidden="true"></span>
            <Icon v-else name="refresh" :size="17" />
          </button>
        </section>

        <!-- 错误提示 -->
        <div v-if="error" class="board__error" role="alert">
          <Icon name="alert" :size="18" />
          <div class="board__error-text">
            <p class="board__error-title">列表加载失败</p>
            <p class="board__error-desc">{{ error }}</p>
          </div>
          <button type="button" class="btn btn--ghost btn--sm" @click="emit('refresh')">重试</button>
        </div>

        <!-- 加载骨架 -->
        <ul v-else-if="loading && items.length === 0" class="cards" aria-busy="true" aria-label="加载中">
          <li v-for="n in 4" :key="n" class="card card--skeleton" aria-hidden="true">
            <span class="sk sk--badge"></span>
            <span class="sk sk--title" style="width: 52%"></span>
            <span class="sk sk--line" style="width: 88%"></span>
            <span class="sk sk--line" style="width: 66%"></span>
            <span class="sk sk--foot"></span>
          </li>
        </ul>

        <!-- 空状态 -->
        <div v-else-if="items.length === 0" class="empty">
          <span class="empty__mark" aria-hidden="true">
            <Icon name="inbox" :size="34" :stroke-width="1.4" />
          </span>
          <h2 class="empty__title">{{ keyword ? '没有找到相关事务' : '这里还空着' }}</h2>
          <p class="empty__desc">
            {{ keyword ? '换个关键词试试，或者清空搜索查看全部。' : '第一条事务，就从你开始记录吧。' }}
          </p>
          <div class="empty__actions">
            <button v-if="keyword" type="button" class="btn btn--ghost btn--sm" @click="clearSearch">清空搜索</button>
            <button type="button" class="btn btn--primary btn--sm" @click="emit('create')">
              <Icon name="plus" :size="15" :stroke-width="2.2" /> 发布事务
            </button>
          </div>
        </div>

        <!-- 卡片列表 -->
        <TransitionGroup v-else name="list" tag="ul" class="cards">
          <li v-for="affair in items" :key="affair.id" class="card" :class="`card--${affair.type}`">
            <div class="card__rail" aria-hidden="true"></div>

            <div class="card__main">
              <div class="card__meta">
                <span class="badge" :style="{ color: TYPE_META[affair.type].color, background: TYPE_META[affair.type].soft }">
                  <Icon :name="TYPE_META[affair.type].icon" :size="13" />
                  {{ TYPE_META[affair.type].label }}
                </span>
                <span class="card__status" :class="`card__status--${affair.status}`">
                  <span class="dot" :class="affair.status === 'open' ? 'dot--open' : 'dot--closed'"></span>
                  {{ STATUS_LABEL[affair.status] }}
                </span>
                <span v-if="affair.capacity" class="card__capacity" title="名额上限">
                  <Icon name="users" :size="13" />限 {{ affair.capacity }} 人
                </span>
                <span class="card__id">No.{{ String(affair.id).padStart(3, '0') }}</span>
              </div>

              <h2 class="card__title">{{ affair.title }}</h2>
              <p v-if="affair.description" class="card__desc">{{ truncate(affair.description, 78) }}</p>
              <p v-else class="card__desc card__desc--none">（未填写详细说明）</p>

              <dl class="card__facts">
                <div v-if="affair.startsAt" class="card__fact">
                  <dt><Icon name="calendar" :size="14" /> 时间</dt>
                  <dd :title="formatFullDateTime(affair.startsAt)">{{ formatShortDateTime(affair.startsAt) }}</dd>
                </div>
                <div v-if="affair.deadline" class="card__fact">
                  <dt><Icon name="clock" :size="14" /> 截止</dt>
                  <dd :title="formatFullDateTime(affair.deadline)">{{ formatShortDateTime(affair.deadline) }}</dd>
                </div>
                <div v-if="affair.location" class="card__fact">
                  <dt><Icon name="pin" :size="14" /> 地点</dt>
                  <dd>{{ affair.location }}</dd>
                </div>
              </dl>
            </div>

            <footer class="card__foot">
              <div class="card__publisher">
                <span class="avatar" :style="{ background: affair.publisher.avatarColor }" aria-hidden="true">
                  {{ initials(affair.publisher.displayName) }}
                </span>
                <span class="card__publisher-text">
                  <span class="card__publisher-name">
                    {{ affair.publisher.displayName }}
                    <span v-if="affair.publisher.role === 'admin'" class="card__publisher-tag">老师</span>
                  </span>
                  <span class="card__publisher-time" :title="formatFullDateTime(affair.createdAt)">
                    {{ timeAgo(affair.createdAt) }}发布
                  </span>
                </span>
              </div>

              <div v-if="affair.canManage" class="card__actions">
                <button type="button" class="card__action" @click="emit('edit', affair)">
                  <Icon name="edit" :size="14" /> 编辑
                </button>
                <button type="button" class="card__action card__action--danger" @click="emit('remove', affair)">
                  <Icon name="trash" :size="14" /> 删除
                </button>
              </div>
              <span v-else class="card__readonly">仅可查看</span>
            </footer>
          </li>
        </TransitionGroup>
      </div>
    </div>
  </div>
</template>

<style scoped>
.board {
  display: flex;
  flex-direction: column;
  min-width: 0;
  height: 100%;
  background: var(--paper);
  background-image: radial-gradient(rgba(27, 42, 36, 0.045) 0.7px, transparent 0.7px);
  background-size: 22px 22px;
}

/* ---------- 顶部栏 ---------- */
.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  height: 64px;
  padding: 0 34px;
  background: rgba(255, 253, 248, 0.82);
  border-bottom: 1px solid var(--line-soft);
  backdrop-filter: blur(8px);
  flex-shrink: 0;
}

.topbar__crumb {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  color: var(--ink-muted);
  white-space: nowrap;
}

.topbar__crumb-root {
  letter-spacing: 0.04em;
}

.topbar__crumb-current {
  color: var(--ink-soft);
  font-weight: 600;
}

.topbar__right {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fffdf8;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-soft);
  white-space: nowrap;
  transition: border-color 0.16s ease, background 0.16s ease;
}

.status-pill:hover {
  border-color: #cdc3ae;
  background: #fff;
}

.topbar__user {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 4px 12px 4px 5px;
  border-radius: 999px;
  background: #fffdf8;
  border: 1px solid var(--line-soft);
  min-width: 0;
}

.topbar__avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  color: #fffaf0;
  font-family: var(--font-serif);
  font-size: 14px;
  font-weight: 700;
  flex-shrink: 0;
}

.topbar__user-text {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.topbar__user-name {
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.topbar__user-role {
  font-size: 11.5px;
  color: var(--ink-muted);
  white-space: nowrap;
}

/* ---------- 内容区 ---------- */
.board__scroll {
  flex: 1;
  overflow-y: auto;
}

.board__inner {
  max-width: 1120px;
  margin: 0 auto;
  padding: 30px 34px 60px;
}

.board__head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
}

.board__kicker {
  display: flex;
  align-items: center;
  gap: 8px;
  font-family: Georgia, serif;
  font-size: 11px;
  letter-spacing: 0.24em;
  color: var(--accent);
}

.board__kicker-line {
  width: 22px;
  height: 1.5px;
  background: var(--accent);
}

.board__title {
  margin-top: 8px;
  font-family: var(--font-serif);
  font-size: clamp(28px, 3vw, 38px);
  font-weight: 700;
  letter-spacing: 0.03em;
  line-height: 1.25;
  color: var(--ink);
}

.board__subtitle {
  margin-top: 8px;
  font-size: 13.5px;
  color: var(--ink-muted);
}

.board__new {
  flex-shrink: 0;
}

/* ---------- 工具栏 ---------- */
.toolbar {
  display: flex;
  align-items: center;
  gap: 14px;
  margin-top: 26px;
}

.search {
  position: relative;
  display: flex;
  align-items: center;
  flex: 1;
  min-width: 0;
  max-width: 380px;
  height: 46px;
  padding-left: 40px;
  padding-right: 5px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: var(--card);
  box-shadow: 0 1px 0 rgba(27, 42, 36, 0.02);
  transition: border-color 0.16s ease, box-shadow 0.16s ease;
}

.search:focus-within {
  border-color: var(--forest-soft);
  box-shadow: 0 0 0 3px rgba(31, 93, 76, 0.1);
}

.search__icon {
  position: absolute;
  left: 14px;
  display: inline-flex;
  color: var(--ink-muted);
  pointer-events: none;
}

.search input {
  flex: 1;
  min-width: 0;
  height: 100%;
  border: none;
  outline: none;
  background: transparent;
  font-size: 14px;
  color: var(--ink);
}

.search input::placeholder {
  color: #a9a496;
}

.search input::-webkit-search-cancel-button {
  display: none;
}

.search__clear {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: var(--ink-muted);
  flex-shrink: 0;
}

.search__clear:hover {
  background: var(--paper-deep);
  color: var(--ink);
}

.search__submit {
  height: 36px;
  padding: 0 16px;
  border-radius: 999px;
  background: var(--forest);
  color: #f6f0e4;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.04em;
  flex-shrink: 0;
  transition: background 0.16s ease;
}

.search__submit:hover {
  background: var(--forest-soft);
}

.tabs {
  display: flex;
  align-items: center;
  gap: 2px;
  padding: 4px;
  border-radius: 999px;
  background: #eae3d4;
  overflow-x: auto;
  scrollbar-width: none;
}

.tabs::-webkit-scrollbar {
  display: none;
}

.tabs__item {
  height: 36px;
  padding: 0 15px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  color: var(--ink-soft);
  white-space: nowrap;
  transition: background 0.16s ease, color 0.16s ease, box-shadow 0.16s ease;
}

.tabs__item:hover {
  color: var(--ink);
}

.tabs__item.is-active {
  background: var(--card);
  color: var(--ink);
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(27, 42, 36, 0.14);
}

.toolbar__refresh {
  flex-shrink: 0;
  background: var(--card);
  border: 1px solid var(--line);
}

/* ---------- 错误提示 ---------- */
.board__error {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-top: 22px;
  padding: 15px 18px;
  border-radius: 16px;
  border: 1px solid #f0c7bd;
  background: #fdf1ed;
  color: var(--danger);
}

.board__error-text {
  flex: 1;
  min-width: 0;
}

.board__error-title {
  font-size: 14px;
  font-weight: 700;
}

.board__error-desc {
  margin-top: 2px;
  font-size: 13px;
  line-height: 1.55;
  color: #8f3a2d;
  word-break: break-word;
}

/* ---------- 卡片 ---------- */
.cards {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-top: 22px;
}

.card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 20px 24px 15px 28px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line-soft);
  background: var(--card);
  box-shadow: var(--shadow-sm);
  overflow: hidden;
  transition: box-shadow 0.2s ease, transform 0.2s ease, border-color 0.2s ease;
}

.card:hover {
  border-color: var(--line);
  box-shadow: 0 14px 36px -20px rgba(20, 61, 50, 0.4), 0 2px 5px rgba(20, 61, 50, 0.04);
  transform: translateY(-1px);
}

.card__rail {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 5px;
  background: var(--forest-soft);
}

.card--notice .card__rail {
  background: #1e5b49;
}

.card--activity .card__rail {
  background: var(--accent);
}

.card--leave .card__rail {
  background: #c08b24;
}

.card--duty .card__rail {
  background: #3d6f9e;
}

.card__main {
  min-width: 0;
}

.card__meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 10px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px 0 7px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.card__status {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-soft);
}

.card__status--closed {
  color: var(--ink-muted);
}

.card__capacity {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 12.5px;
  color: var(--ink-soft);
}

.card__id {
  margin-left: auto;
  font-family: Georgia, serif;
  font-size: 11.5px;
  letter-spacing: 0.08em;
  color: #b3ab9a;
}

.card__title {
  margin-top: 11px;
  font-size: 19px;
  font-weight: 700;
  line-height: 1.45;
  letter-spacing: 0.01em;
  color: var(--ink);
  word-break: break-word;
}

.card__desc {
  margin-top: 7px;
  font-size: 14px;
  line-height: 1.8;
  color: var(--ink-soft);
  word-break: break-word;
}

.card__desc--none {
  color: #b3ab9a;
  font-style: italic;
}

.card__facts {
  display: flex;
  flex-wrap: wrap;
  gap: 7px 20px;
  margin-top: 13px;
}

.card__fact {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  line-height: 1.5;
  min-width: 0;
}

.card__fact dt {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  color: var(--ink-muted);
  flex-shrink: 0;
}

.card__fact dd {
  color: var(--ink);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  overflow-wrap: anywhere;
}

.card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  margin-top: 16px;
  padding-top: 13px;
  border-top: 1px dashed var(--line);
}

.card__publisher {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  color: #fffaf0;
  font-family: var(--font-serif);
  font-size: 15px;
  font-weight: 700;
  flex-shrink: 0;
}

.card__publisher-text {
  display: flex;
  flex-direction: column;
  gap: 1px;
  min-width: 0;
}

.card__publisher-name {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-size: 13px;
  font-weight: 700;
  white-space: nowrap;
}

.card__publisher-tag {
  display: inline-flex;
  align-items: center;
  height: 19px;
  padding: 0 6px;
  border-radius: 5px;
  background: #f8e4da;
  color: var(--accent-strong);
  font-size: 11px;
  font-weight: 700;
}

.card__publisher-time {
  font-size: 12px;
  color: var(--ink-muted);
  white-space: nowrap;
}

.card__actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.card__action {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 34px;
  padding: 0 13px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: #fffefb;
  font-size: 12.5px;
  font-weight: 600;
  color: var(--ink-soft);
  transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease;
}

.card__action:hover {
  border-color: #c9bea8;
  background: #fff;
  color: var(--ink);
}

.card__action--danger:hover {
  border-color: #e7b5ab;
  background: #fdf1ed;
  color: var(--danger);
}

.card__readonly {
  font-size: 12px;
  color: #b3ab9a;
  letter-spacing: 0.04em;
  flex-shrink: 0;
}

/* ---------- 骨架屏 ---------- */
.card--skeleton {
  display: flex;
  flex-direction: column;
  gap: 11px;
  pointer-events: none;
}

.card--skeleton:hover {
  transform: none;
  box-shadow: var(--shadow-sm);
}

.sk {
  display: block;
  border-radius: 8px;
  background: linear-gradient(90deg, #efe9dc 25%, #f8f4ea 37%, #efe9dc 63%);
  background-size: 400% 100%;
  animation: shimmer 1.4s ease infinite;
}

.sk--badge {
  width: 76px;
  height: 22px;
}

.sk--title {
  height: 20px;
  margin-top: 3px;
}

.sk--line {
  height: 12px;
}

.sk--foot {
  height: 34px;
  margin-top: 10px;
}

/* ---------- 空状态 ---------- */
.empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 70px 20px 60px;
  text-align: center;
}

.empty__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 82px;
  height: 82px;
  border-radius: 50%;
  border: 1px dashed #cfc5b1;
  background: #f9f5ec;
  color: #a79f8d;
}

.empty__title {
  margin-top: 18px;
  font-family: var(--font-serif);
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.04em;
}

.empty__desc {
  margin-top: 7px;
  font-size: 13.5px;
  color: var(--ink-muted);
}

.empty__actions {
  display: flex;
  gap: 10px;
  margin-top: 20px;
}

/* ---------- 列表动画 ---------- */
.list-enter-active,
.list-leave-active {
  transition: opacity 0.22s ease, transform 0.22s ease;
}

.list-enter-from {
  opacity: 0;
  transform: translateY(10px);
}

.list-leave-to {
  opacity: 0;
  transform: translateX(16px);
}

.list-leave-active {
  position: absolute;
  width: calc(100% - 68px);
}

/* ---------- 响应式 ---------- */
@media (max-width: 1180px) {
  .toolbar {
    flex-wrap: wrap;
  }

  .search {
    max-width: none;
    flex-basis: 100%;
  }

  .tabs {
    flex: 1;
    min-width: 0;
  }
}

@media (max-width: 760px) {
  .topbar {
    height: auto;
    min-height: 58px;
    padding: 10px 18px;
    flex-wrap: wrap;
  }

  .topbar__crumb {
    display: none;
  }

  .topbar__right {
    width: 100%;
    justify-content: space-between;
  }

  .board__inner {
    padding: 22px 18px 48px;
  }

  .board__head {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
  }

  .board__new {
    width: 100%;
  }

  .card {
    padding: 17px 16px 13px 22px;
  }

  .card__foot {
    flex-wrap: wrap;
  }

  .card__id {
    display: none;
  }

  .list-leave-active {
    width: calc(100% - 36px);
  }
}
</style>
