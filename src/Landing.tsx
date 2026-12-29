import {useEffect,useMemo,useState,type ReactNode} from 'react';
import {ChevronRight,Plus} from 'lucide-react';
import type {League,Team} from './types';
import type {CurrentSeason} from './currentData';
import {Tile,go} from './components';
import {useMatches,type SeasonMatch} from './matchData';
import {useAccount} from './Account';
import {clubOf,listFavorites} from './accountApi';
import {useLounge,stadiums,examplePosts,topTopics,ago,type LoungePost} from './lounge';
import {EXAMPLE_GAMES,SPORTS,sportLabel,type SportId} from './examples';
import {ExampleMark} from './ExamplePages';

// JIKGO! 홈 — 준의 모바일 시안 그대로, 넓은 화면은 같은 조각을 3단으로 편다(docs/PRD.md 7장).
//   모바일: 소개 → 종목 탭 → 직관 라운지 → 오늘의 경기 → 경기장 한눈에 → 토픽 → 기록 바로가기
//   데스크톱: 왼쪽 내 팀·종목 갤러리 / 가운데 라운지·경기장 / 오른쪽 오늘의 경기·토픽
// 실제 자료가 있는 종목은 축구(K리그)뿐이라 나머지는 예시 자료(examples.ts)로 채우고 "예시" 표시를 붙인다.
type Tab='all'|'mine'|SportId;

// 내 팀 = MY 팀(가입할 때 고른 구단) + 응원팀으로 저장한 구단
function useMyTeams(teams:Team[]){
 const {user}=useAccount();
 const [saved,setSaved]=useState<string[]>([]);
 useEffect(()=>{let alive=true;setSaved([]);if(user)listFavorites(user.id).then(f=>{if(alive)setSaved(f.filter(x=>x.kind==='team').map(x=>x.item_id))}).catch(()=>{});return()=>{alive=false}},[user?.id]);
 const club=clubOf(user);
 return useMemo(()=>[...new Set([club,...saved])].map(id=>teams.find(t=>t.id===id)).filter((t):t is Team=>!!t),[club,saved,teams]);
}

function Section({id,title,link,children,className='',rule,example}:{id:string;title:string;link?:[string,string];children:ReactNode;className?:string;rule?:boolean;example?:boolean}){
 return <section className={'jk-sec '+className} aria-labelledby={id}>
  <div className={'jk-sec-head'+(rule?' ruled':'')}><h2 id={id}>{title}{example&&<ExampleMark/>}</h2>{link&&<a href={link[0]}>{link[1]}<ChevronRight size={14} aria-hidden="true"/></a>}</div>
  {children}
 </section>;
}

function MyGalleries({mine}:{mine:Team[]}){
 return <Section id="jk-my" title="내 팀 갤러리">
  <ul className="jk-my-list">
   {mine.map(t=><li key={t.id}><a href={'#/lounge/'+t.id}><Tile team={t} small/>{t.short}</a></li>)}
   <li><a className="jk-add" href={mine.length?'#/matches':'#/finder'}><Plus size={15} aria-hidden="true"/>{mine.length?'팀 추가':'내 팀 찾기'}</a></li>
  </ul>
 </Section>;
}

function SportGalleries({teams}:{teams:Team[]}){
 return <Section id="jk-sports" title="종목 갤러리">
  <ul className="jk-sports">{SPORTS.map(s=><li key={s.id}>
   <a className="jk-sport-row" href={'#/posts/'+s.id}><i className={'jk-dot '+s.id} aria-hidden="true"/>{s.label}</a>
   {s.id==='football'&&([1,2] as League[]).map(l=>{const list=teams.filter(t=>t.league===l);return <details key={l}><summary>K리그{l}<small>{list.length}팀</small></summary>
    <ul>{list.map(t=><li key={t.id}><a href={'#/lounge/'+t.id}><Tile team={t} small/>{t.short}</a></li>)}</ul></details>})}
  </li>)}</ul>
 </Section>;
}

// 글 목록: 휴대폰은 두 줄 목록, 넓은 화면은 표처럼 칸을 나눈다.
function Lounge({posts,tab,setTab,mine,limit,all}:{posts:LoungePost[];tab:Tab;setTab:(t:Tab)=>void;mine:Team[];limit?:number;all?:boolean}){
 const rows=posts.filter(p=>tab==='all'||(tab==='mine'?p.teams.some(id=>mine.some(t=>t.id===id)):p.sport===tab)).slice(0,limit);
 // 전부 예시면 제목에 한 번만, 진짜 글과 섞이면 예시 글마다 표시한다.
 const allExample=!!rows.length&&rows.every(p=>p.example);
 const tabs:[Tab,string][]=[['all','전체'],...(mine.length?[['mine','내 팀'] as [Tab,string]]:[]),...SPORTS.map((s):[Tab,string]=>[s.id,s.label])];
 return <div className="jk-lounge">
  <div className="jk-tabs" role="group" aria-label="종목">{tabs.map(([id,label])=><button key={id} type="button" aria-pressed={tab===id} className={tab===id?'on':''} onClick={()=>setTab(id)}>{label}</button>)}</div>
  <Section id="jk-lounge" title={all?'전체 글':'실시간 직관 라운지'} link={all?undefined:['#/posts','전체 글']} example={allExample} rule>
   {!rows.length?<div className="jk-empty"><b>아직 내 팀 글이 없어요.</b><span>첫 글을 남겨 보세요.</span></div>:<ul className="jk-posts">{rows.map(p=><li key={p.key}><a href={p.href}>
    <span className="jk-post-title"><em className={'jk-tag'+(HOT_TAGS.includes(p.tag)?' hot':'')}>{p.tag}</em>{p.title}{p.example&&!allExample&&<ExampleMark/>}</span>
    <span className="jk-post-meta"><span>{sportLabel(p.sport)}{p.venue&&' · '+shortVenue(p.venue)}</span><span>{p.author}</span><time dateTime={p.at}>{ago(p.at)}</time></span>
    <span className="jk-post-count">{p.comments!=null&&<><b>{p.comments}</b>댓글</>}</span>
   </a></li>)}</ul>}
  </Section>
 </div>;
}
const HOT_TAGS=['인기','같이봄','양도'];
const shortVenue=(v:string)=>v.replace(/\s*(월드컵|종합|축구\s*전용|전용|시민)?\s*(축구\s*)?(경기장|운동장|구장)$/,'').trim()||v;

const kstToday=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
// 오늘 실제 K리그 경기가 있으면 위에 보여 주고, 다른 종목은 예시 경기로 채운다.
function TodayGames({matches,teams,mine}:{matches?:SeasonMatch[];teams:Team[];mine:Team[]}){
 const today=kstToday(),isMine=(m:SeasonMatch)=>mine.some(t=>t.id===m.home||t.id===m.away);
 const now=(matches??[]).filter(m=>m.date===today).sort((a,b)=>Number(isMine(b))-Number(isMine(a))||a.time.localeCompare(b.time));
 const name=(id:string)=>teams.find(t=>t.id===id)?.short??id;
 const row=(key:string,href:string,info:ReactNode,home:string,away:string,side:string,sub:string)=><li key={key}><a href={href}>
  <span className="jk-game-info"><small>{info}</small><b>{home}<i>vs</i>{away}</b></span><span className="jk-game-side"><b>{side}</b><small>{sub}<ChevronRight size={13} aria-hidden="true"/></small></span></a></li>;
 return <Section id="jk-today" title="오늘의 경기" link={['#/schedule','전체 일정']} example={!now.length}>
  <ul className="jk-games">
   {now.map(m=>row(m.id,'#/game/'+m.id,<>TODAY K리그{m.league} · {shortVenue(m.venue)}{isMine(m)&&<em>내 팀</em>}</>,name(m.home),name(m.away),m.score?`${m.score[0]} : ${m.score[1]}`:m.time,m.status==='FT'?'경기 종료':'경기 정보'))}
   {EXAMPLE_GAMES.map((g,i)=>row(g.id,'#/lineup/'+g.id,<>{i||now.length?'':'TODAY '}{g.league} · {g.venue}{now.length>0&&<ExampleMark/>}</>,g.home,g.away,g.time,'라인업'))}
  </ul>
 </Section>;
}

const GROUND_CARDS:[title:string,sub:string,href:string][]=[
 ['경기장 구조 · 뷰','구역별 시야','#/stadium/view'],['주변 맛집','도보 10분 이내','#/stadium/food'],
 ['주차장 안내','만차 시간 · 우회','#/stadium/parking'],['라인업 · 일정','K리그 일정과 예매','#/schedule'],
];
function Grounds({count}:{count:number}){
 return <Section id="jk-grounds" title="경기장 한눈에" link={['#/stadium/all',count?count+'개 구장':'전체 구장']}>
  <ul className="jk-cards">{GROUND_CARDS.map(([t,s,h])=><li key={t}><a href={h}><b>{t}</b><small>{s}</small></a></li>)}</ul>
 </Section>;
}

// 인기 토픽: 조회수가 많은 글 순서
function Topics({posts}:{posts:LoungePost[]}){
 const top=topTopics(posts,3);
 return <div className="jk-topic-band"><section className="jk-topic-card" aria-labelledby="jk-topics"><h2 id="jk-topics">라운지 인기 토픽{top.some(p=>p.example)&&<ExampleMark/>}</h2>
  <ol>{top.map((p,i)=><li key={p.key}><a href={p.href}><b>{i+1}</b><span>{p.title}</span><small>조회 {p.views!.toLocaleString('ko-KR')}</small></a></li>)}</ol></section></div>;
}

const RECORDS:[string,string][]=[['#/matches','순위'],['#/center','승강 레이스'],['#/players','선수 기록'],['#/news','뉴스'],['#/finder','나의 팀 찾기'],['#/meet','동행·양도']];

function useHome(current:CurrentSeason){
 const {data:season}=useMatches();
 const teams=current.teams,mine=useMyTeams(teams);
 const grounds=useMemo(()=>stadiums(teams,season?.matches??[]),[teams,season]);
 const venues=useMemo(()=>Object.fromEntries(grounds.map(s=>[s.team.id,s.venue])),[grounds]);
 const {posts:real}=useLounge(season?.matches,venues);
 const posts=useMemo(()=>[...(real??[]),...examplePosts()],[real]);
 return {season,teams,mine,grounds,posts};
}

// 전체 글 (#/posts, #/posts/<종목>)
export function PostsPage({current,sport}:{current:CurrentSeason;sport?:string}){
 const {mine,posts}=useHome(current);
 const tab:Tab=SPORTS.some(s=>s.id===sport)||(sport==='mine'&&mine.length)?sport as Tab:'all';
 return <div className="jk-home jk-posts-page"><Lounge posts={posts} tab={tab} setTab={t=>go('posts'+(t==='all'?'':'/'+t))} mine={mine} all/></div>;
}

export default function Landing({current}:{current:CurrentSeason}){
 const {season,teams,mine,grounds,posts}=useHome(current);
 const [picked,setTab]=useState<Tab>('all');
 const tab=picked==='mine'&&!mine.length?'all':picked;
 return <div className="jk-home">
  <header className="jk-hero"><h1>직관 ㄱ? <span>JIKGO!</span></h1><p>야구·축구·농구·배구. 자리 뷰, 라인업, 주차·맛집부터 오늘 응원 떡밥까지.</p>
   <nav aria-label="경기장 정보 바로가기"><a href="#/stadium/view">좌석 뷰 검색</a><a href="#/stadium/food">주변 맛집</a><a href="#/stadium/parking">주차장 안내</a></nav></header>
  <div className="jk-grid">
   <aside className="jk-left" aria-label="갤러리"><MyGalleries mine={mine}/><SportGalleries teams={teams}/></aside>
   <Lounge posts={posts} tab={tab} setTab={setTab} mine={mine} limit={5}/>
   <div className="jk-games-area"><TodayGames matches={season?.matches} teams={teams} mine={mine}/></div>
   <div className="jk-grounds-area"><Grounds count={new Set(grounds.map(g=>g.venue)).size}/></div>
   <Topics posts={posts}/>
  </div>
  <Section id="jk-records" title="K리그 기록" className="jk-records"><ul>{RECORDS.map(([h,l])=><li key={h}><a href={h}>{l}</a></li>)}</ul></Section>
 </div>;
}
