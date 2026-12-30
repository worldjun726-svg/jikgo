// 야구·농구·배구·e스포츠 구단의 공식 유튜브 채널에서 최신 영상 목록을 받아 public/data/team-videos.json 으로 저장한다.
// 유튜브가 공개로 주는 채널 피드(RSS)만 쓴다. 화면에는 제목과 썸네일 링크만 보여 주고, 누르면 유튜브로 이동한다.
// 일부 채널이 실패하면 그 구단은 예전 자료를 그대로 둔다. 절반 넘게 실패하면 파일을 건드리지 않고 종료 코드 1로 끝난다.
import {readFileSync, writeFileSync} from 'node:fs';

const OUT = 'public/data/team-videos.json', KEEP = 6;
// 구단 id → 공식 채널 id (2026-12-30에 채널 이름과 구독자 수로 확인)
export const CHANNELS = {
  'kbo-kt': 'UCvScyjGkBUx2CJDMNAi9Twg', 'kbo-samsung': 'UCMWAku3a3h65QpLm63Jf2pw', 'kbo-kia': 'UCKp8knO8a6tSI1oaLjfd9XA',
  'kbo-lg': 'UCL6QZZxb-HR4hCh_eFAnQWA', 'kbo-doosan': 'UCsebzRfMhwYfjeBIxNX1brg', 'kbo-ssg': 'UCt8iRtgjVqm5rJHNl1TUojg',
  'kbo-lotte': 'UCAZQZdSY5_YrziMPqXi-Zfw', 'kbo-nc': 'UC8_FRgynMX8wlGsU6Jh3zKg', 'kbo-hanwha': 'UCdq4Ji3772xudYRUatdzRrg',
  'kbo-kiwoom': 'UC_MA8-XEaVmvyayPzG66IKg',
  'kbl-jkj': 'UCbWGo9Q8CoBVqIk-Z99YZfA', 'kbl-samsung': 'UCj5kPhVr4HZ0Q9vbqbLIYHw', 'kbl-sk': 'UCbWb-pHh3ukDq6bIrGTIkxA',
  'kbl-lg': 'UCfFWv4ZsTZ9m79-wQIWKNTw', 'kbl-kogas': 'UCDyXnPSiGoWQ2ir1lpv0Wew', 'kbl-db': 'UCugMqpcZRShKcIzDVjS8uxg',
  'kbl-sono': 'UCb4i2MON_ogEeAjxXssJLqQ', 'kbl-kcc': 'UCp1rB0JoQzj7m2EQ-iXlhAQ', 'kbl-kt': 'UC_nAQFbS0JylS__d1r8NS8Q',
  'kbl-mobis': 'UCC4-CsgA3I60djBe92Xzeow',
  'vm-kal': 'UC_uQqdSxfNwxrYtNRGdtMXQ', 'vm-hyundai': 'UC3D4-Ae_nESN1_3cvTtv7qQ', 'vm-kb': 'UC_NHmC0gcNExMXcbKUl0l4w',
  'vm-woori': 'UC75O0ztn068QE_F2QjCKXUw', 'vm-kepco': 'UCAtifcl-84UeTYd-2MRWKkA', 'vm-ok': 'UCxkGGBHDnz_YREk8gl7G9uA',
  'vm-samsung': 'UC9VC_q-Mg8OC3h4kFEK4FPA',
  'vw-hyundai': 'UC66i8pv50mFxMVvpKV6QTSA', 'vw-heungkuk': 'UCf52e2rtURcDG6Z2u1RkpzQ', 'vw-jkj': 'UCd6B93FlFmBAd9w6Aa_rsvA',
  'vw-gs': 'UCUJoKkFr5ReBgz6ABhGzvdg', 'vw-ibk': 'UCfkPAZMoJYLrBfy8dftzCvg', 'vw-ex': 'UCVIMDvlsm6ThpS8ixu6Gwyg',
  'vw-soop': 'UCyGgyqHQZrA0bOOlgH6uw-Q',
  'lck-gen': 'UCDmmbxGg8g-EBkC_ku6vybg', 'lck-hle': 'UCrfB1-zWijAYkgfZW7Ehc8Q', 'lck-t1': 'UCJprx3bX49vNl6Bcw01Cwfg',
  'lck-dk': 'UCepHesz_5Lwr7qRaqjB-p1A', 'lck-kt': 'UC8FErYSi74YwGUAoTpjvgzQ', 'lck-brion': 'UCYQO6n0KZmwfwzWtm4_nAPA',
  'lck-ns': 'UC4PoHC-R9EeJYTuUv3ndmJw', 'lck-bnk': 'UCxedTJNaGRHiq6YfNtQVCNA', 'lck-krx': 'UC5WN-znPsJK0BbA8aHxZHWQ',
  'lck-dn': 'UCGW76VChAJKee9kYzvyoycQ',
};
const sleep = ms => new Promise(r => setTimeout(r, ms));
const decode = s => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const kstDate = iso => new Date(Date.parse(iso) + 9 * 3600e3).toISOString().slice(0, 10);

export function parseFeed(xml) {
  return [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)].flatMap(([, e]) => {
    const id = /<yt:videoId>([\w-]{11})<\/yt:videoId>/.exec(e)?.[1], title = /<title>([\s\S]*?)<\/title>/.exec(e)?.[1], at = /<published>([^<]+)</.exec(e)?.[1];
    return id && title && at ? [{id, title: decode(title), date: kstDate(at)}] : [];
  }).slice(0, KEEP);
}

if (import.meta.main ?? process.argv[1]?.endsWith('fetch-team-videos.mjs')) {
  let teams = {};
  try { teams = JSON.parse(readFileSync(OUT, 'utf8')).teams; } catch { /* 첫 실행 */ }
  const failed = [];
  for (const [team, channel] of Object.entries(CHANNELS)) {
    try {
      const r = await fetch('https://www.youtube.com/feeds/videos.xml?channel_id=' + channel, {headers: {'User-Agent': 'jikgo (GitHub Pages fan site)'}, signal: AbortSignal.timeout(10000)});
      if (!r.ok) throw Error('HTTP ' + r.status);
      const items = parseFeed(await r.text());
      if (!items.length) throw Error('영상 없음');
      teams[team] = items;
    } catch (e) { failed.push(`${team}(${e.message})`); }
    await sleep(150);
  }
  if (failed.length) console.warn('실패: ' + failed.join(', '));
  if (failed.length > Object.keys(CHANNELS).length / 2) throw Error('너무 많이 실패해서 저장하지 않습니다.');
  writeFileSync(OUT, JSON.stringify({retrievedAt: new Date().toISOString(), source: '구단 공식 유튜브', teams}) + '\n');
  console.log(`구단 영상 저장: ${Object.keys(teams).length}개 구단 → ${OUT}`);
}
