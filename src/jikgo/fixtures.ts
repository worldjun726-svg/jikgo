// 다음 경기. 2026-12-30에 확인한 일정을 옮겨 적었다(자동 갱신 없음). 지난 경기는 화면에서 저절로 빠진다.
// KBO: 스포티비뉴스 2026-12-18 개막전 대진(시작 시각은 기사에 없음). KBL·V-리그: 경기판이 정리한 공식 일정(V-리그 구장은 연합뉴스 12월 28일 기사에 나온 1월 2일까지만).
// K리그와 LCK컵은 확인한 날까지 2027년 대진을 찾지 못해 비워 두었다.
import type {LeagueId} from './teams';

export interface Fixture {date:string;time:string;a:string;b:string;venue:string}
interface FixtureList {source:string;url:string;asOf:string;homeKnown:boolean;games:Fixture[]}
const list=(prefix:string,text:string):Fixture[]=>text.trim().split('\n').map(l=>{const [date,time,a,b,venue]=l.split('|');return {date,time,a:prefix+a,b:prefix+b,venue:venue??''}});
const VLEAGUE={source:'경기판·연합뉴스',url:'https://gyeonggipan.com/watch/vleague/',asOf:'2026-12-30',homeKnown:false};
// a 가 홈 팀. V-리그는 출처에 홈·원정 표시가 없어 homeKnown 을 false 로 두고 상대 팀만 보여 준다.
export const FIXTURES:Partial<Record<LeagueId,FixtureList>>={
 kbo:{source:'스포티비뉴스',url:'https://www.spotvnews.co.kr/news/articleView.html?idxno=1025753',asOf:'2026-12-18',homeKnown:true,games:list('kbo-',`
2027-03-20||samsung|nc|대구
2027-03-20||kt|doosan|수원
2027-03-20||kia|kiwoom|광주
2027-03-20||lg|hanwha|잠실
2027-03-20||ssg|lotte|문학`)},
 kbl:{source:'경기판',url:'https://gyeonggipan.com/watch/kbl/',asOf:'2026-12-30',homeKnown:true,games:list('kbl-',`
2026-12-30|19:00|mobis|kogas|울산동천체육관
2026-12-31|19:00|kt|sono|수원 KT 소닉붐 아레나
2026-12-31|21:30|jkj|samsung|안양 정관장 아레나
2027-01-01|14:00|db|lg|원주DB프로미아레나
2027-01-01|16:30|mobis|sk|울산동천체육관
2027-01-02|14:00|sono|kcc|고양소노아레나
2027-01-02|14:00|kogas|kt|대구체육관
2027-01-03|14:00|kogas|sk|대구체육관
2027-01-03|14:00|db|sono|원주DB프로미아레나
2027-01-03|16:30|mobis|lg|울산동천체육관
2027-01-04|19:00|kcc|jkj|부산사직체육관
2027-01-05|19:00|sono|samsung|고양소노아레나
2027-01-06|19:00|kogas|sk|대구체육관
2027-01-07|19:00|samsung|db|잠실학생체육관
2027-01-08|19:00|kcc|lg|부산사직체육관
2027-01-09|14:00|kogas|sono|대구체육관
2027-01-09|14:00|kt|sk|수원 KT 소닉붐 아레나
2027-01-09|16:30|samsung|mobis|잠실학생체육관
2027-01-10|14:00|sk|lg|잠실학생체육관
2027-01-10|14:00|jkj|db|안양 정관장 아레나
2027-01-10|16:30|kcc|sono|부산사직체육관
2027-01-11|19:00|kt|kogas|수원 KT 소닉붐 아레나
2027-01-12|19:00|db|mobis|원주DB프로미아레나`)},
 vm:{...VLEAGUE,games:list('vm-',`
2026-12-30|19:00|kepco|ok|수원체육관
2026-12-31|19:00|woori|hyundai|장충체육관
2027-01-01|14:00|kal|samsung|계양체육관
2027-01-02|14:00|kepco|kb|수원체육관
2027-01-03|14:00|ok|woori
2027-01-05|19:00|hyundai|samsung
2027-01-06|19:00|kepco|kal
2027-01-07|19:00|woori|kb
2027-01-08|19:00|ok|hyundai
2027-01-09|14:00|samsung|kepco
2027-01-10|14:00|woori|kal
2027-01-12|19:00|kb|ok`)},
 vw:{...VLEAGUE,games:list('vw-',`
2026-12-30|19:00|ibk|jkj|화성종합체육관
2026-12-31|19:00|hyundai|ex|수원체육관
2027-01-01|16:00|gs|soop|장충체육관
2027-01-02|16:00|ibk|heungkuk|화성종합체육관
2027-01-03|16:00|hyundai|jkj
2027-01-05|19:00|ex|soop
2027-01-06|19:00|gs|ibk
2027-01-07|19:00|hyundai|heungkuk
2027-01-08|19:00|jkj|ex
2027-01-09|16:00|soop|ibk
2027-01-10|16:00|hyundai|gs
2027-01-12|19:00|heungkuk|jkj`)},
};
// 시작하고 3시간이 지나면 지난 경기로 본다. 시각을 모르면 그날이 끝날 때까지 보여 준다.
export const isAhead=(g:Pick<Fixture,'date'|'time'>,now=Date.now())=>Date.parse(`${g.date}T${g.time||'21:00'}:00+09:00`)+3*3600e3>now;
export const upcoming=(games:Fixture[],team:string,now=Date.now())=>games.filter(g=>(g.a===team||g.b===team)&&isAhead(g,now)).sort((x,y)=>(x.date+x.time).localeCompare(y.date+y.time));
