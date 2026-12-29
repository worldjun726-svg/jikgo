// 내가 고른 MY팀. 로그인한 회원만 고를 수 있고 계정(Supabase favorites 표)에 저장한다.
import {useEffect,useSyncExternalStore} from 'react';
import type {User} from '@supabase/supabase-js';
import {clubOf,listFavorites,setFavorite,setPreferredClub} from '../accountApi';
import {teamById} from './teams';

// 비회원도 고를 수 있던 때 이 기기에 남은 목록은 더 쓰지 않는다.
try{localStorage.removeItem('jikgo_my_teams_v1')}catch{/* 저장 공간이 막힌 브라우저 */}

interface State {owner:string|null;ids:string[];ready:boolean;error:string}
let state:State={owner:null,ids:[],ready:true,error:''};
const listeners=new Set<()=>void>();
const set=(next:Partial<State>)=>{state={...state,...next};listeners.forEach(f=>f())};

async function load(user:User){
 set({owner:user.id,ids:[],ready:false,error:''});
 try{
  const saved=(await listFavorites(user.id)).filter(f=>f.kind==='team').map(f=>f.item_id);
  // 예전에 고른 선호 구단(계정 정보의 club)도 합친다.
  const club=clubOf(user),ids=[...new Set([...(club?[club]:[]),...saved])].filter(teamById);
  await Promise.allSettled(ids.filter(id=>!saved.includes(id)).map(id=>setFavorite(user.id,'team',id,true)));
  if(state.owner===user.id)set({ids,ready:true});
 }catch{if(state.owner===user.id)set({ready:true,error:'MY팀을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.'})}
}
export function useMyTeams(user:User|null,accountReady:boolean){
 const s=useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f)},()=>state);
 useEffect(()=>{
  if(!accountReady)return;
  if(user){if(state.owner!==user.id)load(user)}else if(state.owner)set({owner:null,ids:[],ready:true,error:''});
 },[user?.id,accountReady]);
 return s;
}
// 같은 팀을 빠르게 넣었다 빼도 누른 순서대로 저장되게 한 줄로 세운다.
let queue:Promise<unknown>=Promise.resolve();
export function toggleTeam(user:User,id:string){
 if(state.owner!==user.id||!state.ready)return; // 저장된 팀을 다 불러오기 전에는 바꾸지 않는다
 const on=!state.ids.includes(id);
 set({ids:on?[...state.ids,id]:state.ids.filter(x=>x!==id),error:''});
 queue=queue.then(async()=>{
  try{await setFavorite(user.id,'team',id,on);if(!on&&clubOf(user)===id)await setPreferredClub('')}
  catch{if(state.owner===user.id)set({ids:on?state.ids.filter(x=>x!==id):[...state.ids.filter(x=>x!==id),id],error:'MY팀을 저장하지 못했어요. 잠시 후 다시 눌러 주세요.'})}
 });
 return queue;
}
