import {House,MessagesSquare,CalendarDays,MapPin,UserRound} from 'lucide-react';

// 모바일 하단 고정 5탭: 홈 · 라운지 · 일정 · 경기장 · MY (docs/PRD.md 7장)
// 순위·승강·선수·뉴스는 홈 아래 'K리그 기록'과 MY 탭 위쪽 바로가기에서 연다.
export const BOTTOM_TABS=[
 {id:'home',label:'홈',href:'#/',icon:House,pages:['landing']},
 {id:'lounge',label:'라운지',href:'#/lounge',icon:MessagesSquare,pages:['lounge','first','meet','posts','post']},
 {id:'games',label:'일정',href:'#/schedule',icon:CalendarDays,pages:['schedule','live','game','lineup']},
 {id:'stadium',label:'경기장',href:'#/stadium',icon:MapPin,pages:['stadium']},
 {id:'my',label:'MY',href:'#/me',icon:UserRound,pages:['me','finder']},
] as const;

export default function BottomTabs({page}:{page:string}){
 return <nav className="bottom-tabs" aria-label="하단 메뉴">
  {BOTTOM_TABS.map(t=>{
   const active=(t.pages as readonly string[]).includes(page);
   const Icon=t.icon;
   return <a key={t.id} href={t.href} className={'bt-item'+(active?' active':'')} aria-current={active?'page':undefined}>
    <Icon size={22} strokeWidth={active?2.4:2} aria-hidden="true"/><span>{t.label}</span>
   </a>;
  })}
 </nav>;
}
