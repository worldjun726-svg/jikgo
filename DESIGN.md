---
name: JIKGO! (직고)
description: 우리 팀 라커룸 — 어두운 틀, 옐로 한 점, 내 팀 유니폼 위에 걸린 흰 기록 카드
colors:
  chrome: "#1b1d21"
  chrome-raised: "#23262b"
  chrome-hover: "#2e3238"
  floodlight-yellow: "#ffd21f"
  floodlight-yellow-hover: "#ffdc4d"
  yellow-wash: "#fff4c2"
  yellow-ink: "#9a6f00"
  yellow-ink-deep: "#7a5800"
  concrete-bg: "#eef0f3"
  card: "#ffffff"
  table-head: "#fafbfc"
  soft: "#f5f6f8"
  line: "#e4e7eb"
  ink: "#1b1d21"
  muted: "#7b818a"
  chrome-text: "#b9bec5"
  live-red: "#ff4d4f"
  status-good: "#21704a"
  status-good-wash: "#e3f4ea"
  status-bad: "#b03a26"
  status-bad-wash: "#fde8e4"
  tile-green: "#14b886"
  tile-orange: "#ff8a3d"
  tile-coral: "#ff5a5f"
typography:
  brand:
    fontFamily: "'Barlow Condensed', 'Noto Sans KR', sans-serif"
    fontSize: "27px"
    fontWeight: 900
    lineHeight: 1
    letterSpacing: "0.3px"
  display:
    fontFamily: "'Noto Sans KR', 'Malgun Gothic', -apple-system, 'Segoe UI', sans-serif"
    fontSize: "clamp(34px, 3.8vw, 58px)"
    fontWeight: 800
    lineHeight: 1.2
    letterSpacing: "-2px"
  headline:
    fontFamily: "'Noto Sans KR', 'Malgun Gothic', -apple-system, 'Segoe UI', sans-serif"
    fontSize: "32px"
    fontWeight: 900
    lineHeight: 1.4
    letterSpacing: "-1.4px"
  title:
    fontFamily: "'Noto Sans KR', 'Malgun Gothic', -apple-system, 'Segoe UI', sans-serif"
    fontSize: "19px"
    fontWeight: 800
    letterSpacing: "-0.6px"
  body:
    fontFamily: "'Noto Sans KR', 'Malgun Gothic', -apple-system, 'Segoe UI', sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.8
  data:
    fontFamily: "'Noto Sans KR', 'Malgun Gothic', -apple-system, 'Segoe UI', sans-serif"
    fontSize: "13px"
    fontWeight: 400
    fontFeature: "'tnum'"
  label:
    fontFamily: "'Noto Sans KR', 'Malgun Gothic', -apple-system, 'Segoe UI', sans-serif"
    fontSize: "11px"
    fontWeight: 700
  eyebrow:
    fontFamily: "'Barlow Condensed', 'Noto Sans KR', sans-serif"
    fontSize: "13px"
    fontWeight: 800
    letterSpacing: "1.5px"
rounded:
  xs: "3px"
  sm: "8px"
  md: "10px"
  lg: "12px"
  card: "14px"
  tile: "16px"
  hero: "20px"
  pill: "999px"
spacing:
  xs: "4px"
  sm: "9px"
  md: "16px"
  lg: "22px"
  xl: "28px"
  page-x: "32px"
components:
  button-primary:
    backgroundColor: "{colors.floodlight-yellow}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "11px 18px"
  button-primary-hover:
    backgroundColor: "{colors.floodlight-yellow-hover}"
    textColor: "{colors.ink}"
  button-secondary:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "11px 18px"
  tab-group:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.lg}"
    padding: "4px"
  tab-selected:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.card}"
    typography: "{typography.label}"
    rounded: "9px"
    padding: "9px 18px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.card}"
  table-head:
    backgroundColor: "{colors.table-head}"
    textColor: "{colors.muted}"
    typography: "{typography.label}"
    padding: "11px 12px"
  select:
    backgroundColor: "{colors.card}"
    rounded: "{rounded.pill}"
    padding: "9px 34px 9px 16px"
  status-chip-good:
    backgroundColor: "{colors.status-good-wash}"
    textColor: "{colors.status-good}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  status-chip-bad:
    backgroundColor: "{colors.status-bad-wash}"
    textColor: "{colors.status-bad}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "3px 9px"
  nav-header:
    backgroundColor: "{colors.chrome}"
    textColor: "{colors.chrome-text}"
    height: "68px"
  sidebar:
    backgroundColor: "{colors.chrome-raised}"
    width: "252px"
---

# Design System: JIKGO! (직고)

> **2026-12-30부터 기준은 JIKGO! 시안이다.** 흰 바탕, 글자·주요 버튼·선택된 탭 #111111, 브랜드 코랄 #F04F23(작은 글자는 #D23F15), 보조 글자 #5F6368. 본문 Pretendard, 로고 Inter 900. 앱 아이콘은 "ㄱ?"(`src/brandIcon.mjs`). 승리·승격은 검정, 강등은 빨강으로 구분한다. 값과 화면 모양은 `src/jikgoHome.css`, 바탕은 `src/base.css`, 로그인 창은 `src/account.css`에 있다. 아래 내용과 위의 토큰은 옛 어두운 틀·옐로 디자인의 기록이다.

## Overview

**Creative North Star: "우리 팀 라커룸"**

사이트는 경기 전 라커룸이다. 문틀과 벤치(헤더·사이드바·푸터)는 어둡게 가라앉아 있고, 벽에는 내 팀 유니폼이 걸려 있다. 로그인한 팬의 모든 탭 본문은 그 팀의 2026 홈 유니폼 무늬(`--kit-bg`)로 칠해지고, 그 위에 순위·일정·매직넘버가 흰 카드로 게시된다. 팀을 고르기 전에는 바닥이 차분한 콘크리트 회색(`concrete-bg`)이다.

옐로는 리그 전체의 공용 신호다. 주 버튼, 활성 메뉴 밑줄, 1위 표시, 제목 아래 짧은 막대처럼 "여기를 보라"는 자리에만 쓴다. 구단색은 배경과 구단 상징(엠블럼, 리더 카드 윗선)에서만 말하고, 인터페이스의 상태 색으로 쓰이지 않는다.

컴포넌트는 단단하고 분명하다. 굵은 한글 제목, 표 숫자는 고정폭, 장식 없는 흰 카드, 한눈에 읽히는 상태 칩. 피하는 것은 두 가지다. 누구 사이트인지 알 수 없는 일반 관리자 대시보드, 그리고 AI가 기본값으로 만든 듯한 매끈하지만 특징 없는 화면.

**Key Characteristics:**
- 어두운 크롬(#1b1d21 계열)이 화면 틀, 밝은 본문이 내용.
- 옐로 한 가지가 모든 강조를 맡는다.
- MY 팀 유니폼 무늬가 본문 배경이 되고, 카드는 그 위에 떠 있다.
- 한글 본문 + Barlow Condensed 이탤릭 영문 표지(브랜드명, eyebrow, LIVE CENTER).
- 숫자는 고정폭, 상태는 칩으로.

## Colors

어두운 무채색 틀에 옐로 하나, 그리고 내용 영역을 칠하는 사용자의 구단색.

### Primary
- **Floodlight Yellow** (floodlight-yellow): 주 버튼, 로그인 버튼, 활성 메뉴 밑줄, 1위 순위 원, 페이지 제목 아래 44×5px 막대, LIVE CENTER 점. 호버 시 floodlight-yellow-hover로 밝아진다.
- **Yellow Ink** (yellow-ink, yellow-ink-deep): 흰 바탕 위에서 옐로를 글자로 써야 할 때의 대비 보정판. eyebrow, 텍스트 버튼, 출처 링크. 밝은 옐로를 흰 바탕 글자색으로 쓰지 않는다.
- **Yellow Wash** (yellow-wash): 옐로 계열 배지·확률 칸·아이콘 바탕.

### Secondary
- **MY 팀 유니폼** (런타임 변수 `--club-main`, `--kit-bg`, `--on-club`, `src/kits.ts`): 29개 구단 각각의 2026 홈 유니폼 색·무늬. 토큰으로 고정되지 않으며, 본문 바탕에 직접 놓인 글자만 `--on-club`으로 바뀐다(대비 4.5:1 이상 자동 보정). 카드 안 글자는 항상 ink.

### Tertiary
- **첫 화면 기능 타일** (tile-green, tile-orange, tile-coral + floodlight-yellow): 홈의 네 기능 소개 타일에만 쓰는 네 가지 단색. 다른 화면에 퍼뜨리지 않는다.
- **Live Red** (live-red): 진행 중 경기 카드의 윗선. 실시간 상태 표시 전용.
- **상태 색** (status-good/-wash, status-bad/-wash): 승강 레이스의 "확정/불가/강등" 칩. 초록은 확정·달성, 붉은 갈색은 강등·위험, 회색은 해당 없음.

### Neutral
- **Chrome** (chrome, chrome-raised, chrome-hover): 헤더·푸터, 사이드바, 사이드바 항목 호버. 메뉴 드롭다운은 chrome-raised.
- **Chrome Text** (chrome-text): 어두운 틀 위 기본 글자. 활성·호버 시 흰색.
- **Concrete** (concrete-bg): MY 팀이 없을 때 본문 바탕.
- **Card / Table Head / Soft** (card, table-head, soft): 카드 바탕, 표 머리, 보조 면.
- **Ink / Muted / Line** (ink, muted, line): 본문 글자, 보조 설명·표 머리 글자, 구분선과 보조 버튼 테두리.

### Named Rules
**The One Signal Rule.** 강조 색은 옐로 하나다. 새 화면에 파랑·보라 같은 두 번째 강조색을 만들지 않는다. 승강 칩·라이브 빨강은 상태이지 강조가 아니다.

**The Club Owns the Wall Rule.** 구단색은 벽(본문 배경)과 구단 상징에만 쓴다. 버튼·탭·링크 색으로 구단색을 쓰지 않는다. 29개 팀 중 어느 팀이 MY 팀이어도 인터페이스가 똑같이 작동해야 하기 때문이다.

**The Yellow Ink Rule.** 흰 바탕 위 옐로 글자는 yellow-ink(#9a6f00) 이상으로 어둡게 쓴다. floodlight-yellow는 면(바탕)이나 어두운 크롬 위에서만 쓴다.

## Typography

**Body Font:** Noto Sans KR (Windows에서는 Malgun Gothic으로 대체됨. 웹폰트로는 불러오지 않음)
**Label/Display Latin Font:** Barlow Condensed (Google Fonts, 700·800·800 이탤릭·900 이탤릭)

**Character:** 묵직한 한글 고딕이 말을 하고, 좁고 기울어진 Barlow Condensed가 경기장 표지판처럼 영문 꼬리표를 단다.

### Hierarchy
- **Brand** (900 이탤릭, 27px, 대문자): 헤더의 "K LEAGUE GUIDE". "GUIDE"만 옐로. 900px 이하 23px, 560px 이하 21px.
- **Display** (800, clamp(34px, 3.8vw, 58px), 1.2, -2px): 첫 화면 히어로 문장 전용.
- **Headline** (900, 32px, 1.4, -1.4px): 각 페이지 제목. 아래에 옐로 막대.
- **Title** (800, 19px, -0.6px): 섹션 제목, 카드 제목.
- **Body** (400, 14px, 1.8): 설명 문장. 페이지 설명은 13px muted.
- **Data** (13px, 고정폭 숫자): 표 칸. 승점·순위·점수는 `font-variant-numeric: tabular-nums`.
- **Label** (700, 11~12px): 표 머리, 칩, 탭 버튼(12px).
- **Eyebrow** (Barlow Condensed 800, 13px, 1.5px, 대문자 영문): "2026 / SEASON JOURNAL" 같은 페이지 위 꼬리표. yellow-ink색.

### Named Rules
**The Latin Tag Rule.** Barlow Condensed는 영문 꼬리표(브랜드, eyebrow, LIVE CENTER 같은 표지)에만 쓴다. 한글 문장이나 제목에는 쓰지 않는다.

**The Fixed Digit Rule.** 순위·승점·점수·남은 경기처럼 위아래로 비교하는 숫자는 고정폭 숫자로 쓴다.

**The Word Wrap Rule.** 한국어는 단어 단위로 줄바꿈한다(`word-break: keep-all`). 단어 중간에서 끊기지 않게 한다.

## Layout

- **틀:** 위에 68px 고정 헤더, 그 아래 252px 사이드바 + 본문의 2열 그리드. 사이드바는 헤더 아래에 붙어 따로 스크롤된다(LIVE CENTER, K리그1·2 순위).
- **본문:** 최대 1320px, 안쪽 여백 28px 32px 70px. 페이지 제목 → 탭/필터 → 카드·표 순서로 쌓인다.
- **1100px 이하:** 사이드바를 숨기고 본문 1열, 여백 20px 18px.
- **900px 이하:** 헤더 여백 축소, 첫 화면 기능 타일 2열.
- **760px 이하(`src/mobile.css`):** 헤더 86px(메뉴 5개 한 줄), 페이지 제목 영역 축소, 첫 화면은 짧은 히어로 + 바로가기로 바뀐다. 순위표는 득점·실점·최근 5경기 열을, 승강 표는 경기 수 열을 숨겨 360px 폰까지 옆 스크롤이 없다.
- **560px 이하:** 기능 타일 1열, 탭 버튼 여백 축소.
- **간격 리듬:** 카드 사이 16~20px, 카드 안 18~22px, 표 칸 10~11px × 12px.

## Elevation & Depth

크롬은 평평하고, 카드는 낮게 떠 있다. 그림자는 하나의 흐린 그림자를 기본으로, 배경이 유니폼일 때만 깊어진다.

### Shadow Vocabulary
- **카드 기본** (`0 2px 12px rgba(17,24,39,.06)`): 회색 바탕 위 모든 카드·표·탭 묶음.
- **기능 타일** (`0 10px 24px rgba(17,24,39,.12)`): 첫 화면 컬러 타일. 호버 시 4px 위로.
- **히어로** (`0 18px 40px rgba(17,24,39,.18)`): 첫 화면 히어로 카드.
- **유니폼 위 카드** (`0 16px 36px rgba(0,0,0,.25), 0 2px 6px rgba(0,0,0,.08)`): MY 팀 배경일 때 카드를 무늬에서 떼어 낸다.
- **메뉴 드롭다운** (`0 18px 40px rgba(0,0,0,.35)`): 어두운 헤더 메뉴.

### Named Rules
**The Pinned Card Rule.** 카드는 테두리 대신 그림자로 바탕과 구분한다(`border-color: transparent`). 유니폼 배경에서는 그림자를 키워 무늬 위에서도 읽히게 한다.

## Shapes

부드럽지만 단단한 모서리. 버튼 10px, 카드 14px, 첫 화면 타일 16px, 히어로 20px처럼 덩어리가 클수록 모서리가 커진다. 칩·선택 상자·상태 배지는 완전한 알약(999px), 순위 번호와 구단 엠블럼 받침은 원(50%). 강조 막대와 활성 밑줄은 3px 둥근 끝.

## Components

### Buttons
단단하고 분명하다. 굵은 글자(700~800), 넉넉한 터치 영역.
- **Shape:** 10px 둥근 모서리.
- **Primary:** floodlight-yellow 바탕, ink 글자. 화면당 한두 개(주 행동).
- **Hover / Focus:** 바탕이 floodlight-yellow-hover로 밝아짐. 키보드 포커스는 3px 주황 외곽선(#e6a354), 4px 띄움.
- **Secondary:** 흰 바탕, 1.5px line 테두리, ink 글자. 호버 시 테두리가 ink.
- **Text button:** yellow-ink 글자만.

### Tabs (세그먼트)
- 흰 12px 묶음 안에 버튼이 붙어 있고, 선택된 탭은 chrome 바탕 흰 글자. 선택 표시는 색 반전 하나, 밑줄 없음.

### Chips / Status
- **상태 칩:** 알약 모양, 11px 700. 확정(초록 위 연초록), 강등·위험(붉은 갈색 위 연분홍), 해당 없음(회색). 
- **옐로 알약:** yellow-wash 바탕, yellow-ink-deep 글자.

### Cards / Containers
- **Corner Style:** 14px.
- **Background:** 흰색.
- **Shadow Strategy:** 카드 기본 그림자, 유니폼 배경에서는 유니폼 위 카드 그림자.
- **Border:** 없음. 리더 카드(1위 팀)만 윗선 4px 구단색.
- **Internal Padding:** 18~22px.

### Tables
- 흰 카드 안. 머리는 table-head 바탕 11px 700 muted, 칸은 13px. 숫자 열 오른쪽 정렬·고정폭. 순위 번호는 원 안에, 1위만 옐로 원.

### Inputs / Fields
- **Select:** 흰 바탕, 알약 모양, 13px 700. 포커스는 버튼과 같은 외곽선.

### Navigation
- **헤더:** chrome 바탕, 메뉴 글자 chrome-text 700. 호버·활성은 흰 글자, 활성 메뉴 아래 3px 옐로 막대. 드롭다운은 chrome-raised, 활성 항목은 옐로 12% 바탕 + 옐로 글자. 오른쪽 로그인 버튼은 옐로.
- **사이드바:** chrome-raised. 리그별 흰 로고 머리 + 13px 순위 목록, 승점 고정폭. MY 팀과 현재 팀은 옐로 12% 바탕 + 옐로 글자.

### Signature: 유니폼 벽 (MY 팀 배경)
로그인한 팬이 MY 팀을 정하면 `app-shell`에 `club-bg`가 붙고, 본문 바탕이 그 팀 유니폼 무늬로 고정(`background-attachment: fixed`)된다. 바탕에 직접 놓인 제목·설명만 `--on-club`으로 바뀌고 옅은 글자 그림자를 얻는다. 카드 안 글자는 바뀌지 않는다. 새 컴포넌트를 만들면 이 예외 목록(theme.css의 카드 선택자)에 넣어야 카드 안 글자가 구단색으로 물들지 않는다.

### Signature: 리그 무대 (첫 화면 히어로)
거의 검은 바탕(#121418) 위 오른쪽에 흰색으로 반전한 K리그1·2 로고, 아래쪽에 29개 구단 엠블럼이 흰 원 안에서 70초 주기로 흐르는 띠. '동작 줄이기' 설정이면 띠가 멈춘다.

## Do's and Don'ts

### Do:
- **Do** 강조는 floodlight-yellow 하나로 한다. 흰 바탕 위 글자는 yellow-ink.
- **Do** 새 카드·표는 흰 바탕, 14px 모서리, 테두리 없이 카드 기본 그림자로 만든다.
- **Do** 새 카드 컴포넌트는 theme.css의 유니폼 배경 예외 목록에 추가한다.
- **Do** 비교하는 숫자는 고정폭으로, 상태는 알약 칩으로 보여 준다.
- **Do** 360px 폭에서 옆 스크롤 없이 핵심 숫자가 보이게 하고, 덜 중요한 열을 숨긴다.
- **Do** 움직임은 '동작 줄이기' 설정에서 멈춘다.

### Don't:
- **Don't** 일반 관리자 대시보드처럼 만들지 않는다. 회색 카드 격자, 의미 없는 KPI 타일, 아이콘+숫자+작은 설명이 반복되는 통계 카드 줄.
- **Don't** AI가 만든 듯한 기본값을 쓰지 않는다. 보라·파랑 그라데이션, 카드 안의 카드, 모든 것에 같은 둥근 아이콘 원, 출처 없는 장식 숫자.
- **Don't** 구단색을 버튼·탭·링크 같은 인터페이스 색으로 쓰지 않는다.
- **Don't** 두 번째 강조색을 만들지 않는다. 첫 화면 기능 타일의 네 색은 그 타일에만 쓴다.
- **Don't** Barlow Condensed를 한글에 쓰지 않는다.
- **Don't** 예전 매거진 단계의 색(라임 #d4ff3f, 짙은 청록 #192b32 등, magazine.css·editorial.css에 남아 있음)을 새 화면에 가져오지 않는다.
