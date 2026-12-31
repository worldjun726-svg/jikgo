// JIKGO! 새 화면 다섯 개. 준이 준 Pickle 시안(2026-12-30)과 같은 구조·문구·모양이다. 예시 자료는 data.ts.
import {Fragment,useEffect,useMemo,useState,type ReactNode} from 'react';
import {useItems,useLounge,useSampleReplies,useStats,type Item} from '../lounge';
import {FILTERS,GROUNDS,HOME_FILTERS,MEET,POSTS,SPORTS,type Filter,type Sport} from './data';
import {fieldSvg,povSvg} from './draw';
import {PlaceSheet,PostSheet,ReviewSheet,sampleRow,since,Tag,WriteSheet,type Row} from './sheets';
import {HiddenButton,ReactRow,ReportButton,Votes,type Ref} from './Reactions';
import {useSampleVotes} from './store';
import {TalkSheet} from './MyScreen';
import {useMatches} from '../matchData';
import {byDay,gamesFor,nearDays,originsOf,type Game,type When} from './schedule';
import {LEAGUES,OFFICIAL,teamById} from './teams';
import {c,useMember,useSheet} from './ui';

const inFilter=(f:Filter,p:{sport:string;tag:string})=>f==='전체'||(f===MEET?p.tag===MEET:p.sport===f);

// 회원 글(라운지 글·팬 톡)을 최신순으로 먼저, 예시 글을 뒤에 둔다. 팬 톡 글을 누르면 그 팀 팬 톡이 열린다.
const SAMPLES=POSTS.map(sampleRow);
function toRow(x:Item,me?:string):Row|null{
 const base={id:'c'+x.id,item:{id:x.id,mine:x.user_id===me},author:x.nickname,minutesAgo:Math.max(0,Math.floor((Date.now()-new Date(x.created_at).getTime())/60000)),likes:0,comments:[]};
 if(x.target==='lounge')return {...base,sport:x.sport as Sport,stadium:x.stadium??'',tag:x.tag??'',hot:x.tag===MEET,title:x.title??'',body:x.body};
 const team=teamById(x.target.split(':')[1]);
 return team?{...base,sport:team.sport,stadium:team.short,tag:'팬 톡',hot:false,title:x.body.replace(/\s+/g,' ').trim(),body:'',team}:null;
}
function useRows(){
 const real=useLounge(),{user}=useMember();
 return useMemo<Row[]>(()=>[...real.map(x=>toRow(x,user?.id)).filter(p=>p!==null),...SAMPLES],[real,user?.id]);
}

function Tabs({items,value,onPick}:{items:Filter[];value:Filter;onPick:(f:Filter)=>void}){
 return <div className={c('utabs')} role="group" aria-label="종목">{items.map(f=><button key={f} type="button" aria-pressed={value===f} className={c('utab'+(value===f?' on':''))} onClick={()=>onPick(f)}>{f}</button>)}</div>;
}
function Feed({rows}:{rows:Row[]}){
 const {open}=useSheet(),stats=useStats(),extra=useSampleReplies();
 const replies=(p:Row)=>'id' in p.item?stats[p.item.id]?.replies??0:p.comments.length+(extra[p.id]??0);
 return <div className={c('feed')}>{rows.length?rows.map(p=><div key={p.id} className={c('post')}><button type="button" className={c('post-open')} onClick={()=>open(p.team?<TalkSheet key={p.id} team={p.team}/>:<PostSheet key={p.id} post={p}/>)}>
  <div className={c('p-title')}><Tag p={p}/>{p.title}</div>
  <div className={c('p-meta')}><span>{p.sport} · {p.stadium}</span><span>{p.author}</span>{!p.team&&<span>댓글 {replies(p)}</span>}<span>{'id' in p.item?since(p.minutesAgo):'예시'}</span></div></button>
  <div className={c('post-side')}><ReportButton item={p.item} text={p.title}/><Votes item={p.item} label="글"/></div>
 </div>):<div className={c('empty')}>조건에 맞는 글이 없어요.</div>}</div>;
}

// 라운지 인기 토픽: 조회수가 많은 순서로 9개를 뽑아 3개씩 5초마다 넘긴다(개인 맞춤 추천 아님).
const HOT=[...SAMPLES].sort((a,b)=>(b.views??0)-(a.views??0)).slice(0,9);
const deltaKind=(d='-')=>d==='NEW'?'new':d.startsWith('▲')?'up':d.startsWith('▼')?'down':'same';
function Topics(){
 const [page,setPage]=useState(0),[hold,setHold]=useState(false),{open}=useSheet();
 useEffect(()=>{if(hold)return;const t=setInterval(()=>{if(!document.hidden)setPage(n=>(n+1)%3)},5000);return()=>clearInterval(t)},[hold]);
 return <section className={c('topics-card')} aria-labelledby="jg-topics" onMouseEnter={()=>setHold(true)} onMouseLeave={()=>setHold(false)} onFocus={()=>setHold(true)} onBlur={()=>setHold(false)}>
  <div className={c('topics-top')}><h3 id="jg-topics">라운지 인기 토픽</h3><span style={{fontSize:12.5,color:'var(--muted)'}}>예시</span></div>
  <div className={c('topics-body')}>{HOT.slice(page*3,page*3+3).map((p,i)=><button key={p.id} type="button" className={c('topic-item')} onClick={()=>open(<PostSheet key={p.id} post={p}/>)}>
   <span className={c('topic-left')}><span className={c('topic-num')}>{page*3+i+1}</span><span className={c('topic-txt')}>{p.topic}</span></span><span className={c('t-delta '+deltaKind(p.delta))}>{p.delta}</span></button>)}</div>
 </section>;
}

const today=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const dayName=(d:string,long?:boolean)=>new Date(d+'T00:00:00+09:00').toLocaleDateString('ko-KR',{...(d.slice(0,4)===today().slice(0,4)||!long?{}:{year:'numeric'}),month:'long',day:'numeric',weekday:long?'long':'short',timeZone:'Asia/Seoul'});
const Side=({id,small}:{id:string;small?:boolean})=>{const t=teamById(id)!;return <><span className={c(small?'tbadge-sm':'tbadge')} style={{background:t.color}} aria-hidden="true">{t.code}</span><span className={c(small?'':'tname')}>{t.short}</span></>};
const MatchRow=({g}:{g:Game})=><a className={c('match-row')} href="#/games"><div className={c('mr-left')}><div className={c('mr-league')}>{g.date===today()&&<b>TODAY</b>}{[LEAGUES[g.league].name,g.venue].filter(Boolean).join(' · ')}</div><div className={c('mr-teams')}><Side id={g.a} small/><span className={c('mr-vs')}>vs</span><Side id={g.b} small/></div></div><div className={c('mr-right')}><div className={c('mr-time')}>{g.time||'시간 미정'}</div><div className={c('mr-lineup')}>{dayName(g.date)}</div></div></a>;

const GUIDE:[string,string,string,ReactNode][]=[
 ['VIEW GO!','좌석 시야','stadium',<><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z"/><circle cx="12" cy="12" r="3"/></>],
 ['PARK GO!','주차장','guide/parking',<><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9.5 16V8h3.5a2.5 2.5 0 0 1 0 5H9.5"/></>],
 ['MAP GO!','경기장 위치','guide/map',<><path d="M12 21s7-6.2 7-11.5a7 7 0 1 0-14 0C5 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></>],
 ['EAT GO!','주변 맛집','guide/food',<path d="M7 3v7a2 2 0 0 0 2 2h0a2 2 0 0 0 2-2V3M9 12v9M16 3v18M16 3c2.5 1 3 4 3 7h-3"/>],
];

export function HomeScreen(){
 const rows=useRows(),{open}=useSheet();
 const [filter,setFilter]=useState<Filter>('전체');
 const {data:kleague}=useMatches(),games=gamesFor('next',filter,kleague?.matches).slice(0,3);
 return <>
  <section className={c('hero-v2')}><div><h1>직관<em>ㄱ?</em></h1><p className={c('hero-sub')}>집관 말고, 직관</p></div></section>
  <Tabs items={HOME_FILTERS} value={filter} onPick={setFilter}/>
  <Topics/>
  <div className={c('grid home-split')}>
   <section><div className={c('lounge-head')}><h2>직고 라운지</h2><div className={c('sort-row')}><a className={c('sort-btn')} style={{color:'var(--sub)'}} href="#/posts">전체 글 보기 ›</a></div></div>
    <Feed rows={rows.filter(p=>inFilter(filter,p)).slice(0,5)}/></section>
   <aside>
    <div style={{marginBottom:26}}><div className={c('sec-head')}><h2>경기 일정</h2><a href="#/games">전체 일정 ›</a></div>
     <div className={c('matches-plain')}>{games.length?games.map(g=><MatchRow key={g.key} g={g}/>):<div className={c('empty')}>아직 발표된 다음 경기가 없어요.</div>}</div></div>
    <div className={c('jg-card')}><h2>직관 가이드</h2><div className={c('jg-grid')}>{GUIDE.map(([t,s,to,icon])=><a key={t} className={c('jg-tile')} href={'#/'+to}><svg viewBox="0 0 24 24" aria-hidden="true">{icon}</svg><div><b>{t}</b><span>{s}</span></div></a>)}</div></div>
   </aside>
  </div>
 </>;
}

export function BoardScreen(){
 const rows=useRows(),stats=useStats(),local=useSampleVotes(),{open}=useSheet(),{guard}=useMember();
 const [filter,setFilter]=useState<Filter>('전체'),[sort,setSort]=useState<'hot'|'new'>('new'),[q,setQ]=useState('');
 const word=q.trim().toLowerCase(),likes=(p:Row)=>'id' in p.item?stats[p.item.id]?.up??0:p.likes+Number(local[p.id]===1);
 const list=rows.filter(p=>inFilter(filter,p)&&(!word||(p.title+p.body+p.stadium+p.sport+p.author).toLowerCase().includes(word)));
 if(sort==='hot')list.sort((a,b)=>likes(b)-likes(a));
 return <>
  <div className={c('jv-head')}><h2>라운지</h2><p>직관 후기, 시야 질문, 오늘 응원 떡밥</p></div>
  <Tabs items={FILTERS} value={filter} onPick={setFilter}/>
  {filter===MEET&&<div className={c('meet-card')}><div><b>처음 만나도 괜찮아요</b><p>일정 맞고 마음 맞으면 같이 직관 가요. 만나는 곳은 경기장 앞처럼 사람 많은 곳이 좋아요.</p></div><button type="button" onClick={()=>guard(()=>open(<WriteSheet preset={{tag:MEET}}/>))}>같이 가자고 하기</button></div>}
  <div className={c('toolbar')} style={{margin:'0 0 12px'}}><input className={c('search')} id="jg-search" type="search" aria-label="글 검색" placeholder="경기장·구역·팀·제목 검색" value={q} onChange={e=>setQ(e.target.value)}/></div>
  <div className={c('lounge-head')} style={{marginBottom:8}}><span style={{fontSize:13,color:'var(--muted)',fontWeight:700}}>{list.length}개 글</span>
   <div className={c('sort-row')}><HiddenButton/>{([['hot','인기글'],['new','최신글']] as const).map(([id,l])=><button key={id} type="button" aria-pressed={sort===id} className={c('sort-btn'+(sort===id?' on':''))} onClick={()=>setSort(id)}>{l}</button>)}</div></div>
  <Feed rows={list}/>
 </>;
}

const groundsOf=(sport:Sport)=>Object.entries(GROUNDS).filter(([,g])=>g.sport===sport);
export function SeatScreen(){
 const [groundId,setGround]=useState('jamsil'),[zoneId,setZone]=useState('1b');
 const {open}=useSheet(),{guard,user}=useMember();
 const g=GROUNDS[groundId],zone=g.zones.find(z=>z.id===zoneId)??g.zones[0];
 const pick=(id:string)=>{setGround(id);setZone(GROUNDS[id].zones[0].id)};
 const key=groundId+'_'+zone.id,{items}=useItems(['rev:'+key]);
 const reviews=[...(items??[]).map(x=>({key:'c'+x.id,item:{id:x.id,mine:x.user_id===user?.id} as Ref,who:x.nickname,star:Number(x.star).toFixed(1),text:x.body})),...zone.sampleRev.map((r,i)=>({...r,key:key+i,item:{sample:'rev:'+key+i} as Ref}))];
 return <>
  <div className={c('jv-head')}><h2>직고뷰</h2><p>경기장 구조부터 좌석별 실제 시야까지</p></div>
  <div className={c('chips')} style={{marginTop:16}} role="group" aria-label="종목">{SPORTS.map(s=><button key={s} type="button" aria-pressed={g.sport===s} className={c('chip'+(g.sport===s?' on':''))} onClick={()=>pick(groundsOf(s)[0][0])}>{s}</button>)}</div>
  <select className={c('jv-select')} aria-label="경기장 선택" value={groundId} onChange={e=>pick(e.target.value)}>{groundsOf(g.sport).map(([id,x])=><option key={id} value={id}>{x.name}</option>)}</select>
  <div className={c('grid two')}>
   <div><div className={c('sec-head')}><h2>좌석 배치도</h2><span>구역을 눌러보세요</span></div>
    <div className={c('jv-map-wrap')}><svg viewBox="0 0 400 264" role="group" aria-label={g.name+' 구역 배치도'}><g dangerouslySetInnerHTML={{__html:fieldSvg(g.sport)}}/>
     {g.zones.map(z=>{const on=z.id===zone.id;return <g key={z.id} className={c('zone')} role="button" tabIndex={0} aria-pressed={on} aria-label={z.label} onClick={()=>setZone(z.id)} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();setZone(z.id)}}}>
      <rect x={z.x} y={z.y} width={z.w} height={z.h} rx="10" fill={z.fill} stroke={z.stroke} strokeWidth={on?3:1.5}/><text x={z.x+z.w/2} y={z.y+z.h/2+4} textAnchor="middle" fontSize="11.5" fontWeight="800" fill={on?'#E84A27':'#111318'}>{z.label}</text></g>})}</svg></div>
    <div className={c('jv-legend')}>{(g.sport==='e스포츠'?[['#E84A27','무대 앞'],['#94A3B8','옆 블록'],['#0F766E','중앙석']]:[['#E84A27','홈 응원석'],['#94A3B8','원정·일반석'],['#0F766E','테이블·중앙석']]).map(([bg,l])=><span key={l}><i style={{background:bg}}/>{l}</span>)}</div></div>
   <div><div className={c('sec-head')}><h2>선택한 구역</h2><span>시야 · 후기</span></div>
    <div className={c('jv-card')}><div className={c('jv-pov')}><div dangerouslySetInnerHTML={{__html:povSvg(g.sport,zone)}}/><span className={c('jv-pill')}>{zone.label}</span><span className={c('jv-count')}>사진 {zone.photos}장 (예시)</span></div>
     <div className={c('jv-body')}><div className={c('jv-title-row')}><h3>{zone.label}</h3><span className={c('jv-rating')}>★ {zone.rating}</span></div><div className={c('jv-sub')}>{g.name} · 예시 정보</div>
      {[['시야',zone.view],['분위기',zone.mood],['직관 팁',zone.tip],['편의시설',zone.facility]].map(([k,v])=><div key={k} className={c('zone-row')}><span>{k}</span><span>{v}</span></div>)}
      <div className={c('jv-btns')}><button type="button" className={c('jv-btn-primary')} onClick={()=>guard(()=>open(<ReviewSheet ground={g} groundId={groundId} zone={zone}/>))}>후기 남기기</button>
       <button type="button" className={c('jv-btn-ghost')} onClick={()=>guard(()=>open(<WriteSheet preset={{sport:g.sport,stadium:g.name,tag:'시야',title:`${g.name} ${zone.label} 시야 질문`}}/>))}>라운지에 질문</button></div></div></div>
    <div className={c('jv-reviews')}><div className={c('sec-head')}><h2>직관 후기</h2><span>{reviews.length}건</span></div>{reviews.map(r=><div key={r.key} className={c('jv-rev')}><div className={c('jv-rev-top')}><b>{r.who}</b><span>{'id' in r.item?'':'예시 · '}★ {r.star}</span></div><p>{r.text}</p><ReactRow item={r.item} text={r.text} label="후기"/></div>)}</div></div>
  </div>
 </>;
}

export function GamesScreen(){
 const [filter,setFilter]=useState<Filter>('전체'),[when,setWhen]=useState<When>('next');
 const {data:kleague}=useMatches(),all=gamesFor(when,filter,kleague?.matches),games=filter==='전체'?nearDays(all,7):all;
 const origins=originsOf(when,games,kleague?.fetchedAt.slice(0,10));
 const link={target:'_blank',rel:'noreferrer'};
 return <>
  <div className={c('sec-head')}><h2>경기 일정</h2><div className={c('sort-row')} role="group" aria-label="보기">{([['next','다가오는 경기'],['past','지난 경기']] as const).map(([id,l])=><button key={id} type="button" aria-pressed={when===id} className={c('sort-btn'+(when===id?' on':''))} onClick={()=>setWhen(id)}>{l}</button>)}</div></div>
  <div className={c('toolbar')}><div className={c('chips')} role="group" aria-label="종목">{HOME_FILTERS.map(f=><button key={f} type="button" aria-pressed={filter===f} className={c('chip'+(filter===f?' on':''))} onClick={()=>setFilter(f)}>{f}</button>)}</div></div>
  {games.length?<div className={c('days')}>{byDay(games).map(([day,list])=><section key={day} aria-label={dayName(day,true)}><h3 className={c('day')}>{dayName(day,true)}{day===today()&&<b>오늘</b>}</h3>
   <div className={c('matches-card')}>{list.map(g=>{const [x,y]=g.score??[0,0];return <div key={g.key} className={c('match-v2')}>
    <div className={c('m2-top')}><span>{[LEAGUES[g.league].name,g.note].filter(Boolean).join(' · ')}</span><span className={c('t')}>{g.score?'종료':g.time||'시간 미정'}</span></div>
    <div className={c('m2-mid')}><div className={c('team-side')}><Side id={g.a}/></div>{g.score?<span className={c('m2-score')}><b className={c(x>=y?'top':'')}>{x}</b> : <b className={c(y>=x?'top':'')}>{y}</b></span>:<span className={c('m2-vs')}>VS</span>}<div className={c('team-side away')}><Side id={g.b}/></div></div>
    {g.venue&&<div className={c('m2-venue')}>{g.venue}</div>}</div>})}</div></section>)}</div>
   :<div className={c('empty')}>{when==='next'?'아직 발표된 다음 경기가 없어요. 새 일정이 나오면 여기에 보여요.':'최근 경기 결과가 없어요.'}</div>}
  <p className={c('src')}>{origins.length>0&&<>출처 {origins.map((o,i)=><Fragment key={o.source+o.asOf}>{i>0&&', '}<a href={o.url} {...link}>{o.source}</a>({o.asOf})</Fragment>)}<br/></>}전체 일정과 상세 기록은 {SPORTS.filter(s=>filter==='전체'||filter===s).map((s,i)=><Fragment key={s}>{i>0&&', '}<a href={OFFICIAL[s].url} {...link}>{OFFICIAL[s].name}</a></Fragment>)} 공식 홈페이지에서 볼 수 있어요</p>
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
  <section id="jg-map" style={{marginBottom:24}}><div className={c('sec-head')}><h2>경기장 위치</h2><span>지도 · 길찾기</span></div><div className={c('item-list')}><button type="button" className={c('item item-btn')} onClick={()=>open(<PlaceSheet ground={g} place={{name:g.name,desc:g.city,meta:'경기장'}}/>)}><div><b>{g.name}</b><p>{g.addr}</p></div><span className={c('meta')}>지도 보기 ›</span></button></div></section>
  <div className={c('grid two')}>{list('food','주변 맛집','도보·근처')}{list('parking','주차장 · 교통','당일 팁')}</div>
  <span className={c('demo-note')} style={{marginTop:12}}>식당 위치·주소는 Google 지도 기준이에요. 영업시간과 전화번호는 지도 앱에서 확인해 주세요. 주차 혼잡도와 이용 팁은 예시예요.</span>
 </>;
}

export function WriteFab(){
 const {open}=useSheet(),{guard}=useMember();
 return <button type="button" className={c('fab')} aria-label="글쓰기" onClick={()=>guard(()=>open(<WriteSheet/>))}><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button>;
}
export const Foot=()=><div className={c('foot')}><p>본 서비스는 KBO, K리그, KBL, KOVO, LCK 및 각 구단이 운영하거나 후원하는 공식 서비스가 아닙니다. 리그 및 구단의 명칭과 상표에 대한 권리는 각 권리자에게 있습니다.</p><a href="#/terms">이용약관</a><a href="#/privacy">개인정보 처리방침</a></div>;
