<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.8 },
});

/** 内联 SVG 图标（线性风格），避免额外依赖、离线可用 */
const ICONS = {
  inbox: [
    'M3.5 13l2.7-8.2A1.5 1.5 0 0 1 7.6 4h8.8a1.5 1.5 0 0 1 1.4.8L20.5 13v5.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2V13z',
    'M3.5 13h4.4l1.6 3h5l1.6-3h4.4',
  ],
  megaphone: [
    'M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z',
    'M15 8.5a4.5 4.5 0 0 1 0 7',
    'M18 5.5a8.5 8.5 0 0 1 0 13',
  ],
  flag: ['M5 21V4', 'M5 4.5c3.5-2.2 6 2 11 0l-1.5 7.5c-4 1.8-6-2.2-9.5 0z'],
  calendar: [
    'M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z',
    'M3 10.5h18',
    'M8 3v4',
    'M16 3v4',
    'M7.5 14.5h2',
    'M14.5 14.5h2',
  ],
  clipboardCheck: [
    'M9 4.5h6a1 1 0 0 1 1 1V7H8V5.5a1 1 0 0 1 1-1z',
    'M8 6.5H6a2 2 0 0 0-2 2V19a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8.5a2 2 0 0 0-2-2h-2',
    'M9 14l2 2 4-4.5',
  ],
  search: ['M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z', 'M20.5 20.5l-4.2-4.2'],
  plus: ['M12 5v14', 'M5 12h14'],
  close: ['M6 6l12 12', 'M18 6L6 18'],
  edit: ['M4 20l4.6-1L19 8.6a2.1 2.1 0 0 0-3-3L5.6 16 4 20z', 'M13.5 7.5l3 3'],
  trash: [
    'M4 7h16',
    'M9.5 7V5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1v2',
    'M6.5 7l.9 11.5a2 2 0 0 0 2 1.5h5.2a2 2 0 0 0 2-1.5L17.5 7',
    'M10 11v5.5',
    'M14 11v5.5',
  ],
  pin: [
    'M12 21.5s7-6.2 7-11.3A7 7 0 1 0 5 10.2c0 5.1 7 11.3 7 11.3z',
    'M14.8 10.2a2.8 2.8 0 1 1-5.6 0 2.8 2.8 0 0 1 5.6 0z',
  ],
  clock: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', 'M12 7.2V12l3.2 1.9'],
  users: [
    'M16 21v-2a4 4 0 0 0-4-4H7a4 4 0 0 0-4 4v2',
    'M13.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0z',
    'M21 21v-2a4 4 0 0 0-3-3.85',
    'M16 4.15a3.5 3.5 0 0 1 0 6.7',
  ],
  refresh: [
    'M20.5 12a8.5 8.5 0 0 1-14.9 5.6L3 15',
    'M3 20.5V15h5.5',
    'M3.5 12a8.5 8.5 0 0 1 14.9-5.6L21 9',
    'M21 3.5V9h-5.5',
  ],
  logout: [
    'M9.5 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3.5',
    'M15.5 16.5L20 12l-4.5-4.5',
    'M20 12H9.5',
  ],
  check: ['M5 12.5l4.5 4.5L19 7.5'],
  alert: ['M12 3.5l9.3 16.5H2.7L12 3.5z', 'M12 10v4.2', 'M12 17.4h.01'],
  arrowUpRight: ['M7 17L17 7', 'M8.5 7H17v8.5'],
  chevronRight: ['M9 6l6 6-6 6'],
  chevronDown: ['M6 9l6 6 6-6'],
  chevronUp: ['M6 15l6-6 6 6'],
  shield: [
    'M12 3l8 3v6c0 4.5-3.4 7.8-8 9-4.6-1.2-8-4.5-8-9V6l8-3z',
    'M8.8 12l2.2 2.2 4.2-4.4',
  ],
  info: ['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z', 'M12 11v5', 'M12 7.8h.01'],
  sparkle: [
    'M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6L4.5 10.5l5.6-1.9L12 3z',
    'M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z',
  ],
};

const paths = computed(() => ICONS[props.name] || []);
</script>

<template>
  <svg
    class="icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
  >
    <path v-for="(d, i) in paths" :key="i" :d="d" />
  </svg>
</template>

<style scoped>
.icon {
  display: block;
  flex-shrink: 0;
}
</style>
