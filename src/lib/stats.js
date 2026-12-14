import { DATA_URL } from '@/config.js';
import { t } from '@/i18n.js';

// Điểm xếp hạng: mỗi giải = điểm thứ hạng + 1 điểm mỗi trận thắng. Điểm thứ hạng nhân đôi ở giải quý và
// chỉ tính 70% ở giải đồng đội (cả đội cùng hưởng một thứ hạng); "tham gia" là ai không có thứ hạng
// (vòng bảng, đội thua của giải 2 đội…). Mỗi năm chỉ cộng bestOf giải điểm cao nhất của mỗi người.
export const SCORING = {
  place: { 1: 10, 2: 7, 3: 5, 4: 4 },
  play: 2,
  win: 1,
  tier: { monthly: 1, quarterly: 2 },
  team: 0.7,
  bestOf: 8,
};
const TEAM_FORMATS = ['teams', 'league'];
// Tham số cho dòng giải thích cách tính điểm.
export const scoringParams = () => ({
  p1: SCORING.place[1], p2: SCORING.place[2], p3: SCORING.place[3], p4: SCORING.place[4],
  play: SCORING.play, win: SCORING.win, q: SCORING.tier.quarterly, team: Math.round(SCORING.team * 100), best: SCORING.bestOf,
});
const TYPES = ['monthly', 'quarterly'];
// format "teams": 2 đội đấu nhiều trận đôi (mặc định). "groups": các cặp đấu vòng bảng rồi đấu loại trực tiếp.
// "league": nhiều đội (khai báo ở teams) đấu vòng tròn theo lượt, rồi chung kết và tranh hạng 3;
// mỗi lần 2 đội gặp nhau là một lượt đấu gồm nhiều trận đôi.
const FORMATS = ['teams', 'groups', 'league'];
export const KNOCKOUT_STAGES = ['quarter', 'semi', 'final'];
const LEAGUE_STAGES = ['round', 'final', 'third'];
const SIDES = ['a', 'b'];

export const rate = (s) => s.won / s.played;
const other = (side) => (side === 'a' ? 'b' : 'a');
export const winnerSide = (m) => (m.score[0] > m.score[1] ? 'a' : 'b');

function parseDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return { y, m, d };
}

export function fmtDate(iso) {
  const { y, m, d } = parseDate(iso);
  return `${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

// Loại giải (Giải tháng / Giải quý), hiện kèm khi giải có tên riêng.
export const kindOf = (tournament) => t(`stats.type.${tournament.type}`);
export const teamLabel = (team) => team.name ?? t('stats.history.team', { side: team.id });

export function titleOf(tournament) {
  if (tournament.name) return tournament.name;
  const { y, m } = parseDate(tournament.date);
  return tournament.type === 'quarterly'
    ? t('stats.tournament.quarterly', { q: Math.ceil(m / 3), y })
    : t('stats.tournament.monthly', { m, y });
}

// Giải nhiều đội: mỗi đội có id và danh sách người chơi, không ai ở 2 đội. Sai thì trả về null.
function teamIndex(teams, players) {
  if (!Array.isArray(teams) || teams.length < 2) return null;
  const index = new Map();
  for (const team of teams) {
    if (!team?.id || !Array.isArray(team.players)) return null;
    for (const id of team.players) {
      if (!players.has(id) || index.has(id)) return null;
      index.set(id, team.id);
    }
  }
  return index;
}

// JSON sửa tay nên dễ gõ sai: bỏ qua phần sai thay vì vỡ trang, và liệt kê lỗi để sửa.
// Lỗi trả về dạng { key, params } để hiển thị theo ngôn ngữ đang chọn.
export function validate(rawPlayers, rawTournaments) {
  const errors = [];
  const fail = (key, params) => errors.push({ key: `stats.errors.${key}`, params });
  const map = new Map();
  for (const p of Array.isArray(rawPlayers) ? rawPlayers : []) {
    if (!p?.id || !p?.name) {
      fail('playerMissing', { json: JSON.stringify(p) });
      continue;
    }
    if (map.has(p.id)) fail('playerDuplicate', { id: p.id });
    map.set(p.id, p);
  }

  const list = [];
  for (const t of Array.isArray(rawTournaments) ? rawTournaments : []) {
    const label = t?.id ?? t?.date ?? '?';
    const teamOf = t?.format === 'league' ? teamIndex(t.teams, map) : null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(t?.date ?? '') || !TYPES.includes(t.type) || !Array.isArray(t.matches)
      || !FORMATS.includes(t.format ?? 'teams') || (t.format === 'league' && !teamOf)) {
      fail('tournament', { label });
      continue;
    }
    const groups = t.format === 'groups';
    const matches = t.matches.filter((m, i) => {
      const where = { label, n: i + 1 };
      const sides = [m?.a, m?.b];
      if (!sides.every((s) => Array.isArray(s) && s.length >= 1 && s.length <= 2)) {
        fail('sides', where);
        return false;
      }
      const unknown = sides.flat().filter((id) => !map.has(id));
      if (unknown.length) {
        fail('unknown', { ...where, ids: unknown.map((u) => `"${u}"`).join(', ') });
        return false;
      }
      if (new Set(sides.flat()).size !== sides.flat().length) {
        fail('duplicate', where);
        return false;
      }
      const s = m.score;
      if (!Array.isArray(s) || s.length !== 2 || !s.every(Number.isInteger) || s[0] === s[1]) {
        fail('score', where);
        return false;
      }
      const stageOk = m.stage === 'group' ? typeof m.group === 'string' && m.group : KNOCKOUT_STAGES.includes(m.stage);
      if (groups && !stageOk) {
        fail('stage', where);
        return false;
      }
      if (teamOf) {
        // Mỗi bên là người của cùng một đội, 2 bên khác đội.
        const teamsOf = sides.map((side) => [...new Set(side.map((id) => teamOf.get(id)))]);
        const leagueOk = LEAGUE_STAGES.includes(m.stage) && (m.stage !== 'round' || Number.isInteger(m.round))
          && teamsOf.every((x) => x.length === 1 && x[0] !== undefined) && teamsOf[0][0] !== teamsOf[1][0];
        if (!leagueOk) {
          fail('leagueMatch', where);
          return false;
        }
      }
      return true;
    });
    list.push({ ...t, matches });
  }
  return { players: map, tournaments: list, errors };
}

// Mọi kết quả giải đều có players (ai tham gia) và champions (ai vô địch) để buildStats dùng chung.

// Đội A là những ai từng đứng bên a; không cố định 5 người vì đội có thể chênh người.
export function teamResult(t) {
  const rosters = { a: new Set(), b: new Set() };
  const wins = { a: 0, b: 0 };
  for (const m of t.matches) {
    for (const side of SIDES) m[side].forEach((id) => rosters[side].add(id));
    wins[winnerSide(m)]++;
  }
  const winner = wins.a > wins.b ? 'a' : wins.b > wins.a ? 'b' : null;
  return {
    rosters, wins, winner,
    // Giải 2 đội chỉ có vô địch; đội thua tính là tham gia.
    places: new Map(winner ? [...rosters[winner]].map((id) => [id, 1]) : []),
    players: new Set([...rosters.a, ...rosters.b]),
    champions: new Set(winner ? rosters[winner] : []),
  };
}

// Giải chia bảng: bảng xếp hạng tính từ các trận vòng bảng (thắng nhiều hơn, rồi hiệu số),
// vô địch là cặp thắng chung kết. results giữ kết quả từng trận theo thứ tự đấu để hiện chuỗi T/B.
export function groupResult(t) {
  const tables = new Map();
  const pairKey = (pair) => [...pair].sort().join('+');
  for (const m of t.matches) {
    if (m.stage !== 'group') continue;
    if (!tables.has(m.group)) tables.set(m.group, new Map());
    const rows = tables.get(m.group);
    SIDES.forEach((side, i) => {
      const key = pairKey(m[side]);
      const row = rows.get(key) ?? { pair: m[side], played: 0, won: 0, diff: 0, results: [] };
      const won = winnerSide(m) === side;
      row.played++;
      if (won) row.won++;
      row.diff += m.score[i] - m.score[1 - i];
      row.results.push({ won, opp: m[other(side)], score: [m.score[i], m.score[1 - i]] });
      rows.set(key, row);
    });
  }
  const knockout = t.matches.filter((m) => m.stage !== 'group');
  const through = new Set(knockout.flatMap((m) => [pairKey(m.a), pairKey(m.b)]));
  const groups = [...tables.entries()]
    .sort(([x], [y]) => x.localeCompare(y))
    .map(([name, rows]) => ({
      name,
      rows: [...rows.values()]
        .sort((x, y) => y.won - x.won || y.diff - x.diff)
        .map((row) => ({ ...row, through: through.has(pairKey(row.pair)) })),
      matches: t.matches.filter((m) => m.stage === 'group' && m.group === name),
    }));
  const final = knockout.find((m) => m.stage === 'final') ?? null;
  const champion = final ? final[winnerSide(final)] : null;
  // Thua bán kết đồng hạng 3 (không đánh tranh hạng 3).
  const places = new Map();
  knockout.filter((m) => m.stage === 'semi').forEach((m) => m[other(winnerSide(m))].forEach((id) => places.set(id, 3)));
  if (final) {
    final[other(winnerSide(final))].forEach((id) => places.set(id, 2));
    champion.forEach((id) => places.set(id, 1));
  }
  return {
    groups, knockout, final, champion, places,
    runnerUp: final ? final[other(winnerSide(final))] : null,
    players: new Set(t.matches.flatMap((m) => [...m.a, ...m.b])),
    champions: new Set(champion ?? []),
  };
}

// Giải nhiều đội: các trận cùng lượt (hoặc chung kết, tranh hạng 3) giữa 2 đội gộp thành một lượt đấu,
// đội thắng nhiều trận hơn thắng lượt. Bảng vòng tròn xếp theo số lượt thắng, rồi hiệu số trận, rồi hiệu số điểm.
export function leagueResult(t) {
  const teams = new Map(t.teams.map((team) => [team.id, team]));
  const teamOf = new Map(t.teams.flatMap((team) => team.players.map((id) => [id, team.id])));
  const ties = [];
  for (const m of t.matches) {
    const pair = [teamOf.get(m.a[0]), teamOf.get(m.b[0])];
    let tie = ties.find((x) => x.stage === m.stage && x.round === m.round && pair.includes(x.a) && pair.includes(x.b));
    if (!tie) {
      tie = { stage: m.stage, round: m.round, a: pair[0], b: pair[1], matches: [], wins: {}, points: {} };
      pair.forEach((id) => { tie.wins[id] = 0; tie.points[id] = 0; });
      ties.push(tie);
    }
    tie.matches.push(m);
    tie.wins[pair[winnerSide(m) === 'a' ? 0 : 1]]++;
    pair.forEach((id, i) => { tie.points[id] += m.score[i]; });
  }
  for (const tie of ties) {
    const [x, y] = [tie.wins[tie.a], tie.wins[tie.b]];
    tie.winner = x > y ? tie.a : y > x ? tie.b : null;
  }

  const final = ties.find((x) => x.stage === 'final') ?? null;
  const third = ties.find((x) => x.stage === 'third') ?? null;
  const rows = new Map(t.teams.map((team) => [team.id, {
    team: team.id, played: 0, won: 0, setDiff: 0, pointDiff: 0, results: [],
    through: Boolean(final && [final.a, final.b].includes(team.id)),
  }]));
  for (const tie of ties.filter((x) => x.stage === 'round')) {
    for (const [me, opp] of [[tie.a, tie.b], [tie.b, tie.a]]) {
      const row = rows.get(me);
      row.played++;
      if (tie.winner === me) row.won++;
      row.setDiff += tie.wins[me] - tie.wins[opp];
      row.pointDiff += tie.points[me] - tie.points[opp];
      row.results.push({ won: tie.winner === me, opp, score: [tie.wins[me], tie.wins[opp]] });
    }
  }
  const standings = [...rows.values()]
    .sort((x, y) => y.won - x.won || y.setDiff - x.setDiff || y.pointDiff - x.pointDiff);
  const loser = (tie) => (tie?.winner ? (tie.winner === tie.a ? tie.b : tie.a) : null);
  const champion = final?.winner ?? null;
  const places = new Map();
  [[champion, 1], [loser(final), 2], [third?.winner, 3], [loser(third), 4]].forEach(([team, place]) => {
    if (team) teams.get(team).players.forEach((id) => places.set(id, place));
  });
  return {
    teams, ties, standings, final, third, champion, places,
    runnerUp: loser(final),
    thirdPlace: third?.winner ?? null,
    players: new Set(t.matches.flatMap((m) => [...m.a, ...m.b])),
    champions: new Set(champion ? teams.get(champion).players : []),
  };
}

const RESULTS = { groups: groupResult, league: leagueResult };

// Điểm thứ hạng của một người ở một giải (xem SCORING).
export function placePoints(t, place) {
  const base = SCORING.place[place];
  const tier = SCORING.tier[t.type] ?? 1;
  if (!base) return SCORING.play * tier;
  return Math.round(base * tier * (TEAM_FORMATS.includes(t.format ?? 'teams') ? SCORING.team : 1));
}

// Mỗi người: điểm từng giải (results), giải nào nằm trong bestOf giải cao nhất năm đó thì counted, points là tổng.
function scorePoints(s) {
  for (const r of s.results) r.points = r.placePoints + r.wins * SCORING.win;
  const byYear = new Map();
  for (const r of s.results) {
    const y = r.t.date.slice(0, 4);
    byYear.set(y, [...(byYear.get(y) ?? []), r]);
  }
  for (const list of byYear.values()) {
    [...list].sort((x, y) => y.points - x.points).forEach((r, i) => { r.counted = i < SCORING.bestOf; });
  }
  s.points = s.results.reduce((sum, r) => sum + (r.counted ? r.points : 0), 0);
}

export function buildStats(list) {
  const stats = new Map();
  const entry = (id) => {
    if (!stats.has(id)) {
      stats.set(id, { id, played: 0, won: 0, events: 0, titles: 0, points: 0, results: [], partners: new Map(), log: [] });
    }
    return stats.get(id);
  };

  for (const t of list) {
    const results = new Map();
    for (const id of t.result.players) {
      const s = entry(id);
      s.events++;
      if (t.result.champions.has(id)) s.titles++;
      const place = t.result.places.get(id) ?? null;
      const r = { t, place, placePoints: placePoints(t, place), wins: 0 };
      s.results.push(r);
      results.set(id, r);
    }

    t.matches.forEach((m, i) => {
      for (const side of SIDES) {
        const mine = m.score[side === 'a' ? 0 : 1];
        const theirs = m.score[side === 'a' ? 1 : 0];
        const won = mine > theirs;
        for (const id of m[side]) {
          const s = entry(id);
          s.played++;
          if (won) {
            s.won++;
            results.get(id).wins++;
          }

          const partner = m[side].find((x) => x !== id);
          if (partner) {
            const ps = s.partners.get(partner) ?? { played: 0, won: 0, diff: 0 };
            ps.played++;
            if (won) ps.won++;
            ps.diff += mine - theirs;
            s.partners.set(partner, ps);
          }
          s.log.push({ t, i, partner, opp: m[other(side)], mine, theirs, won, decider: m.decider, stage: m.stage, group: m.group, round: m.round });
        }
      }
    });
  }
  stats.forEach(scorePoints);
  return [...stats.values()];
}

// Xếp theo điểm, bằng điểm thì theo tỉ lệ thắng; cùng điểm và tỉ lệ thì đồng hạng (1, 2, 2, 4…),
// trong cùng hạng xếp theo tên.
const sameRank = (x, y) => x.points === y.points && x.won * y.played === y.won * x.played;

export function rankRows(stats, nameOf) {
  const byRank = (x, y) => y.points - x.points || rate(y) - rate(x) || y.won - x.won
    || nameOf(x.id).localeCompare(nameOf(y.id), 'vi');
  const sorted = [...stats].sort(byRank);
  let rank = 0;
  return sorted.map((s, i) => {
    if (i === 0 || !sameRank(sorted[i - 1], s)) rank = i + 1;
    return { s, rank };
  });
}

// Cặp ăn ý nhất xếp theo tỉ lệ thắng có làm mịn (thắng + 1) / (trận + 2), để cặp mới đánh chung
// 1 trận thắng 1 (67%) không vượt cặp đánh nhiều trận mà thắng gần hết (5/6 → 75%).
const partnerScore = (p) => (p.won + 1) / (p.played + 2);

export function bestPartner(s) {
  return [...s.partners.entries()].sort(([, x], [, y]) =>
    partnerScore(y) - partnerScore(x) || y.won - x.won || y.diff - x.diff)[0] ?? null;
}

export async function loadStatsData() {
  const urls = ['players.json', 'tournaments.json'].map((f) => DATA_URL + f);
  const [rawPlayers, rawTournaments] = await Promise.all(urls.map(async (url) => {
    const res = await fetch(url, { cache: 'no-cache' });
    if (!res.ok) throw new Error(t('stats.errors.http', { url, status: res.status }));
    return res.json().catch((err) => { throw new Error(t('stats.errors.json', { url, message: err.message })); });
  }));
  const data = validate(rawPlayers, rawTournaments);
  return {
    ...data,
    tournaments: data.tournaments.map((t) => ({ ...t, result: (RESULTS[t.format] ?? teamResult)(t) })),
  };
}
