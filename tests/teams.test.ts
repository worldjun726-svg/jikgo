import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {FIXTURES, upcoming} from '../src/jikgo/fixtures.ts';
import {RESULTS} from '../src/jikgo/results.ts';
import {LEADERS} from '../src/jikgo/leaders.ts';
import {LEAGUES, TABLES, TEAMS, winRate} from '../src/jikgo/teams.ts';
const season = JSON.parse(readFileSync('public/data/current-season.json', 'utf8'));

test('team ids are unique and fit the server columns', () => {
  assert.equal(new Set(TEAMS.map(t => t.id)).size, TEAMS.length);
  for (const t of TEAMS) { assert.match(t.id, /^[a-z0-9-]{2,55}$/); assert.ok(t.name && t.short && t.code && /^#[0-9a-f]{6}$/i.test(t.color), t.id); }
});
test('K League teams match the official data file', () => {
  const pick = (t: {id: string; name: string; short: string}, league: number) => [t.id, t.name, t.short, league];
  assert.deepEqual(TEAMS.filter(t => LEAGUES[t.league].sport === '축구').map(t => pick(t, t.league === 'k1' ? 1 : 2)).sort(),
    season.teams.map((t: {id: string; name: string; short: string; league: number}) => pick(t, t.league)).sort());
});
test('every copied table lists each team of its league once and wins equal losses', () => {
  for (const [league, table] of Object.entries(TABLES)) {
    assert.deepEqual(table.rows.map(r => r.id).sort(), TEAMS.filter(t => t.league === league).map(t => t.id).sort(), league);
    assert.equal(table.rows.reduce((n, r) => n + r.w, 0), table.rows.reduce((n, r) => n + r.l, 0), league);
    assert.ok(table.source && table.url.startsWith('https://'), league);
  }
});
test('leaders name a team of their league, stay short and give a source', () => {
  for (const [league, l] of Object.entries(LEADERS)) {
    for (const p of [...(l.ranks ?? []).flatMap(r => r.rows), ...(l.feats ?? [])]) assert.equal(TEAMS.find(t => t.id === p.team)?.league, league, p.name);
    for (const r of l.ranks ?? []) { const v = r.rows.map(p => parseFloat(p.value)); assert.ok(v.length >= 5 && v.length <= 6 && v.every((x, i) => !i || x <= v[i - 1]), league + r.name); }
    for (const [has, from] of [[l.ranks, l.ranksFrom], [l.feats, l.featsFrom]] as const) if (has) assert.ok(from!.source && from!.url.startsWith('https://'), league);
  }
});
test('win rate ignores draws', () => assert.equal(winRate(TABLES.kbo!.rows[0]), '.647'));
test('fixtures use known teams, valid dates and disappear after they are played', () => {
  for (const [league, list] of Object.entries(FIXTURES)) for (const g of list!.games) {
    for (const id of [g.a, g.b]) assert.equal(TEAMS.find(t => t.id === id)?.league, league, id);
    assert.ok(g.a !== g.b && Number.isFinite(Date.parse(g.date + 'T' + (g.time || '00:00'))), g.date);
  }
  const all = FIXTURES.kbl!.games, first = upcoming(all, 'kbl-sk', Date.parse('2026-12-30T00:00:00+09:00'));
  assert.equal(first[0].date, '2027-01-01');
  assert.equal(upcoming(all, 'kbl-sk', Date.parse('2027-01-01T20:00:00+09:00'))[0].date, '2027-01-03');
  assert.equal(upcoming(all, 'kbl-sk', Date.parse('2028-01-01T00:00:00+09:00')).length, 0);
});
test('every non-soccer team has recent official videos', () => {
  const {teams} = JSON.parse(readFileSync('public/data/team-videos.json', 'utf8'));
  for (const t of TEAMS.filter(t => t.sport !== '축구')) { assert.ok(teams[t.id]?.length, t.id); for (const v of teams[t.id]) assert.match(v.id, /^[\w-]{11}$/); }
});
test('results are finished games of known teams with one winner and a source', () => {
  for (const [league, list] of Object.entries(RESULTS)) {
    assert.ok(list.source && list.url.startsWith('https://') && list.games.length <= 20, league);
    for (const g of list.games) {
      for (const id of [g.a, g.b]) assert.equal(TEAMS.find(t => t.id === id)?.league, league, id);
      assert.ok(g.a !== g.b && g.date <= list.asOf && g.score.length === 2 && g.score.every(Number.isInteger) && g.score[0] !== g.score[1], league + g.date);
      if (league.startsWith('v')) assert.ok(Math.max(...g.score) === 3 && Math.min(...g.score) <= 2, league + g.date);
    }
  }
});
