import {useMemo} from 'react';
import {MapPin,CalendarDays,MessageCircle} from 'lucide-react';
import type {Team} from './types';
import {Heading,Tile} from './components';
import {useMatches} from './matchData';
import {stadiums,mapUrl} from './lounge';

// #/stadium/all 또는 #/stadium/<팀ID>: 공식 경기 기록에 있는 실제 K리그 홈구장. 좌석 시야(직고뷰)는 jikgo/Screens.tsx.
export default function StadiumPage({teams,teamId}:{teams:Team[];teamId?:string}){
 const {data,error}=useMatches();
 const list=useMemo(()=>stadiums(teams,data?.matches??[]).sort((a,b)=>Number(b.team.id===teamId)-Number(a.team.id===teamId)||a.team.league-b.team.league||a.team.short.localeCompare(b.team.short,'ko')),[teams,data,teamId]);
 return <><Heading eyebrow="STADIUM" title="K리그 홈구장" description="이번 시즌 홈경기 수와 평균 관중, 지도와 예매를 한 곳에서 봐요."/>
  {error?<p role="alert">경기장 정보를 불러오지 못했어요.</p>:!data?<p>불러오는 중…</p>:<ul className="jk-stadiums">{list.map(s=><li key={s.team.id} className={s.team.id===teamId?'on':''}>
   <div className="jk-stadium-head"><Tile team={s.team}/><div><h2>{s.venue}</h2><p>{s.team.name} · K리그{s.team.league}</p></div></div>
   <p className="jk-stadium-num">이번 시즌 홈경기 <b>{s.games}</b>{s.avg&&<> · 평균 관중 <b>{s.avg.toLocaleString('ko-KR')}</b>명</>}</p>
   <div className="jk-stadium-links"><a href={mapUrl(s.venue)} target="_blank" rel="noreferrer"><MapPin size={14}/>지도</a><a href={'#/schedule/'+s.team.id}><CalendarDays size={14}/>일정·예매</a><a href={'#/lounge/'+s.team.id}><MessageCircle size={14}/>팬 꿀팁</a></div>
  </li>)}</ul>}</>;
}
