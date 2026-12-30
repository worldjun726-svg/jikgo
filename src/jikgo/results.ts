// 지난 경기 결과. 2026-12-30에 확인한 것을 옮겨 적었다(자동 갱신 없음). 최근 열흘쯤의 적은 양만 싣고, 쉬는 종목은 마지막 무대만 둔다.
// 축구는 매일 받아 오는 공식 자료(public/data/matches-2026.json)를 쓰므로 여기에 없다. a 가 홈 팀이다(V-리그는 출처에 홈 표시가 없어 출처의 순서를 따랐다).
import type {LeagueId} from './teams';

export interface Origin {source:string;url:string;asOf:string}
export interface Result {date:string;time:string;a:string;b:string;score:[number,number];venue:string;note:string}
const list=(prefix:string,text:string):Result[]=>text.trim().split('\n').map(l=>{const [date,a,b,score,venue='',note='']=l.split('|');return {date,time:'',a:prefix+a,b:prefix+b,score:score.split(':').map(Number) as [number,number],venue,note}});
// 점수는 두 팀의 최근 경기 줄이 서로 맞는지 확인했다. 구장은 연합뉴스 기사에 나온 것만 적었다.
const VLEAGUE={source:'경기판·연합뉴스',url:'https://gyeonggipan.com/watch/vleague/',asOf:'2026-12-30'};
export const RESULTS:Partial<Record<LeagueId,Origin&{games:Result[]}>>={
 kbl:{source:'KBL 스탯츠 레퍼런스',url:'https://kbl-stats-reference.vercel.app/',asOf:'2026-12-29',games:list('kbl-',`
2026-12-20|jkj|kogas|92:99|안양 정관장 아레나
2026-12-20|sono|sk|69:72|고양소노아레나
2026-12-20|samsung|kt|82:76|잠실학생체육관
2026-12-21|kcc|lg|86:90|부산사직체육관
2026-12-22|samsung|mobis|99:96|잠실학생체육관
2026-12-23|sono|kogas|105:99|고양소노아레나
2026-12-24|kcc|db|101:84|부산사직체육관
2026-12-24|kt|jkj|70:85|수원 KT 소닉붐 아레나
2026-12-25|sono|mobis|80:73|고양소노아레나
2026-12-25|lg|kogas|72:77|창원체육관
2026-12-25|sk|samsung|94:95|잠실학생체육관
2026-12-26|db|jkj|71:76|원주DB프로미아레나
2026-12-26|kt|kcc|87:78|수원 KT 소닉붐 아레나
2026-12-27|sk|mobis|79:86|잠실학생체육관
2026-12-27|kogas|samsung|75:63|대구체육관
2026-12-27|lg|sono|66:80|창원체육관
2026-12-28|db|kt|75:104|원주DB프로미아레나
2026-12-29|jkj|lg|76:74|안양 정관장 아레나`)},
 vm:{...VLEAGUE,games:list('vm-',`
2026-12-20|samsung|ok|3:0
2026-12-22|kal|hyundai|3:1|계양체육관
2026-12-23|woori|kepco|2:3
2026-12-24|kb|samsung|3:1
2026-12-25|ok|kal|1:3
2026-12-26|hyundai|kepco|1:3|유관순체육관
2026-12-27|samsung|woori|3:1
2026-12-29|kb|kal|3:1|이충문화체육센터`)},
 vw:{...VLEAGUE,games:list('vw-',`
2026-12-20|soop|jkj|2:3
2026-12-22|gs|ex|0:3
2026-12-23|hyundai|ibk|3:1
2026-12-24|heungkuk|soop|3:1
2026-12-25|jkj|gs|0:3
2026-12-26|ex|ibk|3:0
2026-12-27|soop|hyundai|3:2
2026-12-29|gs|heungkuk|3:0|장충체육관`)},
 kbo:{source:'위키백과',url:'https://en.wikipedia.org/wiki/2026_KBO_League_season',asOf:'2026-11-08',games:list('kbo-',`
2026-11-03|kt|samsung|8:7|수원|한국시리즈 1차전
2026-11-04|kt|samsung|2:3|수원|한국시리즈 2차전 · 연장 12회
2026-11-06|samsung|kt|5:1|대구|한국시리즈 3차전
2026-11-07|samsung|kt|10:5|대구|한국시리즈 4차전
2026-11-08|samsung|kt|12:1|대구|한국시리즈 5차전`)},
 lck:{source:'위키백과',url:'https://en.wikipedia.org/wiki/2026_LCK_season',asOf:'2026-09-13',games:list('lck-',`
2026-09-12|hle|t1|3:1|KSPO돔|플레이오프
2026-09-13|gen|hle|3:1|KSPO돔|결승전`)},
};
