<script setup>
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';
import { LOGO_URL } from '@/config.js';
import ShuttleIcon from './icons/ShuttleIcon.vue';
import LanguageSwitch from './LanguageSwitch.vue';
import NavMenu from './NavMenu.vue';
import ThemeSelect from './ThemeSelect.vue';

const { t } = useI18n();
const route = useRoute();

const page = computed(() => route.meta.i18nKey ?? 'split');
const chips = computed(() => route.meta.chips?.() ?? []);
</script>

<template>
  <div class="topbar">
    <NavMenu class="nav" />
    <ThemeSelect />
    <LanguageSwitch />
  </div>
  <header class="hero">
    <div class="logo">
      <ShuttleIcon />
    </div>
    <div>
      <p class="eyebrow">{{ t('club') }}</p>
      <h1>{{ t(`${page}.title`) }} <span>{{ t(`${page}.accent`) }}</span></h1>
      <div v-if="chips.length" class="chips">
        <span v-for="chip in chips" :key="chip" class="chip">{{ chip }}</span>
      </div>
    </div>
    <div class="logo-wrapper">
      <img class="club-logo" :alt="t('club')" :src="LOGO_URL">
    </div>
  </header>
</template>

<style scoped>
.topbar {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin: -14px 0 10px;
}

/* Menu trang nằm bên trái, theme và ngôn ngữ vẫn ở bên phải */
.nav {
  margin-right: auto;
}

.hero {
  display: flex;
  align-items: center;
  gap: 18px;
  color: var(--white);
  margin-bottom: 26px;
}

.logo {
  flex: none;
  width: 76px;
  height: 76px;
  border-radius: 50%;
  background: var(--accent);
  color: var(--ink);
  display: grid;
  place-items: center;
  box-shadow: 0 0 0 7px color-mix(in srgb, var(--accent) 16%, transparent), 0 14px 30px -8px color-mix(in srgb, var(--shadow) 45%, transparent);
}

.logo svg {
  width: 46px;
  height: 46px;
  transform: rotate(-32deg);
}

/* Viền vàng kim loại là nền gradient lộ ra ở phần padding quanh khung tròn nền tối 96px.
   Margin âm để viền nằm ngoài khung, không đẩy bố cục. */
.logo-wrapper {
  flex: none;
  width: 104px;
  height: 104px;
  margin: -4px -4px -4px auto;
  padding: 4px;
  border-radius: 50%;
  background: linear-gradient(var(--metal-angle), var(--gold-metal));
  box-shadow: 0 0 0 7px var(--logo-glow), 0 14px 30px -8px color-mix(in srgb, var(--shadow) 45%, transparent);
}

/* Ảnh vuông phủ kín khung tròn (ảnh đã chừa lề để cả logo nằm trong vòng tròn) */
.club-logo {
  display: block;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background: var(--logo-bg);
  object-fit: cover;
}

/* Tên CLB tô bằng gradient của theme (The Bad Squad: vàng kim loại, Lime Smash: một màu) */
.eyebrow {
  width: fit-content;
  font: 600 12px/1 var(--body);
  letter-spacing: .2em;
  text-transform: uppercase;
  background: linear-gradient(var(--metal-angle), var(--club-name-fill));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

h1 {
  font: italic 800 clamp(38px, 8vw, 66px)/.9 var(--display);
  text-transform: uppercase;
  letter-spacing: .005em;
  margin-top: 8px;
}

h1 span {
  color: var(--accent);
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 12px;
}

.chip {
  font: 600 12px/1 var(--body);
  padding: 6px 10px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--white) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--white) 18%, transparent);
  color: var(--on-dark);
  white-space: nowrap;
}

@media (max-width: 520px) {
  .hero {
    align-items: flex-start;
    gap: 14px;
  }

  .logo {
    width: 56px;
    height: 56px;
    margin-top: 4px;
  }

  .logo svg {
    width: 34px;
    height: 34px;
  }

  .eyebrow {
    font-size: 11px;
    letter-spacing: .1em;
    white-space: nowrap;
  }

  /* Khung 64px, viền 3px; khung vẫn cách mép trên 4px như logo cầu */
  .logo-wrapper {
    width: 70px;
    height: 70px;
    margin: 1px -3px -3px auto;
    padding: 3px;
    box-shadow: 0 0 0 5px var(--logo-glow), 0 10px 24px -8px color-mix(in srgb, var(--shadow) 45%, transparent);
  }
}

/* Máy rất hẹp: bỏ logo cầu để logo CLB không bị đẩy tràn ra ngoài */
@media (max-width: 359px) {
  .logo {
    display: none;
  }
}
</style>
