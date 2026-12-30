// 눌렀을 때 열리는 창: 글, 글쓰기, 라인업, 가게·주차장 지도, 좌석 후기
import {useState,type FormEvent} from 'react';
import {useAccount} from '../Account';
import {addItem} from '../lounge';
import {TalkSheet} from './MyScreen';
import {useMyTeams} from './myTeams';
import {MEET,SPORTS,type Ground,type Match,type Place,type Post,type Sport,type Zone} from './data';
import {ReactRow,Thread,type Ref} from './Reactions';
import {LEAGUES,TEAMS,teamById,type LeagueId,type MyTeam} from './teams';
import {c,go,PublicNote,LoginRow,Sheet,useMember,useSheet} from './ui';

export const since=(m:number)=>m<1?'방금 전':m<60?m+'분 전':m<1440?Math.floor(m/60)+'시간 전':Math.floor(m/1440)+'일 전';
export const Tag=({p}:{p:{tag:string;hot:boolean}})=><span className={c('p-tag'+(p.hot?' hot':''))}>{p.tag}</span>;

// 라운지 목록의 한 줄. item 이 숫자 번호면 회원이 쓴 글, sample 이면 예시 글이다.
export interface Row extends Post {item:Ref;team?:MyTeam}
export const sampleRow=(p:Post):Row=>({...p,item:{sample:p.id,up:p.likes}});
export function PostSheet({post:p}:{post:Row}){
 const {close}=useSheet(),real='id' in p.item;
 return <Sheet label={p.title} title={<h3><Tag p={p}/>{p.sport} · {p.stadium}</h3>}>
  <h3 style={{fontSize:18,lineHeight:1.35,overflowWrap:'anywhere'}}>{p.title}</h3>
  <div className={c('p-meta')} style={{marginTop:6}}><span>{p.author}</span>{real&&<span>{since(p.minutesAgo)}</span>}{p.views!=null&&<span>조회 {p.views.toLocaleString('ko-KR')}</span>}{!real&&<span>예시 글</span>}</div>
  <div className={c('post-body')}>{p.body||p.title}</div>
  <ReactRow item={p.item} text={p.title} label="글" onDeleted={close}/>
  <Thread targets={['id' in p.item?'post:'+p.item.id:'ex:'+p.id]} head={n=><div style={{fontSize:13,fontWeight:700,margin:'18px 0 6px'}}>댓글 {n??''}</div>} placeholder="댓글 남기기..." samples={p.comments.map((x,i)=>({...x,key:p.id+'/'+i}))} empty="첫 댓글을 남겨 보세요." formLast/>
 </Sheet>;
}

const TALK='팬 톡',WRITE_TAGS=['자유','시야','맛집',MEET,'주차',TALK];
function TalkFields(){
 const {user,ready}=useAccount(),{ids}=useMyTeams(user,ready),{open}=useSheet();
 const [picked,setPicked]=useState(''),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const id=picked||ids[0]||'';
 const send=async()=>{const team=teamById(id),t=text.trim();if(!user||!team||!t)return setError(team?'내용을 적어 주세요.':'팀을 골라 주세요.');setBusy(true);setError('');try{await addItem(user.id,{target:'team:'+team.id,body:t});open(<TalkSheet key={team.id} team={team}/>)}catch(e){setError((e as Error).message);setBusy(false)}};
 return <>
  <div className={c('field')}><label>팀<select value={id} onChange={e=>setPicked(e.target.value)}><option value="">팀 고르기</option>{ids.length>0&&<optgroup label="MY팀">{ids.map(i=><option key={i} value={i}>{teamById(i)!.name}</option>)}</optgroup>}{(Object.keys(LEAGUES) as LeagueId[]).map(l=><optgroup key={l} label={LEAGUES[l].name}>{TEAMS.filter(t=>t.league===l&&!ids.includes(t.id)).map(t=><option key={t.id} value={t.id}>{t.name}</option>)}</optgroup>)}</select></label></div>
  <div className={c('field')}><label>내용<textarea placeholder="같은 팀 팬에게 한마디" maxLength={300} value={text} onChange={e=>setText(e.target.value)}/></label></div>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  <button className={c('primary-btn')} type="button" disabled={busy} onClick={send}>{busy?'올리는 중':'올리기'}</button><PublicNote/>
 </>;
}
export function WriteSheet({preset}:{preset?:{sport?:Sport;stadium?:string;tag?:string;title?:string}}){
 const {user}=useMember(),{close}=useSheet(),[tag,setTag]=useState(preset?.tag??'자유'),meet=tag===MEET,[busy,setBusy]=useState(false),[error,setError]=useState('');
 const submit=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();if(!user)return;
  const f=new FormData(e.currentTarget),v=(k:string)=>String(f.get(k)??'').trim();
  if(!v('title')||!v('stadium'))return;
  setBusy(true);setError('');
  // 내용을 비우면 제목을 내용으로 쓴다.
  try{await addItem(user.id,{target:'lounge',sport:v('sport'),stadium:v('stadium'),tag,title:v('title'),body:v('body')||v('title')});close();go('posts')}catch(x){setError((x as Error).message);setBusy(false)}
 };
 return <Sheet label="라운지 글쓰기" title={<h3>라운지 글쓰기</h3>}>
  <div className={c('field')}><label>말머리<select value={tag} onChange={e=>setTag(e.target.value)}>{WRITE_TAGS.map(t=><option key={t}>{t}</option>)}</select></label></div>
  {tag===TALK?<TalkFields/>:<form onSubmit={submit}>
  <div className={c('field')} style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:8}}>
   <label>종목<select name="sport" defaultValue={preset?.sport??'야구'}>{SPORTS.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>경기장<input name="stadium" placeholder="예: 잠실, 롤파크" maxLength={16} required defaultValue={preset?.stadium}/></label>
  </div>
  <div className={c('field')}><label>제목<input name="title" placeholder={meet?'예: 토요일 잠실, 같이 가실래요?':'궁금한 거나 직관 떡밥을 적어 보세요'} maxLength={80} required defaultValue={preset?.title}/></label></div>
  <div className={c('field')}><label>내용<textarea name="body" placeholder={meet?'날짜, 만날 곳, 인원, 응원팀을 적으면 마음 맞는 사람을 찾기 쉬워요':'자유롭게 남겨 주세요'} maxLength={500}/></label></div>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  <button className={c('primary-btn')} type="submit" disabled={busy}>{busy?'올리는 중':'올리기'}</button><PublicNote/>
 </form>}</Sheet>;
}

export function ReviewSheet({ground,zone,groundId}:{ground:Ground;zone:Zone;groundId:string}){
 const {user}=useMember(),{close}=useSheet(),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const submit=async(e:FormEvent<HTMLFormElement>)=>{
  e.preventDefault();if(!user)return;
  const f=new FormData(e.currentTarget),text=String(f.get('text')).trim();if(!text)return;
  setBusy(true);setError('');
  try{await addItem(user.id,{target:'rev:'+groundId+'_'+zone.id,star:Number(f.get('star')),body:text});close()}catch(x){setError((x as Error).message);setBusy(false)}
 };
 return <Sheet label={ground.name+' '+zone.label+' 후기 남기기'} title={<h3>{zone.label} 후기 남기기</h3>}><form onSubmit={submit}>
  <div className={c('field')}><label>별점<select name="star">{[['5.0','최고예요'],['4.5','좋아요'],['4.0','무난해요'],['3.0','아쉬워요']].map(([v,l])=><option key={v} value={v}>★ {v} {l}</option>)}</select></label></div>
  <div className={c('field')}><label>한줄 후기<textarea name="text" placeholder="시야, 그물, 햇빛, 응원 분위기 등 자유롭게 적어 주세요" maxLength={300} required/></label></div>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  <button className={c('primary-btn')} type="submit" disabled={busy}>{busy?'올리는 중':'후기 등록'}</button><PublicNote/>
 </form></Sheet>;
}

export function MatchSheet({match:m}:{match:Match}){
 return <Sheet label={m.home+' 대 '+m.away+' 라인업'} title={<h3>{m.league} · {m.time}</h3>}>
  <div style={{fontSize:19,fontWeight:700,marginBottom:4}}>{m.home} vs {m.away}</div>
  <div className={c('p-meta')} style={{marginBottom:16}}><span>{m.venue}</span><span>샘플 라인업</span></div>
  <div className={c('lineup-grid')}>{([[m.home,m.sport==='e스포츠'?'블루':'홈',m.homeLine],[m.away,m.sport==='e스포츠'?'레드':'원정',m.awayLine]] as const).map(([n,side,line])=><div key={side} className={c('lineup-col')}><h4>{n} ({side})</h4><ul>{line.map(([pos,who])=><li key={pos+who}><b>{who}</b><span>{pos}</span></li>)}</ul></div>)}</div>
 </Sheet>;
}

export function PlaceSheet({ground:g,place:p}:{ground:Ground;place:Place}){
 const lat=p.lat??g.lat,lng=p.lng??g.lng,q=encodeURIComponent(p.name);
 const link={target:'_blank',rel:'noreferrer'};
 return <Sheet label={p.name} title={<div><h3>{p.name}{p.rating&&<span style={{fontSize:13,color:'var(--point)'}}> ★ {p.rating}</span>}</h3><p style={{fontSize:12.5,color:'var(--muted)',marginTop:3}}>{p.meta} · {p.desc}</p></div>}>
  <div className={c('map-card')} style={{marginBottom:12}}><iframe src={`https://maps.google.com/maps?q=${lat},${lng}&z=16&hl=ko&output=embed`} title={p.name+' 지도'} loading="lazy" referrerPolicy="no-referrer-when-downgrade"/></div>
  <div className={c('place-info-list')}>{([['주소',p.addr??g.addr],['운영시간',p.hours],['전화',p.phone]] as const).map(([k,v])=>v&&<div key={k} className={c('pi-row')}><b>{k}</b><span>{v}</span></div>)}</div>
  <div className={c('map-btns')}><a className={c('map-app-btn kakao')} href={p.kakao??'https://map.kakao.com/link/search/'+q} {...link}>카카오맵</a><a className={c('map-app-btn naver')} href={'https://map.naver.com/p/search/'+q} {...link}>네이버지도</a></div>
  <a className={c('map-sub-link')} href={p.url??g.url} {...link}>Google 지도에서 열기 ›</a>
 </Sheet>;
}
