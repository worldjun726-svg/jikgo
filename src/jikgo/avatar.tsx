// 프로필 사진. 이메일로 가입한 회원만 넣을 수 있고, 팬 톡 글 옆에 모두에게 보인다.
// 카카오·구글 회원과 사진이 없는 회원은 닉네임 첫 글자가 나온다.
import {useEffect,useRef,useState,useSyncExternalStore,type ChangeEvent} from 'react';
import type {User} from '@supabase/supabase-js';
import {useAccount} from '../Account';
import {getMyAvatar,nicknameOf,providerOf,setMyAvatar} from '../accountApi';
import {c} from './ui';

export const canSetPhoto=(user:User|null)=>!!user&&providerOf(user)==='email';

// ready: 서버에 사진 칸이 있을 때만 true (supabase/photo-and-report.sql 실행 전에는 사진 메뉴를 숨긴다)
interface State {owner:string|null;src:string|null;ready:boolean}
const EMPTY:State={owner:null,src:null,ready:false};
let state=EMPTY;
const listeners=new Set<()=>void>();
const set=(next:State)=>{state=next;listeners.forEach(f=>f())};
export function useAvatar(){
 const {user}=useAccount(),s=useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f)},()=>state);
 useEffect(()=>{
  if(!user||!canSetPhoto(user)){if(state.owner)set(EMPTY);return}
  if(state.owner===user.id)return;
  const owner=user.id;set({...EMPTY,owner});
  getMyAvatar(owner).then(src=>{if(state.owner===owner)set({owner,src,ready:true})}).catch(()=>{if(state.owner===owner)set({...EMPTY,owner})});
 },[user?.id]);
 return s;
}

// 가운데를 정사각형으로 잘라 144px JPEG로 줄인다. 다시 그리므로 사진에 든 위치 정보도 빠진다.
const SIZE=144;
async function shrink(file:File){
 let image:ImageBitmap;
 try{image=await createImageBitmap(file)}catch{throw new Error('열 수 없는 사진이에요. JPG나 PNG 사진을 골라 주세요.')}
 const canvas=document.createElement('canvas'),side=Math.min(image.width,image.height),g=canvas.getContext('2d')!;
 canvas.width=canvas.height=SIZE;g.fillStyle='#fff';g.fillRect(0,0,SIZE,SIZE);g.imageSmoothingQuality='high';
 g.drawImage(image,(image.width-side)/2,(image.height-side)/2,side,side,0,0,SIZE,SIZE);image.close();
 return canvas.toDataURL('image/jpeg',0.8);
}

export const Face=({src,name,size=''}:{src?:string|null;name:string;size?:''|'big'|'small'})=>src?<img className={c('avatar '+size)} src={src} alt={name+' 프로필 사진'}/>:<span className={c('avatar '+size)} aria-hidden="true">{[...name][0]}</span>;
export const Avatar=({user,size}:{user:User;size?:'big'})=><Face src={useAvatar().src} name={nicknameOf(user)} size={size}/>;

export function PhotoField({user}:{user:User}){
 const {src,ready}=useAvatar(),input=useRef<HTMLInputElement>(null),[busy,setBusy]=useState(false),[error,setError]=useState('');
 const save=async(make:()=>Promise<string|null>)=>{setBusy(true);setError('');try{const next=await make();await setMyAvatar(user.id,next);if(state.owner===user.id)set({owner:user.id,src:next,ready:true})}catch(e){setError((e as Error).message)}finally{setBusy(false)}};
 const choose=(e:ChangeEvent<HTMLInputElement>)=>{const file=e.target.files?.[0];e.target.value='';if(file)save(()=>shrink(file))};
 return <div className={c('photo')}><Avatar user={user} size="big"/><div>
  {!canSetPhoto(user)?<p>카카오나 구글로 가입한 회원은 프로필 사진을 바꿀 수 없어요.</p>
   :!ready?<p>프로필 사진은 아직 쓸 수 없어요.</p>
   :<><input ref={input} type="file" accept="image/*" hidden aria-label="프로필 사진 파일" onChange={choose}/>
    <button type="button" disabled={busy} onClick={()=>input.current?.click()}>{busy?'저장 중…':src?'사진 바꾸기':'사진 넣기'}</button>
    {src&&<button type="button" disabled={busy} onClick={()=>save(async()=>null)}>사진 지우기</button>}
    <p>팬 톡에 글을 쓰면 사진이 모두에게 보여요.</p></>}
  {error&&<p className={c('err')} role="alert">{error}</p>}
 </div></div>;
}
