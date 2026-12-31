# JIKGO! (직고)

국내 스포츠 직관 커뮤니티. "직관 ㄱ? 직고!"
사이트: https://worldjun726-svg.github.io/jikgo/

- 종목: 야구(KBO), 축구(K리그1·2), 농구(KBL), 배구(V-리그), e스포츠(LCK)
- 화면: 홈, 라운지, 직고뷰, 일정, 맛집·주차, MY홈(회원이 고른 MY팀의 기록·순위·뉴스)
- 제품 방향은 `docs/PRD.md`, 지금 상태와 남은 일은 `docs/작업-요약.md`
- 화면 디자인 원칙은 `docs/DESIGN.md`, 로그인 설정은 `docs/SUPABASE_SETUP.md`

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
- 야구·농구·e스포츠 순위: `src/jikgo/teams.ts`에 직접 옮겨 적음(기준일과 출처 포함, 자동 갱신 없음)
- 배구 순위, 종목별 글·경기·좌석·맛집: 예시
- 로그인, MY팀, 팬 톡: Supabase

## 옛 문서

JIKGO!는 K리그 관전 가이드에서 시작했습니다. 그때 쓴 문서(`PRD.md`, `PRODUCT.md`, `DATA.md`, `DATA_CONTRACT.md`, `ACCEPTANCE.md`, `VERIFICATION.md`)는 `docs/kleague-guide/`에 남겨 두었습니다.
