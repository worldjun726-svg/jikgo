/* JIKGO! 서비스 워커 — PWA 1단계(최소 안전 구성)
 *
 * - 같은 origin의 GET 요청만 다룹니다. (외부 폰트·Supabase 등은 그대로 통과)
 * - 화면 이동(index.html)과 /data/ JSON 데이터는 network-first:
 *   네트워크가 되면 항상 새로 받고, 실패할 때만 캐시로 폴백합니다.
 *   → GitHub Actions로 하루 두 번 갱신되는 경기·순위·뉴스·하이라이트 데이터가 굳지 않습니다.
 * - 그 외 정적 자산은 캐시를 활용하고, 네트워크 폴백/백그라운드 갱신을 합니다.
 *   · Vite가 내용 해시를 붙이는 /assets/ 파일은 내용이 바뀌면 이름도 바뀌므로 캐시 우선(cache-first).
 *   · /media/ 처럼 이름이 고정된 파일은 캐시를 먼저 주고 뒤에서 새로 받아 둡니다(stale-while-revalidate).
 * - install 시 skipWaiting(), activate 시 오래된 캐시를 정리하고 clients.claim().
 */
const VERSION = 'v3'; // v2: 구단 엠블럼, v3: 경기 상세 기록과 기사 사진 주소를 기기에서도 지운다
const CACHE_PREFIX = 'jikgo-';
const OLD_PREFIX = 'matchday-'; // 옛 이름으로 만든 캐시도 지운다
const SHELL_CACHE = `${CACHE_PREFIX}shell-${VERSION}`;
const DATA_CACHE = `${CACHE_PREFIX}data-${VERSION}`;
const STATIC_CACHE = `${CACHE_PREFIX}static-${VERSION}`;
const CURRENT_CACHES = new Set([SHELL_CACHE, DATA_CACHE, STATIC_CACHE]);

// 서비스 워커 위치(예: https://.../jikgo/sw.js)에서 scope(예: .../jikgo/)를 구한다.
const SCOPE = self.registration.scope;
const SCOPE_PATH = new URL(SCOPE).pathname; // 로컬 '/' 또는 GitHub Pages '/jikgo/'
const INDEX_URL = SCOPE;
const INDEX_HTML_URL = new URL('./index.html', SCOPE).href;
const INDEX_HTML_PATH = new URL('./index.html', SCOPE).pathname;
const SW_PATH = new URL('./sw.js', SCOPE).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(SHELL_CACHE);
        // 첫 설치 때만 앱 셸을 미리 받아 둔다. 실패해도 설치는 계속 진행한다.
        await cache.addAll([INDEX_URL, INDEX_HTML_URL]);
      } catch (error) {
        // 오프라인 설치 등으로 미리 받지 못해도 다음 방문 때 network-first로 채워진다.
      }
      await self.skipWaiting();
    })()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((key) => (key.startsWith(CACHE_PREFIX) || key.startsWith(OLD_PREFIX)) && !CURRENT_CACHES.has(key))
          .map((key) => caches.delete(key))
      );
      await self.clients.claim();
    })()
  );
});

self.addEventListener('fetch', (event) => {
  const request = event.request;

  // GET이 아니면 그대로 통과 (POST, PUT 등)
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch (error) {
    return;
  }

  // 같은 origin만 처리한다. 외부(Google Fonts, Supabase 등)는 기본 동작에 맡긴다.
  if (url.origin !== self.location.origin) return;

  // 서비스 워커 스크립트 자체와 동영상 부분 요청(Range)은 캐시가 다루지 않는다.
  if (url.pathname === SW_PATH) return;
  if (request.headers.has('range')) return;

  // 1) 경기·순위·뉴스·하이라이트 등 /data/ 아래 JSON → network-first
  if (isDataRequest(url)) {
    event.respondWith(networkFirst(request, DATA_CACHE, false));
    return;
  }

  // 2) 화면 이동 / index.html → network-first (실패 시 캐시된 index.html)
  if (request.mode === 'navigate' || isIndexRequest(url)) {
    event.respondWith(networkFirst(request, SHELL_CACHE, true));
    return;
  }

  // 3) 정적 자산 → 캐시 활용
  if (isHashedAsset(url)) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
  } else {
    event.respondWith(staleWhileRevalidate(event, request, STATIC_CACHE));
  }
});

function isDataRequest(url) {
  // 로컬 '/' → '/data/...', GitHub Pages '/jikgo/' → '/jikgo/data/...'
  return url.pathname.startsWith(`${SCOPE_PATH}data/`) && url.pathname.endsWith('.json');
}

function isIndexRequest(url) {
  return url.pathname === SCOPE_PATH || url.pathname === INDEX_HTML_PATH;
}

function isHashedAsset(url) {
  return url.pathname.startsWith(`${SCOPE_PATH}assets/`);
}

// network-first: 네트워크가 되면 새 응답을 주고 캐시를 갱신, 실패하면 캐시로 폴백.
async function networkFirst(request, cacheName, indexFallback) {
  const cache = await caches.open(cacheName);
  let response;
  try {
    // HTTP 캐시에 묻지 않고 원본 서버에 재검증을 요청한다(no-cache).
    response = await fetch(request, { cache: 'no-cache' });
  } catch (error) {
    const cached = await matchedCache(cache, request, indexFallback);
    if (cached) return cached;
    throw error;
  }

  if (response && response.ok) {
    await cache.put(indexFallback ? INDEX_URL : request, response.clone()).catch(() => {});
    return response;
  }

  // 화면 이동이 5xx 등으로 실패하면 캐시된 index.html을 대신 보여준다.
  if (indexFallback) {
    const cached = await matchedCache(cache, request, true);
    if (cached) return cached;
  }
  return response;
}

async function matchedCache(cache, request, indexFallback) {
  const exact = await cache.match(request);
  if (exact) return exact;
  if (!indexFallback) return undefined;
  return (await cache.match(INDEX_URL)) || (await cache.match(INDEX_HTML_URL));
}

// cache-first: 해시가 붙은 빌드 산출물(/assets/*)은 내용이 바뀌면 URL도 바뀌므로 캐시를 먼저 신뢰한다.
async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response && response.ok) {
    await cache.put(request, response.clone()).catch(() => {});
  }
  return response;
}

// stale-while-revalidate: 이름이 고정된 정적 파일(/media/* 등)은 캐시를 바로 주고, 뒤에서 새로 받아 둔다.
function staleWhileRevalidate(event, request, cacheName) {
  const work = caches.open(cacheName).then(async (cache) => {
    const cached = await cache.match(request);
    const network = fetch(request)
      .then(async (response) => {
        if (response && response.ok) {
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      })
      .catch(() => undefined);
    return { cached, network };
  });

  // respondWith가 먼저 끝나도 백그라운드 갱신이 이어지도록 한다. (fetch 이벤트 안에서 동기 호출)
  event.waitUntil(work.then(({ network }) => network));

  return work.then(async ({ cached, network }) => {
    if (cached) return cached;
    const fresh = await network;
    return fresh || Response.error();
  });
}
