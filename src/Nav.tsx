import './nav.css';

// 데스크톱 상단 메뉴(클린 네이비 공식 포털형):
// 일정·결과 / 순위 / 선수 / 승강 레이스 / 직관 가이드 / 뉴스 — 여섯 개의 단일 링크.
// 세부 화면(빅매치·파이널 시뮬레이터, 나의 팀 찾기·직관 동행·양도)은 각 화면 안의 탭·바로가기로 이동한다.
export const NAV_GROUPS:{label:string;items:[id:string,label:string,desc:string][]}[]=[
 {label:'일정·결과',items:[['schedule','일정·결과','경기 일정과 예매']]},
 {label:'순위',items:[['matches','순위','K리그1·2 시즌 순위']]},
 {label:'선수',items:[['players','선수','득점·도움·출전 순위']]},
 {label:'승강 레이스',items:[['center','승강 레이스','잔류·승격까지 남은 승점']]},
 {label:'직관 가이드',items:[['lounge','직관 가이드','첫 직관 가이드·꿀팁·질문']]},
 {label:'뉴스',items:[['news','뉴스','구단·리그 공식 소식']]},
];
export const NAV:[string,string][]=NAV_GROUPS.flatMap(g=>g.items.map(([id,label])=>[id,label] as [string,string]));
const TEAM_PAGES=['center','schedule'];
const href=(id:string,teamId?:string)=>'#/'+id+(teamId&&TEAM_PAGES.includes(id)?'/'+teamId:'');

export function MainNav({active,teamId}:{active:string;teamId?:string}){
 return <nav aria-label="주 메뉴">{NAV_GROUPS.map(g=>{
  const [id]=g.items[0], current=active===id;
  return <div className="nav-group-wrap" key={g.label}>
   <a className={'nav-group'+(current?' active':'')} href={href(id,teamId)} aria-current={current?'page':undefined}>{g.label}</a>
  </div>;
 })}</nav>;
}
