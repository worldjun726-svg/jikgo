import {useEffect,useState} from 'react';
import {AccountProvider} from './Account';
import {PrivacyPage,TermsPage} from './Legal';
import {BoardScreen,Foot,GamesScreen,GuideScreen,HomeScreen,SeatScreen,WriteFab} from './jikgo/Screens';
import {MyScreen} from './jikgo/MyScreen';
import {BottomTabs,c,Header,SheetProvider} from './jikgo/ui';

// 주소(#/…)와 화면. 여기에 없는 주소(없어진 예전 화면 포함)는 홈으로 안내한다.
const readRoute=()=>{const [page,param]=location.hash.replace(/^#\/?/,'').split('/');return {page:page||'home',param}};
export default function App(){
 const [{page,param},setRoute]=useState(readRoute);
 useEffect(()=>{const read=()=>{setRoute(readRoute());window.scrollTo(0,0)};window.addEventListener('hashchange',read);return()=>window.removeEventListener('hashchange',read)},[]);
 const screen=page==='home'?<HomeScreen/>:page==='posts'?<BoardScreen/>:page==='stadium'?<SeatScreen/>:page==='games'?<GamesScreen/>:page==='guide'?<GuideScreen focus={param}/>
  :page==='me'?<MyScreen/>:page==='terms'?<TermsPage/>:page==='privacy'?<PrivacyPage/>:<div className={c('empty')}>찾을 수 없는 화면이에요. <a href="#/"><b>홈으로 가기</b></a></div>;
 return <AccountProvider><SheetProvider><div className={'jg '+c('page')}>
  <a className="skip-link" href="#main" onClick={e=>{e.preventDefault();document.getElementById('main')?.focus()}}>본문으로 이동</a>
  <Header tab={page}/><main id="main" tabIndex={-1} className={c('wrap')} style={{outline:'none'}}>{screen}<Foot/></main><BottomTabs tab={page}/>
  {(page==='home'||page==='posts')&&<WriteFab/>}
 </div></SheetProvider></AccountProvider>;
}
