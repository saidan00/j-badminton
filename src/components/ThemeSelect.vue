<script setup>
import { useI18n } from 'vue-i18n';
import { THEMES, useTheme } from '@/composables/useTheme.js';
import ChevronIcon from './icons/ChevronIcon.vue';

const { t } = useI18n();
const theme = useTheme();
</script>

<!-- Dropdown gốc của trình duyệt: dễ dùng trên điện thoại và đủ chỗ khi có thêm theme. -->
<template>
  <label class="theme">
    <span class="swatch" aria-hidden="true"></span>
    <select v-model="theme" :aria-label="t('theme.label')">
      <option v-for="id in THEMES" :key="id" :value="id">{{ t(`theme.options.${id}`) }}</option>
    </select>
    <ChevronIcon />
  </label>
</template>

<style scoped>
.theme {
  position: relative;
  display: inline-flex;
  align-items: center;
  height: 32px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--white) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--white) 18%, transparent);
  color: color-mix(in srgb, var(--white) 70%, transparent);
  transition: color .15s, border-color .15s;
}

.theme:hover {
  color: var(--white);
  border-color: color-mix(in srgb, var(--white) 35%, transparent);
}

.theme:focus-within {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Chấm màu nhấn của theme đang chọn */
.swatch {
  position: absolute;
  left: 9px;
  width: 12px;
  height: 12px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--white) 20%, transparent);
  pointer-events: none;
}

select {
  appearance: none;
  height: 100%;
  padding: 0 30px 0 28px;
  border: 0;
  border-radius: 99px;
  background: transparent;
  color: inherit;
  font: 700 12px/1 var(--body);
  letter-spacing: .04em;
  cursor: pointer;
}

select:focus {
  outline: none;
}

/* Danh sách xổ xuống dùng nền sáng của hệ điều hành */
option {
  color: var(--ink);
  background: var(--paper);
}

.chev {
  position: absolute;
  right: 9px;
  width: 14px;
  height: 14px;
  pointer-events: none;
}
</style>
