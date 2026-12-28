import {useMemo,useState} from 'react';
import {ArrowRight,Sparkles,Newspaper,ExternalLink,Shield} from 'lucide-react';
import type {Dataset,League,Team} from './types';
import type {CurrentSeason,SeasonRow} from './currentData';
import {Tile,Form} from './components';
import {useMatches,dayLabel} from './matchData';
import {useNews} from './news';
import MyClub from './MyClub';
import {useAccount} from './Account';
import {clubOf} from './accountApi';

// 홈 화면: 클린 네이비 공식 포털형 대시보드.
//   좌측 팀 바로가기 + 나의 팀 찾기 / 중앙 2026 K리그1·2 순위(공식 기록) / 우측 최근 경기 + 승강 기준 안내.
// 모든 수치는 public/data 의 실제 2026 시즌 자료(current-season.json, matches-2026.json, news.json)만 사용한다.

// 순위표 좌측 상태 바: Records.tsx 의 순위표와 같은 기준.
// K리그1: 1~3위 파랑(상위), 4~6위·11위 연한 파랑(파이널 A·승강 PO), 12위 빨강(강등). K리그2: 1~2위 자동 승급, 3~6위 PO.
function zoneOf(r:{league:League;rank:number}){
 if(r.league===2)return r.rank<=2?'zone-up':r.rank<=6?'zone-po':'';
 return r.rank<=3?'zone-up':r.rank<=6||r.rank===11?'zone-po':r.rank===12?'zone-down':'';
}

// 좌측: 팀 바로가기 + 나의 팀 찾기
function TeamLinks({teams,mine}:{teams:Team[];mine?:string}){
 return <aside className="cn-panel cn-teams" aria-labelledby="cn-teams-title">
  <div className="cn-panel-head"><h2 id="cn-teams-title">팀 바로가기</h2></div>
  <a className="cn-finder-link" href="#/finder">
   <span className="cn-finder-icon"><Sparkles size={16}/></span>
   <span><b>나의 팀 찾기</b><small>다섯 질문으로 응원팀 추천</small></span>
   <ArrowRight size={15}/>
  </a>
  {([1,2] as League[]).map(l=><div className="cn-team-group" key={l}>
   <h3>K리그{l}<span>{teams.filter(t=>t.league===l).length}개 구단</span></h3>
   <ul>{teams.filter(t=>t.league===l).map(t=><li key={t.id}>
    <a href={'#/team/'+t.id} className={mine===t.id?'mine':''} title={t.name}>
     <Tile team={t} small/><span>{t.short}</span>{mine===t.id&&<em>MY</em>}
    </a>
   </li>)}</ul>
  </div>)}
 </aside>;
}

// 중앙: 2026 K리그1·2 순위 (실제 공식 기록, tabular-nums)
function StandingsPanel({current,league,setLeague}:{current:CurrentSeason;league:League;setLeague:(l:League)=>void}){
 const rows=[...current.standings].filter(r=>r.league===league).sort((a,b)=>a.rank-b.rank);
 const team=(id:string)=>current.teams.find(t=>t.id===id);
 return <section className="cn-panel cn-standings" aria-labelledby="cn-standings-title">
  <div className="cn-panel-head">
   <h2 id="cn-standings-title">{current.season} K리그{league} 순위</h2>
   <div className="tabs cn-league-tabs" aria-label="리그 선택">
    {([1,2] as League[]).map(l=><button key={l} type="button" aria-pressed={league===l} className={league===l?'selected':''} onClick={()=>setLeague(l)}>K리그{l}</button>)}
   </div>
  </div>
  <div className="table-scroll">
   <table className="cn-standings-table">
    <thead><tr>
     <th className="cn-col-rank">순위</th><th className="cn-col-team">팀</th><th className="cn-col-played">경기</th><th className="cn-col-pts">승점</th>
     <th className="cn-col-opt">득점</th><th className="cn-col-opt">득실</th><th className="cn-col-opt cn-col-form">최근 5</th>
    </tr></thead>
    <tbody>{rows.map(r=>{const t=team(r.teamId);if(!t)return null;return <tr key={r.teamId} className={zoneOf(r)}>
     <td className="cn-col-rank"><b>{r.rank}</b></td>
     <td className="cn-col-team"><a className="team-link" href={'#/team/'+t.id}><Tile team={t} small/>{t.short}</a></td>
     <td className="cn-col-played">{r.played}</td>
     <td className="cn-col-pts points">{r.points}</td>
     <td className="cn-col-opt">{r.gf}</td>
     <td className="cn-col-opt">{r.gd>0?'+':''}{r.gd}</td>
     <td className="cn-col-opt cn-col-form"><Form values={r.form}/></td>
    </tr>})}</tbody>
   </table>
  </div>
  <div className="cn-panel-foot">
   <span>승점 → 다득점 → 득실차 · {current.sources['team'+league]?.asOf?.replace(/-/g,'.')} 기준</span>
   <a href="#/matches">전체 순위 · 팀 기록<ArrowRight size={14}/></a>
  </div>
 </section>;
}

// 우측: 최근 경기 (실제 종료 경기 결과만)
function RecentMatches({teams}:{teams:Team[]}){
 const {data:season}=useMatches();
 const done=useMemo(()=>[...(season?.matches||[])].filter(m=>m.status==='FT'&&m.score).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,6),[season]);
 const team=(id:string)=>teams.find(t=>t.id===id);
 return <section className="cn-panel cn-recent" aria-labelledby="cn-recent-title">
  <div className="cn-panel-head"><h2 id="cn-recent-title">최근 경기</h2>{done[0]&&<span className="cn-panel-sub">{dayLabel(done[0])} 기준</span>}</div>
  {!season&&<p className="cn-empty">경기 결과를 불러오는 중…</p>}
  {season&&done.length===0&&<p className="cn-empty">종료된 경기가 없습니다.</p>}
  {done.length>0&&<ul className="cn-match-list">{done.map(m=>{
   const h=team(m.home),a=team(m.away);
   return <li key={m.id}><a href={'#/game/'+m.id}>
    <span className="cn-match-meta"><b>{m.date.slice(5).replace('-','.')}</b><small>K리그{m.league} {m.round}R</small></span>
    <span className="cn-match-line">
     <span className="cn-match-team home"><b>{h?.short??m.home}</b>{h&&<Tile team={h} small/>}</span>
     <strong>{m.score![0]} : {m.score![1]}</strong>
     <span className="cn-match-team away">{a&&<Tile team={a} small/>}<b>{a?.short??m.away}</b></span>
    </span>
   </a></li>;
  })}</ul>}
  <div className="cn-panel-foot"><span>2026 시즌 종료 경기</span><a href="#/schedule">전체 일정·결과<ArrowRight size={14}/></a></div>
 </section>;
}

// 우측: 승강 기준 안내 (race.ts·대회요강 주석과 같은 내용)
function RulesCard(){
 return <section className="cn-panel cn-rules" aria-labelledby="cn-rules-title">
  <div className="cn-panel-head"><h2 id="cn-rules-title">승강 기준 안내</h2><Shield size={17} aria-hidden="true"/></div>
  <dl className="cn-rules-list">
   <div><dt>K리그1</dt><dd>33라운드 후 1~6위 그룹A · 7~12위 그룹B로 나눠 최종 순위를 정합니다. 12위는 K리그2로 강등됩니다.</dd></div>
   <div><dt>김천 상무</dt><dd>순위와 관계없이 자동 강등입니다. 김천이 12위가 아니면 12위가 승강 플레이오프를 치릅니다.</dd></div>
   <div><dt>K리그2</dt><dd>1·2위는 자동 승격하고, 3~6위는 준플레이오프·플레이오프를 거쳐 승격을 다툽니다.</dd></div>
  </dl>
  <div className="cn-panel-foot"><span>2026 대회요강 기준</span><a href="#/center">승강 레이스<ArrowRight size={14}/></a></div>
 </section>;
}

// 주요 소식: K리그 공식 홈페이지 구단·리그 소식
function NewsSection(){
 const {data:news,error}=useNews();
 const items=news?news.items.slice(0,5):[];
 return <section className="cn-panel cn-news" aria-labelledby="cn-news-title">
  <div className="cn-panel-head">
   <h2 id="cn-news-title"><Newspaper size={17} aria-hidden="true"/>주요 소식</h2>
   <a href="#/news">뉴스·하이라이트 전체 보기<ArrowRight size={14}/></a>
  </div>
  {!news&&!error&&<p className="cn-empty">소식을 불러오는 중…</p>}
  {error&&<p className="cn-empty">소식을 불러오지 못했습니다.</p>}
  {items.length>0&&<ul className="cn-news-list">{items.map(a=><li key={a.seq}>
   <a href={a.url} target="_blank" rel="noreferrer">
    <span className="cn-news-cat">{a.category==='club'?'구단':'리그'}</span>
    <strong>{a.title.replace(/^\[[^\]]+\]\s*_?/,'')}</strong>
    <time>{a.date?a.date.slice(5).replace('-','.'):''}</time>
    <ExternalLink size={13} aria-hidden="true"/>
   </a>
  </li>)}</ul>}
  {news&&<p className="cn-news-source">출처 K리그 공식 홈페이지 · {new Date(news.retrievedAt).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})} 기준</p>}
 </section>;
}

export default function Landing({data,current}:{data:Dataset;current:CurrentSeason}){
 const {user}=useAccount();
 const mine=clubOf(user)??undefined;
 const [league,setLeague]=useState<League>(1);
 // 기록 기준일: 공식 기록의 가장 이른 기준일(보수적 표기)을 사용한다. (2026.11.13)
 const asOf=useMemo(()=>{
  const dates=Object.values(current.sources).map(s=>s.asOf).filter(Boolean).sort();
  return (dates[0]??current.retrievedAt.slice(0,10)).replace(/-/g,'.');
 },[current]);
 return <div className="landing-page cn-home">
  <header className="cn-home-head">
   <div>
    <h1>{current.season} K리그1 · K리그2</h1>
    <p>순위 · 일정 · 기록</p>
   </div>
   <p className="cn-home-asof"><i aria-hidden="true"/>{asOf} 기준 · 공식 기록</p>
  </header>
  <MyClub data={data}/>
  <div className="cn-home-grid">
   <TeamLinks teams={current.teams} mine={mine}/>
   <StandingsPanel current={current} league={league} setLeague={setLeague}/>
   <div className="cn-home-side">
    <RecentMatches teams={current.teams}/>
    <RulesCard/>
   </div>
  </div>
  <NewsSection/>
  <p className="landing-sample-note">{current.season} 시즌 공식 순위·선수 기록 기준입니다. 기록별 기준일과 출처는 상세 화면에서 확인할 수 있습니다.</p>
 </div>;
}
