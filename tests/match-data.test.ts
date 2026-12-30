import {test} from 'node:test';
import assert from 'node:assert/strict';
import {existsSync, readFileSync} from 'node:fs';
import {validateMatches, isPostseason, resultFor} from '../src/matchData.ts';
const raw = JSON.parse(readFileSync('public/data/matches-2026.json', 'utf8'));
const current = JSON.parse(readFileSync('public/data/current-season.json', 'utf8'));
const data = validateMatches(raw);

test('every club in the schedule exists in the current season teams', () => {
  const ids = new Set(current.teams.map((t: {id: string}) => t.id));
  for (const m of data.matches) { assert.ok(ids.has(m.home), m.home); assert.ok(ids.has(m.away), m.away); }
});
test('results add up to the official standings for teams whose standings were taken after their last result', () => {
  const asOf = current.sources.team1.asOf;
  for (const r of current.standings.filter((r: {league: number}) => r.league === 1)) {
    const games = data.matches.filter(m => m.score && !isPostseason(m) && m.date <= asOf && [m.home, m.away].includes(r.teamId));
    const results = games.map(m => resultFor(m, r.teamId));
    assert.deepEqual([games.length, results.filter(x => x === '승').length, results.filter(x => x === '무').length, results.filter(x => x === '패').length], [r.played, r.wins, r.draws, r.losses], r.teamId);
  }
});
test('finished games need a score', () => {
  const bad = structuredClone(raw); bad.matches.find((x: {status: string}) => x.status === 'FT').score = null;
  assert.throws(() => validateMatches(bad));
});
test('match details, player ratings and news photos are not published', () => {
  assert.ok(!existsSync('public/data/match'));
  assert.ok(!('players' in raw));
  for (const m of raw.matches) for (const key of ['stats', 'goals']) assert.ok(!(key in m), m.id);
  for (const n of JSON.parse(readFileSync('public/data/news.json', 'utf8')).items) assert.ok(!('thumb' in n), n.title);
});
test('promotion playoff games are kept with unique ids but left out of league tables', () => {
  const ids = data.matches.map(m => m.id);
  assert.equal(new Set(ids).size, ids.length);
  const po = data.matches.filter(m => m.phase === '승강 PO');
  assert.deepEqual(po.map(m => [m.id, m.league, m.round]), [['1-po-1', 1, 39], ['1-po-2', 1, 40]]);
  assert.ok(po.every(isPostseason));
  assert.ok(!data.matches.some(m => m.phase?.startsWith('파이널') && isPostseason(m)));
  for (const [league, teams, games] of [[1, 12, 38], [2, 17, 32]] as const) {
    const played: Record<string, number> = {};
    for (const m of data.matches) if (m.league === league && !isPostseason(m)) for (const t of [m.home, m.away]) played[t] = (played[t] ?? 0) + 1;
    assert.equal(Object.keys(played).length, teams);
    assert.ok(Object.values(played).every(n => n === games), JSON.stringify(played));
  }
});

