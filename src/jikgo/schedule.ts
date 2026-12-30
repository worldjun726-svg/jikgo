// "일정" 화면과 홈의 경기 목록. 앞으로의 경기는 fixtures.ts, 지난 경기는 results.ts, 축구는 매일 받아 오는 공식 자료(matchData)를 쓴다.
import type {SeasonMatch} from '../matchData';
import type {Filter,Sport} from './data';
import {FIXTURES,isAhead} from './fixtures';
import {RESULTS,type Origin} from './results';
import {LEAGUES,teamById,type LeagueId} from './teams';

export interface Game {key:string;league:LeagueId;sport:Sport;date:string;time:string;a:string;b:string;score?:[number,number];venue:string;note:string}
export type When='next'|'past';
const byTime=(x:Game,y:Game)=>(x.date+x.time+x.key).localeCompare(y.date+y.time+y.key);
const entries=<T,>(o:Partial<Record<LeagueId,T>>)=>Object.entries(o) as [LeagueId,T][];
const row=(league:LeagueId,g:{date:string;time:string;a:string;b:string;venue:string;score?:[number,number];note?:string}):Game=>({key:league+g.date+g.a,league,sport:LEAGUES[league].sport,date:g.date,time:g.time,a:g.a,b:g.b,score:g.score,venue:g.venue,note:g.note??''});
const soccer=(m:SeasonMatch)=>row(teamById(m.home)?.league==='k2'&&m.league===2?'k2':'k1',{date:m.date,time:m.time,a:m.home,b:m.away,venue:m.venue,score:m.score??undefined,note:m.phase==='Play Off'?'플레이오프':m.phase??''});

export function gamesFor(when:When,filter:Filter,kleague:SeasonMatch[]=[],now=Date.now()):Game[]{
 const want=(g:Game)=>filter==='전체'||g.sport===filter;
 if(when==='next')return [
  ...entries(FIXTURES).flatMap(([l,f])=>f.games.map(g=>row(l,g))),
  ...kleague.filter(m=>m.status!=='FT'&&m.date).map(soccer),
 ].filter(g=>want(g)&&isAhead(g,now)).sort(byTime);
 // 축구는 시즌 전체가 들어 있어 가장 최근 8경기만 보여 준다.
 const k=kleague.filter(m=>m.score).map(soccer).sort(byTime).slice(-8);
 return [...entries(RESULTS).flatMap(([l,r])=>r.games.map(g=>row(l,g))),...k].filter(want).sort((x,y)=>byTime(y,x));
}
// 전체 보기에서는 가까운 날짜 며칠만 보여 준다.
export const nearDays=(games:Game[],days:number)=>{const dates=[...new Set(games.map(g=>g.date))].slice(0,days);return games.filter(g=>dates.includes(g.date))};
export const byDay=(games:Game[])=>[...games.reduce((m,g)=>m.set(g.date,[...(m.get(g.date)??[]),g]),new Map<string,Game[]>())];

/** 화면에 나온 경기들의 출처와 기준 날짜. 축구는 K리그 공식 기록. */
export function originsOf(when:When,games:Game[],kleagueAsOf=''):Origin[]{
 const out=new Map<string,Origin>();
 for(const l of new Set(games.map(g=>g.league))){
  const o:Origin|undefined=LEAGUES[l].sport==='축구'?{source:'K리그 공식 기록',url:'https://www.kleague.com/schedule.do',asOf:kleagueAsOf}:(when==='next'?FIXTURES:RESULTS)[l];
  if(o)out.set(o.source+o.asOf,{source:o.source,url:o.url,asOf:o.asOf});
 }
 return [...out.values()];
}
