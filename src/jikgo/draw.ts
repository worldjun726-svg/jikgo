// 시안의 경기장 바닥·좌석 시야 그림. data.ts 의 고정 자료만 넣으므로 문자열 SVG 를 그대로 쓴다(사용자 입력을 넣지 말 것).
import type {Sport,Zone} from './data';

export function fieldSvg(sport:Sport):string {
  if (sport === '야구') {
    return `
      <path d="M135 162 A88 88 0 1 1 265 162 L200 202 Z" fill="#6BA374" opacity="0.88"/>
      <path d="M148 158 A70 70 0 0 1 252 158 L200 198 Z" fill="#D5A67E" opacity="0.9"/>
      <polygon points="200,98 242,140 200,182 158,140" fill="#6BA374" opacity="0.92"/>
      <polygon points="200,92 248,140 200,188 152,140" fill="none" stroke="#FFFFFF" stroke-width="1.8" opacity="0.9"/>
      <circle cx="200" cy="140" r="8" fill="#D5A67E" stroke="#FFFFFF" stroke-width="1.2"/>
      <rect x="197" y="95" width="6" height="6" fill="#fff" transform="rotate(45 200 98)"/>
      <rect x="239" y="137" width="6" height="6" fill="#fff" transform="rotate(45 242 140)"/>
      <rect x="155" y="137" width="6" height="6" fill="#fff" transform="rotate(45 158 140)"/>
      <polygon points="200,192 195,187 195,182 205,182 205,187" fill="#fff"/>
      <line x1="200" y1="190" x2="132" y2="122" stroke="#fff" stroke-width="1.5" opacity="0.75"/>
      <line x1="200" y1="190" x2="268" y2="122" stroke="#fff" stroke-width="1.5" opacity="0.75"/>
      <text x="200" y="76" text-anchor="middle" font-size="9" font-weight="800" fill="#fff" opacity="0.88" letter-spacing="1.2">OUTFIELD</text>`;
  }
  if (sport === '축구') {
    return `
      <rect x="128" y="64" width="144" height="138" rx="4" fill="#5D9B69" stroke="#fff" stroke-width="2"/>
      <line x1="128" y1="133" x2="272" y2="133" stroke="#fff" stroke-width="1.6"/>
      <circle cx="200" cy="133" r="18" fill="none" stroke="#fff" stroke-width="1.6"/>
      <rect x="166" y="64" width="68" height="24" fill="none" stroke="#fff" stroke-width="1.5"/>
      <rect x="166" y="178" width="68" height="24" fill="none" stroke="#fff" stroke-width="1.5"/>
      <rect x="184" y="64" width="32" height="9" fill="none" stroke="#fff" stroke-width="1.4"/>
      <rect x="184" y="193" width="32" height="9" fill="none" stroke="#fff" stroke-width="1.4"/>
      <text x="200" y="137" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" opacity="0.75">PITCH</text>`;
  }
  if (sport === '농구') {
    return `
      <rect x="126" y="74" width="148" height="114" rx="4" fill="#D99B63" stroke="#fff" stroke-width="2"/>
      <line x1="200" y1="74" x2="200" y2="188" stroke="#fff" stroke-width="1.8"/>
      <circle cx="200" cy="131" r="15" fill="none" stroke="#fff" stroke-width="1.6"/>
      <rect x="126" y="111" width="32" height="40" fill="#B86B3B" opacity="0.75" stroke="#fff" stroke-width="1.5"/>
      <rect x="242" y="111" width="32" height="40" fill="#B86B3B" opacity="0.75" stroke="#fff" stroke-width="1.5"/>
      <path d="M126 88 A44 44 0 0 1 126 174" fill="none" stroke="#fff" stroke-width="1.4"/>
      <path d="M274 88 A44 44 0 0 0 274 174" fill="none" stroke="#fff" stroke-width="1.4"/>
      <text x="200" y="135" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" opacity="0.8">COURT</text>`;
  }
  if (sport === 'e스포츠') {
    return `
      <circle cx="200" cy="133" r="66" fill="#222834" stroke="#fff" stroke-width="2"/>
      <circle cx="200" cy="133" r="52" fill="#333C4D"/>
      <rect x="160" y="116" width="14" height="38" rx="3" fill="#4A89B8" stroke="#fff" stroke-width="1.4"/>
      <rect x="226" y="116" width="14" height="38" rx="3" fill="#C8102E" stroke="#fff" stroke-width="1.4"/>
      <rect x="182" y="96" width="36" height="11" rx="2" fill="#DCE9F7" stroke="#fff" stroke-width="1.2"/>
      <text x="200" y="138" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" opacity="0.9">STAGE</text>`;
  }
  return `
    <rect x="126" y="78" width="148" height="106" rx="4" fill="#D47A53" stroke="#fff" stroke-width="2"/>
    <rect x="136" y="88" width="128" height="86" fill="#4A89B8" stroke="#fff" stroke-width="1.8"/>
    <line x1="200" y1="84" x2="200" y2="178" stroke="#111318" stroke-width="3" opacity="0.75"/>
    <line x1="178" y1="88" x2="178" y2="174" stroke="#fff" stroke-width="1.4" stroke-dasharray="4 3"/>
    <line x1="222" y1="88" x2="222" y2="174" stroke="#fff" stroke-width="1.4" stroke-dasharray="4 3"/>
    <text x="200" y="135" text-anchor="middle" font-size="8.5" font-weight="800" fill="#fff" opacity="0.9">NET</text>`;
}

export function povSvg(sport:Sport,zone:Zone):string {
  const sky = sport === '야구' || sport === '축구'
    ? `<linearGradient id="sky_${zone.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#DCE9F7"/><stop offset="100%" stop-color="#EEF3F7"/></linearGradient>`
    : `<linearGradient id="sky_${zone.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#222834"/><stop offset="100%" stop-color="#333C4D"/></linearGradient>`;
  const bgRect = `<rect width="380" height="190" fill="url(#sky_${zone.id})"/>`;
  let scene = '';
  if (sport === '야구') {
    const shift = zone.pov === 'right' ? -24 : zone.pov === 'left' ? 24 : 0;
    const scale = zone.pov === 'far' ? 0.55 : 1;
    scene = `
      <rect x="0" y="72" width="380" height="22" fill="#2F3B4D" opacity="0.22"/>
      <rect x="0" y="94" width="380" height="14" fill="#1F6F4A" opacity="0.45"/>
      <polygon points="0,190 42,98 338,98 380,190" fill="#70A878"/>
      <polygon points="${190+shift-86*scale},190 ${190+shift-48*scale},118 ${190+shift+48*scale},118 ${190+shift+86*scale},190" fill="#D7A77E" opacity="0.9"/>
      <polygon points="${190+shift},124 ${190+shift+38*scale},146 ${190+shift},170 ${190+shift-38*scale},146" fill="#70A878"/>
      <ellipse cx="${190+shift}" cy="146" rx="${11*scale}" ry="${4*scale}" fill="#E6C2A2"/>
      <line x1="0" y1="184" x2="380" y2="184" stroke="#111318" stroke-opacity="0.16" stroke-width="10"/>`;
  } else if (sport === '축구') {
    scene = `
      <rect x="0" y="64" width="380" height="32" fill="#2D3748" opacity="0.25"/>
      <polygon points="0,190 36,96 344,96 380,190" fill="#5D9B69"/>
      <line x1="36" y1="120" x2="344" y2="120" stroke="#fff" stroke-opacity="0.7" stroke-width="1.6"/>
      <ellipse cx="190" cy="146" rx="46" ry="12" fill="none" stroke="#fff" stroke-opacity="0.85" stroke-width="2"/>
      <rect x="130" y="102" width="120" height="28" fill="none" stroke="#fff" stroke-opacity="0.75" stroke-width="1.5"/>
      <rect x="166" y="88" width="48" height="16" fill="none" stroke="#fff" stroke-width="2"/>
      <line x1="190" y1="96" x2="190" y2="190" stroke="#fff" stroke-opacity="0.25" stroke-width="1.5"/>`;
  } else if (sport === '농구') {
    scene = `
      <rect x="0" y="62" width="380" height="36" fill="#181D27"/>
      <polygon points="0,190 48,98 332,98 380,190" fill="#D99B63"/>
      <polygon points="104,190 144,98 236,98 276,190" fill="#B86B3B" opacity="0.7"/>
      <line x1="48" y1="142" x2="332" y2="142" stroke="#fff" stroke-width="2"/>
      <ellipse cx="190" cy="142" rx="34" ry="9" fill="none" stroke="#fff" stroke-width="2"/>
      <rect x="172" y="70" width="36" height="22" fill="#fff" opacity="0.85" rx="2"/>
      <circle cx="190" cy="84" r="5" fill="none" stroke="#E84A27" stroke-width="2.5"/>`;
  } else if (sport === 'e스포츠') {
    const shift = zone.pov === 'left' ? 34 : zone.pov === 'right' ? -34 : 0;
    const seats = (x: number, color: string) => [0, 1, 2, 3, 4].map(i => `<circle cx="${x+i*19}" cy="125" r="5" fill="#EBC9A8"/><rect x="${x-7+i*19}" y="130" width="14" height="9" rx="2" fill="${color}"/>`).join('');
    scene = `
      <rect x="0" y="150" width="380" height="40" fill="#181D27"/>
      <ellipse cx="${190+shift}" cy="156" rx="172" ry="24" fill="#3E4960" stroke="#fff" stroke-opacity="0.5" stroke-width="1.5"/>
      <rect x="${118+shift}" y="26" width="144" height="74" rx="4" fill="#0F1420" stroke="#DCE9F7" stroke-width="3"/>
      <polygon points="${126+shift},92 ${126+shift},34 ${254+shift},34 ${254+shift},92" fill="#3E7D5A"/>
      <path d="M${130+shift} 88 L${250+shift} 38 M${126+shift} 40 L${190+shift} 63 L${254+shift} 88" stroke="#8FC7E8" stroke-width="4" fill="none" opacity="0.8"/>
      <rect x="${46+shift}" y="138" width="102" height="14" rx="3" fill="#4A89B8"/>
      <rect x="${232+shift}" y="138" width="102" height="14" rx="3" fill="#C8102E"/>
      ${seats(59+shift, '#2B5F86')}${seats(245+shift, '#8E0F24')}`;
  } else {
    scene = `
      <rect x="0" y="62" width="380" height="36" fill="#181D27"/>
      <polygon points="0,190 40,98 340,98 380,190" fill="#D47A53"/>
      <polygon points="34,178 72,106 308,106 346,178" fill="#4A89B8" stroke="#fff" stroke-width="2"/>
      <line x1="190" y1="106" x2="190" y2="178" stroke="#fff" stroke-width="1.8" stroke-dasharray="5 3"/>
      <rect x="116" y="76" width="148" height="36" fill="none" stroke="#111318" stroke-width="2"/>
      <line x1="116" y1="78" x2="264" y2="78" stroke="#fff" stroke-width="3"/>
      <line x1="116" y1="90" x2="264" y2="90" stroke="#fff" stroke-opacity="0.45" stroke-width="1"/>
      <line x1="116" y1="101" x2="264" y2="101" stroke="#fff" stroke-opacity="0.45" stroke-width="1"/>`;
  }
  return `<svg viewBox="0 0 380 190" aria-label="${zone.label} 시야 예시" role="img"><defs>${sky}</defs>${bgRect}${scene}</svg>`;
}
