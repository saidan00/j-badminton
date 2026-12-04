<script setup>
const on = defineModel({ type: Boolean, required: true });
defineProps({ label: { type: String, required: true } });
</script>

<template>
  <label class="switch">
    <input v-model="on" type="checkbox" role="switch">
    <span>{{ label }}</span>
    <span class="track" aria-hidden="true"></span>
  </label>
</template>

<style scoped>
.switch {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  align-self: center;
  font: 600 13px/1 var(--body);
  color: var(--muted);
  cursor: pointer;
  user-select: none;
}

.switch input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.track {
  position: relative;
  flex: none;
  width: 40px;
  height: 24px;
  border-radius: 12px;
  background: var(--rule);
  transition: background .15s;
}

.track::after {
  content: "";
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: var(--white);
  box-shadow: 0 1px 3px color-mix(in srgb, var(--shadow) 25%, transparent);
  transition: transform .15s;
}

.switch:has(input:checked) {
  color: var(--ink);
}

.switch input:checked~.track {
  background: var(--paper-accent);
}

.switch input:checked~.track::after {
  transform: translateX(16px);
}

.switch input:focus-visible~.track {
  outline: 3px solid var(--accent-deep);
  outline-offset: 2px;
}
</style>
