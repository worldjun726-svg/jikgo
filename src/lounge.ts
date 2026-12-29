// 홈 화면 "직관 라운지" 목록: 이미 있는 글(팀 꿀팁·질문, 팀 응원 글, 경기 응원 글, 직관 동행·양도)을 최신순으로 모아 읽기만 한다.
// 회원이 쓴 진짜 글이 먼저 나오고, 그 아래를 예시 글(examples.ts)로 채운다.
// 진짜 글에는 아직 조회수·댓글 수가 없다. 인기 토픽은 조회수가 있는 글만 센다.
import {useEffect,useState} from 'react';
import type {Team} from './types';
import {accountEnabled,supabase} from './accountApi';
import {listPosts,nicknames} from './meetApi';
import type {SeasonMatch} from './matchData';
import {EXAMPLE_POSTS,type SportId} from './examples';

export interface LoungePost {key:string;tag:string;title:string;href:string;teams:string[];venue:string;author:string;at:string;sport:SportId;views?:number;comments?:number;example?:boolean}
interface CommentRow {id:number;target:string;nickname:string;body:string;created_at:string}

export function commentToPost(c:CommentRow,matches:Map<string,SeasonMatch>,venues:Record<string,string>):LoungePost|null{
 const [kind,id]=c.target.split(/:(.+)/);
 const base={key:'c'+c.id,title:c.body.replace(/\s+/g,' ').trim(),author:c.nickname,at:c.created_at,sport:'football' as const};
 if(kind==='tip')return {...base,tag:'꿀팁',href:'#/lounge/'+id,teams:[id],venue:venues[id]??''};
 if(kind==='team')return {...base,tag:'응원',href:'#/team/'+id,teams:[id],venue:venues[id]??''};
 if(kind==='game'){const m=matches.get(id);return m?{...base,tag:'경기',href:'#/game/'+id,teams:[m.home,m.away],venue:m.venue}:null}
 return null; // 예시 경기(match:) 등은 보여 주지 않는다
}

async function load(matches:SeasonMatch[],venues:Record<string,string>):Promise<LoungePost[]>{
 if(!supabase)return [];
 const byId=new Map(matches.map(m=>[m.id,m]));
 const [comments,meets]=await Promise.all([
  supabase.from('comments').select('id,target,nickname,body,created_at').order('created_at',{ascending:false}).limit(50),
  listPosts().catch(()=>[]), // 동행 게시판이 아직 준비 전이어도 나머지 글은 보여 준다
 ]);
 if(comments.error)throw comments.error;
 const names=await nicknames(meets.map(p=>p.author_id)).catch(()=>({} as Record<string,string>));
 return [
  ...(comments.data as CommentRow[]).map(c=>commentToPost(c,byId,venues)),
  ...meets.filter(p=>p.status==='open').map((p):LoungePost=>{const m=byId.get(p.match_id);return {key:'m'+p.id,tag:p.kind==='ticket'?'양도':'같이봄',title:p.title,href:'#/meet/'+p.id,teams:m?[m.home,m.away]:[],venue:m?.venue??'',author:names[p.author_id]??'팬',at:p.created_at,sport:'football'}}),
 ].filter((p):p is LoungePost=>!!p).sort((a,b)=>b.at.localeCompare(a.at));
}

// 1분마다(화면을 보고 있을 때만) 새 글을 다시 읽는다.
export function useLounge(matches:SeasonMatch[]|undefined,venues:Record<string,string>){
 const [posts,setPosts]=useState<LoungePost[]|null>(null),[error,setError]=useState(false);
 useEffect(()=>{
  if(!matches)return;
  if(!accountEnabled){setPosts([]);return}
  let alive=true;
  const read=()=>load(matches,venues).then(p=>{if(alive){setPosts(p);setError(false)}}).catch(()=>{if(alive)setError(true)});
  read();
  const t=setInterval(()=>{if(!document.hidden)read()},60000);
  return()=>{alive=false;clearInterval(t)};
 },[matches,venues]);
 return {posts,error};
}

export const examplePosts=():LoungePost[]=>EXAMPLE_POSTS.map(p=>({key:'e'+p.id,tag:p.tag,title:p.title,href:'#/post/'+p.id,teams:[],venue:p.venue,author:p.author,at:new Date(Date.now()-p.minutesAgo*60000).toISOString(),sport:p.sport,views:p.views,comments:p.comments,example:true}));
export const topTopics=(posts:LoungePost[],n:number)=>posts.filter(p=>p.views!=null).sort((a,b)=>b.views!-a.views!).slice(0,n);

export function ago(iso:string,now=Date.now()){
 const m=Math.max(0,Math.floor((now-new Date(iso).getTime())/60000));
 if(m<1)return '방금';if(m<60)return m+'분 전';if(m<1440)return Math.floor(m/60)+'시간 전';
 return new Date(iso).toLocaleDateString('ko-KR',{timeZone:'Asia/Seoul',month:'numeric',day:'numeric'});
}

export interface Stadium {team:Team;venue:string;games:number;avg:number|null}
// 구단별 홈구장: 이번 시즌 공식 경기 기록에서 가장 많이 쓴 구장과 평균 관중.
export function stadiums(teams:Team[],matches:SeasonMatch[]):Stadium[]{
 return teams.flatMap(team=>{
  const count=new Map<string,number[]>();
  for(const m of matches)if(m.home===team.id&&m.status==='FT'){const a=count.get(m.venue)??[];a.push(m.audience??0);count.set(m.venue,a)}
  const top=[...count].sort((a,b)=>b[1].length-a[1].length)[0];
  if(!top)return [];
  const seen=top[1].filter(Boolean);
  return [{team,venue:top[0],games:top[1].length,avg:seen.length?Math.round(seen.reduce((s,n)=>s+n,0)/seen.length):null}];
 });
}
export const mapUrl=(venue:string)=>'https://map.naver.com/p/search/'+encodeURIComponent(venue);
