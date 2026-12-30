<script setup>
import { computed, reactive, ref, useTemplateRef, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import ShuttleIcon from '@/components/icons/ShuttleIcon.vue';
import NumberStepper from '@/components/split/NumberStepper.vue';
import { useScoreRules } from '@/composables/useScoreRules.js';
import { storage } from '@/lib/browser.js';
import { isStep, isWon, LEAD, MAX_POINTS, MIN_TARGET, normalizeRules, replay, SWAP } from '@/lib/score.js';

const STORAGE_KEY = 'badminton-score:v1';
const MAX_NAME = 24;
const SIDES = ['A', 'B'];

const { t } = useI18n();

function loadSaved() {
  try { return JSON.parse(storage.get(STORAGE_KEY)) || {}; } catch { return {}; }
}

// Lưu cả ván trên trình duyệt để lỡ tải lại trang ở sân cũng không mất điểm.
const saved = loadSaved();
const log = ref(Array.isArray(saved.log) ? saved.log.filter(isStep) : []);
const names = ref(SIDES.map((_, i) => (typeof saved.names?.[i] === 'string' ? saved.names[i].slice(0, MAX_NAME) : '')));

watch([log, names], () => {
  storage.set(STORAGE_KEY, JSON.stringify({ log: log.value, names: names.value }));
}, { deep: true });

const rules = useScoreRules();
const game = computed(() => replay(log.value, rules.value));
// Thứ tự trên màn hình, trái sang phải.
const order = computed(() => (game.value.swapped ? [1, 0] : [0, 1]));

const defaultName = (i) => t('score.defaultName', { side: SIDES[i] });
const nameOf = (i) => names.value[i].trim() || defaultName(i);
const scoreLine = (i) => `${game.value.scores[i]}–${game.value.scores[1 - i]}`;
const onGamePoint = (i) => game.value.winner === null && isWon(game.value.scores[i] + 1, game.value.scores[1 - i], rules.value);

const status = computed(() => {
  const { winner, server } = game.value;
  if (winner !== null) return t('score.won', { name: nameOf(winner), score: scoreLine(winner) });
  const points = [0, 1].filter(onGamePoint);
  if (points.length === 2) return t('score.decider');
  if (points.length === 1) return t('score.gamePoint', { name: nameOf(points[0]) });
  if (server !== null) return t('score.serving', { name: nameOf(server) });
  return t('score.hint');
});

function addPoint(i) {
  if (game.value.winner === null) log.value.push(i);
}

function swapSides() {
  log.value.push(SWAP);
}

function undo() {
  log.value.pop();
}

// Ván mới: về 0–0, hai đội về lại vị trí ban đầu (đội A bên trái) và tên mặc định "Đội A", "Đội B".
function reset() {
  log.value = [];
  names.value = SIDES.map(() => '');
}

const dialog = useTemplateRef('confirm-dialog');

function askReset() {
  dialog.value.returnValue = '';
  dialog.value.showModal();
}

function onDialogClose() {
  if (dialog.value.returnValue === 'reset') reset();
}

// Chạm ra ngoài hộp thoại thì đóng, như bấm Huỷ.
function onDialogClick(e) {
  if (e.target === e.currentTarget) e.currentTarget.close();
}

// Cài đặt điểm sửa trên bản nháp, bấm Lưu mới áp dụng. Đổi giữa ván thì ván đang đánh tính lại theo luật mới.
const settingsDialog = useTemplateRef('settings-dialog');
const draft = reactive({ ...rules.value });
const draftRules = computed(() => normalizeRules(draft));
const draftNote = computed(() => {
  const { target, cap } = draftRules.value;
  return t(`score.settings.${cap > target ? 'note' : 'noteNoLead'}`, { n: target - 1, lead: LEAD, cap });
});
let chosenCap = draft.cap;

function openSettings() {
  Object.assign(draft, rules.value);
  chosenCap = draft.cap;
  settingsDialog.value.showModal();
}

// Điểm set vượt điểm chạm thì điểm chạm tăng theo; giảm lại thì điểm chạm về số đã chọn.
function setTarget(n) {
  draft.target = n;
  draft.cap = Math.max(chosenCap, n);
}

function setCap(n) {
  draft.cap = n;
  chosenCap = n;
}

function saveSettings() {
  rules.value = draftRules.value;
}
</script>

<template>
  <section class="card scorecard" :aria-label="t('score.label')">
    <div class="board">
      <p class="status" aria-live="polite">{{ status }}</p>
      <button type="button" class="settings-btn" :aria-label="t('score.settings.title')"
        :title="t('score.settings.title')" @click="openSettings">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M4 7h9M19 7h1M4 17h1M11 17h9" />
          <circle cx="16" cy="7" r="3" />
          <circle cx="8" cy="17" r="3" />
        </svg>
      </button>
      <TransitionGroup tag="div" name="side" class="court">
        <div v-for="i in order" :key="i" class="team" :class="[`team--${SIDES[i]}`, {
          'is-winner': game.winner === i,
          'is-loser': game.winner === 1 - i,
        }]">
          <label class="team-name">
            <span class="sr-only">{{ t('score.rename', { side: SIDES[i] }) }}</span>
            <input v-model="names[i]" :placeholder="defaultName(i)" :maxlength="MAX_NAME" enterkeyhint="done"
              autocomplete="off" spellcheck="false" @keydown.enter="$event.target.blur()">
          </label>
          <button type="button" class="tap" :disabled="game.winner !== null"
            :aria-label="t('score.addPoint', { name: nameOf(i), score: game.scores[i] })" @click="addPoint(i)">
            <!-- key đổi theo điểm để chạy lại hiệu ứng nảy số; tiền tố tránh trùng key tự sinh của v-if bên dưới -->
            <span :key="`pts-${game.scores[i]}`" class="pts">{{ game.scores[i] }}</span>
            <span v-if="game.winner === i" class="badge">{{ t('score.winner') }}</span>
            <span v-else-if="game.server === i" class="serve" :title="t('score.serve')">
              <ShuttleIcon />
            </span>
          </button>
        </div>
      </TransitionGroup>
    </div>

    <div class="controls">
      <button type="button" class="ctrl" :disabled="!log.length" @click="undo">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />
        </svg>
        {{ t('score.undo') }}
      </button>
      <button type="button" class="ctrl ctrl--main" @click="swapSides">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
        </svg>
        {{ t('score.swap') }}
      </button>
      <button type="button" class="ctrl ctrl--danger" :disabled="!log.length && !names.some(Boolean)" @click="askReset">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M3 12a9 9 0 1 0 2.6-6.4L3 8M3 3v5h5" />
        </svg>
        {{ t('score.reset') }}
      </button>
    </div>
  </section>

  <dialog ref="confirm-dialog" class="card dialog" aria-labelledby="reset-title" @close="onDialogClose"
    @click="onDialogClick">
    <form method="dialog">
      <h2 id="reset-title">{{ t('score.confirm.title') }}</h2>
      <p>{{ t('score.confirm.body', { a: game.scores[0], b: game.scores[1] }) }}</p>
      <div class="dialog-actions">
        <button value="cancel" class="ctrl" autofocus>{{ t('score.cancel') }}</button>
        <button value="reset" class="ctrl ctrl--danger-solid">{{ t('score.reset') }}</button>
      </div>
    </form>
  </dialog>

  <dialog ref="settings-dialog" class="card dialog" aria-labelledby="settings-title" @click="onDialogClick">
    <!-- novalidate: số ngoài khoảng được normalizeRules chỉnh lại, không cần trình duyệt chặn -->
    <form method="dialog" novalidate @submit="saveSettings">
      <h2 id="settings-title">{{ t('score.settings.title') }}</h2>
      <div class="settings-fields">
        <div class="field">
          <label for="rule-target">{{ t('score.settings.target') }}</label>
          <NumberStepper id="rule-target" :model-value="draft.target" :min="MIN_TARGET" :max="MAX_POINTS"
            :dec-label="t('score.settings.dec', { label: t('score.settings.target') })"
            :inc-label="t('score.settings.inc', { label: t('score.settings.target') })"
            @update:model-value="setTarget" />
        </div>
        <div class="field">
          <label for="rule-cap">{{ t('score.settings.cap') }}</label>
          <NumberStepper id="rule-cap" :model-value="draft.cap" :min="draftRules.target" :max="MAX_POINTS"
            :dec-label="t('score.settings.dec', { label: t('score.settings.cap') })"
            :inc-label="t('score.settings.inc', { label: t('score.settings.cap') })" @update:model-value="setCap" />
        </div>
      </div>
      <p>{{ draftNote }}</p>
      <div class="dialog-actions">
        <!-- type="button" để phím Enter trong ô số bấm Lưu chứ không phải Huỷ -->
        <button type="button" class="ctrl" @click="settingsDialog.close()">{{ t('score.cancel') }}</button>
        <button class="ctrl ctrl--main" autofocus>{{ t('score.settings.save') }}</button>
      </div>
    </form>
  </dialog>
</template>

<style scoped>
.board {
  padding: 14px 14px 18px;
}

.status {
  min-height: 2.6em;
  padding: 0 34px 12px;
  display: grid;
  place-items: center;
  text-align: center;
  border-bottom: 1px solid color-mix(in srgb, var(--white) 9%, transparent);
  font: 700 12px/1.3 var(--body);
  letter-spacing: .14em;
  text-transform: uppercase;
  color: color-mix(in srgb, var(--white) 70%, transparent);
}

/* Nằm ở góc bảng điểm, không chiếm thêm chiều cao */
.settings-btn {
  position: absolute;
  z-index: 1;
  top: 2px;
  right: 6px;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  padding: 0;
  border: 0;
  border-radius: 12px;
  background: transparent;
  color: color-mix(in srgb, var(--white) 70%, transparent);
  cursor: pointer;
  touch-action: manipulation;
}

.settings-btn svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2;
  stroke-linecap: round;
}

@media (hover: hover) {
  .settings-btn:hover {
    color: var(--white);
  }
}

.settings-btn:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: -3px;
}

/* Hai nửa sân, lưới đứt nét ở giữa giống .net của bảng tỉ số */
.court {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  padding-top: 14px;
}

.court::before {
  content: "";
  position: absolute;
  top: 14px;
  bottom: 0;
  left: 50%;
  width: 2px;
  margin-left: -1px;
  background: repeating-linear-gradient(to bottom, color-mix(in srgb, var(--white) 40%, transparent) 0 4px, transparent 4px 9px);
}

.team--A {
  --c: var(--team-a);
}

.team--B {
  --c: var(--team-b);
}

/* Đổi sân: hai đội trượt sang chỗ của nhau */
.side-move {
  transition: transform .4s cubic-bezier(.5, 0, .2, 1);
}

.team-name input {
  width: 100%;
  min-width: 0;
  padding: 2px 4px 4px;
  border: 0;
  border-bottom: 1.5px solid transparent;
  border-radius: 0;
  background: transparent;
  color: var(--white);
  text-align: center;
  text-transform: uppercase;
  letter-spacing: inherit;
  text-overflow: ellipsis;
  outline: none;
  transition: border-color .15s;
}

.team-name input::placeholder {
  color: var(--white);
  opacity: 1;
}

.team-name input:hover,
.team-name input:focus {
  border-bottom-color: color-mix(in srgb, var(--white) 35%, transparent);
}

/* Ô chạm cộng điểm: cao vừa đủ để cả bảng điểm lẫn hàng nút nằm gọn dưới header trên điện thoại dọc,
   số co theo kích thước ô */
.tap {
  position: relative;
  display: grid;
  place-items: center;
  width: 100%;
  height: clamp(180px, calc(100svh - 475px), 440px);
  margin-top: 12px;
  padding: 0;
  border: 1.5px solid color-mix(in srgb, var(--c) 45%, transparent);
  border-radius: 18px;
  background: color-mix(in srgb, var(--c) 10%, transparent);
  color: var(--white);
  cursor: pointer;
  container-type: size;
  touch-action: manipulation;
  user-select: none;
  -webkit-user-select: none;
  transition: background .12s, transform .12s, opacity .2s, border-color .2s, box-shadow .2s;
  /* Giữ ô trên một lớp riêng suốt: Chrome Android không phải tách/gộp lớp mỗi lần bấm,
     tránh vẽ sót nền dưới số đang nảy */
  will-change: transform;
}

/* Chỉ thiết bị có chuột mới sáng ô khi rê; trên điện thoại :hover dính lại sau khi chạm */
@media (hover: hover) {
  .tap:hover:not(:disabled) {
    background: color-mix(in srgb, var(--c) 16%, transparent);
  }
}

.tap:active:not(:disabled) {
  background: color-mix(in srgb, var(--c) 26%, transparent);
  transform: scale(.985);
}

.tap:focus-visible {
  outline: 3px solid var(--accent);
  outline-offset: 3px;
}

.tap:disabled {
  cursor: default;
}

.pts {
  font-family: var(--display);
  font-weight: 700;
  font-size: min(68cqh, 74cqw);
  line-height: 1;
  font-variant-numeric: tabular-nums;
  text-shadow: 0 0 30px color-mix(in srgb, var(--c) 55%, transparent);
  animation: bump .22s ease-out;
}

@keyframes bump {
  from {
    transform: scale(1.12);
  }
}

/* Đội vừa thắng pha cầu giao quả tiếp theo */
.serve {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 30px;
  height: 30px;
  color: var(--c);
  --feather: color-mix(in srgb, var(--white) 18%, transparent);
}

.serve svg {
  width: 100%;
  height: 100%;
  transform: rotate(-32deg);
}

.badge {
  position: absolute;
  top: 10px;
  left: 50%;
  transform: translateX(-50%);
  padding: 5px 10px;
  border-radius: 99px;
  background: var(--accent-2);
  color: var(--ink);
  font: 700 11px/1 var(--body);
  letter-spacing: .14em;
  text-transform: uppercase;
  white-space: nowrap;
}

.is-winner .tap {
  border-color: var(--accent-2);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-2) 30%, transparent);
}

.is-loser .tap {
  opacity: .5;
}

/* ---------- Nút điều khiển ---------- */
.controls {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 10px;
  padding: 14px;
}

.ctrl {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-width: 0;
  height: 64px;
  padding: 0 6px;
  border: 1.5px solid var(--rule);
  border-radius: 14px;
  background: var(--white);
  color: var(--ink);
  font: 800 17px/1 var(--display);
  letter-spacing: .05em;
  text-transform: uppercase;
  cursor: pointer;
  touch-action: manipulation;
  transition: background .12s, border-color .12s, opacity .15s, transform .12s;
}

.ctrl svg {
  width: 22px;
  height: 22px;
  fill: none;
  stroke: currentColor;
  stroke-width: 2.2;
  stroke-linecap: round;
  stroke-linejoin: round;
}

.ctrl:hover:not(:disabled) {
  background: var(--paper-2);
}

.ctrl:active:not(:disabled) {
  transform: translateY(2px);
}

.ctrl:focus-visible {
  outline: 3px solid var(--accent-deep);
  outline-offset: 2px;
}

.ctrl:disabled {
  opacity: .4;
  cursor: default;
}

.ctrl--main {
  border-color: var(--accent);
  background: var(--accent);
  color: var(--on-accent);
  box-shadow: 0 4px 0 var(--accent-deep);
}

.ctrl--main:hover:not(:disabled) {
  background: var(--accent);
  filter: brightness(1.04);
}

.ctrl--main:active:not(:disabled) {
  box-shadow: 0 1px 0 var(--accent-deep);
}

.ctrl--danger {
  color: var(--danger);
}

/* ---------- Hộp thoại: xác nhận reset, cài đặt điểm ---------- */
.dialog {
  width: min(360px, calc(100% - 32px));
  margin: auto;
  padding: 0;
  border: 0;
  color: var(--ink);
}

/* Lề nằm ở form: chạm vào lề không bị tính là chạm ra ngoài */
.dialog form {
  padding: 22px 20px 20px;
}

.dialog::backdrop {
  background: color-mix(in srgb, var(--shadow) 60%, transparent);
}

.dialog h2 {
  font: 800 26px/1 var(--display);
  text-transform: uppercase;
  letter-spacing: .03em;
}

.dialog p {
  margin-top: 10px;
  font: 500 15px/1.45 var(--body);
  color: var(--muted);
}

.dialog-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
  margin-top: 20px;
}

.dialog-actions .ctrl {
  height: 52px;
  font-size: 19px;
}

.ctrl--danger-solid {
  border-color: var(--danger);
  background: var(--danger);
  color: var(--white);
}

.ctrl--danger-solid:hover:not(:disabled) {
  background: var(--danger);
  filter: brightness(1.1);
}

.settings-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin: 18px 0 14px;
}

.field label {
  display: block;
  margin-bottom: 7px;
  font: 600 13px/1.2 var(--body);
}

@media (min-width: 600px) {
  .board {
    padding: 16px 20px 22px;
  }

  .settings-btn {
    top: 4px;
    right: 12px;
  }

  .court {
    gap: 40px;
  }

  .ctrl {
    flex-direction: row;
    gap: 10px;
    height: 60px;
    font-size: 21px;
  }
}

/* Điện thoại xoay ngang: cuộn xuống một chút là cả bảng điểm và hàng nút vừa khít màn hình */
@media (orientation: landscape) and (max-height: 520px) {
  .status {
    min-height: 0;
    padding-bottom: 8px;
  }

  .settings-btn {
    top: 0;
    height: 38px;
  }

  .court {
    padding-top: 10px;
  }

  .court::before {
    top: 10px;
  }

  .tap {
    height: max(120px, calc(100svh - 205px));
    margin-top: 8px;
  }

  .controls {
    padding: 10px 14px;
  }

  .ctrl {
    height: 48px;
    font-size: 19px;
  }
}
</style>
