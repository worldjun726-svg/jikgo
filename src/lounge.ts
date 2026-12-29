// 라운지 목록에 넣는 진짜 회원 글: 팬 톡(comments 표)에 올라온 글을 최신순으로 읽는다.
import {useEffect,useState} from 'react';
import {supabase} from './accountApi';
import {teamById,type MyTeam} from './jikgo/teams';

export interface LoungePost {key:string;title:string;team:MyTeam;author:string;at:string}
interface CommentRow {id:number;target:string;nickname:string;body:string;created_at:string}
// 'team:<팀>' = 팬 톡, 'tip:<팀>' = 예전 꿀팁 게시판에 쓴 글
export function commentToPost(row:CommentRow):LoungePost|null{
 const [,kind,id]=/^(team|tip):(.+)$/.exec(row.target)??[],team=kind&&teamById(id);
 return team?{key:'c'+row.id,title:row.body.replace(/\s+/g,' ').trim(),team,author:row.nickname,at:row.created_at}:null;
}
// 1분마다(화면을 보고 있을 때만) 새 글을 다시 읽는다. 실패하면 이미 보이던 글을 그대로 둔다.
export function useLounge(){
 const [posts,setPosts]=useState<LoungePost[]>([]);
 useEffect(()=>{
  if(!supabase)return;
  const db=supabase;let alive=true;
  const read=async()=>{const {data,error}=await db.from('comments').select('id,target,nickname,body,created_at').order('created_at',{ascending:false}).limit(50);if(alive&&!error)setPosts((data as CommentRow[]).map(commentToPost).filter(p=>p!==null))};
  read();
  const t=setInterval(()=>{if(!document.hidden)read()},60000);
  return()=>{alive=false;clearInterval(t)};
 },[]);
 return posts;
}
