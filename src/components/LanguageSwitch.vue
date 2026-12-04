<script setup>
import { useI18n } from 'vue-i18n';
import { LOCALES, setLocale } from '@/i18n.js';

const { locale, t } = useI18n();
</script>

<template>
  <div class="lang" role="group" :aria-label="t('lang.label')">
    <button v-for="code in LOCALES" :key="code" type="button" :lang="code" :aria-pressed="locale === code"
      @click="setLocale(code)">{{ code.toUpperCase() }}</button>
  </div>
</template>

<style scoped>
.lang {
  display: inline-flex;
  padding: 3px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--white) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--white) 18%, transparent);
}

button {
  min-width: 36px;
  height: 24px;
  padding: 0 8px;
  border: 0;
  border-radius: 99px;
  background: transparent;
  color: color-mix(in srgb, var(--white) 70%, transparent);
  font: 700 12px/1 var(--body);
  letter-spacing: .08em;
  cursor: pointer;
  transition: background .15s, color .15s;
}

button:hover {
  color: var(--white);
}

button[aria-pressed="true"] {
  background: var(--accent);
  color: var(--on-accent);
}

button:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}
</style>
