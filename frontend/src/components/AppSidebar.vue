<script setup>
import { computed } from 'vue';
import Icon from './Icon.vue';
import { TYPE_LIST } from '../constants.js';

const props = defineProps({
  items: { type: Array, default: () => [] },
  type: { type: String, required: true },
  status: { type: String, required: true },
  health: { type: String, default: 'checking' }, // checking | ok | down
});
const emit = defineEmits(['change-type', 'change-status', 'create', 'check-health']);

const total = computed(() => props.items.length);
const openCount = computed(() => props.items.filter((a) => a.status === 'open').length);
const closedCount = computed(() => props.items.filter((a) => a.status === 'closed').length);
const typeCounts = computed(() => {
  const counts = Object.fromEntries(TYPE_LIST.map((t) => [t.value, 0]));
  for (const affair of props.items) {
    if (affair.type in counts) counts[affair.type] += 1;
  }
  return counts;
});

const healthText = computed(
  () => ({ checking: '正在检查服务…', ok: '服务与数据库正常', down: '服务连接异常' })[props.health] || '',
);
</script>

<template>
  <aside class="side">
    <div class="side__brand">
      <span class="side__seal" aria-hidden="true">班</span>
      <div>
        <p class="side__title">班务簿</p>
        <p class="side__sub">CLASS LEDGER</p>
      </div>
    </div>

    <button type="button" class="side__new" @click="emit('create')">
      <Icon name="plus" :size="17" :stroke-width="2.2" />
      发布新事务
    </button>

    <nav class="side__group" aria-label="事务分类">
      <p class="side__label">事务分类</p>
      <ul class="side__list">
        <li>
          <button
            type="button"
            class="side__item"
            :class="{ 'is-active': type === 'all' }"
            @click="emit('change-type', 'all')"
          >
            <span class="side__icon" style="color: #d9a441"><Icon name="inbox" :size="18" /></span>
            <span class="side__name">全部事务</span>
            <span class="side__count">{{ total }}</span>
          </button>
        </li>
        <li v-for="t in TYPE_LIST" :key="t.value">
          <button
            type="button"
            class="side__item"
            :class="{ 'is-active': type === t.value }"
            @click="emit('change-type', t.value)"
          >
            <span class="side__icon" :style="{ color: t.value === 'activity' ? '#e8815c' : t.value === 'notice' ? '#6fc19f' : t.value === 'leave' ? '#e5b95a' : '#7da8d3' }">
              <Icon :name="t.icon" :size="18" />
            </span>
            <span class="side__name">{{ t.label }}</span>
            <span class="side__count">{{ typeCounts[t.value] }}</span>
          </button>
        </li>
      </ul>
    </nav>

    <div class="side__group">
      <p class="side__label">事务状态</p>
      <div class="side__seg" role="group" aria-label="事务状态">
        <button type="button" :class="{ 'is-active': status === 'all' }" @click="emit('change-status', 'all')">
          全部 <span class="seg-count">{{ total }}</span>
        </button>
        <button type="button" :class="{ 'is-active': status === 'open' }" @click="emit('change-status', 'open')">
          进行中 <span class="seg-count">{{ openCount }}</span>
        </button>
        <button type="button" :class="{ 'is-active': status === 'closed' }" @click="emit('change-status', 'closed')">
          已截止 <span class="seg-count">{{ closedCount }}</span>
        </button>
      </div>
    </div>

    <div class="side__foot">
      <div class="side__note">
        <span class="side__note-mark">※</span>
        <p>班级里的大小事，记在这里就不容易忘。<br />发布后仅发布者本人与管理员可编辑。</p>
      </div>

      <button type="button" class="side__health" :class="`is-${health}`" title="点击重新检查" @click="emit('check-health')">
        <span class="dot" :class="health === 'ok' ? 'dot--open' : health === 'down' ? 'dot--bad' : 'dot--checking'"></span>
        <span>{{ healthText }}</span>
        <code>/api/health</code>
      </button>

      <p class="side__meta">实验二 · 班级事务管理系统 · v1.0</p>
    </div>
  </aside>
</template>

<style scoped>
.side {
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  padding: 26px 18px 20px;
  color: #e9e3d4;
  background: radial-gradient(120% 70% at 0% 0%, #1d5345 0%, transparent 55%),
    linear-gradient(175deg, #143d32 0%, #0e2d25 100%);
}

.side__brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 8px 4px;
}

.side__seal {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 42px;
  height: 42px;
  border-radius: 11px;
  background: var(--accent);
  color: #fbf3e4;
  font-family: var(--font-serif);
  font-size: 23px;
  font-weight: 700;
  flex-shrink: 0;
  box-shadow: inset 0 0 0 1.5px rgba(251, 243, 228, 0.35), 0 6px 14px -6px rgba(0, 0, 0, 0.5);
}

.side__title {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: 0.14em;
  line-height: 1.2;
  color: #fbf3e4;
}

.side__sub {
  margin-top: 3px;
  font-family: Georgia, serif;
  font-size: 9.5px;
  letter-spacing: 0.3em;
  color: rgba(251, 243, 228, 0.48);
}

.side__new {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  width: calc(100% - 8px);
  height: 44px;
  margin: 22px 4px 4px;
  border-radius: 13px;
  background: var(--accent);
  color: #fff8ee;
  font-size: 14.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  box-shadow: 0 10px 22px -10px rgba(196, 83, 45, 0.8), inset 0 1px 0 rgba(255, 255, 255, 0.2);
  transition: background 0.16s ease, transform 0.16s ease;
}

.side__new:hover {
  background: #d25c34;
  transform: translateY(-1px);
}

.side__group {
  margin-top: 26px;
}

.side__label {
  padding: 0 12px;
  margin-bottom: 9px;
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: rgba(251, 243, 228, 0.42);
}

.side__list {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.side__item {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 12px;
  text-align: left;
  color: rgba(233, 227, 212, 0.8);
  font-size: 14.5px;
  font-weight: 500;
  transition: background 0.16s ease, color 0.16s ease;
}

.side__item:hover {
  background: rgba(251, 243, 228, 0.07);
  color: #fbf3e4;
}

.side__item.is-active {
  background: rgba(251, 243, 228, 0.13);
  color: #fffdf7;
  font-weight: 600;
}

.side__icon {
  display: inline-flex;
  opacity: 0.95;
}

.side__name {
  flex: 1;
}

.side__count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 24px;
  height: 22px;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(251, 243, 228, 0.08);
  font-family: Georgia, serif;
  font-size: 12.5px;
  color: rgba(251, 243, 228, 0.75);
}

.side__item.is-active .side__count {
  background: rgba(217, 164, 65, 0.28);
  color: #f6d9a0;
}

.side__seg {
  display: flex;
  gap: 2px;
  padding: 4px;
  margin: 0 4px;
  border-radius: 12px;
  background: rgba(0, 0, 0, 0.2);
}

.side__seg button {
  flex: 1;
  padding: 7px 2px;
  border-radius: 9px;
  font-size: 12.5px;
  font-weight: 500;
  color: rgba(233, 227, 212, 0.62);
  white-space: nowrap;
  transition: background 0.16s ease, color 0.16s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.side__seg button:hover {
  color: #fbf3e4;
}

.side__seg button.is-active {
  background: rgba(251, 243, 228, 0.16);
  color: #fbf3e4;
  font-weight: 600;
  box-shadow: inset 0 0 0 1px rgba(251, 243, 228, 0.08);
}

.seg-count {
  font-family: Georgia, serif;
  font-size: 11px;
  opacity: 0.7;
}

.side__foot {
  margin-top: auto;
  padding-top: 22px;
}

.side__note {
  display: flex;
  gap: 10px;
  padding: 13px 14px;
  border-radius: 14px;
  background: rgba(0, 0, 0, 0.16);
  border: 1px dashed rgba(251, 243, 228, 0.16);
  font-size: 12.5px;
  line-height: 1.75;
  color: rgba(251, 243, 228, 0.62);
}

.side__note-mark {
  color: var(--gold);
  font-size: 13px;
  line-height: 1.7;
}

.side__health {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
  margin-top: 12px;
  padding: 9px 12px;
  border-radius: 11px;
  background: rgba(0, 0, 0, 0.16);
  font-size: 12px;
  color: rgba(251, 243, 228, 0.7);
  text-align: left;
  transition: background 0.16s ease;
}

.side__health:hover {
  background: rgba(0, 0, 0, 0.26);
}

.side__health span:nth-child(2) {
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.side__health code {
  font-family: 'Cascadia Mono', Consolas, monospace;
  font-size: 10.5px;
  color: rgba(251, 243, 228, 0.4);
  white-space: nowrap;
}

.dot--bad {
  background: #ef7c66;
  box-shadow: 0 0 0 3px rgba(239, 124, 102, 0.18);
}

.dot--checking {
  background: #d9a441;
  animation: pulse 1.1s ease infinite;
}

.side__meta {
  margin-top: 14px;
  padding: 0 4px;
  font-size: 11px;
  letter-spacing: 0.06em;
  color: rgba(251, 243, 228, 0.34);
}
</style>
