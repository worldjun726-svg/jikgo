import {useEffect,useState} from 'react';
import BrandMark,{Wordmark} from './BrandMark';
import {Info,Sparkles,LoaderCircle,RefreshCw,Ticket,Users,Newspaper,ListOrdered,TrendingUp,UserRound} from 'lucide-react';
import BottomTabs from './BottomTabs';
import NewsPage from './NewsPage';
import type {Dataset} from './types';
import {loadSampleDataset} from './sampleApi';
import {loadCurrentSeason,type CurrentSeason} from './currentData';
import {SeasonRecords,CurrentTeam,PlayerBrowser,PlayerPage} from './Records';
import {Home,MatchPage} from './HomeTeam';
import Finder from './Finder';
import FirstVisit from './FirstVisit';
import Sidebar from './Sidebar';
import MyExtras from './MyExtras';
import {TermsPage,PrivacyPage} from './Legal';
import LiveScores from './LiveScores';
import {RaceCenter,RaceBigMatches,RaceSimulator} from './RaceTabs';
import PlayerRanks from './PlayerRanks';
import {MainNav} from './Nav';
import Landing,{PostsPage} from './Landing';
import {PostPage,LineupPage} from './ExamplePages';
import StadiumPage from './Stadium';
import MyClub from './MyClub';
import MeetPage from './Meet';
import {Empty,go} from './components';
import {clubOf} from './accountApi';
import {useLive} from './Live';
import {AccountProvider,AuthButton,FavoriteButton,CommentBox,MyPage,setClubOptions,useAccount} from './Account';
import {SchedulePage,GamePage,useGameName} from './Schedule';
// 모바일 하단 탭의 '경기' 등 현재 화면 제목을 컴팩트 헤더에 표시한다.
const PAGE_TITLES:Record<string,string>={
 landing:'홈',live:'라이브 스코어',schedule:'일정·결과',game:'경기',matches:'순위',team:'팀 기록',players:'선수 기록',player:'선수 기록',
 center:'승강 레이스',big:'빅매치',final:'파이널 시뮬레이터',finder:'나의 팀 찾기',lounge:'직관 라운지',first:'직관 라운지',stadium:'경기장',posts:'전체 글',post:'라운지',lineup:'라인업',
 meet:'직관 동행·양도',me:'MY',news:'뉴스·하이라이트',archive:'2025 아카이브',match:'경기',terms:'이용약관',privacy:'개인정보 처리방침',
};
// MY 허브: MY 탭에서 나의 팀 찾기·직관 가이드·직관 동행/양도·뉴스로 한 번에 이동한다. 하단 탭에 없는 순위·승강·선수·뉴스도 여기 둔다.
function MyHub(){
 return <nav className="my-hub" aria-label="MY 바로가기">
  <a href="#/finder"><Sparkles size={15}/>나의 팀 찾기</a>
  <a href="#/lounge"><Ticket size={15}/>직관 라운지</a>
  <a href="#/meet"><Users size={15}/>직관 동행·양도</a>
  <a href="#/matches"><ListOrdered size={15}/>순위</a>
  <a href="#/center"><TrendingUp size={15}/>승강 레이스</a>
  <a href="#/players"><UserRound size={15}/>선수 기록</a>
  <a href="#/news"><Newspaper size={15}/>뉴스·하이라이트</a>
 </nav>;
}
function MyRoute({data,dataset}:{data:CurrentSeason;dataset:Dataset}){
 const {data:live}=useLive();
 const team=(id:string)=>data.teams.find(t=>t.id===id);
 const gameName=useGameName(Object.fromEntries(data.teams.map(t=>[t.id,t])));
 return <><MyHub/><MyClub data={dataset}/><MyPage teamName={id=>team(id)?.name} playerName={id=>data.players.find(p=>p.id===id)?.name} matchName={id=>{const m=live?.matches.find(x=>x.id===id);return m?`${m.round}R ${team(m.home)?.short} vs ${team(m.away)?.short}`:gameName(id)}}/><MyExtras data={data}/></>;
}
export default function App(){
 return <AccountProvider><AppBody/></AccountProvider>;
}
function AppBody(){
 const [route,setRoute]=useState(()=>location.hash.slice(2)||'landing');
 const [sample,setSample]=useState<Dataset|null>(null),[current,setCurrent]=useState<CurrentSeason|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[demo,setDemo]=useState(false);
 const [page,param,roundParam]=route.split('/');
 const {user,openLogin}=useAccount();
 const write=()=>user?go('lounge'+(clubOf(user)?'/'+clubOf(user):'')):openLogin('회원만 글을 쓸 수 있어요. 로그인하거나 가입해 주세요.');
 useEffect(()=>{const read=()=>{setRoute(location.hash.slice(2)||'landing');setDemo(false);window.scrollTo(0,0)};window.addEventListener('hashchange',read);return()=>window.removeEventListener('hashchange',read)},[]);
 useEffect(()=>{const controller=new AbortController();setError('');Promise.all([loadSampleDataset(controller.signal),loadCurrentSeason(controller.signal)]).then(([s,c])=>{setSample(s);setCurrent(c)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>controller.abort()},[retry]);
 if(error||!sample||!current)return <div className="load-screen"><BrandMark className="load-mark"/><h1><Wordmark/></h1>{error?<><p role="alert">{error}</p><button className="button primary" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={16}/>다시 불러오기</button></>:<><LoaderCircle className="spin"/><p>이번 시즌 기록을 준비하고 있어요.</p></>}</div>;
 setClubOptions(current.teams);
 const data:Dataset={...sample,teams:current.teams,matches:[],forecasts:{},seasonStats:current.standings,meta:{...sample.meta,mode:'verified',season:current.season,source:'K리그 공식 순위·선수 기록',sourceUrl:'https://www.kleague.com/record/player.do',model:'',simulationRuns:0,generatedAt:current.retrievedAt}};
 const active=page==='first'?'lounge':['player','players'].includes(page)?'players':['team','match','archive'].includes(page)?'matches':page==='game'?'schedule':['finder','lounge','first','meet','posts','post'].includes(page)?'lounge':['center','big','final'].includes(page)?'center':page;
 const teamMap=Object.fromEntries(current.teams.map(t=>[t.id,t]));
 const contextTeam=current.teams.find(t=>t.id===param);
 const dates=[...new Set(Object.values(current.sources).map(s=>s.asOf))].sort();
 const samplePage=page==='archive'||page==='match';
 // 선호 구단 유니폼 배경(club-bg)은 더 이상 쓰지 않고 모든 화면을 같은 흰 바탕 위에 둔다.
 return <div className={'app-shell '+(page==='landing'?'is-landing':'')}><a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>본문으로 이동</a><header className="header"><div className="header-inner"><a className="brand" href="#/" aria-label="JIKGO! 홈"><BrandMark className="brand-emblem"/><Wordmark/></a><span className="mobile-page-title">{PAGE_TITLES[page]||'JIKGO!'}</span><MainNav active={active} teamId={contextTeam?.id}/><span className="season-tag"><i/>{samplePage?'2025 예시':current.season+' SEASON'}</span><div className="header-tools"><AuthButton/><button className="header-write" onClick={write}>글쓰기</button></div></div></header>
 {samplePage&&<div className="demo-banner"><Info size={14}/><span>{samplePage?<><strong>SAMPLE EDITION · 2025</strong> · 기능 체험용 예시 데이터입니다.</>:<><strong>LIVE CENTER · PREVIEW</strong> · 실제 경기 연동 전 미리보기 화면입니다.</>}</span></div>}
 <div className="shell-body"><Sidebar teams={current.teams} standings={current.standings} activeTeam={page==='team'?param:undefined}/><main id="main" tabIndex={-1} className="container" data-core={page}>
 {page==='landing'&&<Landing current={current}/>}
 {['matches','team','players','player'].includes(page)&&<div className="season-nav"><a href="#/matches">시즌 순위</a><span>/</span><a href="#/team">팀 기록</a><span>/</span><a href="#/players">선수 기록</a></div>}
 {page==='matches'&&<><SeasonRecords data={current}/><p className="fine">경기별 일정·결과와 경기 리포트는 <a href="#/schedule">일정·예매</a>에서 볼 수 있습니다. · <a href="#/archive">2025 예시 경기 아카이브</a></p></>}
 {page==='finder'&&<Finder key={param||'own'} data={data} share={param}/>}
 {(page==='lounge'||page==='first')&&<FirstVisit teams={current.teams} teamId={param}/>}
 {page==='team'&&<><CurrentTeam key={param} data={current} id={param} initialTab={roundParam}/>{(()=>{const t=current.teams.find(x=>x.id===param)||current.teams[0];return <div className="fan-zone"><FavoriteButton kind="team" id={t.id} label={t.name}/><CommentBox target={'team:'+t.id} title={t.short+' 응원 글'}/></div>})()}</>}
 {page==='players'&&(param==='search'?<PlayerBrowser data={current}/>:<PlayerRanks teams={teamMap}/>)}
 {page==='player'&&<><PlayerPage data={current} id={param}/>{param&&current.players.some(p=>p.id===param)&&<div className="fan-zone"><FavoriteButton kind="player" id={param} label={current.players.find(p=>p.id===param)!.name}/></div>}</>}
 {page==='schedule'&&<SchedulePage key={param||'all'} teams={teamMap} teamParam={param}/>}
 {page==='game'&&<GamePage key={param} id={param} teams={teamMap}/>}
 {page==='live'&&<LiveScores teams={teamMap}/>}
 {page==='meet'&&<MeetPage teams={teamMap} param={param}/>}
{page==='stadium'&&<StadiumPage teams={current.teams} param={param}/>}
 {page==='posts'&&<PostsPage current={current} sport={param}/>}
 {page==='post'&&<PostPage id={param}/>}
 {page==='lineup'&&<LineupPage id={param}/>}
 {page==='terms'&&<TermsPage/>}
 {page==='privacy'&&<PrivacyPage/>}
 {page==='me'&&<MyRoute data={current} dataset={data}/>}
 {page==='news'&&<NewsPage teams={current.teams}/>}
 {page==='big'&&<RaceBigMatches teams={teamMap}/>}
 {page==='final'&&<RaceSimulator teams={teamMap}/>}
 {page==='center'&&<RaceCenter teams={teamMap} teamId={param}/>}
 {page==='archive'&&<Home data={sample}/>}
 {page==='match'&&<MatchPage data={sample} id={param}/>}
 {!['landing','live','schedule','game','me','matches','finder','team','big','final','center','match','players','player','archive','lounge','first','terms','privacy','meet','news','stadium','posts','post','lineup'].includes(page)&&<Empty>찾을 수 없는 화면입니다. <a href="#/matches">시즌 순위로 돌아가기</a></Empty>}
 </main></div><footer><div className="container footer-inner"><div><strong>JIKGO!</strong><p>직관 ㄱ? 직고! · {current.season} K리그1·K리그2 순위 · 일정 · 기록</p></div><div><strong>데이터 출처</strong><p>K리그 공식 기록 · {current.season}시즌 경기 결과·순위는 매일 두 번 자동 갱신</p><p>팀별 TOP 5: FootyStats · 수집일 {current.retrievedAt}</p><small>각 기록의 원문 링크와 기준일은 상세 화면에서 확인할 수 있습니다.</small><p className="footer-links"><a href="#/live">라이브 센터</a><a href="#/news">뉴스·하이라이트</a><a href="#/players">선수 기록 보기</a><a href="#/schedule">경기 일정·리포트</a></p></div></div></footer><BottomTabs page={page}/></div>;
}

