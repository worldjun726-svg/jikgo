// JIKGO! 로고(src/BrandMark.tsx 와 같은 검정 J!)로 파비콘·앱 아이콘·공유 이미지 PNG 를 만든다.
// 실행: node scripts/make-brand-icons.mjs  → public/media/brand/ 의 favicon-jg-64.png, app-icon-jg-192.png, app-icon-jg-512.png, og-jikgo.png
// 파일 이름에 jg 를 넣은 이유: 브라우저가 옛 파비콘을 같은 이름으로 오래 캐시해서, 이름을 바꿔야 새 아이콘이 보인다.
// 글꼴(Inter, Noto Sans KR)은 Google Fonts 에서 불러오므로 인터넷 연결이 필요하다. 브라우저는 설치된 Chrome 을 쓴다.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import path from 'node:path';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'media', 'brand');
const INK = '#111111', CORAL = '#f04f23';

// 검정 둥근 사각형 + 흰 J + 코랄 ! (후보 V2 01번)
const mark = (rx = 22) => `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
 <rect width="100" height="100" rx="${rx}" fill="${INK}"/>
 <text x="50" y="74" text-anchor="middle" font-family="'Inter',sans-serif" font-weight="900" font-size="64" letter-spacing="-2" fill="#ffffff">J<tspan fill="${CORAL}">!</tspan></text></svg>`;

// 카카오톡·트위터 미리보기용(1200×630)
const og = `<div style="width:1200px;height:630px;display:flex;align-items:center;gap:64px;padding:0 110px;box-sizing:border-box;background:#ffffff;font-family:'Noto Sans KR',sans-serif">
 <div style="flex:0 0 300px">${mark().replace('<svg ', '<svg style="width:300px;height:300px" ')}</div>
 <div><div style="font-family:'Inter',sans-serif;font-size:120px;font-weight:900;letter-spacing:-3px;color:${INK};line-height:1">JIKGO<span style="color:${CORAL}">!</span></div>
 <div style="margin-top:22px;font-size:42px;font-weight:900;color:${INK}">직관 ㄱ? 직고!</div>
 <div style="margin-top:18px;font-size:28px;font-weight:500;color:#5f6368">야구 · 축구 · 농구 · 배구 직관 커뮤니티</div></div></div>`;

const icon = (size, w, rx) => `<div style="width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center">${mark(rx).replace('<svg ', `<svg style="width:${w}px;height:${w}px" `)}</div>`;
const page = (body, bg) => `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@900&family=Noto+Sans+KR:wght@500;900&display=block">
<style>html,body{margin:0;background:${bg}}</style>
</head><body>${body}</body></html>`;

// 앱 아이콘은 휴대폰이 모서리를 직접 둥글게 자르므로 꽉 찬 사각형(rx 0), 파비콘은 둥근 모서리
const jobs = [
  {file: 'app-icon-jg-512.png', w: 512, h: 512, body: icon(512, 512, 0), bg: INK},
  {file: 'app-icon-jg-192.png', w: 192, h: 192, body: icon(192, 192, 0), bg: INK},
  {file: 'favicon-jg-64.png', w: 64, h: 64, body: icon(64, 64, 22), bg: 'transparent'},
  {file: 'og-jikgo.png', w: 1200, h: 630, body: og, bg: '#ffffff'},
];

const browser = await chromium.launch({channel: 'chrome', headless: true});
try {
  for (const j of jobs) {
    const p = await browser.newPage({viewport: {width: j.w, height: j.h}});
    await p.setContent(page(j.body, j.bg), {waitUntil: 'networkidle'});
    await p.evaluate(() => document.fonts.ready);
    const ok = await p.evaluate(() => document.fonts.check("900 20px 'Inter'") && document.fonts.check("900 20px 'Noto Sans KR'"));
    if (!ok) throw new Error('글꼴(Inter / Noto Sans KR)을 불러오지 못했습니다(인터넷 연결 확인).');
    await p.locator('body > div').screenshot({path: path.join(OUT, j.file), omitBackground: j.bg === 'transparent'});
    await p.close();
    console.log('만듦:', j.file);
  }
} finally { await browser.close(); }
