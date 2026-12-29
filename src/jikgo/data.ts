// JIKGO! 화면 예시 자료. 준이 준 Pickle 시안(2026-12-30)의 내용을 그대로 옮겼다.
// 글·라인업·좌석 평점·후기·주차 혼잡도는 실제 정보가 아니다. 진짜 자료가 생기면 이 파일의 해당 묶음을 바꾼다.
// 인기 토픽은 조회수(views)가 많은 순서로 뽑는다. 지금 조회수는 예시 숫자다.
// 처음 만나는 사람끼리도 일정과 마음이 맞으면 같이 가자고 제안하는 말머리. 이름을 바꾸려면 여기만 고치면 된다.
export const MEET='같이 ㄱ?';
export type Sport='야구'|'축구'|'농구'|'배구'|'e스포츠';
export type Filter='전체'|Sport|typeof MEET;
export const SPORTS:Sport[]=['야구','축구','농구','배구','e스포츠'];
export const HOME_FILTERS:Filter[]=['전체',...SPORTS];
export const FILTERS:Filter[]=[...HOME_FILTERS,MEET];
export interface Reply {who:string;text:string}
export interface Post {id:string;sport:Sport;stadium:string;tag:string;hot:boolean;title:string;body:string;author:string;minutesAgo:number;likes:number;views?:number;topic?:string;delta?:string;comments:Reply[]}
export interface Match {id:string;sport:Sport;league:string;venue:string;time:string;today:boolean;home:string;homeCode:string;homeColor:string;away:string;awayCode:string;awayColor:string;homeLine:string[][];awayLine:string[][]}
export interface Review {who:string;star:string;text:string}
export interface Zone {id:string;label:string;kind:string;rating:string;photos:number;x:number;y:number;w:number;h:number;fill:string;stroke:string;view:string;mood:string;tip:string;facility:string;pov:string;sampleRev:Review[]}
export interface Place {name:string;desc:string;meta:string;ok?:boolean;lat?:number;lng?:number;addr?:string;hours?:string;phone?:string;rating?:string;kakao?:string;url?:string}
export interface Ground {name:string;sport:Sport;city:string;lat:number;lng:number;addr:string;url:string;zones:Zone[];food:Place[];parking:Place[]}

export const POSTS:Post[]=[
 {
  id: "p1",
  sport: "야구",
  stadium: "잠실",
  tag: "인기",
  hot: true,
  title: "잠실 3루 네이비 314블록 실제 시야 어떰?",
  body: "내일 처음 가 보는데 그물망 시야 가리는지 궁금합니다. 앞열이랑 뒷열 차이 많이 나나요?",
  author: "응원요정",
  minutesAgo: 2,
  likes: 18,
  views: 2140,
  topic: "잠실 3루 네이비 314블록 실제 시야 어떰?",
  delta: "▲ 2",
  comments: [ { who: "잠실토박이", text: "314 중간열은 전체 다 시원하게 보여요! 그물 크게 안 거슬림" }, { who: "직관러03", text: "오후 2시 경기면 여름엔 햇빛 정면이라 모자 필수예요" }
  ]
 },
 {
  id: "p10",
  sport: "e스포츠",
  stadium: "롤파크",
  tag: "e스포츠",
  hot: false,
  title: "롤파크 첫 직관인데 어느 쪽 자리가 화면 잘 보임?",
  body: "무대가 가운데 있어서 어디 앉아야 할지 모르겠어요. 선수 얼굴이랑 게임 화면 둘 다 보이는 자리 있을까요?",
  author: "미드갱와줘",
  minutesAgo: 5,
  likes: 21,
  views: 2050,
  topic: "롤파크 첫 직관, 화면 잘 보이는 자리는?",
  delta: "NEW",
  comments: [ { who: "종각주민", text: "경기장이 작아서 어디든 가까워요. 화면 먼저면 무대 바로 앞보다 조금 뒤 추천" } ]
 },
 {
  id: "p2",
  sport: "배구",
  stadium: "장충",
  tag: "배구",
  hot: false,
  title: "장충체육관 끝나고 5분 컷 국밥집 정리해 둠",
  body: "동대입구역 5번 출구 쪽으로 나가면 웨이팅 덜하고 혼밥도 되는 집 2곳 있습니다. 경기 끝나고 사람 몰리기 전에 바로 나가세요.",
  author: "직관10년차",
  minutesAgo: 9,
  likes: 24,
  views: 1985,
  topic: "장충체육관 5분 컷 국밥집 정리",
  delta: "▼ 1",
  comments: [ { who: "배구팬", text: "여기 진짜 찐임 저장 완료" }
  ]
 },
 {
  id: "p3",
  sport: "농구",
  stadium: "수원",
  tag: "농구",
  hot: false,
  title: "오늘 KT vs SK 라인업 떴는데 이거 진짜냐 ㅋㅋ",
  body: "수원 홈인데 선발 매치업 기대되네요. 1층 사이드 시야 좋다는 자리 오늘 직관 갑니다.",
  author: "버저비터",
  minutesAgo: 14,
  likes: 12,
  views: 1720,
  topic: "오늘 KT vs SK 라인업 떴는데 ㅋㅋ",
  delta: "NEW",
  comments: [ { who: "서울SK", text: "오늘 리바운드 싸움 미쳤을 듯" }
  ]
 },
 {
  id: "p4",
  sport: "축구",
  stadium: "상암",
  tag: "축구",
  hot: false,
  title: "상암 평일 저녁 주차장 6시 반 넘어가면 꽉 참?",
  body: "차 끌고 가려는데 만차면 그냥 월드컵경기장역 근처 공영에 대는 게 낫겠죠?",
  author: "북측응원석",
  minutesAgo: 23,
  likes: 7,
  views: 1544,
  topic: "상암 평일 저녁 주차장 6시 반 만차?",
  delta: "▲ 3",
  comments: [ { who: "서울FC", text: "빅매치 아니면 6시 반엔 아직 자리 좀 있는데 나갈 때 30분 각오하세요" }
  ]
 },
 {
  id: "p11",
  sport: "e스포츠",
  stadium: "롤파크",
  tag: "e스포츠",
  hot: false,
  title: "T1 젠지전 티켓팅 성공한 사람 있음?",
  body: "열리자마자 들어갔는데 매진이네요. 취소표는 보통 언제쯤 나오나요?",
  author: "취소표헌터",
  minutesAgo: 31,
  likes: 17,
  views: 1650,
  topic: "T1 젠지전 티켓팅 성공한 사람?",
  delta: "▲ 4",
  comments: [ { who: "바텀듀오", text: "경기 전날 밤에 몇 장씩 풀리는 거 봤어요" } ]
 },
 {
  id: "p5",
  sport: "배구",
  stadium: "천안",
  tag: MEET,
  hot: true,
  title: "토요일 천안 원정, 처음 뵙는 분도 같이 가실래요? (2명)",
  body: "혼자 가려다 일정 맞는 분 있으면 같이 응원하고 싶어서 올려요. 경기장 앞에서 만나고, 끝나고 저녁은 원하는 분만요. 댓글 남겨 주세요!",
  author: "유관순러",
  minutesAgo: 38,
  likes: 9,
  views: 1322,
  topic: "토요일 천안 원정, 같이 가실래요?",
  delta: "-",
  comments: []
 },
 {
  id: "p12",
  sport: "e스포츠",
  stadium: "롤파크",
  tag: MEET,
  hot: true,
  title: "퇴근하고 LCK, 처음 봬도 같이 보실래요? (1명)",
  body: "평일 저녁 경기 혼자 보기 아쉬워서요. 종각역에서 만나 같이 들어가요. 응원팀은 상관없어요.",
  author: "종로직장인",
  minutesAgo: 70,
  likes: 11,
  views: 1410,
  topic: "퇴근하고 LCK, 같이 보실래요?",
  delta: "▲ 1",
  comments: []
 },
 {
  id: "p6",
  sport: "야구",
  stadium: "전체",
  tag: "자유",
  hot: false,
  title: "첫 직관 준비물 체크리스트",
  body: "모바일 티켓, 보조배터리, 겉옷, 물. 이 네 가지만 챙겨도 충분해요. 유니폼은 없어도 괜찮아요.",
  author: "직관메이트",
  minutesAgo: 95,
  likes: 6,
  views: 1187,
  topic: "첫 직관 준비물 체크리스트",
  delta: "▲ 1",
  comments: [ { who: "첫직관", text: "방석도 추천합니다" }
  ]
 },
 {
  id: "p7",
  sport: "축구",
  stadium: "상암",
  tag: "축구",
  hot: false,
  title: "응원석 vs 일반석 뭐가 나음?",
  body: "응원석은 내내 서서 노래하고, 일반석은 앉아서 경기를 볼 수 있어요. 첫 직관이면 어디가 좋을까요?",
  author: "서서응원",
  minutesAgo: 130,
  likes: 5,
  views: 968,
  topic: "응원석 vs 일반석 뭐가 나음?",
  delta: "▼ 2",
  comments: [ { who: "편하게", text: "첫 직관이면 응원석 가까운 일반석 추천" }
  ]
 },
 {
  id: "p8",
  sport: "축구",
  stadium: "상암",
  tag: "맛집",
  hot: false,
  title: "원정 응원 뒷풀이 맛집 모음",
  body: "원정 갈 때마다 어디서 먹을지 고민이라 모아 보려고요. 댓글로 추천해 주세요.",
  author: "원정가자",
  minutesAgo: 190,
  likes: 8,
  views: 803,
  topic: "원정 응원 뒷풀이 맛집 모음",
  delta: "-",
  comments: []
 },
 {
  id: "p9",
  sport: "배구",
  stadium: "장충",
  tag: MEET,
  hot: true,
  title: "평일 저녁 되는 분, 이번 달 장충 같이 가 볼래요?",
  body: "주변에 배구 보는 사람이 없어서요. 응원팀은 달라도 괜찮고, 한 번 같이 보고 잘 맞으면 또 가요.",
  author: "같이보자",
  minutesAgo: 250,
  likes: 4,
  views: 655,
  topic: "평일 저녁 장충, 같이 가 볼래요?",
  delta: "NEW",
  comments: []
 }
];

export const MATCHES:Match[]=[
 {
  id: "m1",
  sport: "배구",
  league: "프로배구 · V-리그 남자",
  venue: "장충체육관",
  time: "19:00",
  today: true,
  home: "우리카드",
  homeCode: "WC",
  homeColor: "#1E40AF",
  away: "대한항공",
  awayCode: "KA",
  awayColor: "#0284C7",
  homeLine: [ [ "아웃사이드", "김지한" ], [ "아포짓", "알리" ], [ "세터", "한태준" ], [ "리베로", "오재성" ]
  ],
  awayLine: [ [ "아웃사이드", "정지석" ], [ "아포짓", "임동혁" ], [ "세터", "한선수" ], [ "리베로", "정성민" ]
  ]
 },
 {
  id: "m2",
  sport: "농구",
  league: "프로농구 · KBL",
  venue: "수원 KT아레나",
  time: "19:00",
  today: false,
  home: "수원 KT",
  homeCode: "KT",
  homeColor: "#111827",
  away: "서울 SK",
  awayCode: "SK",
  awayColor: "#DC2626",
  homeLine: [ [ "가드", "허훈" ], [ "포워드", "문성곤" ], [ "포워드", "하윤기" ], [ "센터", "해먼즈" ]
  ],
  awayLine: [ [ "가드", "김선형" ], [ "포워드", "안영준" ], [ "포워드", "최부경" ], [ "센터", "워니" ]
  ]
 },
 {
  id: "m3",
  sport: "배구",
  league: "프로배구 · V-리그 여자",
  venue: "수원체육관",
  time: "19:00",
  today: false,
  home: "현대건설",
  homeCode: "HW",
  homeColor: "#1D4ED8",
  away: "흥국생명",
  awayCode: "HP",
  awayColor: "#DB2777",
  homeLine: [ [ "미들블로커", "양효진" ], [ "아포짓", "모마" ], [ "세터", "김다인" ], [ "리베로", "김연견" ]
  ],
  awayLine: [ [ "아웃사이드", "김연경" ], [ "아포짓", "투트쿠" ], [ "세터", "이고은" ], [ "리베로", "신연경" ]
  ]
 },
 {
  id: "m4",
  sport: "축구",
  league: "K리그1",
  venue: "서울월드컵경기장",
  time: "19:30",
  today: false,
  home: "FC서울",
  homeCode: "FS",
  homeColor: "#B91C1C",
  away: "울산 HD",
  awayCode: "UH",
  awayColor: "#1E3A8A",
  homeLine: [ [ "FW", "조영욱" ], [ "MF", "린가드" ], [ "MF", "기성용" ], [ "DF", "김주성" ]
  ],
  awayLine: [ [ "FW", "주민규" ], [ "MF", "이동경" ], [ "MF", "이청용" ], [ "DF", "김영권" ]
  ]
 },
 {
  id: "m5",
  sport: "야구",
  league: "프로야구 · KBO (예시)",
  venue: "잠실야구장",
  time: "18:30",
  today: false,
  home: "LG",
  homeCode: "LG",
  homeColor: "#9F1239",
  away: "두산",
  awayCode: "DS",
  awayColor: "#172554",
  homeLine: [ [ "선발", "임찬규" ], [ "1번", "홍창기" ], [ "3번", "오스틴" ], [ "4번", "문보경" ]
  ],
  awayLine: [ [ "선발", "곽빈" ], [ "1번", "정수빈" ], [ "3번", "양의지" ], [ "4번", "김재환" ]
  ]
 },
 {
  id: "m6",
  sport: "e스포츠",
  league: "e스포츠 · LCK (예시)",
  venue: "치지직 롤파크",
  time: "19:00",
  today: false,
  home: "T1",
  homeCode: "T1",
  homeColor: "#C8102E",
  away: "젠지",
  awayCode: "GE",
  awayColor: "#7A6000",
  homeLine: [ [ "탑", "제우스" ], [ "정글", "오너" ], [ "미드", "페이커" ], [ "원딜", "페이즈" ], [ "서포터", "케리아" ]
  ],
  awayLine: [ [ "탑", "시우" ], [ "정글", "샤벨" ], [ "미드", "쵸비" ], [ "원딜", "룰러" ], [ "서포터", "클라우드" ]
  ]
 }
];

export const GROUNDS:Record<string,Ground>={
 jamsil: {
  name: "잠실야구장",
  sport: "야구",
  city: "서울 송파",
  zones: [ { id: "1b", label: "1루 응원석", kind: "home", rating: "4.6", photos: 86, x: 268, y: 128, w: 94, h: 48, fill: "#FDEEE9", stroke: "#E84A27", view: "홈팀 응원단 · 내야 수비 정면", mood: "매우 활발 (응원가 떼창)", tip: "응원가를 미리 알아두면 재미 2배", facility: "화장실·편의점 도보 1분", pov: "right", sampleRev: [ { who: "직관러", star: "5.0", text: "홈 응원단 바로 옆이라 분위기 압도적이에요. 1루 쪽 내야 타구도 잘 보입니다." } ] }, { id: "3b", label: "3루 네이비", kind: "away", rating: "4.3", photos: 54, x: 38, y: 128, w: 94, h: 48, fill: "#EEF2F8", stroke: "#64748B", view: "내야 전체 조망 · 가성비 우수", mood: "적당히 활기찬 편", tip: "오후 경기 햇빛 주의(모자 권장)", facility: "매점 바로 뒤편", pov: "left", sampleRev: [ { who: "잠실토박이", star: "4.5", text: "314블록 중간열에서 그물 크게 안 거슬리고 전체 흐름 보기 좋아요." } ] }, { id: "ct", label: "중앙 테이블", kind: "table", rating: "4.8", photos: 41, x: 150, y: 210, w: 100, h: 38, fill: "#E6F4F1", stroke: "#0F766E", view: "포수 뒷시야 · 투구 궤적 선명", mood: "조용하게 집중 관람", tip: "테이블 있어 음식 먹기 최고", facility: "출입구 가장 가까움", pov: "center", sampleRev: [ { who: "야구보는날", star: "5.0", text: "스트라이크존·타구 방향 한눈에 들어와서 데이트 좌석으로 딱이에요." } ] }, { id: "of", label: "외야 자유석", kind: "away", rating: "4.1", photos: 39, x: 140, y: 14, w: 120, h: 34, fill: "#EEF2F8", stroke: "#64748B", view: "홈런볼 명당 · 그라운드 와이드뷰", mood: "가볍게 피크닉 느낌", tip: "일찍 가서 앞자리 선점 추천", facility: "치킨·맥주 부스 인접", pov: "far", sampleRev: [ { who: "치맥직관", star: "4.0", text: "날 선선할 때 외야에서 치맥하면 진짜 꿀맛이에요." } ] }
  ],
  food: [ { name: "깐부치킨 잠실새내점", desc: "경기 전 포장·치맥 추천", meta: "도보 6분", lat: 37.510653, lng: 127.08093, addr: "서울특별시 송파구 잠실동 올림픽로8길 19", hours: "매일 08:00 – 01:00", phone: "02-418-0810", rating: "3.9", kakao: "https://place.map.kakao.com/16793929", url: "https://maps.google.com/?cid=7447067861628698162" }, { name: "보승회관 잠실새내역점", desc: "경기 후 국밥·뒷풀이 무난", meta: "도보 9분", lat: 37.510159, lng: 127.085659, addr: "서울특별시 송파구 석촌호수로 68", hours: "매장 정보 확인 필요", phone: "", rating: "4.0", kakao: "https://place.map.kakao.com/52278022", url: "https://maps.google.com/?cid=86672245912316399" }, { name: "잠실야구장 (구장 내 먹거리)", desc: "1루·3루 복도 푸드 부스 · 18시 이전 줄 덜 김", meta: "구장 안", lat: 37.512067, lng: 127.071827, addr: "서울특별시 송파구 올림픽로 19-2", hours: "경기 시작 2시간 전 ~ 종료 시", phone: "02-2202-3834", rating: "4.4", kakao: "https://place.map.kakao.com/20740490", url: "https://maps.google.com/?cid=5812418881093503048" }
  ],
  parking: [ { name: "종합운동장 부설 주차장", desc: "평일 17시 이후 빠른 만차 · 출차 시 30분 이상 정체", meta: "혼잡", ok: false }, { name: "탄천 공영주차장", desc: "구장까지 도보 8분 · 비교적 회전 빠름", meta: "추천", ok: true }, { name: "지하철 2·9호선 종합운동장역", desc: "5·6번 출구 바로 앞 · 주말엔 대중교통 권장", meta: "가장 빠름", ok: true }
  ],
  lat: 37.512067,
  lng: 127.071827,
  addr: "서울특별시 송파구 올림픽로 19-2",
  url: "https://maps.google.com/?cid=5812418881093503048"
 },
 sangam: {
  name: "서울월드컵경기장",
  sport: "축구",
  city: "서울 마포",
  zones: [ { id: "n", label: "북측 응원석", kind: "home", rating: "4.7", photos: 72, x: 138, y: 18, w: 124, h: 34, fill: "#FDEEE9", stroke: "#E84A27", view: "골대 뒤 · 응원 열기 최고조", mood: "스탠딩·깃발 응원 활발", tip: "유니폼 챙겨 가면 몰입감 2배", facility: "북측 매점 2분", pov: "far", sampleRev: [ { who: "북측러", star: "5.0", text: "골 들어갈 때 분위기 진짜 미쳤어요." } ] }, { id: "e", label: "동측 일반석", kind: "table", rating: "4.5", photos: 63, x: 280, y: 102, w: 88, h: 66, fill: "#E6F4F1", stroke: "#0F766E", view: "하프라인 시야 · 전술 흐름 최적", mood: "가족·친구 관람 무난", tip: "상단보단 중단 10~15열 추천", facility: "화장실 넓고 쾌적", pov: "right", sampleRev: [ { who: "전술덕후", star: "4.5", text: "양쪽 골대 다 균형 있게 보여요." } ] }, { id: "w", label: "서측 지정석", kind: "away", rating: "4.4", photos: 48, x: 32, y: 102, w: 88, h: 66, fill: "#EEF2F8", stroke: "#64748B", view: "벤치·선수 입장 바로 보임", mood: "차분한 관람 분위기", tip: "저녁 경기 바람막이 챙기기", facility: "로비 접근성 우수", pov: "left", sampleRev: [ { who: "FC서울팬", star: "4.5", text: "선수들 입장할 때 진짜 가까워요." } ] }, { id: "s", label: "남측 원정석", kind: "away", rating: "4.2", photos: 31, x: 138, y: 214, w: 124, h: 34, fill: "#EEF2F8", stroke: "#64748B", view: "원정 팬 전용 구역", mood: "원정 응원 집중", tip: "동선 분리되어 입장 수월", facility: "남측 게이트 인접", pov: "center", sampleRev: [ { who: "원정러", star: "4.0", text: "입출구 동선 깔끔해서 좋았습니다." } ] }
  ],
  food: [ { name: "망원시장", desc: "경기 전 닭강정·떡볶이 포장 추천", meta: "차량 7분", lat: 37.555902, lng: 126.906285, addr: "서울특별시 마포구 포은로6길 27", hours: "매일 09:00 – 21:00", phone: "02-335-3591", rating: "4.3", kakao: "https://place.map.kakao.com/18526234", url: "https://maps.google.com/?cid=17784676563566721318" }, { name: "서울월드컵경기장 주변", desc: "경기장 상가·편의시설 이용", meta: "도보 2분", lat: 37.568286, lng: 126.897259, addr: "서울특별시 마포구 월드컵로 240", hours: "매일 09:00 – 18:00 (경기일 변동)", phone: "02-2128-2002", rating: "4.4", kakao: "https://place.map.kakao.com/11512288", url: "https://maps.google.com/?cid=7497895517890560341" }
  ],
  parking: [ { name: "월드컵경기장 지하 주차장", desc: "빅매치 당일 킥오프 1시간 전 만차 빈번", meta: "혼잡", ok: false }, { name: "평화의공원 주차장", desc: "도보 6분 거리 · 야외라 출차 수월한 편", meta: "추천", ok: true }
  ],
  lat: 37.568286,
  lng: 126.897259,
  addr: "서울특별시 마포구 월드컵로 240",
  url: "https://maps.google.com/?cid=7497895517890560341"
 },
 suwonkt: {
  name: "수원 KT아레나",
  sport: "농구",
  city: "경기 수원",
  zones: [ { id: "f1", label: "1층 사이드", kind: "home", rating: "4.8", photos: 59, x: 126, y: 202, w: 148, h: 38, fill: "#FDEEE9", stroke: "#E84A27", view: "코트 코앞 · 선수 숨소리·신발 소리", mood: "집중감 최고", tip: "사진 찍기 제일 좋은 구역", facility: "출입구 도보 1분", pov: "center", sampleRev: [ { who: "버저비터", star: "5.0", text: "덩크랑 블록 바로 앞에서 보면 소름 돋아요." } ] }, { id: "f2", label: "2층 중앙석", kind: "table", rating: "4.5", photos: 34, x: 126, y: 24, w: 148, h: 38, fill: "#E6F4F1", stroke: "#0F766E", view: "세트 오펜스·수비 대형 한눈에", mood: "편안한 관람", tip: "첫 농구 직관이면 여기 추천", facility: "매점 바로 앞", pov: "far", sampleRev: [ { who: "직관입문", star: "4.5", text: "전체 코트가 시원하게 보여서 이해하기 쉬웠어요." } ] }, { id: "ch", label: "응원 지정석", kind: "away", rating: "4.4", photos: 42, x: 286, y: 100, w: 84, h: 66, fill: "#EEF2F8", stroke: "#64748B", view: "치어리더·응원단 바로 옆", mood: "활기찬 홈 응원", tip: "클래퍼 꼭 챙기기", facility: "1층 복도 인접", pov: "right", sampleRev: [ { who: "수원팬", star: "4.5", text: "작전타임마다 진짜 신나요." } ] }
  ],
  food: [ { name: "구포잔치국수", desc: "경기 전 빠른 한 끼 추천", meta: "차량 5분", lat: 37.271401, lng: 126.959495, addr: "경기도 수원시 권선구 금곡동 1140-6", hours: "매일 09:30 – 20:00", phone: "031-227-0810", rating: "4.1", kakao: "https://place.map.kakao.com/2037742971", url: "https://maps.google.com/?cid=3518536642321618507" }, { name: "KT소닉붐 아레나 내 분식·음료", desc: "하프타임 줄 기니 2쿼터 종료 2분 전 이동", meta: "구장 안", lat: 37.276315, lng: 126.948298, addr: "경기도 수원시 권선구 서수원로577번길 171", hours: "평일 06:00–22:00 · 주말 09:00–18:00", phone: "031-259-5400", rating: "4.3", kakao: "https://place.map.kakao.com/1676273465", url: "https://maps.google.com/?cid=12792704238643095174" }
  ],
  parking: [ { name: "아레나 지상 주차장", desc: "주말 경기 1시간 전 도착 권장", meta: "보통", ok: true }, { name: "인근 공영주차장", desc: "도보 5분 · 출차 대기 짧음", meta: "추천", ok: true }
  ],
  lat: 37.276315,
  lng: 126.948298,
  addr: "경기도 수원시 권선구 서수원로577번길 171",
  url: "https://maps.google.com/?cid=12792704238643095174"
 },
 jangchung: {
  name: "장충체육관",
  sport: "배구",
  city: "서울 중구",
  zones: [ { id: "v1", label: "1층 코트사이드", kind: "home", rating: "4.7", photos: 68, x: 126, y: 202, w: 148, h: 38, fill: "#FDEEE9", stroke: "#E84A27", view: "스파이크 속도감 체감 최고", mood: "현장감 압도적", tip: "시야 막힘 거의 없음", facility: "화장실 바로 연결", pov: "center", sampleRev: [ { who: "배구러버", star: "5.0", text: "공 때리는 소리가 진짜 다름." } ] }, { id: "v2", label: "2층 중앙", kind: "table", rating: "4.5", photos: 45, x: 126, y: 24, w: 148, h: 38, fill: "#E6F4F1", stroke: "#0F766E", view: "네트 위 랠리 전체 동선 한눈에", mood: "쾌적하고 조망 우수", tip: "동대입구역에서 들어오기 쉬움", facility: "로비 가까움", pov: "far", sampleRev: [ { who: "주말직관", star: "4.5", text: "장충은 어디 앉아도 가깝긴 하네요." } ] }, { id: "v3", label: "엔드라인", kind: "away", rating: "4.3", photos: 29, x: 34, y: 100, w: 84, h: 66, fill: "#EEF2F8", stroke: "#64748B", view: "서브 코스가 정면으로 보임", mood: "가성비 좋음", tip: "공 날아올 수 있어 집중", facility: "출구 인접", pov: "left", sampleRev: [ { who: "가성비러", star: "4.2", text: "가격 대비 서브 궤적 보는 재미가 커요." } ] }
  ],
  food: [ { name: "평안도족발집", desc: "직관 끝나고 뒷풀이 정석 코스", meta: "도보 5분", lat: 37.560223, lng: 127.006034, addr: "서울특별시 중구 장충단로 174-6", hours: "화–일 11:00 – 21:00 (월 휴무)", phone: "02-2279-9759", rating: "4.2", kakao: "https://place.map.kakao.com/11221819", url: "https://maps.google.com/?cid=5654246037001569386" }, { name: "장모네순대국밥", desc: "혼밥·빠른 식사 추천", meta: "도보 4분", lat: 37.560248, lng: 127.004961, addr: "서울특별시 중구 장충동2가 187-26", hours: "매일 11:00 – 21:00", phone: "02-2277-5919", rating: "4.0", kakao: "https://place.map.kakao.com/16040014", url: "https://maps.google.com/?cid=3325197059238190835" }
  ],
  parking: [ { name: "체육관 지하 주차장", desc: "협소해서 경기일엔 금방 만차", meta: "혼잡", ok: false }, { name: "3호선 동대입구역 5번 출구", desc: "출구 나오자마자 바로 체육관 연결", meta: "최고", ok: true }
  ],
  lat: 37.558157,
  lng: 127.006819,
  addr: "서울특별시 중구 동호로 241",
  url: "https://maps.google.com/?cid=2869754819487300236"
 },
 lolpark: {
  name: "치지직 롤파크",
  sport: "e스포츠",
  city: "서울 종로",
  zones: [ { id: "es", label: "정면 앞쪽", kind: "home", rating: "4.8", photos: 64, x: 138, y: 214, w: 124, h: 34, fill: "#FDEEE9", stroke: "#E84A27", view: "선수 표정과 손놀림까지 가까이", mood: "함성이 가장 큰 구역", tip: "응원 도구는 뒷사람 시야 안 가리게", facility: "입구 쪽 화장실 이용", pov: "center", sampleRev: [ { who: "페이커보러옴", star: "5.0", text: "선수들 입장할 때 진짜 코앞이에요." } ] }, { id: "en", label: "맞은편 중앙", kind: "table", rating: "4.6", photos: 38, x: 138, y: 18, w: 124, h: 34, fill: "#E6F4F1", stroke: "#0F766E", view: "무대와 큰 화면이 한눈에", mood: "경기에 집중하기 좋음", tip: "첫 직관이면 여기 추천", facility: "카페 가까움", pov: "far", sampleRev: [ { who: "한타직관", star: "4.5", text: "한타 볼 때 화면이 시원하게 다 보여요." } ] }, { id: "ew", label: "왼쪽 블록", kind: "away", rating: "4.4", photos: 27, x: 32, y: 102, w: 88, h: 66, fill: "#EEF2F8", stroke: "#64748B", view: "왼쪽 팀 선수석이 가까움", mood: "팀 응원 위주", tip: "응원팀이 앉는 쪽을 미리 확인", facility: "통로 가까움", pov: "left", sampleRev: [ { who: "서폿유저", star: "4.5", text: "응원팀 바로 옆이라 콜 하는 모습이 보여요." } ] }, { id: "ee", label: "오른쪽 블록", kind: "away", rating: "4.4", photos: 25, x: 280, y: 102, w: 88, h: 66, fill: "#EEF2F8", stroke: "#64748B", view: "오른쪽 팀 선수석이 가까움", mood: "팀 응원 위주", tip: "화면은 고개를 살짝 돌려서 봐요", facility: "통로 가까움", pov: "right", sampleRev: [ { who: "정글차이", star: "4.3", text: "선수석은 가깝고 화면은 비스듬히 보여요." } ] }
  ],
  food: [ { name: "롤파크 안 카페", desc: "경기 전 팝콘·음료 사기 좋은 곳", meta: "경기장 안", addr: "서울특별시 종로구 종로 33 그랑서울 3층", hours: "경기 날 운영 시간 확인 필요" }, { name: "종각 젊음의거리", desc: "경기 끝나고 뒷풀이할 식당이 모인 골목", meta: "걸어서 이동", lat: 37.5696, lng: 126.9847, addr: "서울특별시 종로구 관철동 일대", url: "https://www.google.com/maps/search/?api=1&query=%EC%A2%85%EA%B0%81%20%EC%A0%8A%EC%9D%8C%EC%9D%98%EA%B1%B0%EB%A6%AC" }
  ],
  parking: [ { name: "그랑서울 주차장", desc: "15분에 2,000원 · 하루 최대 40,000원 (2026년 10월 기준)", meta: "비쌈", ok: false }, { name: "지하철 1호선 종각역", desc: "역에서 가까움 · 5호선 광화문역에서도 걸어올 수 있음", meta: "추천", ok: true }
  ],
  lat: 37.570957,
  lng: 126.981438,
  addr: "서울특별시 종로구 종로 33 그랑서울 3층",
  url: "https://www.google.com/maps/search/?api=1&query=LoL%20PARK%20%EC%A2%85%EB%A1%9C"
 }
};
