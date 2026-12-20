<script setup>
defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: '确认' },
  danger: { type: Boolean, default: false },
  busy: { type: Boolean, default: false },
  error: { type: String, default: '' },
});
const emit = defineEmits(['confirm', 'cancel']);
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="open" class="modal" role="presentation" @mousedown.self="!busy && emit('cancel')">
        <div class="modal__panel" role="alertdialog" aria-modal="true" :aria-label="title">
          <span class="modal__mark" :class="{ 'is-danger': danger }" aria-hidden="true">!</span>
          <h3 class="modal__title">{{ title }}</h3>
          <p class="modal__message">{{ message }}</p>
          <p v-if="error" class="modal__error">{{ error }}</p>
          <div class="modal__actions">
            <button type="button" class="btn btn--ghost" :disabled="busy" @click="emit('cancel')">先不删了</button>
            <button
              type="button"
              class="btn"
              :class="danger ? 'btn--danger' : 'btn--primary'"
              :disabled="busy"
              @click="emit('confirm')"
            >
              <span v-if="busy" class="spinner spinner--sm" aria-hidden="true"></span>
              {{ busy ? '处理中…' : confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal {
  position: fixed;
  inset: 0;
  z-index: 150;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(12, 28, 23, 0.55);
  backdrop-filter: blur(3px);
}

.modal__panel {
  width: min(420px, 100%);
  padding: 28px 28px 24px;
  border-radius: 22px;
  background: var(--card);
  box-shadow: var(--shadow-lg);
  text-align: left;
}

.modal__mark {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  margin-bottom: 16px;
  border-radius: 50%;
  background: var(--accent);
  color: #fff8ee;
  font-family: Georgia, serif;
  font-size: 22px;
  font-weight: 700;
}

.modal__mark.is-danger {
  background: var(--danger);
}

.modal__title {
  font-size: 19px;
  font-weight: 700;
  letter-spacing: 0.01em;
}

.modal__message {
  margin-top: 8px;
  font-size: 14px;
  line-height: 1.75;
  color: var(--ink-soft);
}

.modal__error {
  margin-top: 10px;
  padding: 8px 12px;
  border-radius: 10px;
  background: #fdf0ed;
  font-size: 13px;
  color: var(--danger);
}

.modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 24px;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active .modal__panel,
.modal-leave-active .modal__panel {
  transition: transform 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .modal__panel,
.modal-leave-to .modal__panel {
  transform: translateY(10px) scale(0.97);
}
</style>
