<script setup>
// Ô chọn ngày dùng lịch có sẵn của trình duyệt, giá trị dạng YYYY-MM-DD.
// Chữ hiển thị tự vẽ dạng dd/mm/yyyy, vì ô date gốc tự định dạng theo ngôn ngữ của máy
// (iPhone ra "7 thg 12, 2026", máy tiếng Anh ra "12/07/2026"…). Ô date gốc trong suốt
// phủ kín khung nên bấm/chạm vào đâu cũng mở lịch, và vẫn gõ được bằng bàn phím.
import { computed } from 'vue';
import CalendarIcon from '@/components/icons/CalendarIcon.vue';

const model = defineModel({ type: String, required: true });
defineProps({ id: { type: String, default: undefined } });

const shown = computed(() => {
  const [y, m, d] = model.value.split('-');
  return d ? `${d}/${m}/${y}` : 'dd/mm/yyyy';
});

// Máy tính: bấm vào ô chỉ focus, phải gọi showPicker() mới mở lịch (Chrome, Edge, Firefox, Safari 16+).
function openPicker(e) {
  try { e.target.showPicker?.(); } catch { }
}
</script>

<template>
  <span class="date" :class="{ 'is-empty': !model }">
    <span class="shown" aria-hidden="true">{{ shown }}</span>
    <CalendarIcon class="icon" />
    <input :id="id" v-model="model" type="date" @click="openPicker">
  </span>
</template>

<style scoped>
.date {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 14px;
  background: var(--white);
  border: 1.5px solid var(--rule);
  border-radius: 14px;
  transition: border-color .15s, box-shadow .15s;
}

.date:focus-within {
  border-color: var(--accent-deep);
  box-shadow: 0 0 0 4px color-mix(in srgb, var(--accent-deep) 22%, transparent);
}

.shown {
  flex: 1;
  min-width: 0;
  font: 700 21px/1 var(--display);
  font-variant-numeric: tabular-nums;
  letter-spacing: .01em;
  color: var(--ink);
  white-space: nowrap;
}

.is-empty .shown {
  color: var(--muted);
}

.icon {
  color: var(--ink);
  opacity: .55;
}

/* Ô date gốc: trong suốt, phủ kín khung để nhận bấm/chạm và bàn phím.
   Cỡ chữ 16px để iPhone không tự phóng to trang khi focus. */
input {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  opacity: 0;
  font-size: 16px;
  cursor: pointer;
  -webkit-appearance: none;
  appearance: none;
}

input::-webkit-calendar-picker-indicator {
  position: absolute;
  inset: 0;
  width: auto;
  height: auto;
  cursor: pointer;
}
</style>
