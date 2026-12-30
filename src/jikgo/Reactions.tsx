// 커뮤니티 글·댓글·후기에 함께 쓰는 조각: 손가락 좋아요·싫어요, 신고, 댓글 묶음, 운영자만 보는 숨긴 글
import {useEffect,useState,type FormEvent,type ReactNode} from 'react';
import {useAccount} from '../Account';
import {listPhotos,reportContent,REPORT_REASONS,type ReportKind} from '../accountApi';
import {addItem,castVote,deleteItem,refresh,reviewHidden,useHidden,useItems,useStats,voted,type HiddenItem,type Item} from '../lounge';
import {Face,useAvatar} from './avatar';
import type {Reply} from './data';
import {useSampleVotes,voteSample} from './store';
import {teamById} from './teams';
import {c,LoginRow,Sheet,useMember,useSheet} from './ui';

// 진짜 글은 서버 번호로, 예시 글은 이름과 처음 숫자로 가리킨다.
export type Ref={id:number;mine:boolean}|{sample:string;up?:number};
const THUMB='M7 10v11H3.5V10H7Zm0 0 4.2-7.2c1.5 0 2.6 1.2 2.3 2.8L13 9h6a2 2 0 0 1 2 2.4l-1.5 7.8A2.2 2.2 0 0 1 17.3 21H7';
export function Votes({item,label}:{item:Ref;label:string}){
 const stats=useStats(),local=useSampleVotes(),{guard}=useMember(),[error,setError]=useState('');
 const s='id' in item?stats[item.id]??{up:0,down:0,mine:0,replies:0}:voted({up:item.up??0,down:0,mine:0,replies:0},local[item.sample]??0);
 const vote=(v:number)=>guard(()=>{const next=s.mine===v?0:v;setError('');if('id' in item)castVote(item.id,next).catch(e=>setError((e as Error).message));else voteSample(item.sample,next)},'회원만 누를 수 있어요. 로그인하거나 가입해 주세요.');
 return <span className={c('votes')}>{([[1,'좋아요',s.up],[-1,'싫어요',s.down]] as const).map(([v,name,n])=><button key={v} type="button" className={c('vote'+(s.mine===v?' on':'')+(v<0?' down':''))} aria-pressed={s.mine===v} aria-label={`${label} ${name} ${n}`} onClick={()=>vote(v)}><svg viewBox="0 0 24 24" aria-hidden="true"><path d={THUMB}/></svg>{n}</button>)}{error&&<small role="alert">{error}</small>}</span>;
}

export function ReportButton({item,text,photo}:{item:Ref;text:string;photo?:boolean}){
 const {push}=useSheet(),{guard}=useMember();
 if('id' in item&&item.mine)return null;
 return <button type="button" className={c('report-btn')} aria-label={text.slice(0,40)+' 신고'} onClick={()=>guard(()=>push(<ReportSheet item={item} text={text} photo={photo}/>),'회원만 신고할 수 있어요. 로그인하거나 가입해 주세요.')}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 21V4M5 4.5h12.5l-2.3 4 2.3 4H5"/></svg>신고</button>;
}
function ReportSheet({item,text,photo}:{item:Ref;text:string;photo?:boolean}){
 const {close}=useSheet(),[kind,setKind]=useState<ReportKind>('글'),[reason,setReason]=useState(''),[detail,setDetail]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[done,setDone]=useState(false);
 const send=async(e:FormEvent)=>{e.preventDefault();if(!('id' in item))return;setBusy(true);setError('');try{await reportContent(item.id,kind,reason,detail.trim());setDone(true);refresh()}catch(x){setError((x as Error).message);setBusy(false)}};
 return <Sheet label="신고하기" title={<h3>신고하기</h3>}><p className={c('quote')}>{text}</p>
  {!('id' in item)?<><p className={c('notice')}>화면을 보여 주기 위한 예시 글이라 신고를 받지 않아요. 회원이 쓴 글은 신고할 수 있어요.</p><button type="button" className={c('primary-btn')} onClick={close}>닫기</button></>
  :done?<><p className={c('notice')} role="status">신고했어요. 회원 10명이 신고하면 모두에게 안 보이게 돼요.</p><button type="button" className={c('primary-btn')} onClick={close}>닫기</button></>
  :<form onSubmit={send}>
   {photo&&<div className={c('chips')} role="group" aria-label="신고할 것">{(['글','사진'] as const).map(k=><button key={k} type="button" aria-pressed={kind===k} className={c('chip'+(kind===k?' on':''))} onClick={()=>setKind(k)}>{k==='글'?'글 내용':'프로필 사진'}</button>)}</div>}
   <div className={c('reasons')} role="radiogroup" aria-label="신고 사유">{REPORT_REASONS.map(r=><label key={r}><input type="radio" name="reason" required checked={reason===r} onChange={()=>setReason(r)}/>{r}</label>)}</div>
   <div className={c('field')}><input type="text" aria-label="설명" placeholder="설명 (안 써도 돼요)" maxLength={200} value={detail} onChange={e=>setDetail(e.target.value)}/></div>
   {error&&<p className={c('err')} role="alert">{error}</p>}
   <button type="submit" className={c('primary-btn')} disabled={busy}>{busy?'보내는 중':'신고하기'}</button></form>}
 </Sheet>;
}
// 글 아래 한 줄: 왼쪽 손가락, 오른쪽 신고(내 글이면 지우기)
export function ReactRow({item,text,label,photo,onDeleted}:{item:Ref;text:string;label:string;photo?:boolean;onDeleted?:()=>void}){
 return <div className={c('react-row')}><Votes item={item} label={label}/>{'id' in item&&item.mine?<DeleteButton id={item.id} onDeleted={onDeleted}/>:<ReportButton item={item} text={text} photo={photo}/>}</div>;
}
function DeleteButton({id,onDeleted}:{id:number;onDeleted?:()=>void}){
 const [state,setState]=useState<''|'ask'|'busy'|'fail'>('');
 const run=()=>{if(state!=='ask'&&state!=='fail')return setState('ask');setState('busy');deleteItem(id).then(()=>onDeleted?.()).catch(()=>setState('fail'))};
 return <button type="button" className={c('report-btn')} disabled={state==='busy'} onClick={run} onBlur={()=>state==='ask'&&setState('')}>{state==='ask'?'정말 지울까요?':state==='busy'?'지우는 중':state==='fail'?'못 지웠어요. 다시':'지우기'}</button>;
}

export const when=(iso:string)=>new Date(iso).toLocaleDateString('ko-KR',{month:'long',day:'numeric'});
// 댓글 묶음: 쓰는 칸과 목록. 팬 톡과 라운지 댓글이 함께 쓴다. targets[0]에 쓴다.
export function Thread({targets,head,placeholder,samples=[],empty,formLast}:{targets:string[];head:(n:number|null)=>ReactNode;placeholder:string;samples?:(Reply&{key:string})[];empty:string;formLast?:boolean}){
 const {user}=useAccount(),mine=useAvatar(),{items,error:failed}=useItems(targets);
 const [photos,setPhotos]=useState<Record<string,string>|null>(null),[text,setText]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{if(!items?.length)return;let alive=true;listPhotos(items.map(x=>x.user_id)).then(p=>alive&&setPhotos(p));return()=>{alive=false}},[items]);
 const photoOf=(x:Item)=>x.user_id===user?.id&&mine.ready?mine.src:photos?.[x.user_id];
 const submit=async(e:FormEvent)=>{e.preventDefault();const t=text.trim();if(!t||!user)return;setBusy(true);setError('');try{await addItem(user.id,{target:targets[0],body:t});setText('')}catch(x){setError((x as Error).message)}finally{setBusy(false)}};
 const form=<>{user?<form className={c('cmt-form')} style={{margin:'12px 0'}} onSubmit={submit}><input type="text" aria-label={placeholder} placeholder={placeholder} maxLength={300} required value={text} onChange={e=>setText(e.target.value)}/><button type="submit" disabled={busy}>{busy?'올리는 중':'등록'}</button></form>:<div style={{margin:'12px 0'}}><LoginRow label="로그인하고 글쓰기"/></div>}
  {error&&<p className={c('err')} role="alert">{error}</p>}</>;
 return <>{head(items&&items.length+samples.length)}{!formLast&&form}
  {failed&&<p className={c('err')} role="alert">글을 불러오지 못했어요. 잠시 후 다시 열어 주세요.</p>}
  {items?.map(x=><div key={x.id} className={c('cmt talk')}><Face src={photoOf(x)} name={x.nickname} size="small"/><div><div className={c('who')}>{x.nickname}<time dateTime={x.created_at}> · {when(x.created_at)}</time></div><div style={{overflowWrap:'anywhere'}}>{x.body}</div><ReactRow item={{id:x.id,mine:x.user_id===user?.id}} text={x.body} label="댓글" photo={!!photoOf(x)}/></div></div>)}
  {samples.map(x=><div key={x.key} className={c('cmt talk')}><Face name={x.who} size="small"/><div><div className={c('who')}>{x.who} <time>· 예시</time></div><div>{x.text}</div><ReactRow item={{sample:x.key}} text={x.text} label="댓글"/></div></div>)}
  {items&&!items.length&&!samples.length&&<div className={c('empty')}>{empty}</div>}{formLast&&form}</>;
}

// ── 운영자(준)만 보는 숨긴 글 ──
const placeOf=({target}:HiddenItem)=>{const [kind,id='']=target.split(':');return kind==='lounge'?'라운지 글':kind==='rev'?'좌석 후기':kind==='team'||kind==='tip'?(teamById(id)?.short??'')+' 팬 톡':'라운지 댓글'};
export function HiddenButton(){
 const items=useHidden(),{open}=useSheet();
 return items&&<button type="button" className={c('sort-btn')} onClick={()=>open(<HiddenSheet/>)}>숨긴 글 {items.length}</button>;
}
function HiddenSheet(){
 const items=useHidden();
 return <Sheet label="숨긴 글" title={<h3>숨긴 글 {items?.length??''}</h3>}><p className={c('notice')}>운영자인 나에게만 보여요. 다른 사람에게는 이 글도, 이 버튼도 안 보여요.</p>
  {items?.map(x=><HiddenRow key={x.id} item={x}/>)}{items?.length===0&&<div className={c('empty')}>숨긴 글이 없어요.</div>}</Sheet>;
}
function HiddenRow({item:x}:{item:HiddenItem}){
 const [ask,setAsk]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const run=async(action:'다시 보이기'|'삭제')=>{setBusy(true);setError('');try{await reviewHidden(x.id,action)}catch(e){setError((e as Error).message);setBusy(false)}};
 return <div className={c('hidden-post')}><b>{x.title??x.body}</b>{x.title&&x.title!==x.body&&<p className={c('hidden-body')}>{x.body}</p>}<p>{placeOf(x)} · {x.nickname} · {when(x.created_at)}</p><p><em>신고 {x.reporters}명</em> {x.reasons}</p>
  {error&&<p className={c('err')} role="alert">{error}</p>}
  {ask?<div role="alert"><p>완전히 지우면 되돌릴 수 없어요. 지울까요?</p><button type="button" className={c('danger')} disabled={busy} onClick={()=>run('삭제')}>네, 지워요</button><button type="button" onClick={()=>setAsk(false)}>취소</button></div>
   :<div><button type="button" disabled={busy} onClick={()=>run('다시 보이기')}>다시 보이기</button><button type="button" className={c('danger')} disabled={busy} onClick={()=>setAsk(true)}>완전히 삭제</button></div>}</div>;
}
