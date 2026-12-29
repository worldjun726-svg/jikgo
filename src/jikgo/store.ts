// 회원이 새 화면에서 남긴 글·댓글·후기·추천. 아직 서버(Supabase)에 이 자료를 담을 표가 없어서 이 기기에만 저장한다.
// 서버에 표가 생기면 이 파일만 바꾸면 된다.
import {useSyncExternalStore} from 'react';
import {MEET} from './data';
import type {Post,Reply,Review,Sport} from './data';

export interface MyPost {id:string;sport:Sport;stadium:string;tag:string;title:string;body:string;author:string;at:number}
interface Saved {posts:MyPost[];likes:Record<string,boolean>;comments:Record<string,Reply[]>;reviews:Record<string,Review[]>}
const KEY='jikgo_local_v1';
const empty:Saved={posts:[],likes:{},comments:{},reviews:{}};
const read=():Saved=>{try{return {...empty,...JSON.parse(localStorage.getItem(KEY)??'{}')}}catch{return empty}};
let saved=read();
const listeners=new Set<()=>void>();
export function update(change:(s:Saved)=>Saved){
 saved=change(saved);
 try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{/* 저장 공간이 막힌 브라우저에서는 이번 방문 동안만 유지 */}
 listeners.forEach(f=>f());
}
export const useSaved=()=>useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f)},()=>saved);
// 이름을 바꾸기 전에 '같이봄'으로 쓴 글도 새 이름으로 보여 준다.
const meetTag=(tag:string)=>{const meet=tag===MEET||tag==='같이봄';return {tag:meet?MEET:tag,hot:meet}};
export const toPost=(p:MyPost,now=Date.now()):Post=>({...p,...meetTag(p.tag),minutesAgo:Math.floor((now-p.at)/60000),likes:0,comments:[]});
