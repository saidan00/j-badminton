import { t } from '@/i18n.js';

// Luật đếm điểm 1 ván: chạm 21, phải hơn 2 điểm, 29–29 thì ai chạm 30 trước thắng.
export const TARGET = 21;
export const LEAD = 2;
export const CAP = 30;
export const SWAP = 'swap';

export const scoreRules = () => [
  t('score.rules.target', { n: TARGET }),
  t('score.rules.lead', { n: LEAD }),
  t('score.rules.cap', { n: CAP }),
];

export const isWon = (own, other) => own >= CAP || (own >= TARGET && own - other >= LEAD);

// Cả ván là một dãy thao tác: 0/1 là đội 0/1 được 1 điểm, SWAP là đổi sân.
// Điểm, vị trí và đội giao cầu đều tính lại từ dãy này, nên hoàn tác chỉ là bỏ thao tác cuối.
// Ván nào cũng bắt đầu với đội 0 bên trái.
export function replay(log) {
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
  const winner = isWon(scores[0], scores[1]) ? 0 : isWon(scores[1], scores[0]) ? 1 : null;
  return { scores, swapped, server, winner };
}

export const isStep = (step) => step === 0 || step === 1 || step === SWAP;
