# JIKGO! (직고)

국내 스포츠 직관 커뮤니티. "직관 ㄱ? 직고!"
사이트: https://worldjun726-svg.github.io/jikgo/

- 종목: 야구(KBO), 축구(K리그1·2), 농구(KBL), 배구(V-리그), e스포츠(LCK)
- 화면: 홈, 라운지, 직고뷰, 일정, 맛집·주차, MY홈(회원이 고른 MY팀의 기록·순위·뉴스)
- 제품 방향은 `docs/PRD.md`, 데이터 출처와 갱신 방법은 `docs/데이터.md`

## 실행

Node.js 22.18 이상이 필요합니다.

```
npm install
npm run dev
npm test
npm run build
```

`main`에 올라가면 GitHub Actions가 빌드해서 GitHub Pages에 배포합니다.

## 데이터

- 축구: K리그 공식 자료(`public/data/`, 경기·뉴스·영상은 배포할 때 새로 받음)
- 야구·농구·배구·e스포츠 순위: `src/jikgo/teams.ts`에 직접 옮겨 적음(기준일과 출처 포함, 자동 갱신 없음)
- 라운지 글, 좌석 평점·후기, 주차 혼잡도: 예시(화면에도 "예시"로 표시)
- 로그인, MY팀, 팬 톡: Supabase

데이터베이스를 새로 만들 때는 `supabase/`의 SQL을 `schema` → `auth-upgrade` → `security-hardening` → `photo-and-report` → `lounge` 순서로 실행합니다.
