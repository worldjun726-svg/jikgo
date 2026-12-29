// 예시 글·예시 라인업 상세 화면. 자료는 examples.ts.
import {ArrowLeft} from 'lucide-react';
import {useAccount} from './Account';
import {Empty} from './components';
import {EXAMPLE_GAMES,EXAMPLE_POSTS,LINEUP_POSITIONS,sportLabel} from './examples';
import {ago} from './lounge';

export const ExampleMark=()=><em className="jk-example">예시</em>;

export function PostPage({id}:{id?:string}){
 const {user,openLogin}=useAccount();
 const p=EXAMPLE_POSTS.find(x=>x.id===id);
 if(!p)return <Empty>글을 찾을 수 없어요. <a href="#/posts">전체 글로 가기</a></Empty>;
 return <article className="jk-post"><a className="text-button back" href="#/posts"><ArrowLeft size={16}/>전체 글</a>
  <h1><em className={'jk-tag'+(p.tag==='인기'||p.tag==='같이봄'?' hot':'')}>{p.tag}</em>{p.title}</h1>
  <p className="jk-post-meta"><span>{sportLabel(p.sport)} · {p.venue}</span><span>{p.author}</span><span>{ago(new Date(Date.now()-p.minutesAgo*60000).toISOString())}</span><span>조회 {p.views.toLocaleString('ko-KR')}</span><ExampleMark/></p>
  <p className="jk-post-body">{p.body}</p>
  <h2>댓글 {p.comments}</h2>
  <ul>{p.replies.map(([a,t])=><li key={a}><b>{a}</b><p>{t}</p></li>)}</ul>
  {user?<p className="jk-note">예시 글이라 댓글을 달 수 없어요.</p>:<button className="button" onClick={()=>openLogin('회원만 글을 쓸 수 있어요. 로그인하거나 가입해 주세요.')}>로그인하고 댓글 쓰기</button>}
 </article>;
}

export function LineupPage({id}:{id?:string}){
 const g=EXAMPLE_GAMES.find(x=>x.id===id);
 if(!g)return <Empty>경기를 찾을 수 없어요. <a href="#/">홈으로 가기</a></Empty>;
 return <article className="jk-lineup"><a className="text-button back" href="#/"><ArrowLeft size={16}/>홈</a>
  <p className="jk-post-meta"><span>{g.league} · {g.venue}</span><span>오늘 {g.time}</span><ExampleMark/></p>
  <h1>{g.home}<i>vs</i>{g.away}</h1>
  <div>{[g.home,g.away].map(team=><section key={team}><h2>{team}</h2><ol>{LINEUP_POSITIONS[g.sport].map((pos,i)=><li key={i}><span>{pos}</span><b>예시 선수 {i+1}</b></li>)}</ol></section>)}</div>
 </article>;
}
