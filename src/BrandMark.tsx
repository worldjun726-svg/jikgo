// JIKGO! 로고 (슬로건 "직관 ㄱ? 직고!")
// compact : 검정 둥근 사각형 + 흰 J + 코랄 ! — 헤더·파비콘처럼 작은 크기용
// full    : 아이콘 + JIKGO! 글자 + 슬로건 — 큰 화면용
// 색: 검정 #111111 · 코랄 #f04f23. 아이콘 PNG 는 scripts/make-brand-icons.mjs 로 만든다.

const FONT = "'Noto Sans KR','Malgun Gothic',sans-serif";
const INK = '#111111', CORAL = '#f04f23', WHITE = '#ffffff';

export default function BrandMark({variant = 'compact', className, title}: {variant?: 'full' | 'compact'; className?: string; title?: string}) {
  const a11y = title ? {role: 'img', 'aria-label': title} : {'aria-hidden': true as const};
  const icon = <>
    <rect width="100" height="100" rx="22" fill={INK}/>
    <text x="50" y="74" textAnchor="middle" fontFamily={FONT} fontWeight="900" fontSize="64" letterSpacing="-2" fill={WHITE}>J<tspan fill={CORAL}>!</tspan></text>
  </>;
  if (variant === 'compact') return <svg className={className} viewBox="0 0 100 100" {...a11y}>{icon}</svg>;
  return <svg className={className} viewBox="0 0 380 100" {...a11y}>
    {icon}
    <text x="118" y="58" fontFamily={FONT} fontWeight="900" fontSize="52" letterSpacing="-1" fill={INK}>JIKGO<tspan fill={CORAL}>!</tspan></text>
    <text x="120" y="86" fontFamily={FONT} fontWeight="700" fontSize="18" fill="#5f6368">직관 ㄱ? 직고!</text>
  </svg>;
}
