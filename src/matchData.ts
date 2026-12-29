import {useEffect, useState} from 'react';
import {withBase} from './base.ts';
import type {League} from './types';

// public/data/matches-2026.json (scripts/fetch-matches.mjs가 공식 홈페이지 자료로 만든다)
export type Pair = [number, number];
export interface MatchStats {
  possession: Pair; shots: Pair; onTarget: Pair; corners: Pair; fouls: Pair; offsides: Pair; yellow: Pair; red: Pair;
  // 세부 기록이 집계되지 않은 경기는 null
  shotsInBox: Pair | null; shotsOutBox: Pair | null; passes: Pair | null; passesAcc: Pair | null; keyPasses: Pair | null;
  finalThirdPasses: Pair | null; finalThirdPassesAcc: Pair | null; interceptions: Pair | null; tackles: Pair | null; recoveries: Pair | null; saves: Pair | null;
}
export interface SeasonMatch {
  id: string; league: League; round: number; gameId: number; meetSeq: number; date: string; time: string; weekday: string;
  home: string; away: string; venue: string; status: 'FT' | 'NS'; score: Pair | null; audience: number | null;
  broadcast: string[]; phase: string | null; ticket: {vendor: string | null; url: string | null} | null;
  stats: MatchStats | null;
  goals: [0 | 1, number, number, 0 | 1][] | null; // [득점 쪽, 하프, 하프 기준 분, 자책골]
}
// 포스트시즌(K리그2 플레이오프 'Play Off', 승강 PO): 일정·경기 화면에는 보이지만,
// 리그 순위·팀 시즌 기록·전망 계산에는 넣지 않는다. K리그1 파이널 A/B 라운드는 정규 리그에 포함된다.
export const isPostseason = (m: Pick<SeasonMatch, 'phase'>) => !!m.phase && !m.phase.startsWith('파이널');
export interface Club {code: string; homepage: string | null; instagram: string | null; youtube: string | null; facebook: string | null; x: string | null}
// [이름, 포지션, 출전, 출전 분, 평균 평점, 득점, 도움, 슈팅, 키패스, 등번호]
export type PlayerTotal = [string, string, number, number, number | null, number, number, number, number, string | null];
export interface SeasonMatches {season: number; fetchedAt: string; source: {schedule: string; match: string}; note: string; clubs: Record<string, Club>; matches: SeasonMatch[]; players: Record<string, PlayerTotal[]>}

export function validateMatches(raw: unknown): SeasonMatches {
  const d = raw as SeasonMatches;
  if (!d || !Number.isInteger(d.season) || !Array.isArray(d.matches) || !d.clubs || !d.players) throw Error('경기 일정 데이터 형식이 올바르지 않습니다.');
  for (const m of d.matches) {
    if (!m.id || !m.home || !m.away || !/^\d{4}-\d\d-\d\d$/.test(m.date)) throw Error('경기 정보가 빠졌습니다: ' + (m.id || '알 수 없는 경기'));
    if (m.status === 'FT' && !m.score) throw Error('끝난 경기에 점수가 없습니다: ' + m.id);
    if (m.goals && m.score && (m.goals.filter(g => g[0] === 0).length !== m.score[0] || m.goals.filter(g => g[0] === 1).length !== m.score[1])) throw Error('득점 기록이 점수와 맞지 않습니다: ' + m.id);
  }
  return d;
}

let cache: Promise<SeasonMatches> | null = null;
export function loadMatches() {
  cache ??= fetch(withBase('/data/matches-2026.json')).then(async r => {
    if (!r.ok) throw Error('경기 일정을 불러오지 못했습니다. 다시 시도해 주세요.');
    return validateMatches(await r.json());
  }).catch(e => { cache = null; throw e; });
  return cache;
}
export function useMatches() {
  const [data, setData] = useState<SeasonMatches | null>(null), [error, setError] = useState(''), [retry, setRetry] = useState(0);
  useEffect(() => { let alive = true; setError(''); loadMatches().then(d => alive && setData(d)).catch(e => alive && setError(e.message)); return () => { alive = false; }; }, [retry]);
  return {data, error, reload: () => setRetry(n => n + 1)};
}
// ── 표시 도우미 ──────────────────────────────────────────
const WEEK: Record<string, string> = {Mon: '월', Tue: '화', Wed: '수', Thu: '목', Fri: '금', Sat: '토', Sun: '일'};
export const dayLabel = (m: SeasonMatch) => `${Number(m.date.slice(5, 7))}월 ${Number(m.date.slice(8))}일 (${WEEK[m.weekday] ?? m.weekday})`;
export const sideOf = (m: SeasonMatch, team: string) => m.home === team ? 0 : 1;
export function resultFor(m: SeasonMatch, team: string): '승' | '무' | '패' | null {
  if (!m.score) return null;
  const s = sideOf(m, team), mine = m.score[s], theirs = m.score[1 - s];
  return mine > theirs ? '승' : mine === theirs ? '무' : '패';
}
