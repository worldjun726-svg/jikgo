import {useMemo,useState} from 'react';
import {MapPin,CalendarDays,MessageCircle} from 'lucide-react';
import type {Team} from './types';
import {Heading,Tile} from './components';
import {useMatches} from './matchData';
import {stadiums,mapUrl} from './lounge';
import {EXAMPLE_GROUNDS,sportLabel,type ExampleGround} from './examples';
import {ExampleMark} from './ExamplePages';

// 경기장: #/stadium/view(구조·뷰) · food(맛집) · parking(주차) 는 예시 자료(examples.ts),
// #/stadium/all 또는 #/stadium/<팀ID> 는 공식 경기 기록에 있는 실제 K리그 홈구장이다.
const TABS:[string,string][]=[['view','구조 · 뷰'],['food','주변 맛집'],['parking','주차장'],['all','K리그 구장']];
type Side='n'|'e'|'s'|'w';
const SHAPES:Record<Side,string>={n:'M60 20H240L205 58H95Z',s:'M95 142H205L240 180H60Z',w:'M52 26L88 62V138L52 174Z',e:'M248 26L212 62V138L248 174Z'};
const LABEL:Record<Side,[number,number]>={n:[150,44],s:[150,166],w:[70,104],e:[230,104]};

function SeatView({ground}:{ground:ExampleGround}){
 const [side,setSide]=useState<Side>('w');
 const s=ground.sections[side],end=side==='n'||side==='s';
 return <div className="jk-seat">
  <div><svg viewBox="40 10 220 180" className="jk-seat-map" role="group" aria-label={ground.name+' 구역 구조'}>
   <rect x="98" y="66" width="104" height="68" rx="4" className="field"/>
   {(Object.keys(SHAPES) as Side[]).map(k=><g key={k} role="button" tabIndex={0} aria-pressed={k===side} aria-label={ground.sections[k].name} className={k===side?'on':''} onClick={()=>setSide(k)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setSide(k)}}}>
    <path d={SHAPES[k]}/><text x={LABEL[k][0]} y={LABEL[k][1]} textAnchor="middle">{k.toUpperCase()}</text></g>)}
  </svg><div className="jk-seat-list">{(Object.keys(SHAPES) as Side[]).map(k=><button key={k} aria-pressed={k===side} className={k===side?'on':''} onClick={()=>setSide(k)}><b>{k.toUpperCase()}</b>{ground.sections[k].name}</button>)}</div></div>
  <figure><svg viewBox="0 0 320 190" role="img" aria-label={s.name+'에서 본 모습을 나타낸 그림'}>
   <rect width="320" height="190" fill="#e9ecef"/><path d="M0 62H320V84H0Z" fill="#c9ced3"/>
   <path d={end?'M118 84H202L282 170H38Z':'M62 84H258L312 156H8Z'} fill="#8fb996"/>
   <path d={end?'M91 113H229':'M160 84V156'} stroke="#fff" strokeWidth="2.5"/>
   <path d="M0 176H320V190H0Z" fill="#111"/>{[30,85,140,195,250,300].map(x=><circle key={x} cx={x} cy="176" r="11" fill="#111"/>)}
  </svg><figcaption><b>{s.name}</b>{s.view}<small>사진 대신 넣은 예시 그림이에요.</small></figcaption></figure>
 </div>;
}

function ExampleInfo({tab}:{tab:string}){
 const [id,setId]=useState(EXAMPLE_GROUNDS[0].id);
 const g=EXAMPLE_GROUNDS.find(x=>x.id===id)!;
 return <><div className="jk-tabs" role="group" aria-label="경기장 고르기">{EXAMPLE_GROUNDS.map(x=><button key={x.id} aria-pressed={x.id===id} className={x.id===id?'on':''} onClick={()=>setId(x.id)}>{x.name}</button>)}</div>
  <h2 className="jk-ground-title">{g.name}<small>{sportLabel(g.sport)}</small><ExampleMark/></h2>
  {tab==='view'&&<SeatView key={g.id} ground={g}/>}
  {tab==='food'&&<ul className="jk-info">{g.food.map(([n,k,w])=><li key={n}><span><b>{n}</b>{k}</span><strong>도보 {w}분</strong></li>)}</ul>}
  {tab==='parking'&&<ul className="jk-info">{g.parking.map(([n,f,t])=><li key={n}><span><b>{n}</b>{t}</span><strong>{f} 만차</strong></li>)}</ul>}
 </>;
}

function RealGrounds({teams,teamId}:{teams:Team[];teamId?:string}){
 const {data,error}=useMatches();
 const list=useMemo(()=>stadiums(teams,data?.matches??[]).sort((a,b)=>Number(b.team.id===teamId)-Number(a.team.id===teamId)||a.team.league-b.team.league||a.team.short.localeCompare(b.team.short,'ko')),[teams,data,teamId]);
 if(error)return <p role="alert">경기장 정보를 불러오지 못했어요.</p>;
 if(!data)return <p>불러오는 중…</p>;
 return <ul className="jk-stadiums">{list.map(s=><li key={s.team.id} className={s.team.id===teamId?'on':''}>
  <div className="jk-stadium-head"><Tile team={s.team}/><div><h2>{s.venue}</h2><p>{s.team.name} · K리그{s.team.league}</p></div></div>
  <p className="jk-stadium-num">이번 시즌 홈경기 <b>{s.games}</b>{s.avg&&<> · 평균 관중 <b>{s.avg.toLocaleString('ko-KR')}</b>명</>}</p>
  <div className="jk-stadium-links"><a href={mapUrl(s.venue)} target="_blank" rel="noreferrer"><MapPin size={14}/>지도</a><a href={'#/schedule/'+s.team.id}><CalendarDays size={14}/>일정·예매</a><a href={'#/lounge/'+s.team.id}><MessageCircle size={14}/>팬 꿀팁</a></div>
 </li>)}</ul>;
}

export default function StadiumPage({teams,param}:{teams:Team[];param?:string}){
 const tab=!param?'view':TABS.some(([id])=>id===param)?param:'all';
 return <div className="jk-ground-page"><Heading eyebrow="STADIUM" title="경기장" description="구역별 시야, 주변 맛집, 주차장을 한 곳에서 봐요."/>
  <nav className="jk-ground-nav" aria-label="경기장 정보">{TABS.map(([id,l])=><a key={id} href={'#/stadium/'+id} aria-current={tab===id?'page':undefined}>{l}</a>)}</nav>
  {tab==='all'?<RealGrounds teams={teams} teamId={param}/>:<ExampleInfo tab={tab}/>}
 </div>;
}
