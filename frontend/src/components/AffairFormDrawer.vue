<script setup>
import { reactive, ref, computed, watch, onMounted, onBeforeUnmount } from 'vue';
import Icon from './Icon.vue';
import { TYPE_LIST } from '../constants.js';
import { fromLocalInput } from '../utils/format.js';

const props = defineProps({
  mode: { type: String, default: 'create' }, // 'create' | 'edit'
  affair: { type: Object, default: null },
  currentUserName: { type: String, default: '' },
  submitting: { type: Boolean, default: false },
  serverErrors: { type: Object, default: () => ({}) },
});
const emit = defineEmits(['submit', 'cancel', 'clear-errors']);

const form = reactive({
  title: '',
  description: '',
  type: '',
  location: '',
  startsAt: '',
  deadline: '',
  capacity: '',
  status: 'open',
});

const localErrors = reactive({});
const titleInput = ref(null);
const dialog = ref(null);

const isEdit = computed(() => props.mode === 'edit');
const titleCount = computed(() => Array.from(form.title.trim()).length);
const descriptionCount = computed(() => Array.from(form.description.trim()).length);

/** 把父组件传入的事务数据填充到表单（datetime-local 需要本地时间格式） */
function fillForm(affair) {
  form.title = affair?.title || '';
  form.description = affair?.description || '';
  form.type = affair?.type || '';
  form.location = affair?.location || '';
  form.startsAt = toLocal(affair?.startsAt);
  form.deadline = toLocal(affair?.deadline);
  form.capacity = affair?.capacity ?? '';
  form.status = affair?.status || 'open';
  clearErrors();
}

function toLocal(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function clearErrors() {
  for (const key of Object.keys(localErrors)) delete localErrors[key];
}

/** 前端即时校验（仅用于提升体验；后端会再次完整校验） */
function validate() {
  clearErrors();
  if (!form.title.trim()) localErrors.title = '请填写事务标题';
  else if (titleCount.value > 100) localErrors.title = '标题不能超过 100 个字符';

  if (!form.type) localErrors.type = '请选择事务类型';

  if (form.description.trim().length > 1000) localErrors.description = '详细说明不能超过 1000 个字符';
  if (form.location.trim().length > 100) localErrors.location = '地点不能超过 100 个字符';

  if (form.startsAt && form.deadline && new Date(form.deadline) < new Date(form.startsAt)) {
    localErrors.deadline = '截止时间不能早于开始时间';
  }

  if (form.capacity !== '' && form.capacity !== null) {
    const num = Number(form.capacity);
    if (!Number.isInteger(num) || num < 1 || num > 500) localErrors.capacity = '名额必须是 1–500 的整数';
  }

  return Object.keys(localErrors).length === 0;
}

function submit() {
  if (props.submitting) return;
  if (!validate()) return;

  emit('submit', {
    title: form.title.trim(),
    description: form.description.trim(),
    type: form.type,
    location: form.location.trim(),
    startsAt: fromLocalInput(form.startsAt),
    deadline: fromLocalInput(form.deadline),
    capacity: form.capacity === '' || form.capacity === null ? null : Number(form.capacity),
    status: form.status,
  });
}

/** 字段错误：优先显示后端返回的错误，便于观察联调时前后端校验差异 */
function errorOf(field) {
  return localErrors[field] || props.serverErrors?.[field] || '';
}

watch(
  () => props.affair,
  (affair) => fillForm(affair),
  { immediate: true },
);

// 用户一修改表单就清除对应的旧错误，避免「已经填好了还红着」
watch(
  () => ({ ...form }),
  () => {
    for (const key of Object.keys(localErrors)) delete localErrors[key];
    if (props.serverErrors && Object.keys(props.serverErrors).length > 0) {
      emit('clear-errors');
    }
  },
);

watch(
  () => props.serverErrors,
  () => {
    // 后端返回校验错误时，滚到第一个错误字段附近
    requestAnimationFrame(() => {
      dialog.value?.querySelector('.has-error')?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
  },
);

function onKeydown(event) {
  if (event.key === 'Escape') {
    event.stopPropagation();
    if (!props.submitting) emit('cancel');
  }
  // Ctrl / Cmd + Enter 快速提交
  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
    event.preventDefault();
    submit();
  }
}

// 打开时聚焦标题并锁定页面滚动
onMounted(() => {
  document.addEventListener('keydown', onKeydown);
  document.body.classList.add('drawer-open');
  requestAnimationFrame(() => titleInput.value?.focus());
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', onKeydown);
  document.body.classList.remove('drawer-open');
});

const typeOptions = TYPE_LIST;
</script>

<template>
  <Teleport to="body">
    <div class="drawer-mask" @mousedown.self="!submitting && emit('cancel')">
      <section
        ref="dialog"
        class="drawer"
        role="dialog"
        aria-modal="true"
        :aria-label="isEdit ? '编辑事务' : '发布新事务'"
      >
        <header class="drawer__head">
          <div>
            <p class="drawer__kicker">{{ isEdit ? 'EDIT AFFAIR' : 'NEW AFFAIR' }}</p>
            <h2 class="drawer__title">{{ isEdit ? '编辑这条事务' : '写一条新事务' }}</h2>
            <p class="drawer__sub">
              {{ isEdit ? `#${affair?.id} · 发布于 ${affair?.publisher?.displayName || '—'}` : `将以「${currentUserName}」的身份发布` }}
            </p>
          </div>
          <button type="button" class="icon-btn drawer__close" aria-label="关闭" :disabled="submitting" @click="emit('cancel')">
            <Icon name="close" :size="20" />
          </button>
        </header>

        <form class="drawer__body" novalidate @submit.prevent="submit">
          <p v-if="errorOf('_form')" class="drawer__banner" role="alert">
            <Icon name="alert" :size="15" />
            <span>{{ errorOf('_form') }}</span>
          </p>

          <!-- 事务类型：四选一 -->
          <fieldset class="field type-field">
            <legend class="field__label">
              <span class="label-main">事务类型 <span class="req" aria-hidden="true">*</span></span>
              <small>必选</small>
            </legend>
            <div class="type-grid" role="radiogroup" aria-label="事务类型">
              <label
                v-for="t in typeOptions"
                :key="t.value"
                class="type-option"
                :class="{ 'is-checked': form.type === t.value }"
                :style="{ '--type-color': t.color, '--type-soft': t.soft }"
              >
                <input v-model="form.type" type="radio" name="affair-type" :value="t.value" class="sr-only" />
                <span class="type-option__icon"><Icon :name="t.icon" :size="18" /></span>
                <span class="type-option__label">{{ t.label }}</span>
              </label>
            </div>
            <p v-if="errorOf('type')" class="field__error" role="alert">
              <Icon name="alert" :size="13" />{{ errorOf('type') }}
            </p>
          </fieldset>

          <!-- 标题 -->
          <div class="field" :class="{ 'has-error': errorOf('title') }">
            <label class="field__label" for="affair-title">
              <span class="label-main">标题 <span class="req" aria-hidden="true">*</span></span>
              <small>{{ titleCount }}/100</small>
            </label>
            <input
              id="affair-title"
              ref="titleInput"
              v-model="form.title"
              type="text"
              maxlength="100"
              placeholder="一句话说清楚：这是一件什么事？"
              autocomplete="off"
              :aria-invalid="Boolean(errorOf('title'))"
            />
            <p v-if="errorOf('title')" class="field__error" role="alert">
              <Icon name="alert" :size="13" />{{ errorOf('title') }}
            </p>
          </div>

          <!-- 说明 -->
          <div class="field" :class="{ 'has-error': errorOf('description') }">
            <label class="field__label" for="affair-desc">
              <span class="label-main">详细说明</span>
              <small>{{ descriptionCount }}/1000</small>
            </label>
            <textarea
              id="affair-desc"
              v-model="form.description"
              rows="4"
              maxlength="1000"
              placeholder="时间、地点、注意事项……写清楚，少来回问。"
            ></textarea>
            <p v-if="errorOf('description')" class="field__error" role="alert">
              <Icon name="alert" :size="13" />{{ errorOf('description') }}
            </p>
          </div>

          <!-- 地点 + 状态 -->
          <div class="grid-2">
            <div class="field" :class="{ 'has-error': errorOf('location') }">
              <label class="field__label" for="affair-location"><span class="label-main">地点</span><small>选填</small></label>
              <input
                id="affair-location"
                v-model="form.location"
                type="text"
                maxlength="100"
                placeholder="如：A305 教室"
                autocomplete="off"
              />
              <p v-if="errorOf('location')" class="field__error" role="alert">
                <Icon name="alert" :size="13" />{{ errorOf('location') }}
              </p>
            </div>
            <div class="field">
              <label class="field__label" for="affair-status"><span class="label-main">状态</span></label>
              <select id="affair-status" v-model="form.status">
                <option value="open">进行中</option>
                <option value="closed">已截止</option>
              </select>
            </div>
          </div>

          <!-- 时间 -->
          <div class="grid-2">
            <div class="field" :class="{ 'has-error': errorOf('startsAt') }">
              <label class="field__label" for="affair-start"><span class="label-main">开始 / 活动时间</span><small>选填</small></label>
              <input id="affair-start" v-model="form.startsAt" type="datetime-local" />
              <p v-if="errorOf('startsAt')" class="field__error" role="alert">
                <Icon name="alert" :size="13" />{{ errorOf('startsAt') }}
              </p>
            </div>
            <div class="field" :class="{ 'has-error': errorOf('deadline') }">
              <label class="field__label" for="affair-deadline"><span class="label-main">报名截止时间</span><small>选填</small></label>
              <input id="affair-deadline" v-model="form.deadline" type="datetime-local" />
              <p v-if="errorOf('deadline')" class="field__error" role="alert">
                <Icon name="alert" :size="13" />{{ errorOf('deadline') }}
              </p>
            </div>
          </div>

          <!-- 名额 -->
          <div class="field capacity-field" :class="{ 'has-error': errorOf('capacity') }">
            <label class="field__label" for="affair-capacity"><span class="label-main">名额上限</span><small>选填，不填表示不限</small></label>
            <div class="capacity-input">
              <input
                id="affair-capacity"
                v-model="form.capacity"
                type="number"
                min="1"
                max="500"
                step="1"
                inputmode="numeric"
                placeholder="如：30"
              />
              <span class="capacity-unit">人</span>
            </div>
            <p v-if="errorOf('capacity')" class="field__error" role="alert">
              <Icon name="alert" :size="13" />{{ errorOf('capacity') }}
            </p>
          </div>

          <p class="drawer__tip">
            <Icon name="shield" :size="14" />
            所有字段都会在后端重新校验，前端校验只是为了让填写更顺手。
          </p>
        </form>

        <footer class="drawer__foot">
          <button type="button" class="btn btn--ghost" :disabled="submitting" @click="emit('cancel')">取消</button>
          <button type="button" class="btn btn--primary" :disabled="submitting" @click="submit">
            <span v-if="submitting" class="spinner spinner--sm" aria-hidden="true"></span>
            {{ submitting ? '正在保存…' : isEdit ? '保存修改' : '发布事务' }}
          </button>
          <span class="drawer__kbd" aria-hidden="true">Ctrl + Enter</span>
        </footer>
      </section>
    </div>
  </Teleport>
</template>

<style scoped>
.drawer-mask {
  position: fixed;
  inset: 0;
  z-index: 100;
  display: flex;
  justify-content: flex-end;
  background: rgba(12, 28, 23, 0.48);
  backdrop-filter: blur(2px);
  animation: mask-in 0.22s ease both;
}

.drawer {
  display: flex;
  flex-direction: column;
  width: min(600px, 100%);
  height: 100%;
  background: var(--card);
  box-shadow: -30px 0 80px rgba(10, 25, 21, 0.35);
  animation: drawer-in 0.28s cubic-bezier(0.22, 0.8, 0.28, 1) both;
}

@keyframes mask-in {
  from {
    opacity: 0;
  }
}

@keyframes drawer-in {
  from {
    transform: translateX(40px);
    opacity: 0.6;
  }
}

.drawer__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 28px 30px 22px;
  border-bottom: 1px solid var(--line-soft);
  background: linear-gradient(180deg, #fbf8f0 0%, var(--card) 100%);
}

.drawer__kicker {
  font-family: Georgia, serif;
  font-size: 10.5px;
  letter-spacing: 0.3em;
  color: var(--accent);
}

.drawer__title {
  margin-top: 6px;
  font-family: var(--font-serif);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.drawer__sub {
  margin-top: 5px;
  font-size: 13px;
  color: var(--ink-muted);
}

.drawer__close {
  margin-top: 2px;
}

.drawer__body {
  flex: 1;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 19px;
  padding: 24px 30px 30px;
}

.drawer__banner {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 11px 13px;
  border-radius: 12px;
  background: #fdf0ed;
  border: 1px solid #f3cdc4;
  font-size: 13.5px;
  line-height: 1.6;
  color: var(--danger);
}

.drawer__banner .icon {
  margin-top: 2px;
}

body.drawer-open {
  overflow: hidden;
}

.type-field {
  border: none;
  margin: 0;
  padding: 0;
}

.type-field legend {
  padding: 0;
  width: 100%;
  margin-bottom: 9px;
}

.type-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 9px;
}

.type-option {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 13px 6px 11px;
  border-radius: 14px;
  border: 1.5px solid var(--line);
  background: #fffefb;
  cursor: pointer;
  transition: border-color 0.16s ease, background 0.16s ease, transform 0.16s ease, box-shadow 0.16s ease;
  user-select: none;
}

.type-option:hover {
  border-color: var(--type-color);
}

.type-option:focus-within {
  outline: 2px solid var(--type-color);
  outline-offset: 2px;
}

.type-option__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--type-soft);
  color: var(--type-color);
  transition: background 0.16s ease, color 0.16s ease;
}

.type-option__label {
  font-size: 13px;
  font-weight: 600;
  color: var(--ink-soft);
}

.type-option.is-checked {
  border-color: var(--type-color);
  background: var(--type-soft);
  box-shadow: 0 8px 18px -14px var(--type-color);
}

.type-option.is-checked .type-option__icon {
  background: var(--type-color);
  color: #fffaf0;
}

.type-option.is-checked .type-option__label {
  color: var(--type-color);
}

.grid-2 {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.field select {
  width: 100%;
  height: 46px;
  padding: 0 36px 0 14px;
  border: 1px solid var(--line);
  border-radius: 12px;
  background: #fffefb
    url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237f8b83' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")
    no-repeat right 13px center;
  appearance: none;
  font-size: 14.5px;
  color: var(--ink);
  cursor: pointer;
  outline: none;
}

.field select:focus {
  border-color: var(--forest-soft);
  box-shadow: 0 0 0 3px rgba(31, 93, 76, 0.12);
}

.field input[type='datetime-local'] {
  height: 46px;
  padding: 0 12px;
  font-size: 13.5px;
}

.capacity-field {
  max-width: 260px;
}

.capacity-input {
  position: relative;
}

.capacity-input input {
  padding-right: 40px;
  appearance: textfield;
  -moz-appearance: textfield;
}

.capacity-input input::-webkit-outer-spin-button,
.capacity-input input::-webkit-inner-spin-button {
  appearance: none;
  margin: 0;
}

.capacity-unit {
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 13px;
  color: var(--ink-muted);
  pointer-events: none;
}

.drawer__tip {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  padding: 10px 12px;
  border-radius: 10px;
  background: #f5efe2;
  font-size: 12.5px;
  line-height: 1.6;
  color: var(--ink-soft);
}

.drawer__tip .icon {
  margin-top: 2px;
  color: var(--forest-soft);
}

.drawer__foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 10px;
  padding: 16px 30px 18px;
  border-top: 1px solid var(--line-soft);
  background: #fbf8f0;
}

.drawer__kbd {
  margin-left: 4px;
  padding: 3px 8px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: #fffdf8;
  font-family: 'Cascadia Mono', Consolas, monospace;
  font-size: 11px;
  color: var(--ink-muted);
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  margin: -1px;
  padding: 0;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
  border: 0;
}

@media (max-width: 560px) {
  .drawer__head,
  .drawer__body,
  .drawer__foot {
    padding-left: 20px;
    padding-right: 20px;
  }

  .grid-2 {
    grid-template-columns: 1fr;
  }

  .type-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .drawer__kbd {
    display: none;
  }
}
</style>
