import { t } from '@/i18n.js';

// Luật đếm điểm 1 ván: tới điểm set (target) và hơn 2 điểm thì thắng, ai tới điểm chạm (cap) trước thì thắng luôn.
// Mặc định 21 chạm 30. Điểm chạm bằng điểm set nghĩa là không cần hơn 2 điểm.
export const DEFAULT_RULES = { target: 21, cap: 30 };
export const LEAD = 2;
export const MIN_TARGET = 5;
export const MAX_POINTS = 99; // Ô điểm chỉ vừa 2 chữ số.
export const SWAP = 'swap';

const clampPoints = (n, min, fallback) => (Number.isInteger(n) ? Math.min(MAX_POINTS, Math.max(min, n)) : fallback);

// Đưa số người dùng nhập (hoặc đọc từ trình duyệt) về luật hợp lệ: điểm chạm không bao giờ thấp hơn điểm set.
export function normalizeRules({ target, cap } = {}) {
  const points = clampPoints(target, MIN_TARGET, DEFAULT_RULES.target);
  return { target: points, cap: clampPoints(cap, points, Math.max(points, DEFAULT_RULES.cap)) };
}

export const scoreRules = ({ target, cap }) => [
  t('score.rules.target', { n: target }),
  ...(cap > target ? [t('score.rules.lead', { n: LEAD })] : []),
  t('score.rules.cap', { n: cap }),
];

// Phải dẫn điểm mới thắng: hạ điểm chạm giữa ván có thể làm cả hai đội cùng vượt mốc.
export const isWon = (own, other, { target, cap }) => own > other
  && (own >= cap || (own >= target && own - other >= LEAD));

// Cả ván là một dãy thao tác: 0/1 là đội 0/1 được 1 điểm, SWAP là đổi sân.
// Điểm, vị trí và đội giao cầu đều tính lại từ dãy này, nên hoàn tác chỉ là bỏ thao tác cuối.
// Ván nào cũng bắt đầu với đội 0 bên trái.
export function replay(log, rules) {
  const scores = [0, 0];
  let swapped = false;
  let server = null;
  for (const step of log) {
    if (step === SWAP) {
      swapped = !swapped;
    } else {
      scores[step] += 1;
      server = step; // Đội thắng pha cầu giao quả tiếp theo.
    }
  }
  const winner = isWon(scores[0], scores[1], rules) ? 0 : isWon(scores[1], scores[0], rules) ? 1 : null;
  return { scores, swapped, server, winner };
}

export const isStep = (step) => step === 0 || step === 1 || step === SWAP;
