<script setup>
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

const { t } = useI18n();
const route = useRoute();
</script>

<template>
  <footer class="foot">
    <p v-if="route.meta.note">{{ t('footer.note') }}</p>
    <i18n-t keypath="footer.credit" tag="p" class="credit" scope="global">
      <template #owner>
        <a href="https://github.com/saidan00" target="_blank" rel="noopener noreferrer">saidan00</a>
      </template>
    </i18n-t>
  </footer>
</template>

<style scoped>
.foot {
  display: grid;
  gap: 6px;
  margin-top: 28px;
  text-align: center;
  font: 500 12px/1.5 var(--body);
  color: color-mix(in srgb, var(--white) 55%, transparent);
}

a {
  color: color-mix(in srgb, var(--white) 80%, transparent);
  font-weight: 600;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--white) 30%, transparent);
  text-underline-offset: 3px;
  transition: color .15s, text-decoration-color .15s;
}

a:hover {
  color: var(--accent);
  text-decoration-color: currentColor;
}

a:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
  border-radius: 2px;
}
</style>
