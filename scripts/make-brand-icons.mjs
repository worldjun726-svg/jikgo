// JIKGO! 아이콘 "ㄱ?"(윤곽은 src/brandIcon.mjs)로 파비콘·앱 아이콘·공유 이미지 PNG 를 만든다.
// 실행: node scripts/make-brand-icons.mjs  → public/media/brand/ 의 *-jikgo-*.png, og-jikgo.png
// 파일 이름을 새로 지은 이유: 브라우저가 옛 파비콘을 같은 이름으로 오래 캐시해서, 이름을 바꿔야 새 아이콘이 보인다.
// 공유 이미지 글꼴(Inter, Noto Sans KR)은 Google Fonts 에서 불러오므로 인터넷 연결이 필요하다. 브라우저는 설치된 Chrome 을 쓴다.
// 다른 브라우저를 쓰려면 CHROME_PATH 에 실행 파일 경로를 넣는다.
import {chromium} from 'playwright';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {GIYEOK, QUESTION} from '../src/brandIcon.mjs';

const OUT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'public', 'media', 'brand');
const INK = '#111111', CORAL = '#f04f23';

// rx=0: 휴대폰이 스스로 모서리를 깎는 앱 아이콘용 · rx=22: 파비콘용
const mark = (rx, size) => `<svg viewBox="0 0 100 100" width="${size}" height="${size}" xmlns="http://www.w3.org/2000/svg" style="display:block">
 <rect width="100" height="100" rx="${rx}" fill="${INK}"/>
 <path d="${GIYEOK}" fill="#fff"/><path d="${QUESTION}" fill="${CORAL}"/></svg>`;

// 카카오톡·트위터 미리보기용(1200×630)
const og = `<div style="width:1200px;height:630px;display:flex;align-items:center;gap:72px;padding:0 110px;box-sizing:border-box;background:#fff;font-family:'Noto Sans KR',sans-serif">
 ${mark(22, 300)}
 <div><div style="font-family:Inter;font-size:128px;font-weight:900;color:${INK};letter-spacing:-6px;line-height:1">JIKGO<span style="color:${CORAL}">!</span></div>
 <div style="margin-top:26px;font-size:44px;font-weight:900;color:${INK};letter-spacing:-1px">직관 ㄱ? 직고!</div>
 <div style="margin-top:14px;font-size:30px;font-weight:500;color:#5f6368">국내 스포츠 직관 커뮤니티</div></div></div>`;

const page = body => `<!doctype html><html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@900&family=Noto+Sans+KR:wght@500;900&display=block">
<style>html,body{margin:0;background:transparent}</style></head><body>${body}</body></html>`;

const jobs = [
  {file: 'app-icon-jikgo-512.png', w: 512, h: 512, body: mark(0, 512)},
  {file: 'app-icon-jikgo-192.png', w: 192, h: 192, body: mark(0, 192)},
  {file: 'favicon-jikgo-64.png', w: 64, h: 64, body: mark(22, 64)},
  {file: 'og-jikgo.png', w: 1200, h: 630, body: og, fonts: true},
];

const browser = await chromium.launch(process.env.CHROME_PATH ? {executablePath: process.env.CHROME_PATH} : {channel: 'chrome'});
try {
  for (const j of jobs) {
    const p = await browser.newPage({viewport: {width: j.w, height: j.h}});
    await p.setContent(page(j.body), {waitUntil: 'networkidle'});
    if (j.fonts) {
      await p.evaluate(() => document.fonts.ready);
      const ok = await p.evaluate(() => document.fonts.size > 0 && document.fonts.check("900 20px 'Inter'") && document.fonts.check("900 20px 'Noto Sans KR'", '직관'));
      if (!ok) throw new Error('글꼴(Inter / Noto Sans KR)을 불러오지 못했습니다(인터넷 연결 확인).');
    }
    await p.screenshot({path: path.join(OUT, j.file), omitBackground: true});
    await p.close();
    console.log('만듦:', j.file);
  }
} finally { await browser.close(); }
