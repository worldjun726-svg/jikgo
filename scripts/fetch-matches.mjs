// 2026 K리그1·2 경기 일정·결과를 K리그 공식 홈페이지(kleague.com)에서 받아 저장한다.
//
//   node scripts/fetch-matches.mjs
//
// 출력: public/data/matches-2026.json  일정·결과 (MY홈의 최근 경기와 다음 경기가 사용)
//
// 경기별 상세 기록(타임라인, 점유율, 선수 평점)은 화면에서 쓰지 않고 권리 문제가 있어 받지 않는다(2026-12-30 준 결정).
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const SEASON = 2026;
const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const OUT = join(ROOT, 'public/data');
const SUMMARY = join(OUT, `matches-${SEASON}.json`);
const BASE = 'https://www.kleague.com';
const UA = 'Mozilla/5.0 (jikgo data import)';

// 앱 팀 ID ↔ 공식 구단 코드 (src/logos.ts와 같은 표를 사용한다)
const logos = readFileSync(join(ROOT, 'src/logos.ts'), 'utf8');
const codeToId = Object.fromEntries([...logos.matchAll(/(\w+):'(K\d+)'/g)].map(([, id, code]) => [code, id]));

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function post(path, body, json = false) {
  for (let attempt = 1; ; attempt++) {
    try {
      const r = await fetch(BASE + path, {
        method: 'POST',
        headers: {'User-Agent': UA, 'Accept-Language': 'ko-KR,ko;q=0.9', 'Content-Type': json ? 'application/json' : 'application/x-www-form-urlencoded'},
        body: json ? JSON.stringify(body) : new URLSearchParams(body),
        signal: AbortSignal.timeout(20000),
      });
      const d = await r.json();
      if (String(d.resultCode) !== '200') throw Error(`${path} ${d.resultCode} ${d.resultMsg}`);
      return d.data;
    } catch (e) {
      if (attempt >= 3) throw e;
      await sleep(800 * attempt);
    }
  }
}

const VENDOR = {T: '티켓링크', I: '인터파크 티켓'};
const date = s => s.replaceAll('.', '-');
// 승강 플레이오프(meetSeq 3)는 K리그1(leagueId 1)로 오지만 gameId가 1부터 다시 시작한다.
// 정규 리그 경기와 ID가 겹치지 않도록 대회 번호를 넣고, 라운드는 K리그1 마지막 라운드(38R) 뒤로 이어 붙인다.
const PROMOTION_PO = 3, K1_LAST_ROUND = 38;
const matchId = m => m.meetSeq === PROMOTION_PO ? `${m.leagueId}-po-${m.gameId}` : m.leagueId + '-' + m.gameId;

// 1) 일정·결과
console.log('일정 받는 중…');
const schedule = [], clubs = {};
for (const league of [1, 2]) {
  for (let month = 1; month <= 12; month++) {
    const d = await post('/getScheduleList.do', {leagueId: String(league), year: String(SEASON), month: String(month).padStart(2, '0')}, true);
    for (const c of d.clubList ?? []) {
      const id = codeToId[c.teamId];
      if (id && !clubs[id]) clubs[id] = {code: c.teamId, homepage: c.homepage || null, instagram: c.clubInstagram || null, youtube: c.clubYoutube || null, facebook: c.clubFacebook || null, x: c.clubTwitter || null};
    }
    schedule.push(...(d.scheduleList ?? []).filter(m => m.leagueId === league && m.year === SEASON));
    await sleep(150);
  }
}
const seen = new Set();
const games = schedule.filter(m => { const k = matchId(m); if (seen.has(k)) return false; seen.add(k); return true; });
const unknown = [...new Set(games.flatMap(m => [m.homeTeam, m.awayTeam]).filter(c => !codeToId[c]))];
if (unknown.length) throw Error('앱에 없는 구단 코드: ' + unknown.join(', '));

// 2) 요약 파일
const matches = games.map(m => {
  const id = matchId(m), ft = m.endYn === 'Y';
  return {
    id, league: m.leagueId, round: m.meetSeq === PROMOTION_PO ? K1_LAST_ROUND + m.roundId : m.roundId, gameId: m.gameId, meetSeq: m.meetSeq,
    date: date(m.gameDate), time: m.gameTime, weekday: m.weekdayShort,
    home: codeToId[m.homeTeam], away: codeToId[m.awayTeam], venue: m.fieldNameFull || m.fieldName,
    status: ft ? 'FT' : 'NS', score: ft ? [m.homeGoal, m.awayGoal] : null,
    audience: ft ? m.audienceQty ?? null : null,
    broadcast: (m.broadcastName || '').split('//').map(s => s.trim()).filter(Boolean),
    phase: m.meetSeq === PROMOTION_PO ? '승강 PO' : m.codeName && m.codeName !== '일반' && m.codeName !== '스플릿일반' ? m.codeName : null,
    ticket: ft ? null : {vendor: VENDOR[m.company] ?? null, url: m.externalUrl || null},
  };
}).sort((x, y) => (x.date + x.time).localeCompare(y.date + y.time) || x.league - y.league);

writeFileSync(SUMMARY, JSON.stringify({
  season: SEASON,
  fetchedAt: new Date().toISOString(),
  source: {schedule: BASE + '/schedule.do'},
  note: 'K리그 공식 홈페이지 일정·결과를 저장한 자료입니다. 실시간 갱신이 아닙니다.',
  clubs, matches,
}));
console.log(`저장 완료: 경기 ${matches.length}개`);
