// MY홈의 선수 순위(부문별 상위 5명)와 대표 기록. 손으로 옮겨 적은 적은 양의 자료이고 자동으로 모으지 않는다.
// 원문에 없는 순위는 비워 둔다. 순위를 찾지 못한 종목은 대표 기록만 둔다.
import type {LeagueId} from './teams';

export interface Leader {name:string;team:string;value:string}
export interface RankList {name:string;rows:Leader[]}
export interface Feat {label:string;name:string;team:string;value:string}
export interface Origin {label:string;source:string;url:string}
export interface LeagueLeaders {ranks?:RankList[];ranksFrom?:Origin;feats?:Feat[];featsTitle?:string;featsFrom?:Origin}

const rank=(name:string,prefix:string,unit:string,text:string):RankList=>({name,rows:text.trim().split('\n').map(l=>{const [n,t,v]=l.split('|');return {name:n,team:prefix+t,value:v+unit}})});
const feats=(prefix:string,text:string):Feat[]=>text.trim().split('\n').map(l=>{const [label,name,t,value]=l.split('|');return {label,name,team:prefix+t,value:value??''}});

const kleague=(id:1|2):Origin=>({label:'2026시즌 · 12월 30일 기준',source:'K리그 공식 기록',url:'https://www.kleague.com/record/player.do?leagueId='+id});
const awards:Origin={label:'2026시즌 K리그 시상식',source:'OSEN',url:'https://osen.co.kr/article/G1112920418'};
export const LEADERS:Partial<Record<LeagueId,LeagueLeaders>>={
 // 2~5위까지 나온 최종 자료를 찾지 못해 부문별 1위만 싣는다.
 kbo:{featsTitle:'부문별 1위',feats:feats('kbo-',`
타율|구자욱|samsung|0.371
홈런|김도영|kia|45개
타점|힐리어드|kt|139점
안타|레이예스|lotte|211개
도루|황성빈|lotte|55개
다승|고영표|kt|15승
다승|임찬규|lg|15승
평균자책점|곽빈|doosan|2.24
탈삼진|곽빈|doosan|197개
세이브|김재윤|samsung|35개`),
  featsFrom:{label:'2026 정규시즌 최종',source:'스페셜타임스',url:'https://www.specialtimes.co.kr/news/articleView.html?idxno=490650'}},
 k1:{ranks:[rank('득점','','골',`
야고|ulsan|17
클리말라|seoul|16
무고사|incheon|16
마테우스|anyang|14
티아고|jeonbuk|13
이동경|ulsan|13`)],ranksFrom:kleague(1),
  featsTitle:'시즌 수상',feats:feats('',`
MVP|이동경|ulsan|
득점왕|야고|ulsan|17골
도움왕|이동경|ulsan|13도움
영플레이어상|손정범|seoul|
감독상|김기동|seoul|`),featsFrom:awards},
 k2:{ranks:[rank('득점','','골',`
루이스|suwon|17
프리조|suwonfc|15
가르시아|cheongju|15
에울레르|seoule|14
박재용|seoule|12
플라나|hwaseong|12`)],ranksFrom:kleague(2),
  featsTitle:'시즌 수상',feats:feats('',`
MVP|에울레르|seoule|
득점왕|루이스|suwon|17골
도움왕|반데이라|cheongju|12도움
영플레이어상|고종현|suwon|
감독상|이정효|suwon|`),featsFrom:awards},
 kbl:{ranks:[rank('득점','kbl-','점',`
패리스 배스|kt|29.8
헨리 엘런슨|db|23.9
케렘 칸터|samsung|23.4
오마리 스펠맨|mobis|21.7
다리우스 베즐리|mobis|21.6`),rank('리바운드','kbl-','개',`
아셈 마레이|lg|15.0
숀 롱|kcc|11.8
케렘 칸터|samsung|11.1
자밀 워니|sk|11.0
다리우스 베즐리|mobis|10.4`),rank('어시스트','kbl-','개',`
허훈|kcc|8.0
이선 알바노|db|6.8
자밀 워니|sk|6.6
아셈 마레이|lg|5.8
샘조세프 벨란겔|kogas|5.4`)],
  ranksFrom:{label:'한 경기 평균 · 13경기 이상 · 12월 29일 경기까지',source:'KBL Stats Reference',url:'https://kbl-stats-reference.vercel.app/'},
  feats:feats('kbl-',`
스틸 1위|라숀 토마스|jkj|2.2개
블록 1위|다리우스 베즐리|mobis|2.3개
3점슛 1위|오마리 스펠맨|mobis|4.2개`),
  featsFrom:{label:'한 경기 평균 · 12월 29일 경기까지',source:'KBL Stats Reference',url:'https://kbl-stats-reference.vercel.app/'}},
 // 시즌 전체 선수 순위는 읽을 수 있는 자료를 찾지 못했다.
 vm:{feats:feats('vm-',`
2라운드 MVP|러셀|ok|
2라운드 득점 1위|러셀|ok|178점
2라운드 서브 1위|러셀|ok|세트당 0.615개`),
  featsFrom:{label:'2026-27시즌 2라운드',source:'한국아이닷컴',url:'https://www.hankooki.com/news/articleView.html?idxno=351196'}},
 vw:{feats:feats('vw-',`
2라운드 MVP|실바|gs|
2라운드 공격종합 1위|실바|gs|45.59%
2라운드 득점 2위|실바|gs|147점`),
  featsFrom:{label:'2026-27시즌 2라운드',source:'한국아이닷컴',url:'https://www.hankooki.com/news/articleView.html?idxno=351196'}},
 lck:{featsTitle:'시즌 수상',feats:feats('lck-',`
정규시즌 MVP|쵸비|gen|
신인상|스매시|dk|
감독상|김대호|dk|
올해의 팀 탑|제우스|hle|
올해의 팀 정글|카나비|hle|
올해의 팀 미드|쵸비|gen|
올해의 팀 원딜|페이즈|t1|
올해의 팀 서포터|케리아|t1|`),
  featsFrom:{label:'2026 정규시즌',source:'LoL e스포츠',url:'https://lolesports.com/ko-KR/news/2026-08-lck-awards'}},
};
