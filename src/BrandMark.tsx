import {GIYEOK,QUESTION} from './brandIcon.mjs';

// JIKGO! 아이콘 "ㄱ?" — 슬로건 "직관 ㄱ? 직고!"에서 왔다. PNG 는 scripts/make-brand-icons.mjs 로 만든다.
export default function BrandMark({className}:{className?:string}){
 return <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
  <rect width="100" height="100" rx="22" fill="#111111"/>
  <path d={GIYEOK} fill="#ffffff"/><path d={QUESTION} fill="#f04f23"/>
 </svg>;
}

// 글자 로고: Inter 900 "JIKGO" + 코랄 "!"
export function Wordmark(){
 return <span className="brand-word">JIKGO<b>!</b></span>;
}
