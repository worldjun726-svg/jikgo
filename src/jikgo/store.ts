// 예시 글에 누른 좋아요·싫어요. 예시라서 서버에 보내지 않고 이 기기에만 둔다. 진짜 글은 ../lounge.ts.
import {useSyncExternalStore} from 'react';

const KEY='jikgo_local_v1';
interface Saved {votes:Record<string,number>}
const read=():Saved=>{try{return {votes:{},...JSON.parse(localStorage.getItem(KEY)??'{}')}}catch{return {votes:{}}}};
let saved=read();
const listeners=new Set<()=>void>();
export function voteSample(key:string,value:number){
 saved={...saved,votes:{...saved.votes,[key]:value}};
 try{localStorage.setItem(KEY,JSON.stringify(saved))}catch{/* 저장 공간이 막힌 브라우저에서는 이번 방문 동안만 유지 */}
 listeners.forEach(f=>f());
}
export const useSampleVotes=()=>useSyncExternalStore(f=>{listeners.add(f);return()=>listeners.delete(f)},()=>saved.votes);
