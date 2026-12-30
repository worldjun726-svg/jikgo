// 라운지 글·댓글·좌석 후기·팬 톡. 모두 서버의 comments 표에 있고 target 으로 구분한다(supabase/lounge.sql).
import {useEffect,useState,useSyncExternalStore} from 'react';
import {useAccount} from './Account';
import {supabase} from './accountApi';

export interface Item {id:number;user_id:string;nickname:string;target:string;body:string;created_at:string;title:string|null;sport:string|null;stadium:string|null;tag:string|null;star:number|null}
export interface NewItem {target:string;body:string;title?:string;sport?:string;stadium?:string;tag?:string;star?:number}
export interface Stats {up:number;down:number;mine:number;replies:number}
export interface HiddenItem {id:number;target:string;title:string|null;body:string;nickname:string;created_at:string;reporters:number;reasons:string|null}
const COLUMNS='id,user_id,nickname,target,body,created_at,title,sport,stadium,tag,star';

// P0001: 서버가 한국어로 적어 보낸 안내. 그 밖의 오류는 fallback 문구로 보여 준다.
const fail=(e:{code?:string;message:string},fallback:string)=>new Error(e.code==='P0001'?e.message:fallback+' 잠시 후 다시 시도해 주세요.');
const db=()=>{if(!supabase)throw new Error('로그인 기능이 아직 설정되지 않았어요.');return supabase};

// ── 글이 바뀌면 열려 있는 목록이 모두 다시 읽는다 ──
let version=0;
const changed=new Set<()=>void>();
export const refresh=()=>{version++;changed.forEach(f=>f())};
const useVersion=()=>useSyncExternalStore(f=>{changed.add(f);return()=>changed.delete(f)},()=>version);

// ── 좋아요·싫어요·댓글 수 ──
let stats:Record<number,Stats>={};
const watching=new Set<()=>void>();
const setStats=(next:Record<number,Stats>)=>{stats={...stats,...next};watching.forEach(f=>f())};
export const useStats=()=>useSyncExternalStore(f=>{watching.add(f);return()=>watching.delete(f)},()=>stats);
async function loadStats(ids:number[]){
 if(!ids.length)return;
 const {data,error}=await db().rpc('item_stats',{p_ids:ids});
 if(!error)setStats(Object.fromEntries((data as ({id:number}&Stats)[]).map(({id,up,down,mine,replies})=>[id,{up,down,mine,replies}])));
}
export const voted=(s:Stats,value:number):Stats=>({...s,mine:value,up:s.up+Number(value===1)-Number(s.mine===1),down:s.down+Number(value===-1)-Number(s.mine===-1)});
// 누르자마자 숫자를 바꾸고, 서버 숫자로 다시 맞춘다. 실패하면 되돌아간다.
export async function castVote(id:number,value:number){
 setStats({[id]:voted(stats[id]??{up:0,down:0,mine:0,replies:0},value)});
 const {error}=await db().rpc('cast_vote',{p_id:id,p_value:value});
 await loadStats([id]);
 if(error)throw fail(error,'저장하지 못했어요.');
}

const NONE:Item[]=[];
// ── 읽기 ── filter: PostgREST or 문법. 화면을 보고 있을 때만 1분마다 다시 읽고, 실패하면 보이던 글을 그대로 둔다.
function useQuery(filter:string,limit:number){
 const {user,ready}=useAccount(),v=useVersion();
 const [state,setState]=useState<{filter:string;items:Item[]|null;error:boolean}>({filter,items:null,error:false});
 useEffect(()=>{
  if(!supabase||!ready)return;
  const client=supabase;let alive=true;
  const read=async()=>{
   const {data,error}=await client.from('comments').select(COLUMNS).or(filter).order('created_at',{ascending:false}).limit(limit);
   if(!alive)return;
   if(error)return setState(s=>s.filter===filter&&s.items?s:{filter,items:null,error:true});
   const items=data as Item[];
   setState({filter,items,error:false});loadStats(items.map(x=>x.id));
  };
  read();
  const t=setInterval(()=>{if(!document.hidden)read()},60000);
  return()=>{alive=false;clearInterval(t)};
 },[filter,limit,user?.id,ready,v]);
 return state.filter===filter?state:{filter,items:null,error:false};
}
export const useItems=(targets:string[])=>useQuery(targets.map(t=>`target.eq."${t}"`).join(','),100);
// 라운지 목록: 라운지 글과 팬 톡('tip:'은 예전 꿀팁 게시판에 쓴 글)
export const useLounge=()=>useQuery('target.eq.lounge,target.like."team:*",target.like."tip:*"',100).items??NONE;
// 예시 글에 달린 진짜 댓글 수
export function useSampleReplies(){
 const v=useVersion(),[counts,setCounts]=useState<Record<string,number>>({});
 useEffect(()=>{
  let alive=true;
  supabase?.from('comments').select('target').like('target','ex:%').limit(500).then(({data})=>{
   if(!alive||!data)return;
   const n:Record<string,number>={};for(const {target} of data as {target:string}[])n[target.slice(3)]=(n[target.slice(3)]??0)+1;setCounts(n);
  });
  return()=>{alive=false};
 },[v]);
 return counts;
}

// ── 쓰기 ── 닉네임과 시각은 서버가 채운다. 욕설·비하하는 말도 서버가 막는다.
export async function addItem(userId:string,item:NewItem){
 const {error}=await db().from('comments').insert({...item,user_id:userId,nickname:'팬'});
 if(error)throw fail(error,'글을 올리지 못했어요.');
 refresh();
}
export async function deleteItem(id:number){
 const {error}=await db().from('comments').delete().eq('id',id);
 if(error)throw fail(error,'글을 지우지 못했어요.');
 refresh();
}

// ── 운영자(준)만 보는 숨긴 글 ── 운영자가 아니면 서버가 아무것도 주지 않는다.
export function useHidden(){
 const {user}=useAccount(),v=useVersion(),[state,setState]=useState<{owner:string;items:HiddenItem[]}|null>(null);
 useEffect(()=>{
  if(!supabase||!user)return;
  const client=supabase;let alive=true;
  (async()=>{
   const {data:yes}=await client.rpc('is_operator');
   if(yes!==true)return alive&&setState(null);
   const {data,error}=await client.rpc('hidden_items');
   if(alive&&!error)setState({owner:user.id,items:data as HiddenItem[]});
  })();
  return()=>{alive=false};
 },[user?.id,v]);
 return user&&state?.owner===user.id?state.items:null;
}
export async function reviewHidden(id:number,action:'다시 보이기'|'삭제'){
 const {error}=await db().rpc('review_hidden',{p_id:id,p_action:action});
 if(error)throw fail(error,'처리하지 못했어요.');
 refresh();
}
