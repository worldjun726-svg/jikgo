// 2026 K리그1·2 팀 순위를 K리그 공식 기록실(kleague.com/record/team.do)에서 받아 scripts/sources/teams.txt로 저장한다.
//
//   node scripts/fetch-standings.mjs && node scripts/import-current.mjs
//
// teams.txt 형식(한 줄 = 한 팀): 순위 | 영문 구단명 | 경기 | 승점 | 승 | 무 | 패 | 득점 | 실점 | 득실 | 최근 5경기(최근 → 과거)
// 첫 12행은 K리그1(공식 순위 순서 = 파이널 A 1~6위, 파이널 B 7~12위), 나머지 17행은 K리그2.
import {readFileSync, writeFileSync} from 'node:fs';

const SEASON = 2026;
const UA = 'Mozilla/5.0 (kleague-guide data import)';

// 공식 구단 코드 → 앱 팀 ID (src/logos.ts), 앱 팀 ID → teams.txt 영문 이름 (import-current.mjs의 alias 표)
const codeToId = Object.fromEntries([...readFileSync('src/logos.ts', 'utf8').matchAll(/(\w+):'(K\d+)'/g)].map(([, id, code]) => [code, id]));
const aliasSrc = readFileSync('scripts/import-current.mjs', 'utf8').match(/const alias=(\{[^}]+\})/)[1];
const idToName = Object.fromEntries(Object.entries(JSON.parse(aliasSrc.replaceAll("'", '"'))).map(([name, id]) => [id, name]));
const FORM = {승: 'W', 무: 'D', 패: 'L'};

const lines = [];
for (const league of [1, 2]) {
  const url = `https://www.kleague.com/record/teamRank.do?leagueId=${league}&year=${SEASON}&stadium=all&recordType=rank`;
  const r = await fetch(url, {headers: {'User-Agent': UA, 'Accept-Language': 'ko-KR,ko;q=0.9'}, signal: AbortSignal.timeout(20000)});
  const d = await r.json();
  if (String(d.resultCode) !== '200') throw Error(`${url} ${d.resultCode} ${d.resultMsg}`);
  const rows = [...d.data.teamRank].sort((x, y) => x.rank - y.rank);
  if (rows.length !== (league === 1 ? 12 : 17)) throw Error(`K리그${league} 팀 수가 예상과 다름: ${rows.length}`);
  for (const t of rows) {
    const name = idToName[codeToId[t.teamId]];
    if (!name) throw Error('알 수 없는 구단 코드: ' + t.teamId + ' ' + t.teamName);
    const form = [1, 2, 3, 4, 5].map(i => FORM[t['game0' + i]]).filter(Boolean).join(' ');
    lines.push([t.rank, name, t.gameCount, t.gainPoint, t.winCnt, t.tieCnt, t.lossCnt, t.gainGoal, t.lossGoal, t.gapCnt, form].join('  | '));
  }
}
writeFileSync('scripts/sources/teams.txt', lines.join('\n') + '\n');
console.log(`teams.txt 저장: ${lines.length}팀`);
