import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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
    assert.ok(table.example || (table.source && table.url.startsWith('https://')), league);
  }
});
test('win rate ignores draws', () => assert.equal(winRate(TABLES.kbo!.rows[0]), '.647'));
