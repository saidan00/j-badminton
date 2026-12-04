import { ref, watch } from 'vue';
import { storage } from '@/lib/browser.js';

// Id theme, theo thứ tự hiện trong dropdown; theme đầu tiên là mặc định.
// Thêm theme: khai báo khối :root[data-theme="…"] trong styles/themes.css, thêm id vào đây
// và tên hiển thị ở theme.options trong locales. index.html đọc cùng THEME_KEY để đặt theme trước khi vẽ trang.
export const THEMES = ['club', 'court'];
export const THEME_KEY = 'badminton-split:theme';

const saved = storage.get(THEME_KEY);
const theme = ref(THEMES.includes(saved) ? saved : THEMES[0]);

const apply = (name) => { document.documentElement.dataset.theme = name; };
apply(theme.value);
watch(theme, (name) => {
  apply(name);
  storage.set(THEME_KEY, name);
});

// Dùng chung cho dropdown ở header; ảnh copy đọc màu từ CSS nên tự đổi theo theme.
export function useTheme() {
  return theme;
}
