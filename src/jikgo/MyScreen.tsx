// "MY홈" 화면: 종목별 MY팀을 고르고, 그 팀의 기록·순위·뉴스만 본다. 계정 관리는 맨 위 작은 줄에서 연다.
import {useEffect,useState,type FormEvent} from 'react';
import {AccountManage,useAccount} from '../Account';
import {addComment,deleteComment,listComments,listPhotos,nicknameOf,reportContent,REPORT_REASONS,signOut,type Comment,type ReportKind} from '../accountApi';
import {loadCurrentSeason,type CurrentSeason} from '../currentData';
import {dayLabel,isPostseason,resultFor,sideOf,useMatches} from '../matchData';
import {newsFor,shortTitle,useHighlights,useNews,useTeamVideos} from '../news';
import {teamLogo} from '../logos';
import {SPORTS,type Sport} from './data';
import {FIXTURES,upcoming,type Fixture} from './fixtures';
import {LEAGUES,TABLES,TEAMS,teamById,winRate,type LeagueTable,type MyTeam} from './teams';
import {Avatar,Face,PhotoField,useAvatar} from './avatar';
import {toggleTeam,useMyTeams} from './myTeams';
import {c,LoginRow,Sheet,useSheet} from './ui';

export function TeamBadge({team,big}:{team:MyTeam;big?:boolean}){
 const src=teamLogo(team.id),[failed,setFailed]=useState(false);
 return src&&!failed?<img className={c('tlogo'+(big?' big':''))} src={src} alt="" onError={()=>setFailed(true)}/>
  :<span className={c('tbadge'+(big?' big':''))} style={{background:team.color}} aria-hidden="true">{team.code}</span>;
}

// ── K리그 공식 자료 → 다른 종목과 같은 순위표 모양 ──
let seasonCache:Promise<CurrentSeason>|null=null;
function useSeason(on:boolean){
 const [data,setData]=useState<CurrentSeason|null>(null),[error,setError]=useState(false);
 useEffect(()=>{if(!on)return;let alive=true;setError(false);seasonCache??=loadCurrentSeason().catch(e=>{seasonCache=null;throw e});seasonCache.then(d=>alive&&setData(d)).catch(()=>alive&&setError(true));return()=>{alive=false}},[on]);
 return {data,error};
}
function kleagueTable(data:CurrentSeason,league:1|2):LeagueTable{
 const s=data.sources['team'+league];
 return {label:`${data.season}시즌 · ${s.asOf} 기준`,source:'K리그 공식 기록',url:s.url,
  rows:data.standings.filter(r=>r.league===league).sort((a,b)=>a.rank-b.rank).map(r=>({id:r.teamId,rank:r.rank,played:r.played,w:r.wins,d:r.draws,l:r.losses,points:r.points}))};
}
const ext={target:'_blank',rel:'noreferrer'};
const Source=({t}:{t:LeagueTable})=>t.example?<p className={c('src example')}>{t.label}</p>:<p className={c('src')}>{t.label} · 출처 <a href={t.url} {...ext}>{t.source}</a></p>;

// ── 기록 ──
function Record({team,table}:{team:MyTeam;table?:LeagueTable}){
 const row=table?.rows.find(r=>r.id===team.id);
 return <section aria-labelledby="my-record"><div className={c('sec-head')}><h2 id="my-record">기록</h2><span>{LEAGUES[team.league].name}{table?.example?' · 예시':''}</span></div>
  {row&&table?<><div className={c('stat-row')}>{([['순위',row.rank+'위'],['경기',row.played],['승',row.w],...(table.rows.some(r=>r.d)?[['무',row.d]]:[]),['패',row.l],row.points!=null?['승점',row.points]:['승률',winRate(row)]] as [string,string|number][]).map(([k,v])=><div key={k} className={c('stat')}><b>{v}</b><span>{k}</span></div>)}</div><Source t={table}/></>
   :<div className={c('empty')}>아직 이번 시즌 기록을 준비하지 못했어요.</div>}
  {team.sport==='축구'&&<SoccerDetail team={team}/>}
 </section>;
}
function SoccerDetail({team}:{team:MyTeam}){
 const {data:season}=useMatches(),{data}=useSeason(true);
 const last=(season?.matches??[]).filter(m=>m.score&&(m.home===team.id||m.away===team.id)).sort((a,b)=>(b.date+b.time).localeCompare(a.date+a.time)).slice(0,5);
 const players=(data?.players??[]).filter(p=>p.teamId===team.id&&p.attackPoints>0).sort((a,b)=>b.attackPoints-a.attackPoints||b.goals-a.goals).slice(0,3);
 return <>
  {last.length>0&&<><h3 className={c('sub-h')}>최근 경기</h3><ul className={c('rows')}>{last.map(m=>{const s=sideOf(m,team.id),r=resultFor(m,team.id)!,other=teamById(s?m.home:m.away);return <li key={m.id}><i className={c('res '+(r==='승'?'win':r==='패'?'loss':'draw'))}>{r}</i><span className={c('grow')}><b>{s?'원정':'홈'} vs {other?.short}</b><small>{dayLabel(m)}{isPostseason(m)?' · '+m.phase:''}</small></span><strong>{m.score![s]} : {m.score![1-s]}</strong></li>})}</ul></>}
  {players.length>0&&<><h3 className={c('sub-h')}>공격 포인트</h3><ul className={c('rows')}>{players.map(p=><li key={p.id}><span className={c('grow')}><b>{p.name}</b></span><span className={c('nums')}>{p.goals}골 {p.assists}도움</span></li>)}</ul><p className={c('src')}>{data!.sources['player'+(team.league==='k1'?1:2)].asOf} 기준 · 리그 득점 상위 선수만 나와요</p></>}
 </>;
}

// ── 순위 ──
function Table({team,table}:{team:MyTeam;table?:LeagueTable}){
 if(!table)return null;
 const draws=table.rows.some(r=>r.d),points=table.rows.some(r=>r.points!=null);
 return <section aria-labelledby="my-table"><div className={c('sec-head')}><h2 id="my-table">순위</h2><span>{LEAGUES[team.league].name}{table.example?' · 예시':''}</span></div>
  <table className={c('rank')}><thead><tr><th>순위</th><th>팀</th><th>경기</th><th>승</th>{draws&&<th>무</th>}<th>패</th><th>{points?'승점':'승률'}</th></tr></thead>
   <tbody>{table.rows.map(r=>{const t=teamById(r.id)!;return <tr key={r.id} className={r.id===team.id?c('me'):''} aria-current={r.id===team.id||undefined}><td>{r.rank}</td><td><span><TeamBadge team={t}/>{t.short}</span></td><td>{r.played}</td><td>{r.w}</td>{draws&&<td>{r.d}</td>}<td>{r.l}</td><td><b>{points?r.points:winRate(r)}</b></td></tr>})}</tbody></table>
  <Source t={table}/></section>;
}

// ── 팬 톡 ── 라운지에서 연다. 서버(comments 표)에 저장되어 모든 팬이 함께 본다. 'tip:'은 예전 꿀팁 게시판에 쓴 글이다.
function ReportForm({comment,photo,onDone,onCancel}:{comment:Comment;photo:boolean;onDone:()=>void;onCancel:()=>void}){
 const [kind,setKind]=useState<ReportKind>('글'),[reason,setReason]=useState(''),[detail,setDetail]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const send=async(e:FormEvent)=>{e.preventDefault();setBusy(true);setError('');try{await reportContent(comment.id,kind,reason,detail.trim());onDone()}catch(x){setError((x as Error).message);setBusy(false)}};
 return <form className={c('report')} aria-label={comment.nickname+' 님의 글 신고'} onSubmit={send}>
  {photo&&<div className={c('chips')} role="group" aria-label="신고할 것">{(['글','사진'] as const).map(k=><button key={k} type="button" aria-pressed={kind===k} className={c('chip'+(kind===k?' on':''))} onClick={()=>setKind(k)}>{k==='글'?'글 내용':'프로필 사진'}</button>)}</div>}
  <select aria-label="신고 사유" required value={reason} onChange={e=>setReason(e.target.value)}><option value="">신고 사유 고르기</option>{REPORT_REASONS.map(r=><option key={r}>{r}</option>)}</select>
  <input type="text" aria-label="설명" placeholder="설명 (안 써도 돼요)" maxLength={200} value={detail} onChange={e=>setDetail(e.target.value)}/>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  <div><button type="submit" disabled={busy}>{busy?'보내는 중':'신고하기'}</button><button type="button" onClick={onCancel}>취소</button></div>
 </form>;
}
export function TeamTalk({team}:{team:MyTeam}){
 const {user,openLogin}=useAccount(),{close}=useSheet(),mine=useAvatar();
 const [photos,setPhotos]=useState<Record<string,string>|null>(null),[reporting,setReporting]=useState<number|null>(null),[done,setDone]=useState(false);
 const [list,setList]=useState<Comment[]|null>(null),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const load=()=>Promise.all([listComments('team:'+team.id),team.sport==='축구'?listComments('tip:'+team.id):[]]).then(([a,b])=>[...a,...b].sort((x,y)=>y.created_at.localeCompare(x.created_at)));
 useEffect(()=>{if(!list?.length)return;let alive=true;listPhotos(list.map(x=>x.user_id)).then(p=>alive&&setPhotos(p));return()=>{alive=false}},[list]);
 const photoOf=(x:Comment)=>x.user_id===user?.id&&mine.ready?mine.src:photos?.[x.user_id];
 const report=(x:Comment)=>{setDone(false);if(user)setReporting(x.id);else{close();openLogin('회원만 신고할 수 있어요. 로그인하거나 가입해 주세요.')}};
 useEffect(()=>{let alive=true;setList(null);setError('');setReporting(null);setDone(false);load().then(l=>alive&&setList(l)).catch(()=>alive&&setError('글을 불러오지 못했어요. 잠시 후 다시 열어 주세요.'));return()=>{alive=false}},[team.id]);
 const run=async(job:()=>Promise<void>)=>{setBusy(true);setError('');try{await job();setList(await load())}catch(e){setError((e as Error).message)}finally{setBusy(false)}};
 const submit=(e:FormEvent)=>{e.preventDefault();const t=text.trim();if(t&&user)run(async()=>{await addComment(user,'team:'+team.id,t);setText('')})};
 return <section aria-label={team.name+' 팬 톡'}><div className={c('sec-head')}><h2>팬 톡</h2><span>{team.short} 팬끼리</span></div>
  {user?<form className={c('cmt-form')} style={{margin:'0 0 12px'}} onSubmit={submit}><input type="text" aria-label="팬 톡 쓰기" placeholder={`${team.short} 팬에게 한마디`} maxLength={300} required value={text} onChange={e=>setText(e.target.value)}/><button type="submit" disabled={busy}>{busy?'올리는 중':'등록'}</button></form>
   :<div style={{margin:'0 0 12px'}}><LoginRow label="로그인하고 글쓰기"/></div>}
  {error&&<p className={c('err')} role="alert">{error}</p>}
  {done&&<p className={c('ok')} role="status">신고했어요. 운영자가 확인할게요.</p>}
  {list?.map(x=><div key={x.id} className={c('cmt talk')}><Face src={photoOf(x)} name={x.nickname} size="small"/><div><div className={c('who')}>{x.nickname}<time dateTime={x.created_at}> · {new Date(x.created_at).toLocaleDateString('ko-KR',{month:'long',day:'numeric'})}</time>{user?.id===x.user_id&&<button type="button" className={c('del')} disabled={busy} onClick={()=>run(()=>deleteComment(x.id))}>지우기</button>}{photos&&user?.id!==x.user_id&&<button type="button" className={c('del')} aria-label={x.nickname+' 님의 글 신고'} aria-expanded={reporting===x.id} onClick={()=>report(x)}>신고</button>}</div><div style={{overflowWrap:'anywhere'}}>{x.body}</div>
   {reporting===x.id&&<ReportForm comment={x} photo={!!photoOf(x)} onCancel={()=>setReporting(null)} onDone={()=>{setReporting(null);setDone(true);load().then(setList).catch(()=>{})}}/>}</div></div>)}
  {list?.length===0&&<div className={c('empty')}>아직 글이 없어요. 첫 글을 남겨 보세요.</div>}
 </section>;
}
export const TalkSheet=({team}:{team:MyTeam})=><Sheet label={team.name+' 팬 톡'} title={<h3 className={c('with-badge')}><TeamBadge team={team}/>{team.name}</h3>}><TeamTalk team={team}/></Sheet>;

const dateLabel=(d:string)=>new Date(d+'T00:00:00+09:00').toLocaleDateString('ko-KR',{month:'long',day:'numeric',weekday:'short',timeZone:'Asia/Seoul'});

// ── 뉴스 ── 축구는 K리그 공식 기사, 나머지 종목은 구단 공식 유튜브의 새 영상. 썸네일은 원본 주소를 그대로 불러온다.
interface Story {key:string;title:string;date:string|null;from:string;url:string;thumb:string|null;video:boolean}
function Thumb({story,team}:{story:Story;team:MyTeam}){
 const [failed,setFailed]=useState(false);
 return <span className={c('thumb')}>{story.thumb&&!failed?<img src={story.thumb} alt="" loading="lazy" referrerPolicy="no-referrer" onError={()=>setFailed(true)}/>:<TeamBadge team={team} big/>}{story.video&&<i aria-hidden="true">▶</i>}</span>;
}
function News({team}:{team:MyTeam}){
 const soccer=team.sport==='축구',{data,error}=useNews(soccer),highlights=useHighlights(soccer?team.id:undefined),videos=useTeamVideos(soccer?undefined:team.id);
 const loading=soccer?!data&&!error:!videos;
 const stories:Story[]=soccer
  ?[...(data?newsFor(team,data.items,5):[]).map(n=>({key:'n'+n.seq,title:n.title,date:n.date,from:'K리그 공식',url:n.url,thumb:n.thumb,video:false})),...(highlights??[]).map(v=>({key:'v'+v.seq,title:shortTitle(v.title),date:v.date,from:'하이라이트 영상',url:v.url,thumb:v.thumb,video:true}))].slice(0,6)
  :(videos??[]).map(v=>({key:v.id,title:v.title,date:v.date,from:'구단 공식 유튜브',url:'https://www.youtube.com/watch?v='+v.id,thumb:`https://i.ytimg.com/vi/${v.id}/mqdefault.jpg`,video:true}));
 // 맨 위 큰 자리에는 사진이 있는 소식을 둔다.
 const lead=stories.findIndex(n=>n.thumb);if(lead>0)stories.unshift(...stories.splice(lead,1));
 const q=encodeURIComponent(team.name+(team.sport==='e스포츠'?' LCK':' '+team.sport));
 return <section aria-labelledby="my-news"><div className={c('sec-head')}><h2 id="my-news">뉴스</h2><span>누르면 새 창</span></div>
  {loading?<div className={c('empty')}>소식을 불러오는 중이에요.</div>:!stories.length&&<div className={c('empty')}>아직 새 소식이 없어요.</div>}
  <div className={c('news')}>{stories.map(n=><a key={n.key} href={n.url} {...ext}><Thumb story={n} team={team}/><div><b>{n.title}</b><p>{n.date?dateLabel(n.date)+' · ':''}{n.from}</p></div></a>)}</div>
  <a className={c('more')} href={'https://search.naver.com/search.naver?where=news&sort=1&query='+q} {...ext}>네이버에서 {team.short} 기사 더 보기 ›</a></section>;
}

// ── 다음 경기 ── 축구는 공식 자료에 남은 경기가 있으면 자동으로, 나머지는 fixtures.ts
function NextGames({team}:{team:MyTeam}){
 const soccer=team.sport==='축구',{data}=useMatches(),list=FIXTURES[team.league];
 const all:Fixture[]=soccer?(data?.matches??[]).filter(m=>m.status!=='FT'&&m.date).map(m=>({date:m.date,time:m.time,a:m.home,b:m.away,venue:m.venue})):list?.games??[];
 const games=upcoming(all,team.id).slice(0,3),homeKnown=soccer||!!list?.homeKnown;
 return <section aria-labelledby="my-next"><div className={c('sec-head')}><h2 id="my-next">다음 경기</h2><span>{LEAGUES[team.league].name}</span></div>
  {games.length?<div className={c('next')}>{games.map(g=>{const home=g.a===team.id,rival=teamById(home?g.b:g.a);return rival&&<div key={g.date+g.time}><TeamBadge team={rival} big/><div><b>vs {rival.short}</b><p>{[homeKnown&&(home?'홈':'원정'),g.venue].filter(Boolean).join(' · ')||LEAGUES[team.league].name}</p></div><span><b>{dateLabel(g.date)}</b>{g.time||'시간 미정'}</span></div>})}</div>
   :<div className={c('empty')}>확인된 다음 경기가 없어요. 새 일정이 나오면 여기에 보여요.</div>}
  {!soccer&&list&&games.length>0&&<p className={c('src')}>{list.asOf} 기준 · 출처 <a href={list.url} {...ext}>{list.source}</a></p>}</section>;
}

function TeamView({team}:{team:MyTeam}){
 const soccer=team.league==='k1'||team.league==='k2',{data,error}=useSeason(soccer);
 const table=soccer?data?kleagueTable(data,team.league==='k1'?1:2):undefined:TABLES[team.league];
 return <div className={c('grid two')}>
  <div className={c('stack')}>{soccer&&!data?<div className={c('empty')}>{error?'기록을 불러오지 못했어요. 잠시 후 다시 열어 주세요.':'기록을 불러오는 중이에요.'}</div>:<><Record team={team} table={table}/><Table team={team} table={table}/></>}</div>
  <div className={c('stack')}><News team={team}/><NextGames team={team}/></div>
 </div>;
}

// ── MY팀 고르기 ──
function PickSheet({sport:first}:{sport:Sport}){
 const {user,ready}=useAccount(),{ids,error,ready:loaded}=useMyTeams(user,ready),{close}=useSheet();
 const [sport,setSport]=useState<Sport>(first);
 const leagues=[...new Set(TEAMS.filter(t=>t.sport===sport).map(t=>t.league))];
 return <Sheet label="MY팀 고르기" title={<h3>MY팀 고르기</h3>}>
  <div className={c('chips')} role="group" aria-label="종목">{SPORTS.map(s=><button key={s} type="button" aria-pressed={sport===s} className={c('chip'+(sport===s?' on':''))} onClick={()=>setSport(s)}>{s}</button>)}</div>
  {leagues.map(l=><div key={l}><h4 className={c('sub-h')}>{LEAGUES[l].name}</h4><div className={c('pick-grid')}>{TEAMS.filter(t=>t.league===l).map(t=>{const on=ids.includes(t.id);return <button key={t.id} type="button" aria-pressed={on} disabled={!loaded} className={c('pick'+(on?' on':''))} onClick={()=>user&&toggleTeam(user,t.id)}><TeamBadge team={t}/><span>{t.name}</span></button>})}</div></div>)}
  {error&&<p className={c('err')} role="alert">{error}</p>}
  <button type="button" className={c('primary-btn')} style={{marginTop:16}} onClick={close}>{ids.length?`완료 (${ids.length}팀)`:'닫기'}</button>
 </Sheet>;
}
function AccountSheet(){const {user}=useAccount();return <Sheet label="계정 관리" title={<h3>계정 관리</h3>}>{user&&<PhotoField user={user}/>}<AccountManage/></Sheet>}

export function MyScreen(){
 const {user,ready,openLogin}=useAccount(),{ids,ready:loaded,error}=useMyTeams(user,ready),{open}=useSheet();
 const [picked,setPicked]=useState('');
 const teams=ids.map(id=>teamById(id)!).sort((a,b)=>SPORTS.indexOf(a.sport)-SPORTS.indexOf(b.sport));
 const team=teams.find(t=>t.id===picked)??teams[0];
 const pick=()=>open(<PickSheet sport={team?.sport??'야구'}/>);
 return <>
  <div className={c('jv-head')}><h2>MY홈</h2><p>내가 응원하는 팀 소식만 모아 봐요</p></div>
  {user&&<div className={c('acct')}><Avatar user={user}/><b>{nicknameOf(user)}</b><button type="button" onClick={()=>open(<AccountSheet/>)}>계정 관리</button><button type="button" onClick={()=>signOut()}>로그아웃</button></div>}
  <div className={c('sec-head')}><h2>MY팀</h2>{user&&teams.length>0&&<button type="button" onClick={pick}>팀 추가·빼기 ›</button>}</div>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  {!ready||!loaded?<div className={c('empty')}>MY팀을 불러오는 중이에요.</div>
   :!user?<div className={c('my-empty')}><b>MY팀은 회원만 고를 수 있어요</b><p>가입하고 로그인하면 응원하는 팀을 고르고, 언제든 빼거나 바꿀 수 있어요.</p><button type="button" onClick={()=>openLogin('로그인하거나 가입하면 MY팀을 고를 수 있어요.')}>로그인·회원가입</button></div>
   :!team?<div className={c('my-empty')}><b>응원하는 팀을 골라 주세요</b><p>야구, 축구, 농구, 배구, e스포츠에서 좋아하는 팀을 모두 고를 수 있어요.</p><button type="button" onClick={pick}>MY팀 고르기</button></div>
   :<><div className={c('my-teams')} role="group" aria-label="MY팀">{teams.map(t=><div key={t.id} className={c('my-team'+(t===team?' on':''))}><button type="button" aria-pressed={t===team} onClick={()=>setPicked(t.id)}><TeamBadge team={t} big/><span><small>{t.sport}</small><b>{t.short}</b></span></button><button type="button" className={c('team-x')} aria-label={t.name+' MY팀에서 빼기'} onClick={()=>toggleTeam(user,t.id)}>×</button></div>)}</div>
    <TeamView key={team.id} team={team}/></>}
 </>;
}
