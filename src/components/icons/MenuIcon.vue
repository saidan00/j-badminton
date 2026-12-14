<script setup>
defineProps({ open: { type: Boolean, default: false } });
</script>

<!-- Ba gạch khi đóng, dấu X khi mở -->
<template>
  <svg class="menu-icon" viewBox="0 0 24 24" aria-hidden="true">
    <path v-if="open" d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" />
    <path v-else d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" stroke-width="2.5"
      stroke-linecap="round" />
  </svg>
</template>

<style scoped>
.menu-icon {
  flex: none;
  width: 16px;
  height: 16px;
}
</style>
