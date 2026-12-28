import {useState} from 'react';
import {ExternalLink,Newspaper,Play,PlayCircle} from 'lucide-react';
import type {Team} from './types';
import {Heading,Tile,Empty,SectionTitle} from './components';
import {useNews,useAllHighlights,newsFor,shortTitle,kindOf} from './news';

// 뉴스·하이라이트 화면(#/news): public/data/news.json·highlights.json 의 공식 자료를 그대로 보여 준다.
// 새 데이터를 만들거나 가짜 기사를 넣지 않고, 매일 두 번 갱신되는 저장소 파일만 읽는다.
export default function NewsPage({teams}:{teams:Team[]}){
 const {data:news,error}=useNews();
 const highlights=useAllHighlights();
 const [tab,setTab]=useState<'all'|'club'|'league'>('all');
 const [teamId,setTeamId]=useState('');
 const team=teams.find(t=>t.id===teamId);
 const items=news?(team?newsFor(team,news.items,40):news.items):[];
 const shown=items.filter(it=>tab==='all'||it.category===tab).slice(0,40);
 const hl=highlights?(teamId?highlights.filter(h=>h.team===teamId):highlights).slice(0,12):null;
 const teamName=(id:string)=>teams.find(t=>t.id===id)?.short??id;
 return <section className="news-page">
  <Heading eyebrow="K LEAGUE / NEWS & HIGHLIGHTS" title="K리그 소식, 한곳에서." description="구단·리그 공식 소식과 경기 하이라이트를 모았습니다."/>
  <div className="toolbar news-toolbar">
   <div className="tabs" aria-label="뉴스 분류">{([['all','전체'],['club','구단 소식'],['league','리그 소식']] as const).map(([v,n])=><button key={v} aria-pressed={tab===v} className={tab===v?'selected':''} onClick={()=>setTab(v)}>{n}</button>)}</div>
   <label className="select-label">구단<select aria-label="뉴스 구단 필터" value={teamId} onChange={e=>setTeamId(e.target.value)}><option value="">전체 구단</option>{[...teams].sort((a,b)=>a.league-b.league||a.name.localeCompare(b.name,'ko')).map(t=><option key={t.id} value={t.id}>{t.name} · K{t.league}</option>)}</select></label>
  </div>
  <p className="record-source">{news?`출처 K리그 공식 홈페이지 · ${new Date(news.retrievedAt).toLocaleDateString('ko-KR',{month:'numeric',day:'numeric'})} 기준`:'K리그 공식 홈페이지의 구단·리그 소식과 영상입니다.'}</p>

  {news===null&&!error&&<div className="news-loading">소식을 불러오는 중…</div>}
  {error&&<Empty>뉴스를 불러오지 못했습니다. 잠시 후 다시 시도해 주세요.</Empty>}
  {news&&shown.length===0&&<Empty>{team?`${team.short} 소식이 아직 없습니다. 다른 구단을 골라 보세요.`:'표시할 소식이 없습니다.'}</Empty>}
  {shown.length>0&&<ul className="news-list">{shown.map(a=><li key={a.seq}><a href={a.url} target="_blank" rel="noreferrer">
   {a.thumb?<img src={a.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={e=>{e.currentTarget.style.visibility='hidden'}}/>:<span className="news-noimg"><Newspaper size={20}/></span>}
   <span className="news-text">
    <small>{a.category==='club'?'구단 소식':'리그 소식'}{a.date?' · '+a.date.slice(5).replace('-','.') : ''}</small>
    <strong>{a.title.replace(/^\[[^\]]+\]\s*_?/,'')}</strong>
   </span>
   <ExternalLink size={14} aria-hidden="true"/>
  </a></li>)}</ul>}

  <SectionTitle aside={<span className="muted">{team?team.short+' 하이라이트':'전체 구단'}</span>}>하이라이트</SectionTitle>
  {hl===null&&<div className="news-loading">하이라이트를 불러오는 중…</div>}
  {hl&&hl.length===0&&<Empty>{team?`${team.short} 하이라이트가 아직 없습니다.`:'표시할 하이라이트가 없습니다.'}</Empty>}
  {hl&&hl.length>0&&<ul className="news-hl-grid">{hl.map(h=>{const t=teams.find(x=>x.id===h.team);return <li key={h.team+'-'+h.seq}><a href={h.url} target="_blank" rel="noreferrer" title={h.title}>
   <span className="news-hl-thumb">{h.thumb&&<img src={h.thumb} alt="" loading="lazy" referrerPolicy="no-referrer"/>}<i><Play size={16}/></i></span>
   <span className="news-hl-meta">{t&&<Tile team={t} small/>}<span>{teamName(h.team)}</span><small>{kindOf(h.title)}{h.date?' · '+h.date.slice(5).replace('-','.') : ''}</small></span>
   <strong><PlayCircle size={13} aria-hidden="true"/>{shortTitle(h.title)}</strong>
  </a></li>})}</ul>}
 </section>;
}
