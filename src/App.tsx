import {useEffect,useState} from 'react';
import BrandMark,{Wordmark} from './BrandMark';
import {Info,Sparkles,LoaderCircle,RefreshCw,Ticket,Users,Newspaper,ListOrdered,CalendarDays,Radio,TrendingUp,UserRound} from 'lucide-react';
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
import {BoardScreen,Foot,GamesScreen,GuideScreen,HomeScreen,SeatScreen,WriteFab} from './jikgo/Screens';
import {BottomTabs,c,Header,SheetProvider} from './jikgo/ui';
import StadiumPage from './Stadium';
import MyClub from './MyClub';
import MeetPage from './Meet';
import {Empty} from './components';
import {useLive} from './Live';
import {AccountProvider,AuthButton,FavoriteButton,CommentBox,MyPage,setClubOptions,useAccount} from './Account';
import {SchedulePage,GamePage,useGameName} from './Schedule';
// MY 허브: MY 탭에서 나의 팀 찾기·직관 가이드·직관 동행/양도·뉴스로 한 번에 이동한다. 위쪽 메뉴에 없는 순위·승강·선수·뉴스와 로그아웃도 여기 둔다.
function MyHub(){
 return <nav className="my-hub" aria-label="MY 바로가기">
  <a href="#/finder"><Sparkles size={15}/>나의 팀 찾기</a>
  <a href="#/lounge"><Ticket size={15}/>직관 라운지</a>
  <a href="#/meet"><Users size={15}/>직관 동행·양도</a>
  <a href="#/schedule"><CalendarDays size={15}/>K리그 일정·결과</a>
  <a href="#/live"><Radio size={15}/>라이브 스코어</a>
  <a href="#/matches"><ListOrdered size={15}/>순위</a>
  <a href="#/center"><TrendingUp size={15}/>승강 레이스</a>
  <a href="#/players"><UserRound size={15}/>선수 기록</a>
  <a href="#/news"><Newspaper size={15}/>뉴스·하이라이트</a>
 </nav>;
}
function MyRoute({data,dataset}:{data:CurrentSeason;dataset:Dataset}){
 const {data:live}=useLive(),{user}=useAccount();
 const team=(id:string)=>data.teams.find(t=>t.id===id);
 const gameName=useGameName(Object.fromEntries(data.teams.map(t=>[t.id,t])));
 return <><div className="my-top"><MyHub/>{user&&<AuthButton/>}</div><MyClub data={dataset}/><MyPage teamName={id=>team(id)?.name} playerName={id=>data.players.find(p=>p.id===id)?.name} matchName={id=>{const m=live?.matches.find(x=>x.id===id);return m?`${m.round}R ${team(m.home)?.short} vs ${team(m.away)?.short}`:gameName(id)}}/><MyExtras data={data}/></>;
}
export default function App(){
 return <AccountProvider><SheetProvider><AppBody/></SheetProvider></AccountProvider>;
}
function AppBody(){
 const [route,setRoute]=useState(()=>location.hash.slice(2)||'landing');
 const [sample,setSample]=useState<Dataset|null>(null),[current,setCurrent]=useState<CurrentSeason|null>(null),[error,setError]=useState(''),[retry,setRetry]=useState(0),[demo,setDemo]=useState(false);
 const [page,param,roundParam]=route.split('/');
 useEffect(()=>{const read=()=>{setRoute(location.hash.slice(2)||'landing');setDemo(false);window.scrollTo(0,0)};window.addEventListener('hashchange',read);return()=>window.removeEventListener('hashchange',read)},[]);
 useEffect(()=>{const controller=new AbortController();setError('');Promise.all([loadSampleDataset(controller.signal),loadCurrentSeason(controller.signal)]).then(([s,c])=>{setSample(s);setCurrent(c)}).catch(e=>{if(e.name!=='AbortError')setError(e.message)});return()=>controller.abort()},[retry]);
 if(error||!sample||!current)return <div className="load-screen"><BrandMark className="load-mark"/><h1><Wordmark/></h1>{error?<><p role="alert">{error}</p><button className="button primary" onClick={()=>setRetry(n=>n+1)}><RefreshCw size={16}/>다시 불러오기</button></>:<><LoaderCircle className="spin"/><p>이번 시즌 기록을 준비하고 있어요.</p></>}</div>;
 setClubOptions(current.teams);
 const data:Dataset={...sample,teams:current.teams,matches:[],forecasts:{},seasonStats:current.standings,meta:{...sample.meta,mode:'verified',season:current.season,source:'K리그 공식 순위·선수 기록',sourceUrl:'https://www.kleague.com/record/player.do',model:'',simulationRuns:0,generatedAt:current.retrievedAt}};
 const tab=page==='landing'?'home':['posts','lounge','first','meet','finder'].includes(page)?'posts':page==='stadium'?'stadium':['games','schedule','game','live','matches','team','players','player','center','big','final','news','archive','match'].includes(page)?'games':page;
 const teamMap=Object.fromEntries(current.teams.map(t=>[t.id,t]));
 const samplePage=page==='archive'||page==='match';
 const skip=<a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>본문으로 이동</a>;
 // 시안에 있는 다섯 화면. 나머지(K리그 기록·MY 등)는 아래 기존 틀에 같은 헤더와 하단 탭을 쓴다.
 const screen=page==='landing'?<HomeScreen current={current}/>:page==='posts'?<BoardScreen current={current}/>:page==='stadium'&&!param?<SeatScreen/>:page==='games'?<GamesScreen/>:page==='guide'?<GuideScreen focus={param}/>:null;
 if(screen)return <div className={'jg '+c('page')}>{skip}<Header tab={tab}/><main id="main" tabIndex={-1} className={c('wrap')} style={{outline:'none'}}>{screen}<Foot/></main><BottomTabs tab={tab}/>{(page==='landing'||page==='posts')&&<WriteFab/>}</div>;
 return <div className="app-shell">{skip}<div className="jg"><Header tab={tab}/></div>
 {samplePage&&<div className="demo-banner"><Info size={14}/><span>{samplePage?<><strong>SAMPLE EDITION · 2025</strong> · 기능 체험용 예시 데이터입니다.</>:<><strong>LIVE CENTER · PREVIEW</strong> · 실제 경기 연동 전 미리보기 화면입니다.</>}</span></div>}
 <div className="shell-body"><Sidebar teams={current.teams} standings={current.standings} activeTeam={page==='team'?param:undefined}/><main id="main" tabIndex={-1} className="container" data-core={page}>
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
{page==='stadium'&&<StadiumPage teams={current.teams} teamId={param}/>}
 {page==='terms'&&<TermsPage/>}
 {page==='privacy'&&<PrivacyPage/>}
 {page==='me'&&<MyRoute data={current} dataset={data}/>}
 {page==='news'&&<NewsPage teams={current.teams}/>}
 {page==='big'&&<RaceBigMatches teams={teamMap}/>}
 {page==='final'&&<RaceSimulator teams={teamMap}/>}
 {page==='center'&&<RaceCenter teams={teamMap} teamId={param}/>}
 {page==='archive'&&<Home data={sample}/>}
 {page==='match'&&<MatchPage data={sample} id={param}/>}
 {!['live','schedule','game','me','matches','finder','team','big','final','center','match','players','player','archive','lounge','first','terms','privacy','meet','news','stadium'].includes(page)&&<Empty>찾을 수 없는 화면입니다. <a href="#/">홈으로 돌아가기</a></Empty>}
 </main></div><footer><div className="container footer-inner"><div><strong>JIKGO!</strong><p>직관 ㄱ? 직고! · {current.season} K리그1·K리그2 순위 · 일정 · 기록</p></div><div><strong>데이터 출처</strong><p>K리그 공식 기록 · {current.season}시즌 경기 결과·순위는 매일 두 번 자동 갱신</p><p>팀별 TOP 5: FootyStats · 수집일 {current.retrievedAt}</p><small>각 기록의 원문 링크와 기준일은 상세 화면에서 확인할 수 있습니다.</small><p className="footer-links"><a href="#/live">라이브 센터</a><a href="#/news">뉴스·하이라이트</a><a href="#/players">선수 기록 보기</a><a href="#/schedule">경기 일정·리포트</a></p></div></div></footer><div className="jg"><BottomTabs tab={tab}/></div></div>;
}

