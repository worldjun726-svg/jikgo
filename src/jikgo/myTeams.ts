// 내가 고른 MY팀. 회원은 계정(Supabase favorites 표)에, 비회원은 이 기기에 저장한다.
import {useEffect,useSyncExternalStore} from 'react';
import type {User} from '@supabase/supabase-js';
import {clubOf,listFavorites,setFavorite,setPreferredClub} from '../accountApi';
import {teamById} from './teams';

const KEY='jikgo_my_teams_v1';
const readLocal=():string[]=>{try{const v=JSON.parse(localStorage.getItem(KEY)??'[]');return Array.isArray(v)?v.filter(id=>typeof id==='string'&&teamById(id)):[]}catch{return []}};
const writeLocal=(ids:string[])=>{try{if(ids.length)localStorage.setItem(KEY,JSON.stringify(ids));else localStorage.removeItem(KEY)}catch{/* 저장 공간이 막힌 브라우저 */}};

interface State {owner:string|null;ids:string[];ready:boolean;error:string}
let state:State={owner:null,ids:readLocal(),ready:true,error:''};
const listeners=new Set<()=>void>();
const set=(next:Partial<State>)=>{state={...state,...next};listeners.forEach(f=>f())};

async function load(user:User){
 set({owner:user.id,ids:[],ready:false,error:''});
 try{
  const saved=(await listFavorites(user.id)).filter(f=>f.kind==='team').map(f=>f.item_id);
  // 예전에 고른 선호 구단(계정 정보의 club)과, 로그인 전에 이 기기에서 고른 팀을 합친다.
  const club=clubOf(user),local=readLocal(),ids=[...new Set([...(club?[club]:[]),...saved,...local])].filter(teamById);
  const missing=ids.filter(id=>!saved.includes(id));
  const done=await Promise.allSettled(missing.map(id=>setFavorite(user.id,'team',id,true)));
  if(state.owner!==user.id)return;
  if(done.every(r=>r.status==='fulfilled'))writeLocal([]);
  set({ids,ready:true});
 }catch{if(state.owner===user.id)set({ready:true,error:'MY팀을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'})}
}
export function useMyTeams(user:User|null,accountReady:boolean){
 const s=useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f)},()=>state);
 useEffect(()=>{
  if(!accountReady)return;
  if(user){if(state.owner!==user.id)load(user)}else if(state.owner)set({owner:null,ids:readLocal(),ready:true,error:''});
 },[user?.id,accountReady]);
 return s;
}
export async function toggleTeam(user:User|null,id:string){
 if(user&&(state.owner!==user.id||!state.ready))return; // 저장된 팀을 다 불러오기 전에는 바꾸지 않는다
 const before=state.ids,on=!before.includes(id),ids=on?[...before,id]:before.filter(x=>x!==id);
 set({ids,error:''});
 if(!user){writeLocal(ids);return}
 try{await setFavorite(user.id,'team',id,on);if(!on&&clubOf(user)===id)await setPreferredClub('')}
 catch{if(state.owner===user.id)set({ids:on?state.ids.filter(x=>x!==id):[...state.ids,id],error:'MY팀을 저장하지 못했어요. 잠시 후 다시 눌러 주세요.'})}
}
