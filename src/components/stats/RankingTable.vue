<script setup>
import { computed, inject, reactive } from 'vue';
import { useI18n } from 'vue-i18n';
import CopyImageButton from '@/components/CopyImageButton.vue';
import ChevronIcon from '@/components/icons/ChevronIcon.vue';
import FemaleIcon from '@/components/icons/FemaleIcon.vue';
import { LOGO_URL } from '@/config.js';
import { pct, today } from '@/lib/format.js';
import { fmtDate, rankRows, rate, scoringParams } from '@/lib/stats.js';
import { renderRanking } from '@/lib/statsCard.js';
import PlayerDetail from './PlayerDetail.vue';

const props = defineProps({
  stats: { type: Array, required: true },
  // Các giải đang lọc, để ghi "2 giải · 27/10/2026 – 15/11/2026" lên ảnh.
  tournaments: { type: Array, default: () => [] },
  loading: Boolean,
});

const { t } = useI18n();
const nameOf = inject('nameOf');
const players = inject('players');
const expanded = reactive(new Set());

const rows = computed(() => rankRows(props.stats, nameOf));

const subtitle = computed(() => {
  const dates = props.tournaments.map((x) => x.date).sort();
  if (!dates.length) return '';
  const range = dates.length > 1 ? `${fmtDate(dates[0])} – ${fmtDate(dates.at(-1))}` : fmtDate(dates[0]);
  return `${t('stats.copy.events', dates.length)} · ${range}`;
});
const renderImage = () => renderRanking({
  rows: rows.value,
  nameOf,
  isFemale: (id) => players.get(id)?.gender === 'F',
  subtitle: subtitle.value,
}, { logoSrc: LOGO_URL });

function toggle(id) {
  if (expanded.has(id)) expanded.delete(id);
  else expanded.add(id);
}
</script>

<template>
  <section class="card section">
    <div class="sec-title">
      <h2><em>01</em>{{ t('stats.ranking.title') }}</h2>
      <p>{{ t('stats.ranking.hint') }}</p>
      <CopyImageButton v-if="rows.length" :render="renderImage" :label="t('stats.copy.ranking')"
        :filename="t('stats.copy.rankingFile', { date: today() })" />
    </div>
    <table class="lb">
      <thead>
        <tr>
          <th scope="col">#</th>
          <th scope="col" class="who">{{ t('stats.ranking.player') }}</th>
          <th scope="col" :title="t('stats.ranking.pointsHint')">{{ t('stats.ranking.points') }}</th>
          <th scope="col" :title="t('stats.ranking.winsHint')">{{ t('stats.ranking.wins') }}</th>
          <th scope="col">{{ t('stats.ranking.rate') }}</th>
        </tr>
      </thead>
      <tbody>
        <tr v-if="!rows.length">
          <td colspan="5" class="empty">{{ t(loading ? 'stats.ranking.loading' : 'stats.ranking.empty') }}</td>
        </tr>
        <template v-for="{ s, rank } in rows" :key="s.id">
          <tr class="row" :class="{ 'is-top': rank === 1 }">
            <td class="rank"><b>{{ rank }}</b></td>
            <td class="who">
              <button type="button" :aria-expanded="expanded.has(s.id)" :aria-controls="`pd-${s.id}`"
                @click="toggle(s.id)">
                <span>{{ nameOf(s.id) }}<FemaleIcon v-if="players.get(s.id)?.gender === 'F'" /></span>
                <ChevronIcon />
              </button>
            </td>
            <td class="pts">{{ s.points }}</td>
            <td class="sub">{{ s.won }}/{{ s.played }}</td>
            <td class="sub">{{ pct(rate(s)) }}</td>
          </tr>
          <tr v-show="expanded.has(s.id)" :id="`pd-${s.id}`" class="detail">
            <td colspan="5">
              <PlayerDetail v-if="expanded.has(s.id)" :stat="s" />
            </td>
          </tr>
        </template>
      </tbody>
    </table>
    <p v-if="rows.length" class="lb-note">{{ t('stats.ranking.note', scoringParams()) }}</p>
  </section>
</template>

<style scoped>
.section {
  padding: 22px 20px 18px;
}

.sec-title {
  flex-wrap: wrap;
}

.sec-title p {
  margin-left: auto;
}

.sec-title .copy-img {
  align-self: center;
}

.lb {
  width: 100%;
  border-collapse: collapse;
  font-variant-numeric: tabular-nums;
}

.lb th {
  padding: 0 5px 10px;
  border-bottom: 2px solid var(--ink);
  font: 600 11px/1 var(--body);
  letter-spacing: .1em;
  text-transform: uppercase;
  color: var(--muted);
  text-align: right;
  white-space: nowrap;
}

.lb td {
  padding: 10px 5px;
  border-bottom: 1px solid var(--rule);
  text-align: right;
  font: 700 19px/1 var(--display);
  white-space: nowrap;
}

.lb th:first-child,
.lb td.rank {
  width: 34px;
  padding-left: 0;
  text-align: center;
}

.lb th:last-child,
.lb td:last-child {
  padding-right: 0;
}

.lb th.who,
.lb td.who {
  width: 100%;
  text-align: left;
}

.lb td.who {
  white-space: normal;
}

.rank b {
  display: inline-grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  font: 800 17px/1 var(--display);
}

.row.is-top .rank b {
  background: var(--accent);
  color: var(--on-accent);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent-deep) 25%, transparent);
}

.who button {
  display: flex;
  align-items: center;
  gap: 6px;
  width: 100%;
  padding: 4px 0;
  border: 0;
  background: none;
  font: 600 15px/1.2 var(--body);
  text-align: left;
  cursor: pointer;
}

.who button:focus-visible {
  outline: 2px solid var(--accent-deep);
  outline-offset: 2px;
  border-radius: 6px;
}

.who .chev {
  color: var(--muted);
}

.who button[aria-expanded="true"] .chev {
  transform: rotate(180deg);
}

/* Điểm là cột xếp hạng; thắng/trận và tỉ lệ là cột phụ, chữ nhỏ và nhạt hơn */
.lb td.pts {
  font-size: 22px;
}

.lb td.sub {
  font-size: 16px;
  color: var(--muted);
}

.lb tr.detail td {
  padding: 0 0 12px;
  text-align: left;
  font: inherit;
  white-space: normal;
}

.lb-note {
  margin-top: 12px;
  font: 500 12px/1.4 var(--body);
  color: var(--muted);
}

@media (max-width: 420px) {
  .section {
    padding: 20px 14px 16px;
  }

  /* Màn hẹp: nút copy đứng cạnh tiêu đề, dòng ghi chú xuống hàng riêng */
  .sec-title .copy-img {
    margin-left: auto;
  }

  .sec-title p {
    order: 1;
    flex-basis: 100%;
    margin: -4px 0 0;
    text-align: left;
  }

  .lb td {
    font-size: 17px;
  }

  .lb td.pts {
    font-size: 19px;
  }

  .lb td.sub {
    font-size: 14px;
  }

  .who button {
    font-size: 14px;
  }
}
</style>
