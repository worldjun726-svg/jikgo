// "MY홈" 화면: 종목별 MY팀을 고르고, 그 팀의 기록·순위·뉴스만 본다. 계정 관리는 맨 위 작은 줄에서 연다.
import {useEffect,useState} from 'react';
import {AccountManage,useAccount} from '../Account';
import {nicknameOf,signOut} from '../accountApi';
import {loadCurrentSeason,type CurrentSeason} from '../currentData';
import {dayLabel,isPostseason,resultFor,sideOf,useMatches} from '../matchData';
import {newsFor,shortTitle,useHighlights,useNews,useTeamVideos} from '../news';
import {SPORTS,type Sport} from './data';
import {FIXTURES,upcoming,type Fixture} from './fixtures';
import {LEADERS,type Origin} from './leaders';
import {LEAGUES,OFFICIAL,TABLES,TEAMS,teamById,winRate,type LeagueTable,type MyTeam} from './teams';
import {Avatar,PhotoField} from './avatar';
import {toggleTeam,useMyTeams} from './myTeams';
import {Thread} from './Reactions';
import {c,Sheet,useSheet} from './ui';

export const TeamBadge=({team,big}:{team:MyTeam;big?:boolean})=><span className={c('tbadge'+(big?' big':''))} style={{background:team.color}} aria-hidden="true">{team.code}</span>;

// ── K리그 공식 자료 → 다른 종목과 같은 순위표 모양 ──
let seasonCache:Promise<CurrentSeason>|null=null;
function useSeason(on:boolean){
 const [data,setData]=useState<CurrentSeason|null>(null),[error,setError]=useState(false);
 useEffect(()=>{if(!on)return;let alive=true;setError(false);seasonCache??=loadCurrentSeason().catch(e=>{seasonCache=null;throw e});seasonCache.then(d=>alive&&setData(d)).catch(()=>alive&&setError(true));return()=>{alive=false}},[on]);
 return {data,error};
}
function kleagueTable(data:CurrentSeason,league:1|2):LeagueTable{
 const s=data.sources['team'+league];
 return {label:`${data.season}시즌 · ${s.asOf} 기준`,source:'K리그 공식 기록',url:s.url,
  rows:data.standings.filter(r=>r.league===league).sort((a,b)=>a.rank-b.rank).map(r=>({id:r.teamId,rank:r.rank,played:r.played,w:r.wins,d:r.draws,l:r.losses,points:r.points}))};
}
const ext={target:'_blank',rel:'noreferrer'};
const Official=({sport}:{sport:Sport})=><a href={OFFICIAL[sport].url} {...ext}>{OFFICIAL[sport].name} 공식 홈페이지</a>;
const Source=({t,sport}:{t:LeagueTable;sport:Sport})=><p className={c('src')}>{t.label} · 출처 <a href={t.url} {...ext}>{t.source}</a><br/>전체 순위는 <Official sport={sport}/>에서 볼 수 있어요</p>;

// ── 기록 ──
function Record({team,table}:{team:MyTeam;table?:LeagueTable}){
 const row=table?.rows.find(r=>r.id===team.id);
 return <section aria-labelledby="my-record"><div className={c('sec-head')}><h2 id="my-record">기록</h2><span>{LEAGUES[team.league].name}</span></div>
  {row&&table?<><div className={c('stat-row')}>{([['순위',row.rank+'위'],['경기',row.played],['승',row.w],...(table.rows.some(r=>r.d)?[['무',row.d]]:[]),['패',row.l],row.points!=null?['승점',row.points]:['승률',winRate(row)]] as [string,string|number][]).map(([k,v])=><div key={k} className={c('stat')}><b>{v}</b><span>{k}</span></div>)}</div><Source t={table} sport={team.sport}/></>
   :<div className={c('empty')}>아직 이번 시즌 기록을 준비하지 못했어요.</div>}
  {team.sport==='축구'&&<SoccerDetail team={team}/>}
 </section>;
}
function SoccerDetail({team}:{team:MyTeam}){
 const {data:season}=useMatches();
 const last=(season?.matches??[]).filter(m=>m.score&&(m.home===team.id||m.away===team.id)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,5);
 return <>
  {last.length>0&&<><h3 className={c('sub-h')}>최근 경기</h3><ul className={c('rows')}>{last.map(m=>{const s=sideOf(m,team.id),r=resultFor(m,team.id)!,other=teamById(s?m.home:m.away);return <li key={m.id}><i className={c('res '+(r==='승'?'win':r==='패'?'loss':'draw'))}>{r}</i><span className={c('grow')}><b>{s?'원정':'홈'} vs {other?.short}</b><small>{dayLabel(m)}{isPostseason(m)?' · '+m.phase:''}</small></span><strong>{m.score![s]} : {m.score![1-s]}</strong></li>})}</ul></>}
 </>;
}

// ── 순위 ──
function Table({team,table}:{team:MyTeam;table?:LeagueTable}){
 if(!table)return null;
 const draws=table.rows.some(r=>r.d),points=table.rows.some(r=>r.points!=null);
 return <section aria-labelledby="my-table"><div className={c('sec-head')}><h2 id="my-table">순위</h2><span>{LEAGUES[team.league].name}</span></div>
  <table className={c('rank')}><thead><tr><th>순위</th><th>팀</th><th>경기</th><th>승</th>{draws&&<th>무</th>}<th>패</th><th>{points?'승점':'승률'}</th></tr></thead>
   <tbody>{table.rows.map(r=>{const t=teamById(r.id)!;return <tr key={r.id} className={r.id===team.id?c('me'):''} aria-current={r.id===team.id||undefined}><td>{r.rank}</td><td><span><TeamBadge team={t}/>{t.short}</span></td><td>{r.played}</td><td>{r.w}</td>{draws&&<td>{r.d}</td>}<td>{r.l}</td><td><b>{points?r.points:winRate(r)}</b></td></tr>})}</tbody></table>
  <Source t={table} sport={team.sport}/></section>;
}

// ── 선수 순위와 대표 기록 ── 자료는 leaders.ts
const From=({from,sport}:{from:Origin;sport:Sport})=><p className={c('src')}>{from.label} · 출처 <a href={from.url} {...ext}>{from.source}</a><br/>전체 기록은 <Official sport={sport}/>에서 볼 수 있어요</p>;
function Leaders({team}:{team:MyTeam}){
 const data=LEADERS[team.league],[picked,setPicked]=useState('');
 if(!data)return null;
 const list=data.ranks?.find(r=>r.name===picked)??data.ranks?.[0];
 return <>
  {list&&<section aria-labelledby="my-leaders"><div className={c('sec-head')}><h2 id="my-leaders">{data.ranks!.length>1?'선수 순위':list.name+' 순위'}</h2><span>{LEAGUES[team.league].name}</span></div>
   <div className={c('chips')} role="group" aria-label="부문" hidden={data.ranks!.length<2}>{data.ranks!.map(r=><button key={r.name} type="button" aria-pressed={r===list} className={c('chip'+(r===list?' on':''))} onClick={()=>setPicked(r.name)}>{r.name}</button>)}</div>
   <ol className={c('rows leaders')}>{list.rows.map(p=>{const t=teamById(p.team)!,no=list.rows.findIndex(x=>x.value===p.value)+1;return <li key={p.name} className={p.team===team.id?c('me'):''}><i className={c('no')}>{no}</i><TeamBadge team={t}/><span className={c('grow')}><b>{p.name}</b><small>{t.short}</small></span><strong>{p.value}</strong></li>})}</ol>
   <From from={data.ranksFrom!} sport={team.sport}/></section>}
  {data.feats&&<section aria-labelledby="my-feats"><div className={c('sec-head')}><h2 id="my-feats">{data.featsTitle??'대표 기록'}</h2><span>{LEAGUES[team.league].name}</span></div>
   <ul className={c('rows leaders')}>{data.feats.map(f=>{const t=teamById(f.team)!;return <li key={f.label+f.name} className={f.team===team.id?c('me'):''}><TeamBadge team={t}/><span className={c('grow')}><b>{f.name}</b><small>{f.label} · {t.short}</small></span>{f.value&&<strong>{f.value}</strong>}</li>})}</ul>
   <From from={data.featsFrom!} sport={team.sport}/></section>}
 </>;
}

// ── 팬 톡 ── 라운지에서 연다. 'tip:'은 예전 꿀팁 게시판에 쓴 글이다.
const TeamTalk=({team}:{team:MyTeam})=><section aria-label={team.name+' 팬 톡'}><Thread targets={['team:'+team.id,...(team.sport==='축구'?['tip:'+team.id]:[])]} head={()=><div className={c('sec-head')}><h2>팬 톡</h2><span>{team.short} 팬끼리</span></div>} placeholder={`${team.short} 팬에게 한마디`} empty="아직 글이 없어요. 첫 글을 남겨 보세요."/></section>;
export const TalkSheet=({team}:{team:MyTeam})=><Sheet label={team.name+' 팬 톡'} title={<h3 className={c('with-badge')}><TeamBadge team={team}/>{team.name}</h3>}><TeamTalk team={team}/></Sheet>;

const dateLabel=(d:string)=>new Date(d+'T00:00:00+09:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Seoul'});

// ── 뉴스 ── 축구는 K리그 공식 기사(제목과 링크만, 사진은 쓰지 않는다)와 하이라이트, 나머지 종목은 구단 공식 유튜브의 새 영상. 썸네일은 유튜브 것만 불러온다.
interface Story {key:string;title:string;date:string|null;from:string;url:string;thumb:string|null;video:boolean}
function Thumb({story,team}:{story:Story;team:MyTeam}){
 const [failed,setFailed]=useState(false);
 return <span className={c('thumb')}>{story.thumb&&!failed?<img src={story.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<TeamBadge team={team} big/>}{story.video&&<i aria-hidden="true">▶</i>}</span>;
}
function News({team}:{team:MyTeam}){
 const soccer=team.sport==='축구',{data,error}=useNews(soccer),highlights=useHighlights(soccer?team.id:undefined),videos=useTeamVideos(soccer?undefined:team.id);
 const loading=soccer?!data&&!error:!videos;
 const stories:Story[]=soccer
  ?[...(data?newsFor(team,data.items,3):[]).map(n=>({key:'n'+n.seq,title:n.title,date:n.date,from:'K리그 공식',url:n.url,thumb:null,video:false})),...(highlights??[]).map(v=>({key:'v'+v.seq,title:shortTitle(v.title),date:v.date,from:'하이라이트 영상',url:v.url,thumb:v.thumb,video:true}))].slice(0,6)
  :(videos??[]).map(v=>({key:v.id,title:v.title,date:v.date,from:'구단 공식 유튜브',url:'https://www.youtube.com/watch?v='+v.id,thumb:`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`,video:true}));
 // 맨 위 큰 자리에는 사진이 있는 소식을 둔다.
 const lead=stories.findIndex(n=>n.thumb);if(lead>0)stories.unshift(...stories.splice(lead,1));
 const q=encodeURIComponent(team.name+(team.sport==='e스포츠'?' LCK':' '+team.sport));
 return <section aria-labelledby="my-news"><div className={c('sec-head')}><h2 id="my-news">뉴스</h2><span>누르면 새 창</span></div>
  {loading?<div className={c('empty')}>소식을 불러오는 중이에요.</div>:!stories.length&&<div className={c('empty')}>아직 새 소식이 없어요.</div>}
  <div className={c('news')}>{stories.map(n=><a key={n.key} href={n.url} {...ext}><Thumb story={n} team={team}/><div><b>{n.title}</b><p>{n.date?dateLabel(n.date)+' · ':''}{n.from}</p></div></a>)}</div>
  <a className={c('more')} href={'https://search.naver.com/search.naver?where=news&sort=1&query='+q} {...ext}>네이버에서 {team.short} 기사 더 보기 ›</a></section>;
}

// ── 다음 경기 ── 축구는 공식 자료에 남은 경기가 있으면 자동으로, 나머지는 fixtures.ts
function NextGames({team}:{team:MyTeam}){
 const soccer=team.sport==='축구',{data}=useMatches(),list=FIXTURES[team.league];
 const all:Fixture[]=soccer?(data?.matches??[]).filter(m=>m.status!=='FT'&&m.date).map(m=>({date:m.date,time:m.time,a:m.home,b:m.away,venue:m.venue})):list?.games??[];
 const games=upcoming(all,team.id).slice(0,3),homeKnown=soccer||!!list?.homeKnown;
 return <section aria-labelledby="my-next"><div className={c('sec-head')}><h2 id="my-next">다음 경기</h2><span>{LEAGUES[team.league].name}</span></div>
  {games.length?<div className={c('next')}>{games.map(g=>{const home=g.a===team.id,rival=teamById(home?g.b:g.a);return rival&&<div key={g.date+g.time}><TeamBadge team={rival} big/><div><b>vs {rival.short}</b><p>{[homeKnown&&(home?'홈':'원정'),g.venue].filter(Boolean).join(' · ')||LEAGUES[team.league].name}</p></div><span><b>{dateLabel(g.date)}</b>{g.time||'시간 미정'}</span></div>})}</div>
   :<div className={c('empty')}>확인된 다음 경기가 없어요. 새 일정이 나오면 여기에 보여요.</div>}
  <p className={c('src')}>{!soccer&&list&&games.length>0&&<>{list.asOf} 기준 · 출처 <a href={list.url} {...ext}>{list.source}</a><br/></>}전체 일정은 <Official sport={team.sport}/>에서 볼 수 있어요</p></section>;
}

function TeamView({team}:{team:MyTeam}){
 const soccer=team.league==='k1'||team.league==='k2',{data,error}=useSeason(soccer);
 const table=soccer?data?kleagueTable(data,team.league==='k1'?1:2):undefined:TABLES[team.league];
 return <div className={c('grid two')}>
  <div className={c('stack')}>{soccer&&!data?<div className={c('empty')}>{error?'기록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.':'기록을 불러오는 중이에요.'}</div>:<><Record team={team} table={table}/><Table team={team} table={table}/><Leaders key={team.league} team={team}/></>}</div>
  <div className={c('stack')}><News team={team}/><NextGames team={team}/></div>
 </div>;
}

// ── MY팀 고르기 ──
function PickSheet({sport:first}:{sport:Sport}){
 const {user,ready}=useAccount(),{ids,error,ready:loaded}=useMyTeams(user,ready),{close}=useSheet();
 const [sport,setSport]=useState<Sport>(first);
 const leagues=[...new Set(TEAMS.filter(t=>t.sport===sport).map(t=>t.league))];
 return <Sheet label="MY팀 고르기" title={<h3>MY팀 고르기</h3>}>
  <div className={c('chips')} role="group" aria-label="종목">{SPORTS.map(s=><button key={s} type="button" aria-pressed={sport===s} className={c('chip'+(sport===s?' on':''))} onClick={()=>setSport(s)}>{s}</button>)}</div>
  {leagues.map(l=><div key={l}><h4 className={c('sub-h')}>{LEAGUES[l].name}</h4><div className={c('pick-grid')}>{TEAMS.filter(t=>t.league===l).map(t=>{const on=ids.includes(t.id);return <button key={t.id} type="button" aria-pressed={on} disabled={!loaded} className={c('pick'+(on?' on':''))} onClick={()=>user&&toggleTeam(user,t.id)}><TeamBadge team={t}/><span>{t.name}</span></button>})}</div></div>)}
  {error&&<p className={c('err')} role="alert">{error}</p>}
  <button type="button" className={c('primary-btn')} style={{marginTop:16}} onClick={close}>{ids.length?`완료 (${ids.length}팀)`:'닫기'}</button>
 </Sheet>;
}
function AccountSheet(){const {user}=useAccount();return <Sheet label="계정 관리" title={<h3>계정 관리</h3>}>{user&&<PhotoField user={user}/>}<AccountManage/></Sheet>}

export function MyScreen(){
 const {user,ready,openLogin}=useAccount(),{ids,ready:loaded,error}=useMyTeams(user,ready),{open}=useSheet();
 const [picked,setPicked]=useState('');
 const teams=ids.map(id=>teamById(id)!).sort((a,b)=>SPORTS.indexOf(a.sport)-SPORTS.indexOf(b.sport));
 const team=teams.find(t=>t.id===picked)??teams[0];
 const pick=()=>open(<PickSheet sport={team?.sport??'야구'}/>);
 return <>
  <div className={c('jv-head')}><h2>MY홈</h2><p>내가 응원하는 팀 소식만 모아 봐요</p></div>
  {user&&<div className={c('acct')}><Avatar user={user}/><b>{nicknameOf(user)}</b><button type="button" onClick={()=>open(<AccountSheet/>)}>계정 관리</button><button type="button" onClick={()=>signOut()}>로그아웃</button></div>}
  <div className={c('sec-head')}><h2>MY팀</h2>{user&&teams.length>0&&<button type="button" onClick={pick}>팀 추가·빼기 ›</button>}</div>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  {!ready||!loaded?<div className={c('empty')}>MY팀을 불러오는 중이에요.</div>
   :!user?<div className={c('my-empty')}><b>MY팀은 회원만 고를 수 있어요</b><p>가입하고 로그인하면 응원하는 팀을 고르고, 언제든 빼거나 바꿀 수 있어요.</p><button type="button" onClick={()=>openLogin('로그인하거나 가입하면 MY팀을 고를 수 있어요.')}>로그인·회원가입</button></div>
   :!team?<div className={c('my-empty')}><b>응원하는 팀을 골라 주세요</b><p>야구, 축구, 농구, 배구, e스포츠에서 좋아하는 팀을 모두 고를 수 있어요.</p><button type="button" onClick={pick}>MY팀 고르기</button></div>
   :<><div className={c('my-teams')} role="group" aria-label="MY팀">{teams.map(t=><div key={t.id} className={c('my-team'+(t===team?' on':''))}><button type="button" aria-pressed={t===team} onClick={()=>setPicked(t.id)}><TeamBadge team={t} big/><span><small>{t.sport}</small><b>{t.short}</b></span></button><button type="button" className={c('team-x')} aria-label={t.name+' MY팀에서 빼기'} onClick={()=>toggleTeam(user,t.id)}>×</button></div>)}</div>
    <TeamView key={team.id} team={team}/></>}
 </>;
}
