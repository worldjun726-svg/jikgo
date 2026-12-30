// 새 화면이 함께 쓰는 조각: 이름 붙이기(c), 아래에서 올라오는 창(Sheet), 헤더·하단 탭·글쓰기 버튼
import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {useAccount} from '../Account';

export const go=(path:string)=>{location.hash='/'+path};
// 'post hot' → 'jg-post jg-hot' (기존 CSS 이름과 겹치지 않게)
export const c=(names:string)=>names.split(' ').filter(Boolean).map(n=>'jg-'+n).join(' ');

const SheetContext=createContext<{open:(node:ReactNode)=>void;push:(node:ReactNode)=>void;close:()=>void;closeAll:()=>void}>({open:()=>{},push:()=>{},close:()=>{},closeAll:()=>{}});
export const useSheet=()=>useContext(SheetContext);
export function SheetProvider({children}:{children:ReactNode}){
 // open: 창 하나만 연다. push: 지금 창 위에 겹쳐 연다(닫으면 아래 창으로 돌아온다).
 const [nodes,setNodes]=useState<ReactNode[]>([]);
 const open=(node:ReactNode)=>setNodes([node]),push=(node:ReactNode)=>setNodes(a=>[...a,node]),close=()=>setNodes(a=>a.slice(0,-1)),closeAll=()=>setNodes([]);
 useEffect(()=>{window.addEventListener('hashchange',closeAll);return()=>window.removeEventListener('hashchange',closeAll)},[]);
 return <SheetContext.Provider value={{open,push,close,closeAll}}>{children}{nodes.map((node,i)=><div key={i} className="jg">{node}</div>)}</SheetContext.Provider>;
}
export function Sheet({title,label,children}:{title:ReactNode;label:string;children:ReactNode}){
 const {close}=useSheet();
 const box=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const before=document.activeElement as HTMLElement|null,overflow=document.body.style.overflow;
  document.body.style.overflow='hidden';box.current?.focus();
  const key=(e:KeyboardEvent)=>{
   if([...document.querySelectorAll('.jg-sheet')].pop()!==box.current)return; // 맨 위 창만 키보드에 답한다
   if(e.key==='Escape')return close();
   if(e.key!=='Tab'||!box.current)return;
   const all=[...box.current.querySelectorAll<HTMLElement>('a[href],button,input,select,textarea,iframe')];
   if(!all.length)return;
   const first=all[0],last=all[all.length-1],at=document.activeElement;
   if(e.shiftKey&&(at===first||at===box.current)){e.preventDefault();last.focus()}else if(!e.shiftKey&&at===last){e.preventDefault();first.focus()}
  };
  document.addEventListener('keydown',key);
  return()=>{document.removeEventListener('keydown',key);document.body.style.overflow=overflow;before?.focus?.()};
 },[]);
 return <div className={c('backdrop')} onClick={e=>{if(e.target===e.currentTarget)close()}}><div className={c('sheet')} role="dialog" aria-modal="true" aria-label={label} tabIndex={-1} ref={box} style={{outline:'none'}}>
  <div className={c('sheet-head')}>{title}<button className={c('close-btn')} type="button" aria-label="닫기" onClick={close}>×</button></div>{children}</div></div>;
}

export const MEMBERS_ONLY='회원만 글을 쓸 수 있어요. 로그인하거나 가입해 주세요.';
// 회원이면 그대로 하고, 비회원이면 로그인 창을 연다.
export function useMember(){
 const {user,openLogin}=useAccount();const {closeAll}=useSheet();
 const ask=(why=MEMBERS_ONLY)=>{closeAll();openLogin(why)};
 return {user,ask,guard:(run:()=>void,why?:string)=>{if(user)run();else ask(why)}};
}
export function LoginRow({label}:{label:string}){
 const {ask}=useMember();
 return <div className={c('login-row')}><span>회원만 쓸 수 있어요.</span><button type="button" onClick={()=>ask()}>{label}</button></div>;
}
export const PublicNote=()=><p className={c('local')}>올린 글은 모두에게 보여요. 욕설이나 상대 팀·선수를 비하하는 말은 올릴 수 없어요.</p>;

const TABS=[['home','홈','#/'],['posts','라운지','#/posts'],['stadium','직고뷰','#/stadium'],['games','일정','#/games'],['guide','맛집·주차','#/guide']] as const;
export function Header({tab}:{tab:string}){
 const {open}=useSheet();
 const search=()=>{const focus=()=>document.getElementById('jg-search')?.focus();if(tab==='posts'&&focusable())focus();else{go('posts');setTimeout(focus,80)}};
 const focusable=()=>!!document.getElementById('jg-search');
 return <header className={c('hdr')}><div className={c('hdr-in')}>
  <div className={c('brand')}><a className={c('logo')} href="#/" aria-label="JIKGO! 홈">JIKGO<span>!</span></a></div>
  <nav className={c('desk-nav')} aria-label="주 메뉴">{TABS.map(([id,l,h])=><a key={id} href={h} className={tab===id?c('on'):''} aria-current={tab===id?'page':undefined}>{l}</a>)}</nav>
  <div className={c('hdr-actions')}>
   <button className={c('icon-btn')} type="button" aria-label="검색" onClick={search}><svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button>
   <button className={c('icon-btn')} type="button" aria-label="알림" onClick={()=>open(<Sheet label="알림" title={<h3>알림</h3>}><div className={c('empty')}>새 알림이 없어요.</div></Sheet>)}><svg viewBox="0 0 24 24"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg></button>
   <a className={c('me-dot'+(tab==='me'?' on':''))} href="#/me" aria-current={tab==='me'?'page':undefined}>MY홈</a>
  </div></div></header>;
}
export function BottomTabs({tab}:{tab:string}){
 return <nav className={c('btab')} aria-label="하단 메뉴">{TABS.map(([id,l,h])=><a key={id} href={h} className={tab===id?c('on'):''} aria-current={tab===id?'page':undefined}><span>{l}</span><i className={c('dot')}/></a>)}</nav>;
}
