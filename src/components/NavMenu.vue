<script setup>
import { nextTick, onBeforeUnmount, ref, useId, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute, useRouter } from 'vue-router';
import MenuIcon from './icons/MenuIcon.vue';

const { t } = useI18n();
const route = useRoute();
const router = useRouter();

// Danh sách trang chính là routes trong src/router.js, theo đúng thứ tự khai báo:
// route nào có meta.i18nKey là một mục menu, tên hiện ra là nav.<i18nKey> trong src/locales/*.js.
// Thêm trang: thêm route (kèm meta.i18nKey) và tên nav.<key>, menu tự có mục mới.
const pages = router.options.routes
  .filter((r) => r.meta?.i18nKey)
  .map((r) => ({ name: r.name, key: r.meta.i18nKey }));

const panelId = useId();
const open = ref(false);
const root = ref(null);
const toggle = ref(null);
const panel = ref(null);

const links = () => [...panel.value.querySelectorAll('a')];

function focusLink(index) {
  const all = links();
  all[(index + all.length) % all.length].focus();
}

// Mở menu thì focus vào trang đang xem, phím mũi tên và Tab đi tiếp từ đó.
async function openMenu() {
  open.value = true;
  await nextTick();
  const all = links();
  (all.find((a) => a.getAttribute('aria-current') === 'page') ?? all[0]).focus();
}

function close({ returnFocus = false } = {}) {
  if (!open.value) return;
  open.value = false;
  if (returnFocus) toggle.value.focus();
}

function onToggle() {
  if (open.value) close();
  else openMenu();
}

function onPanelKeydown(e) {
  const i = links().indexOf(document.activeElement);
  if (e.key === 'ArrowDown') focusLink(i + 1);
  else if (e.key === 'ArrowUp') focusLink(i - 1);
  else if (e.key === 'Home') focusLink(0);
  else if (e.key === 'End') focusLink(-1);
  else return;
  e.preventDefault();
}

// Tab ra khỏi menu thì đóng (relatedTarget rỗng khi chuyển cửa sổ: giữ nguyên).
function onFocusOut(e) {
  if (e.relatedTarget && !root.value.contains(e.relatedTarget)) close();
}

function onPointerDown(e) {
  if (!root.value.contains(e.target)) close();
}

watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('pointerdown', onPointerDown);
  else document.removeEventListener('pointerdown', onPointerDown);
});
onBeforeUnmount(() => document.removeEventListener('pointerdown', onPointerDown));

// Đổi trang bằng nút back/forward khi menu đang mở
watch(() => route.fullPath, () => close());
</script>

<template>
  <div ref="root" class="nav-menu" @keydown.esc="close({ returnFocus: true })" @focusout="onFocusOut">
    <button ref="toggle" type="button" class="toggle" :aria-expanded="open" :aria-controls="panelId"
      @click="onToggle" @keydown.down.prevent="openMenu">
      <MenuIcon :open="open" />
      <span class="label">{{ t('nav.menu') }}</span>
    </button>
    <Transition name="drop">
      <nav v-show="open" :id="panelId" ref="panel" class="panel" :aria-label="t('nav.label')"
        @keydown="onPanelKeydown">
        <ul>
          <li v-for="page in pages" :key="page.name">
            <RouterLink :to="{ name: page.name }" @click="close({ returnFocus: true })">
              {{ t(`nav.${page.key}`) }}
            </RouterLink>
          </li>
        </ul>
      </nav>
    </Transition>
  </div>
</template>

<style scoped>
.nav-menu {
  position: relative;
}

/* Cùng kiểu viên thuốc với ô chọn theme và nút ngôn ngữ bên cạnh */
.toggle {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 32px;
  padding: 0 13px 0 11px;
  border-radius: 99px;
  background: color-mix(in srgb, var(--white) 9%, transparent);
  border: 1px solid color-mix(in srgb, var(--white) 18%, transparent);
  color: color-mix(in srgb, var(--white) 70%, transparent);
  font: 700 12px/1 var(--body);
  letter-spacing: .04em;
  cursor: pointer;
  transition: color .15s, border-color .15s;
}

.toggle:hover,
.toggle[aria-expanded="true"] {
  color: var(--white);
  border-color: color-mix(in srgb, var(--white) 35%, transparent);
}

.toggle:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

/* Điện thoại: chỉ còn icon để hàng trên cùng không tràn, chữ "Menu" vẫn đọc được bằng trình đọc màn hình */
@media (max-width: 399px) {
  .toggle {
    justify-content: center;
    width: 32px;
    padding: 0;
  }

  .label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
}

.panel {
  position: absolute;
  top: calc(100% + 8px);
  left: 0;
  z-index: 20;
  width: max-content;
  min-width: 220px;
  max-width: calc(100vw - 32px);
  padding: 6px;
  border-radius: 16px;
  background: var(--board);
  border: 1px solid color-mix(in srgb, var(--white) 14%, transparent);
  box-shadow: 0 18px 40px -12px color-mix(in srgb, var(--shadow) 70%, transparent);
}

ul {
  display: grid;
  gap: 2px;
  padding: 0;
  list-style: none;
}

a {
  display: flex;
  align-items: center;
  gap: 12px;
  min-height: 44px;
  padding: 0 16px 0 12px;
  border-radius: 11px;
  color: color-mix(in srgb, var(--white) 75%, transparent);
  font: 600 14px/1.25 var(--body);
  text-decoration: none;
  transition: background .15s, color .15s;
}

/* Chấm đầu dòng: vòng rỗng, tô màu nhấn ở trang đang xem */
a::before {
  content: "";
  flex: none;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--white) 35%, transparent);
}

a:hover {
  color: var(--white);
  background: color-mix(in srgb, var(--white) 8%, transparent);
}

a:focus-visible {
  outline: 2px solid var(--accent);
  outline-offset: -2px;
}

/* Chữ giữ màu trắng cho đủ tương phản, màu nhấn nằm ở nền và chấm */
a[aria-current="page"] {
  color: var(--white);
  background: color-mix(in srgb, var(--accent) 16%, transparent);
}

a[aria-current="page"]::before {
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent);
}

.drop-enter-active,
.drop-leave-active {
  transition: opacity .15s, transform .15s;
}

.drop-enter-from,
.drop-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
</style>
