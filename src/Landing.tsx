import {useEffect,useMemo,useState,type ReactNode} from 'react';
import {ChevronRight,Plus} from 'lucide-react';
import type {League,Team} from './types';
import type {CurrentSeason} from './currentData';
import {Tile,go} from './components';
import {useMatches,dayLabel,type SeasonMatch} from './matchData';
import {useAccount} from './Account';
import {clubOf,listFavorites} from './accountApi';
import {useLounge,stadiums,ago,type LoungePost} from './lounge';

// JIKGO! 홈 — 준의 모바일 시안 그대로, 넓은 화면은 같은 조각을 3단으로 편다(docs/PRD.md 7장).
//   모바일: 소개 → 종목 탭 → 직관 라운지 → 오늘의 경기 → 경기장 한눈에 → 토픽 → 기록 바로가기
//   데스크톱: 왼쪽 내 팀·종목 갤러리 / 가운데 라운지·경기장 / 오른쪽 오늘의 경기·토픽
// 자료가 있는 종목은 축구(K리그)뿐이다. 아직 없는 것은 "준비 중"으로 두고 글·숫자를 지어내지 않는다.
type SportId='baseball'|'football'|'basketball'|'volleyball';
const SPORTS:{id:SportId;label:string;ready:boolean}[]=[
 {id:'baseball',label:'야구',ready:false},{id:'football',label:'축구',ready:true},{id:'basketball',label:'농구',ready:false},{id:'volleyball',label:'배구',ready:false},
];
type Tab='all'|'mine'|SportId;
const Soon=()=><em className="jk-soon">준비 중</em>;

// 내 팀 = MY 팀(가입할 때 고른 구단) + 응원팀으로 저장한 구단
function useMyTeams(teams:Team[]){
 const {user}=useAccount();
 const [saved,setSaved]=useState<string[]>([]);
 useEffect(()=>{let alive=true;setSaved([]);if(user)listFavorites(user.id).then(f=>{if(alive)setSaved(f.filter(x=>x.kind==='team').map(x=>x.item_id))}).catch(()=>{});return()=>{alive=false}},[user?.id]);
 const club=clubOf(user);
 return useMemo(()=>[...new Set([club,...saved])].map(id=>teams.find(t=>t.id===id)).filter((t):t is Team=>!!t),[club,saved,teams]);
}

function Section({id,title,link,children,className='',rule}:{id:string;title:string;link?:[string,string];children:ReactNode;className?:string;rule?:boolean}){
 return <section className={'jk-sec '+className} aria-labelledby={id}>
  <div className={'jk-sec-head'+(rule?' ruled':'')}><h2 id={id}>{title}</h2>{link&&<a href={link[0]}>{link[1]}<ChevronRight size={14} aria-hidden="true"/></a>}</div>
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
   <div className={'jk-sport-row'+(s.ready?'':' off')}><i className={'jk-dot '+s.id} aria-hidden="true"/>{s.label}{!s.ready&&<Soon/>}</div>
   {s.ready&&([1,2] as League[]).map(l=>{const list=teams.filter(t=>t.league===l);return <details key={l}><summary>K리그{l}<small>{list.length}팀</small></summary>
    <ul>{list.map(t=><li key={t.id}><a href={'#/lounge/'+t.id}><Tile team={t} small/>{t.short}</a></li>)}</ul></details>})}
  </li>)}</ul>
 </Section>;
}

// 글 목록: 휴대폰은 두 줄 목록, 넓은 화면은 표처럼 칸을 나눈다. 댓글·추천 수는 아직 기능이 없어 보여 주지 않는다.
function Lounge({posts,error,tab,setTab,mine,write}:{posts:LoungePost[]|null;error:boolean;tab:Tab;setTab:(t:Tab)=>void;mine:Team[];write:()=>void}){
 const sport=SPORTS.find(s=>s.id===tab);
 const rows=(posts??[]).filter(p=>tab!=='mine'||p.teams.some(id=>mine.some(t=>t.id===id))).slice(0,12);
 const tabs:[Tab,string][]=[['all','전체'],...(mine.length?[['mine','내 팀'] as [Tab,string]]:[]),...SPORTS.map((s):[Tab,string]=>[s.id,s.label])];
 const empty=sport&&!sport.ready?<><b>{sport.label} 라운지는 준비 중이에요.</b><span>지금은 축구(K리그) 글만 볼 수 있어요.</span></>
  :error?<><b>글을 불러오지 못했어요.</b><span>잠시 후 자동으로 다시 불러와요.</span></>
  :posts===null?<span>글을 불러오는 중…</span>
  :!rows.length?<><b>아직 올라온 글이 없어요.</b><span>직관 꿀팁이나 궁금한 점을 첫 글로 남겨 보세요.</span><button className="button primary" onClick={write}>첫 글 쓰기</button></>:null;
 return <div className="jk-lounge">
  <div className="jk-tabs" role="group" aria-label="종목">{tabs.map(([id,label])=><button key={id} type="button" aria-pressed={tab===id} className={tab===id?'on':''} onClick={()=>setTab(id)}>{label}</button>)}</div>
  <Section id="jk-lounge" title="실시간 직관 라운지" link={['#/lounge','전체 글']} rule>
   {empty?<div className="jk-empty">{empty}</div>:<ul className="jk-posts">{rows.map(p=><li key={p.key}><a href={p.href}>
    <span className="jk-post-title"><em className={'jk-tag'+(MEET_TAGS.includes(p.tag)?' hot':'')}>{p.tag}</em>{p.title}</span>
    <span className="jk-post-meta"><span>축구{p.venue&&' · '+shortVenue(p.venue)}</span><span>{p.author}</span><time dateTime={p.at}>{ago(p.at)}</time></span>
   </a></li>)}</ul>}
  </Section>
 </div>;
}
const MEET_TAGS=['같이봄','양도'];
const shortVenue=(v:string)=>v.replace(/\s*(월드컵|종합|축구\s*전용|전용|시민)?\s*(축구\s*)?(경기장|운동장|구장)$/,'').trim()||v;

const kstToday=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Seoul'});
function TodayGames({matches,teams,mine,failed}:{matches?:SeasonMatch[];teams:Team[];mine:Team[];failed:boolean}){
 const today=kstToday(),isMine=(m:SeasonMatch)=>mine.some(t=>t.id===m.home||t.id===m.away);
 const sorted=[...(matches??[])].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 const now=sorted.filter(m=>m.date===today).sort((a,b)=>Number(isMine(b))-Number(isMine(a)));
 const next=sorted.filter(m=>m.status==='NS'&&m.date>today).slice(0,3),last=sorted.filter(m=>m.status==='FT').slice(-3).reverse();
 const list=now.length?now:next.length?next:last;
 const name=(id:string)=>teams.find(t=>t.id===id)?.short??id;
 return <Section id="jk-today" title="오늘의 경기" link={['#/schedule','전체 일정']}>
  {failed?<p className="jk-note">경기 일정을 불러오지 못했어요.</p>:!matches?<p className="jk-note">불러오는 중…</p>:<>
   {!now.length&&<p className="jk-note">오늘은 K리그 경기가 없어요. {next.length?'다음 경기예요.':list.length?'최근 경기 결과예요.':''}</p>}
   <ul className="jk-games">{list.map(m=><li key={m.id}><a href={'#/game/'+m.id}>
    <span className="jk-game-info"><small>{m.date===today&&'TODAY '}K리그{m.league} · {shortVenue(m.venue)}{isMine(m)&&<em>내 팀</em>}</small><b>{name(m.home)}<i>vs</i>{name(m.away)}</b></span>
    <span className="jk-game-side"><b>{m.score?`${m.score[0]} : ${m.score[1]}`:m.time}</b><small>{m.date===today?(m.status==='FT'?'경기 종료':'경기 정보'):dayLabel(m)}<ChevronRight size={13} aria-hidden="true"/></small></span>
   </a></li>)}</ul></>}
 </Section>;
}

// 경기장 한눈에: 시야·맛집·주차는 아직 자료가 없어 "준비 중"으로 표시한다.
const GROUND_CARDS:[title:string,sub:string,href:string,ready:boolean][]=[
 ['경기장 구조 · 뷰','구역별 시야 사진','#/stadium',false],['주변 맛집','도보 10분 이내','#/stadium',false],
 ['주차장 안내','만차 시간 · 우회','#/stadium',false],['일정 · 예매','K리그 일정, 공식 예매처','#/schedule',true],
];
function Grounds({count}:{count:number}){
 return <Section id="jk-grounds" title="경기장 한눈에" link={['#/stadium',count?count+'개 구장':'전체 구장']}>
  <ul className="jk-cards">{GROUND_CARDS.map(([t,s,h,ready])=><li key={t}><a href={h}><b>{t}</b><small>{s}</small>{!ready&&<Soon/>}</a></li>)}</ul>
 </Section>;
}

// 시안의 토픽 세 개를 이미 있는 화면으로 연결한다. 추천·조회 수가 없으므로 "인기"라고 쓰지 않는다.
const TOPICS:[string,string][]=[['첫 직관 준비물 추천','#/lounge'],['응원석 vs 일반석','#/lounge'],['직관 메이트 구해요','#/meet']];
function Topics(){
 return <div className="jk-topic-band"><section className="jk-topic-card" aria-labelledby="jk-topics"><h2 id="jk-topics">라운지 추천 토픽</h2>
  <ol>{TOPICS.map(([t,h],i)=><li key={t}><a href={h}><b>{i+1}</b>{t}</a></li>)}</ol></section></div>;
}

const RECORDS:[string,string][]=[['#/matches','순위'],['#/center','승강 레이스'],['#/players','선수 기록'],['#/news','뉴스'],['#/finder','나의 팀 찾기'],['#/meet','동행·양도']];

export default function Landing({current}:{current:CurrentSeason}){
 const {data:season,error}=useMatches();
 const [tab,setTab]=useState<Tab>('all');
 const teams=current.teams,mine=useMyTeams(teams);
 const grounds=useMemo(()=>stadiums(teams,season?.matches??[]),[teams,season]);
 const venues=useMemo(()=>Object.fromEntries(grounds.map(s=>[s.team.id,s.venue])),[grounds]);
 const {posts,error:loungeError}=useLounge(season?.matches,venues);
 const {user,openLogin}=useAccount();
 const write=()=>user?go('lounge'+(mine[0]?'/'+mine[0].id:'')):openLogin('글을 쓰려면 로그인해 주세요.');
 useEffect(()=>{if(tab==='mine'&&!mine.length)setTab('all')},[tab,mine]);
 return <div className="jk-home">
  <header className="jk-hero"><h1>직관 ㄱ? <span>JIKGO!</span></h1><p>야구·축구·농구·배구. 자리 뷰, 라인업, 주차·맛집부터 오늘 응원 떡밥까지.</p>
   <nav aria-label="경기장 정보 바로가기">{['좌석 뷰 검색','주변 맛집','주차장 안내'].map(t=><a key={t} href="#/stadium">{t}</a>)}</nav></header>
  <div className="jk-grid">
   <aside className="jk-left" aria-label="갤러리"><MyGalleries mine={mine}/><SportGalleries teams={teams}/></aside>
   <Lounge posts={posts} error={loungeError||!!error} tab={tab} setTab={setTab} mine={mine} write={write}/>
   <div className="jk-games-area"><TodayGames matches={season?.matches} teams={teams} mine={mine} failed={!!error}/></div>
   <div className="jk-grounds-area"><Grounds count={new Set(grounds.map(g=>g.venue)).size}/></div>
   <Topics/>
  </div>
  <Section id="jk-records" title="K리그 기록" className="jk-records"><ul>{RECORDS.map(([h,l])=><li key={h}><a href={h}>{l}</a></li>)}</ul></Section>
 </div>;
}
