// JIKGO! 새 화면 다섯 개. 준이 준 Pickle 시안(2026-12-30)과 같은 구조·문구·모양이다. 예시 자료는 data.ts.
import {useEffect,useMemo,useState,type ReactNode} from 'react';
import {go,Tile} from '../components';
import type {CurrentSeason} from '../currentData';
import type {Team} from '../types';
import {useMatches} from '../matchData';
import {useLounge,stadiums,type LoungePost} from '../lounge';
import {FILTERS,GROUNDS,MATCHES,POSTS,SPORTS,type Filter,type Match,type Post,type Sport} from './data';
import {fieldSvg,povSvg} from './draw';
import {MatchSheet,PlaceSheet,PostSheet,ReviewSheet,since,Tag,WriteSheet} from './sheets';
import {toPost,useSaved} from './store';
import {c,useMember,useSheet} from './ui';

const inFilter=(f:Filter,p:{sport:string;tag:string})=>f==='전체'||(f==='같이봄'?p.tag==='같이봄':p.sport===f);

// 진짜 회원 글(K리그 팀·경기·동행 글) + 이 기기에 쓴 글 + 예시 글
interface Row extends Post {href?:string}
const fromReal=(p:LoungePost):Row=>({id:p.key,sport:'축구',stadium:p.venue||'K리그',tag:p.tag,hot:p.tag==='같이봄',title:p.title,body:'',author:p.author,minutesAgo:Math.max(0,Math.floor((Date.now()-new Date(p.at).getTime())/60000)),likes:0,comments:[],href:p.href});
function useRows(current:CurrentSeason){
 const {data:season}=useMatches(),saved=useSaved();
 const venues=useMemo(()=>Object.fromEntries(stadiums(current.teams,season?.matches??[]).map(s=>[s.team.id,s.venue])),[current.teams,season]);
 const {posts:real}=useLounge(season?.matches,venues);
 return {season,saved,rows:useMemo<Row[]>(()=>[...[...saved.posts.map(p=>toPost(p)),...(real??[]).map(fromReal)].sort((a,b)=>a.minutesAgo-b.minutesAgo),...POSTS],[real,saved.posts])};
}

function Tabs({value,onPick}:{value:Filter;onPick:(f:Filter)=>void}){
 return <div className={c('utabs')} role="group" aria-label="종목">{FILTERS.map(f=><button key={f} type="button" aria-pressed={value===f} className={c('utab'+(value===f?' on':''))} onClick={()=>onPick(f)}>{f}</button>)}</div>;
}
function Feed({rows,likes}:{rows:Row[];likes?:boolean}){
 const {open}=useSheet(),saved=useSaved();
 return <div className={c('feed')}>{rows.length?rows.map(p=><button key={p.id} type="button" className={c('post')} onClick={()=>p.href?location.assign(p.href):open(<PostSheet key={p.id} post={p}/>)}>
  <div className={c('post-main')}><div className={c('p-title')}><Tag p={p}/>{p.title}</div>
   <div className={c('p-meta')}><span>{p.sport} · {p.stadium}</span><span>{p.author}</span>{likes&&!p.href&&<span>추천 {p.likes+(saved.likes[p.id]?1:0)}</span>}<span>{since(p.minutesAgo)}</span></div></div>
  {!p.href&&<div className={c('p-side')}><b>{p.comments.length+(saved.comments[p.id]?.length??0)}</b><small>댓글</small></div>}
 </button>):<div className={c('empty')}>조건에 맞는 글이 없어요.</div>}</div>;
}

// 라운지 인기 토픽: 조회수가 많은 순서로 9개를 뽑아 3개씩 4.5초마다 넘긴다(개인 맞춤 추천 아님).
const HOT=[...POSTS].sort((a,b)=>(b.views??0)-(a.views??0)).slice(0,9);
const deltaKind=(d='-')=>d==='NEW'?'new':d.startsWith('▲')?'up':d.startsWith('▼')?'down':'same';
function Topics(){
 const [page,setPage]=useState(0),[hold,setHold]=useState(false),{open}=useSheet();
 useEffect(()=>{if(hold)return;const t=setInterval(()=>{if(!document.hidden)setPage(n=>(n+1)%3)},4500);return()=>clearInterval(t)},[hold]);
 return <section className={c('topics-card')} aria-labelledby="jg-topics" onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)} onFocus={()=>setHold(true)} onBlur={()=>setHold(false)}>
  <div className={c('topics-top')}><h3 id="jg-topics">라운지 인기 토픽</h3></div>
  <div className={c('topics-body')}>{HOT.slice(page*3,page*3+3).map((p,i)=><button key={p.id} type="button" className={c('topic-item')} onClick={()=>open(<PostSheet key={p.id} post={p}/>)}>
   <span className={c('topic-left')}><span className={c('topic-num')}>{page*3+i+1}</span><span className={c('topic-txt')}>{p.topic}</span></span><span className={c('t-delta '+deltaKind(p.delta))}>{p.delta}</span></button>)}</div>
 </section>;
}

const Badge=({code,color,small}:{code:string;color:string;small?:boolean})=><span className={c(small?'tbadge-sm':'tbadge')} style={{background:color}}>{code}</span>;
function MatchRow({info,today,home,away,time,sub,onClick}:{info:string;today?:boolean;home:ReactNode;away:ReactNode;time:string;sub:string;onClick:()=>void}){
 return <button type="button" className={c('match-row')} onClick={onClick}><div className={c('mr-left')}><div className={c('mr-league')}>{today&&<b>TODAY</b>}{info}</div><div className={c('mr-teams')}>{home}<span className={c('mr-vs')}>vs</span>{away}</div></div><div className={c('mr-right')}><div className={c('mr-time')}>{time}</div><div className={c('mr-lineup')}>{sub} ›</div></div></button>;
}

const GUIDE:[string,string,string,ReactNode][]=[
 ['VIEW GO!','좌석 시야','stadium',<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></>],
 ['PARK GO!','주차장','guide/parking',<><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.5 16V8h3.5a2.5 2.5 0 0 1 0 5H9.5"/></>],
 ['MAP GO!','경기장 정보','stadium/all',<><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></>],
 ['EAT GO!','주변 맛집','guide/food',<path d="M7 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M9 12v9M16 3v18M16 3c2.5 1 3 4 3 7h-3"/>],
];

export function HomeScreen({current}:{current:CurrentSeason}){
 const {season,rows}=useRows(current),{open}=useSheet();
 const [filter,setFilter]=useState<Filter>('전체');
 const today=new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
 const team=(id:string)=>current.teams.find(t=>t.id===id);
 // 오늘 진짜 K리그 경기가 있으면 예시 경기보다 먼저 보여 준다.
 const real=filter==='전체'||filter==='축구'?(season?.matches??[]).filter(m=>m.date===today):[];
 const games=MATCHES.filter(m=>filter==='전체'||filter==='같이봄'||m.sport===filter);
 const side=(id:string)=>{const t=team(id);return t?<><Tile team={t as Team} small/><span>{t.short}</span></>:<span>{id}</span>};
 return <>
  <section className={c('hero-v2')}><div><h1>직관<em>ㄱ?</em></h1><p className={c('hero-sub')}>집관 말고, 직관</p></div></section>
  <Tabs value={filter} onPick={setFilter}/>
  <Topics/>
  <div className={c('grid home-split')}>
   <section><div className={c('lounge-head')}><h2>직고 라운지</h2><div className={c('sort-row')}><a className={c('sort-btn')} style={{color:'var(--sub)'}} href="#/posts">전체 글 보기 ›</a></div></div>
    <Feed rows={rows.filter(p=>inFilter(filter,p)).slice(0,5)}/></section>
   <aside>
    <div style={{marginBottom:26}}><div className={c('sec-head')}><h2>경기 일정</h2><a href="#/games">전체 일정 ›</a></div>
     <div className={c('matches-plain')}>{[
      ...real.map(m=><MatchRow key={m.id} today info={`K리그${m.league} · ${m.venue}`} home={side(m.home)} away={side(m.away)} time={m.score?m.score.join(' : '):m.time} sub="경기 정보" onClick={()=>go('game/'+m.id)}/>),
      ...games.map(m=><MatchRow key={m.id} today={m.today} info={m.league+' · '+m.venue} home={<><Badge small code={m.homeCode} color={m.homeColor}/><span>{m.home}</span></>} away={<><Badge small code={m.awayCode} color={m.awayColor}/><span>{m.away}</span></>} time={m.time} sub="라인업" onClick={()=>open(<MatchSheet match={m}/>)}/>),
     ].slice(0,3)}</div></div>
    <div className={c('jg-card')}><h2>직관 가이드</h2><div className={c('jg-grid')}>{GUIDE.map(([t,s,to,icon])=><a key={t} className={c('jg-tile')} href={'#/'+to}><svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg><div><b>{t}</b><span>{s}</span></div></a>)}</div></div>
   </aside>
  </div>
 </>;
}

export function BoardScreen({current}:{current:CurrentSeason}){
 const {rows,saved}=useRows(current);
 const [filter,setFilter]=useState<Filter>('전체'),[sort,setSort]=useState<'hot'|'new'>('new'),[q,setQ]=useState('');
 const word=q.trim().toLowerCase(),likes=(p:Row)=>p.likes+(saved.likes[p.id]?1:0);
 const list=rows.filter(p=>inFilter(filter,p)&&(!word||(p.title+p.body+p.stadium+p.sport+p.author).toLowerCase().includes(word)));
 if(sort==='hot')list.sort((a,b)=>likes(b)-likes(a));
 return <>
  <div className={c('jv-head')}><h2>라운지<em>.</em></h2><p>직관 후기, 시야 질문, 오늘 응원 떡밥</p></div>
  <Tabs value={filter} onPick={setFilter}/>
  <div className={c('toolbar')} style={{margin:'0 0 12px'}}><input className={c('search')} id="jg-search" type="search" aria-label="글 검색" placeholder="경기장·구역·팀·제목 검색" value={q} onChange={e=>setQ(e.target.value)}/></div>
  <div className={c('lounge-head')} style={{marginBottom:8}}><span style={{fontSize:13,color:'var(--muted)',fontWeight:700}}>{list.length}개 글</span>
   <div className={c('sort-row')}>{([['hot','인기글'],['new','최신글']] as const).map(([id,l])=><button key={id} type="button" aria-pressed={sort===id} className={c('sort-btn'+(sort===id?' on':''))} onClick={()=>setSort(id)}>{l}</button>)}</div></div>
  <Feed rows={list} likes/>
  <div style={{marginTop:22}}><div className={c('sec-head')}><h2>K리그 팀 라운지</h2></div><div className={c('more')}><a className={c('chip')} href="#/lounge">팀별 꿀팁·질문</a><a className={c('chip')} href="#/meet">직관 동행·양도</a></div></div>
 </>;
}

const groundsOf=(sport:Sport)=>Object.entries(GROUNDS).filter(([,g])=>g.sport===sport);
export function SeatScreen(){
 const [groundId,setGround]=useState('jamsil'),[zoneId,setZone]=useState('1b');
 const {open}=useSheet(),{guard}=useMember(),saved=useSaved();
 const g=GROUNDS[groundId],zone=g.zones.find(z=>z.id===zoneId)??g.zones[0];
 const pick=(id:string)=>{setGround(id);setZone(GROUNDS[id].zones[0].id)};
 const reviews=[...(saved.reviews[groundId+'_'+zone.id]??[]),...zone.sampleRev];
 return <>
  <div className={c('jv-head')}><h2>직고뷰<em>.</em></h2><p>경기장 구조부터 좌석별 실제 시야까지</p></div>
  <div className={c('chips')} style={{marginTop:16}} role="group" aria-label="종목">{SPORTS.map(s=><button key={s} type="button" aria-pressed={g.sport===s} className={c('chip'+(g.sport===s?' on':''))} onClick={()=>pick(groundsOf(s)[0][0])}>{s}</button>)}</div>
  <select className={c('jv-select')} aria-label="경기장 선택" value={groundId} onChange={e=>pick(e.target.value)}>{groundsOf(g.sport).map(([id,x])=><option key={id} value={id}>{x.name}</option>)}</select>
  <div className={c('grid two')}>
   <div><div className={c('sec-head')}><h2>좌석 배치도</h2><span>구역을 눌러보세요</span></div>
    <div className={c('jv-map-wrap')}><svg viewBox="0 0 400 264" role="group" aria-label={g.name+' 구역 배치도'}><g dangerouslySetInnerHTML={{__html:fieldSvg(g.sport)}}/>
     {g.zones.map(z=>{const on=z.id===zone.id;return <g key={z.id} className={c('zone')} role="button" tabIndex={0} aria-pressed={on} aria-label={z.label} onClick={()=>setZone(z.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setZone(z.id)}}}>
      <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="10" fill={z.fill} stroke={z.stroke} strokeWidth={on?3:1.5}/><text x={z.x+z.w/2} y={z.y+z.h/2+4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={on?'#E84A27':'#111318'}>{z.label}</text></g>})}</svg></div>
    <div className={c('jv-legend')}>{[['#E84A27','홈 응원석'],['#94A3B8','원정·일반석'],['#0F766E','테이블·중앙석']].map(([bg,l])=><span key={l}><i style={{background:bg}}/>{l}</span>)}</div></div>
   <div><div className={c('sec-head')}><h2>선택한 구역</h2><span>시야 · 후기</span></div>
    <div className={c('jv-card')}><div className={c('jv-pov')}><div dangerouslySetInnerHTML={{__html:povSvg(g.sport,zone)}}/><span className={c('jv-pill')}>{zone.label}</span><span className={c('jv-count')}>사진 {zone.photos}장 (예시)</span></div>
     <div className={c('jv-body')}><div className={c('jv-title-row')}><h3>{zone.label}</h3><span className={c('jv-rating')}>★ {zone.rating}</span></div><div className={c('jv-sub')}>{g.name} · 예시 정보</div>
      {[['시야',zone.view],['분위기',zone.mood],['직관 팁',zone.tip],['편의시설',zone.facility]].map(([k,v])=><div key={k} className={c('zone-row')}><span>{k}</span><span>{v}</span></div>)}
      <div className={c('jv-btns')}><button type="button" className={c('jv-btn-primary')} onClick={()=>guard(()=>open(<ReviewSheet ground={g} groundId={groundId} zone={zone}/>))}>후기 남기기</button>
       <button type="button" className={c('jv-btn-ghost')} onClick={()=>guard(()=>open(<WriteSheet preset={{sport:g.sport,stadium:g.name,tag:'시야',title:`${g.name} ${zone.label} 시야 질문`}}/>))}>라운지에 질문</button></div></div></div>
    <div className={c('jv-reviews')}><div className={c('sec-head')}><h2>직관 후기</h2><span>{reviews.length}건</span></div>{reviews.map((r,i)=><div key={i} className={c('jv-rev')}><div className={c('jv-rev-top')}><b>{r.who}</b><span>★ {r.star}</span></div><p>{r.text}</p></div>)}</div></div>
  </div>
 </>;
}

export function GamesScreen(){
 const [filter,setFilter]=useState<Filter>('전체'),{open}=useSheet();
 const list=MATCHES.filter(m=>inFilter(filter,{sport:m.sport,tag:''}));
 const team=(m:Match,away?:boolean)=><div className={c('team-side'+(away?' away':''))}><Badge code={away?m.awayCode:m.homeCode} color={away?m.awayColor:m.homeColor}/><span className={c('tname')}>{away?m.away:m.home}</span></div>;
 return <>
  <div className={c('sec-head')}><h2>경기 일정 · 라인업</h2><span>카드를 누르면 선발 라인업</span></div>
  <div className={c('toolbar')}><div className={c('chips')} role="group" aria-label="종목">{(['전체',...SPORTS] as Filter[]).map(f=><button key={f} type="button" aria-pressed={filter===f} className={c('chip'+(filter===f?' on':''))} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
  <div className={c('matches-card')}>{list.map(m=><button key={m.id} type="button" className={c('match-v2')} onClick={()=>open(<MatchSheet match={m}/>)}>
   <div className={c('m2-top')}><span>{m.league}</span><span className={c('t')}>{m.time}</span></div><div className={c('m2-mid')}>{team(m)}<span className={c('m2-vs')}>VS</span>{team(m,true)}</div><div className={c('m2-venue')}>{m.venue}</div></button>)}</div>
  <span className={c('demo-note')} style={{marginTop:12}}>일정·라인업은 화면 예시용 샘플 데이터예요.</span>
  <div style={{marginTop:26}}><div className={c('sec-head')}><h2>K리그 실제 기록</h2><span>공식 기록</span></div><div className={c('more')}>{[['schedule','일정·결과'],['matches','순위'],['center','승강 레이스'],['players','선수 기록'],['live','라이브 스코어'],['news','뉴스']].map(([h,l])=><a key={h} className={c('chip')} href={'#/'+h}>{l}</a>)}</div></div>
 </>;
}

export function GuideScreen({focus}:{focus?:string}){
 const [groundId,setGround]=useState('jamsil'),{open}=useSheet();
 const g=GROUNDS[groundId];
 useEffect(()=>{if(focus)document.getElementById('jg-'+focus)?.scrollIntoView({block:'center'})},[focus]);
 const list=(kind:'food'|'parking',title:string,note:string)=><section id={'jg-'+kind}><div className={c('sec-head')}><h2>{title}</h2><span>{note}</span></div><div className={c('item-list')}>{g[kind].map(p=><button key={p.name} type="button" className={c('item item-btn')} onClick={()=>open(<PlaceSheet ground={g} place={p}/>)}><div><b>{p.name}</b><p>{p.desc}</p></div><span className={c('meta'+(p.ok?' ok':''))}>{p.meta} ›</span></button>)}</div></section>;
 return <>
  <div className={c('sec-head')}><h2>주변 맛집 · 주차장 안내</h2><span>{g.city}</span></div>
  <div className={c('chips')} style={{marginBottom:14}} role="group" aria-label="경기장">{Object.entries(GROUNDS).map(([id,x])=><button key={id} type="button" aria-pressed={id===groundId} className={c('chip'+(id===groundId?' on':''))} onClick={()=>setGround(id)}>{x.name}</button>)}</div>
  <p style={{fontSize:12.5,color:'var(--muted)',margin:'-4px 0 12px'}}>식당·주차장을 누르면 해당 위치 지도가 카드로 열려요.</p>
  <div className={c('grid two')}>{list('food','주변 맛집','도보·근처')}{list('parking','주차장 · 교통','당일 팁')}</div>
  <span className={c('demo-note')} style={{marginTop:12}}>식당 위치·주소는 Google 지도 기준이에요. 혼잡도와 팁은 예시예요.</span>
 </>;
}

export function WriteFab(){
 const {open}=useSheet(),{guard}=useMember();
 return <button type="button" className={c('fab')} aria-label="글쓰기" onClick={()=>guard(()=>open(<WriteSheet/>))}><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>;
}
export const Foot=()=><div className={c('foot')}><p>종목별 글·경기·좌석 정보는 화면을 보여 주기 위한 예시예요. K리그 기록은 공식 기록이에요.</p><a href="#/terms">이용약관</a><a href="#/privacy">개인정보 처리방침</a></div>;
