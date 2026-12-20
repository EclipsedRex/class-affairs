<script setup>
import { ref, onMounted, onBeforeUnmount } from 'vue';

const props = defineProps({
  toasts: { type: Array, required: true },
});
const emit = defineEmits(['dismiss']);

const ICONS = { success: 'check', error: 'alert', info: 'info' };

function dismissLater(id, ms) {
  return setTimeout(() => emit('dismiss', id), ms);
}

const timers = new Map();

function watchToast(toast) {
  if (!timers.has(toast.id)) timers.set(toast.id, dismissLater(toast.id, 3600));
}

onMounted(() => props.toasts.forEach(watchToast));
onBeforeUnmount(() => timers.forEach((t) => clearTimeout(t)));
</script>

<template>
  <Teleport to="body">
    <div class="toasts" aria-live="polite" aria-atomic="false">
      <TransitionGroup name="toast">
        <div
          v-for="toast in toasts"
          :key="toast.id"
          class="toast"
          :class="`toast--${toast.type}`"
          role="status"
          @mouseenter="clearTimeout(timers.get(toast.id))"
          @mouseleave="timers.set(toast.id, dismissLater(toast.id, 1600))"
        >
          <span class="toast__icon">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path v-if="toast.type === 'success'" d="M5 12.5l4.5 4.5L19 7.5" />
              <template v-else-if="toast.type === 'error'">
                <path d="M12 3.5l9.3 16.5H2.7L12 3.5z" /><path d="M12 10v4.2" /><path d="M12 17.4h.01" />
              </template>
              <template v-else>
                <path d="M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z" /><path d="M12 11v5" /><path d="M12 7.8h.01" />
              </template>
            </svg>
          </span>
          <span class="toast__text">{{ toast.message }}</span>
          <button type="button" class="toast__close" aria-label="关闭提示" @click="emit('dismiss', toast.id)">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true">
              <path d="M6 6l12 12" /><path d="M18 6L6 18" />
            </svg>
          </button>
        </div>
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toasts {
  position: fixed;
  right: 24px;
  top: 20px;
  z-index: 200;
  display: flex;
  flex-direction: column;
  gap: 10px;
  pointer-events: none;
}

.toast {
  pointer-events: auto;
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 240px;
  max-width: 380px;
  padding: 12px 12px 12px 14px;
  border-radius: 14px;
  background: #16231e;
  color: #f6f0e4;
  font-size: 14px;
  font-weight: 500;
  line-height: 1.5;
  box-shadow: 0 18px 40px -12px rgba(10, 25, 21, 0.55), inset 0 0 0 1px rgba(251, 243, 228, 0.08);
}

.toast__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 24px;
  height: 24px;
  border-radius: 50%;
  flex-shrink: 0;
}

.toast--success .toast__icon {
  background: rgba(74, 196, 146, 0.18);
  color: #6fd6ab;
}

.toast--error .toast__icon {
  background: rgba(240, 110, 90, 0.2);
  color: #ff9d8c;
}

.toast--info .toast__icon {
  background: rgba(217, 164, 65, 0.2);
  color: #f0c26f;
}

.toast__text {
  flex: 1;
}

.toast__close {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  color: rgba(246, 240, 228, 0.5);
  flex-shrink: 0;
  transition: background 0.15s ease, color 0.15s ease;
}

.toast__close:hover {
  background: rgba(251, 243, 228, 0.1);
  color: #fff;
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(-10px) scale(0.97);
}
</style>
