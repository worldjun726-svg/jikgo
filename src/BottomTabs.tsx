import {Radio,Newspaper,ListOrdered,TrendingUp,UserRound} from 'lucide-react';

// 모바일 하단 고정 5탭. 각 탭은 저장소에 이미 있는 실제 라우트로만 연결한다.
// 순서: 경기 · 순위 · 승강 · 뉴스 · MY
//  - 경기: 라이브 센터(#/live = 오늘/다음 경기 점수·일정) · 경기 상세·일정·결과에서도 활성
//  - 순위: 팀 순위·팀 기록·선수 기록(#/matches, #/team, #/players, #/player)
//  - 승강: 승강 레이스·빅매치·파이널 시뮬레이터(#/center, #/big, #/final)
//  - 뉴스: K리그 공식 뉴스·하이라이트(#/news)
//  - MY: 내 페이지·로그인·나의 팀 찾기·직관 가이드·직관 동행/양도(#/me, #/finder, #/lounge, #/meet)
export const BOTTOM_TABS=[
 {id:'games',label:'경기',href:'#/live',icon:Radio,pages:['live','game','schedule']},
 {id:'rank',label:'순위',href:'#/matches',icon:ListOrdered,pages:['matches','team','players','player']},
 {id:'race',label:'승강',href:'#/center',icon:TrendingUp,pages:['center','big','final']},
 {id:'news',label:'뉴스',href:'#/news',icon:Newspaper,pages:['news']},
 {id:'my',label:'MY',href:'#/me',icon:UserRound,pages:['me','finder','lounge','first','meet']},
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
