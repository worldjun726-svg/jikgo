// 매치데이(MATCHDAY) 로고(src/BrandMark.tsx 와 같은 경기 티켓)로 파비콘·앱 아이콘·공유 이미지 PNG 를 만든다.
// 실행: node scripts/make-brand-icons.mjs  → public/media/brand/ 의 favicon-md-64.png, app-icon-md-192.png, app-icon-md-512.png, og-matchday.png
// 파일 이름에 md 를 넣은 이유: 브라우저가 옛 KG 파비콘을 같은 이름으로 오래 캐시해서, 이름을 바꿔야 새 아이콘이 보인다.
// 글꼴(Barlow Condensed, Noto Sans KR)은 Google Fonts 에서 불러오므로 인터넷 연결이 필요하다. 브라우저는 설치된 Chrome 을 쓴다.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'media', 'brand');
const F = "font-family=\"'Barlow Condensed',sans-serif\"";
const INK = '#ffffff', Y = '#0b2447';

// 앱 아이콘용: 세로로 조금 키운 티켓(MATCH / DAY 두 줄), 살짝 기울임
const app = `<svg viewBox="0 0 300 220" xmlns="http://www.w3.org/2000/svg">
 <defs><mask id="m"><rect width="300" height="220" fill="#fff"/><circle cx="222" cy="10" r="16" fill="#000"/><circle cx="222" cy="210" r="16" fill="#000"/><circle cx="10" cy="110" r="15" fill="#000"/><circle cx="290" cy="110" r="15" fill="#000"/></mask></defs>
 <rect x="10" y="10" width="280" height="200" rx="16" fill="${Y}" mask="url(#m)"/>
 <path d="M222 38 V182" stroke="${INK}" stroke-width="4" stroke-dasharray="8 8"/>
 <text x="36" y="62" ${F} font-weight="800" font-size="22" letter-spacing="4" fill="${INK}">KOREA SPORTS</text>
 <text x="30" y="128" ${F} font-weight="900" font-style="italic" font-size="64" fill="${INK}">MATCH</text>
 <text x="30" y="188" ${F} font-weight="900" font-style="italic" font-size="64" fill="${INK}">DAY</text>
 <text transform="translate(248 110) rotate(-90)" text-anchor="middle" ${F} font-weight="800" font-size="18" letter-spacing="3" fill="${INK}">ADMIT ONE</text>
 <text transform="translate(272 110) rotate(-90)" text-anchor="middle" ${F} font-weight="700" font-size="14" letter-spacing="2" fill="${INK}" opacity=".7">No. 2026</text></svg>`;
// 파비콘용: 티켓 + MD (src/BrandMark.tsx 의 compact 와 같은 모양)
const compact = `<svg viewBox="0 0 128 96" xmlns="http://www.w3.org/2000/svg">
 <defs><mask id="m"><rect width="128" height="96" fill="#fff"/><circle cx="2" cy="48" r="11" fill="#000"/><circle cx="126" cy="48" r="11" fill="#000"/><circle cx="96" cy="4" r="7" fill="#000"/><circle cx="96" cy="92" r="7" fill="#000"/></mask></defs>
 <rect x="2" y="4" width="124" height="88" rx="11" fill="${Y}" mask="url(#m)"/>
 <path d="M96 18 V78" stroke="${INK}" stroke-width="4" stroke-dasharray="6 6" stroke-linecap="round"/>
 <text x="50" y="69" text-anchor="middle" ${F} font-weight="900" font-style="italic" font-size="52" fill="${INK}">MD</text></svg>`;
// 카카오톡·트위터 미리보기용(1200×630): 왼쪽 티켓, 오른쪽 한글 이름
const og = `<div style="width:1200px;height:630px;display:flex;align-items:center;gap:72px;padding:0 96px;box-sizing:border-box;background:#f4f6fa;font-family:'Noto Sans KR',sans-serif">
 <div style="flex:0 0 420px;transform:rotate(-6deg)">${app.replace('<svg ', '<svg style="width:420px;height:auto" ')}</div>
 <div><div style="font-size:96px;font-weight:900;color:#0b2447;letter-spacing:-2px">매치데이</div>
 <div style="margin-top:18px;font-size:34px;font-weight:500;color:#475569">국내 스포츠 직관 가이드</div>
 <div style="margin-top:28px;font-size:26px;font-weight:500;color:#1d4ed8">순위 · 일정 · 경우의 수 · 직관 정보</div></div></div>`;

const icon = (svg, size, w, rot) => `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${svg.replace('<svg ', `<svg style="width:${w}px;height:auto;transform:rotate(${rot}deg)" `)}</div>`;
const page = (body, bg) => `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Barlow+Condensed:ital,wght@0,700;0,800;1,900&family=Noto+Sans+KR:wght@500;900&display=block">
<style>html,body{margin:0;background:${bg}}</style>
</head><body>${body}</body></html>`;

const jobs = [
  {file: 'app-icon-md-512.png', w: 512, h: 512, body: icon(app, 512, 440, -8), bg: '#ffffff'},
  {file: 'app-icon-md-192.png', w: 192, h: 192, body: icon(app, 192, 166, -8), bg: '#ffffff'},
  {file: 'favicon-md-64.png', w: 64, h: 64, body: icon(compact, 64, 64, 0), bg: 'transparent'},
  {file: 'og-matchday.png', w: 1200, h: 630, body: og, bg: '#f4f6fa'},
];

const browser = await chromium.launch({channel: 'chrome', headless: true});
try {
  for (const j of jobs) {
    const p = await browser.newPage({viewport: {width: j.w, height: j.h}});
    await p.setContent(page(j.body, j.bg), {waitUntil: 'networkidle'});
    await p.evaluate(() => document.fonts.ready);
    const ok = await p.evaluate(() => document.fonts.check("900 italic 20px 'Barlow Condensed'") && document.fonts.check("900 20px 'Noto Sans KR'"));
    if (!ok) throw new Error('글꼴(Barlow Condensed / Noto Sans KR)을 불러오지 못했습니다(인터넷 연결 확인).');
    await p.locator('body > div').screenshot({path: path.join(OUT, j.file), omitBackground: j.bg === 'transparent'});
    await p.close();
    console.log('만듦:', j.file);
  }
} finally { await browser.close(); }
