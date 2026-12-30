import { ref, watch } from 'vue';
import { storage } from '@/lib/browser.js';
import { normalizeRules } from '@/lib/score.js';

const RULES_KEY = 'badminton-score:rules';

function load() {
  try { return normalizeRules(JSON.parse(storage.get(RULES_KEY)) ?? {}); } catch { return normalizeRules(); }
}

// Điểm set và điểm chạm người dùng chọn. Dùng chung cho trang đếm điểm và chip luật chơi ở header.
const rules = ref(load());
watch(rules, (r) => storage.set(RULES_KEY, JSON.stringify(r)));

export function useScoreRules() {
  return rules;
}
