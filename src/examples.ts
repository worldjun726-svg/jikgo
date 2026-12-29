// 화면을 채워 보기 위한 예시 자료(준 요청, 2026-12-30). 실제 글·경기·가게·주차 정보가 아니다.
// 화면에는 "예시" 표시를 함께 붙인다. 진짜 자료가 생기면 이 파일의 해당 묶음을 지우면 된다.
export type SportId='baseball'|'football'|'basketball'|'volleyball';
export const SPORTS:{id:SportId;label:string}[]=[{id:'baseball',label:'야구'},{id:'football',label:'축구'},{id:'basketball',label:'농구'},{id:'volleyball',label:'배구'}];
export const sportLabel=(id:SportId)=>SPORTS.find(s=>s.id===id)!.label;

export interface ExamplePost {id:string;tag:string;sport:SportId;venue:string;title:string;author:string;minutesAgo:number;views:number;comments:number;body:string;replies:[author:string,text:string][]}
export const EXAMPLE_POSTS:ExamplePost[]=[
 {id:'jamsil-view',tag:'인기',sport:'baseball',venue:'잠실',title:'잠실 3루 네이비 314블록 실제 시야 어떰? (사진 첨부)',author:'응원요정',minutesAgo:2,views:812,comments:42,body:'이번 주말에 처음으로 3루 네이비 가 보려고 하는데 시야가 궁금해요. 기둥이나 그물에 가리는 자리가 있는지 아시는 분?',replies:[['잠실러','그물은 있는데 금방 익숙해져요.'],['직관초보','저도 궁금했어요. 후기 부탁해요!']]},
 {id:'jangchung-food',tag:'배구',sport:'volleyball',venue:'장충',title:'장충체육관 끝나고 5분 컷 국밥집 정리해 둠',author:'직관10년차',minutesAgo:9,views:455,comments:19,body:'경기 끝나고 걸어서 5분 안에 갈 수 있는 곳만 모아 봤어요. 늦게까지 여는지 먼저 확인하고 가세요.',replies:[['배구보러','다음 경기 때 가 볼게요.']]},
 {id:'kt-sk-lineup',tag:'농구',sport:'basketball',venue:'수원',title:'오늘 KT vs SK 라인업 떴는데 이거 진짜냐 ㅋㅋ',author:'버저비터',minutesAgo:14,views:630,comments:31,body:'선발 보고 깜짝 놀랐네요. 오늘 경기 재밌겠다.',replies:[['3점슛','오늘 무조건 봐야 함'],['수원팬','현장 가는 중입니다']]},
 {id:'sangam-parking',tag:'축구',sport:'football',venue:'상암',title:'상암 평일 저녁 주차장 6시 반 넘어가면 꽉 참?',author:'북측응원석',minutesAgo:23,views:377,comments:11,body:'퇴근하고 바로 가면 6시 40분쯤 도착할 것 같은데 주차가 될까요? 안 되면 지하철 타려고요.',replies:[['상암주민','평일이면 지하철이 마음 편해요.']]},
 {id:'away-mate',tag:'같이봄',sport:'volleyball',venue:'천안',title:'오늘 원정 응원 같이 가실 분 구해요 (2명)',author:'유관순러',minutesAgo:38,views:204,comments:7,body:'혼자 가기 심심해서 같이 응원하실 분 구해요. 경기장 앞에서 만나요.',replies:[['원정가자','저요!']]},
 {id:'first-items',tag:'인기',sport:'baseball',venue:'전체 구장',title:'첫 직관 준비물 추천',author:'직관메이트',minutesAgo:180,views:2140,comments:58,body:'모바일 티켓, 보조배터리, 겉옷, 물. 이 네 가지만 챙겨도 충분해요. 유니폼은 없어도 괜찮아요.',replies:[['첫직관','방석도 추천합니다'],['우비필수','비 예보 있으면 우비!']]},
 {id:'cheer-or-normal',tag:'인기',sport:'football',venue:'전체 구장',title:'응원석 vs 일반석',author:'서서응원',minutesAgo:260,views:1685,comments:73,body:'응원석은 내내 서서 노래하고, 일반석은 앉아서 경기를 볼 수 있어요. 첫 직관이면 응원석 근처 일반석을 추천해요.',replies:[['N석','한 번은 응원석 가 보세요'],['편하게','저는 무조건 일반석']]},
 {id:'mate-wanted',tag:'같이봄',sport:'basketball',venue:'전체 구장',title:'직관 메이트 구해요',author:'덩크왕',minutesAgo:320,views:1322,comments:46,body:'한 달에 두 번쯤 같이 보러 다닐 분 찾아요. 응원팀은 상관없어요.',replies:[['주말만','주말도 괜찮나요?']]},
 {id:'bench-view',tag:'농구',sport:'basketball',venue:'수원',title:'벤치 뒤 자리 가 보신 분 후기 궁금해요',author:'리바운드',minutesAgo:410,views:291,comments:9,body:'선수들이 가까이 보이는지, 경기 전체도 잘 보이는지 궁금해요.',replies:[['코트앞','가까운 대신 반대쪽 골대가 멀어요']]},
 {id:'baseball-kids',tag:'야구',sport:'baseball',venue:'잠실',title:'아이랑 가기 좋은 자리 추천해 주세요',author:'주말아빠',minutesAgo:530,views:348,comments:15,body:'일곱 살 아이와 처음 가요. 화장실 가깝고 그늘 있는 자리면 좋겠어요.',replies:[['두아이맘','통로 옆자리가 편해요']]},
];

export interface ExampleGame {id:string;sport:SportId;league:string;venue:string;home:string;away:string;time:string}
export const EXAMPLE_GAMES:ExampleGame[]=[
 {id:'woori-kal',sport:'volleyball',league:'V-리그 남자',venue:'장충',home:'우리카드',away:'대한항공',time:'19:00'},
 {id:'kt-sk',sport:'basketball',league:'KBL',venue:'수원 KT아레나',home:'KT',away:'SK',time:'19:00'},
 {id:'heungkuk-hyundai',sport:'volleyball',league:'V-리그 여자',venue:'인천',home:'흥국생명',away:'현대건설',time:'19:00'},
];
// 실제 선수 이름을 지어내지 않도록 포지션과 번호만 쓴다.
export const LINEUP_POSITIONS:Record<SportId,string[]>={
 baseball:['선발 투수','포수','1루수','2루수','3루수','유격수','좌익수','중견수','우익수'],
 football:['골키퍼','수비수','수비수','수비수','수비수','미드필더','미드필더','미드필더','공격수','공격수','공격수'],
 basketball:['가드','가드','포워드','포워드','센터'],
 volleyball:['세터','아포짓','아웃사이드 히터','아웃사이드 히터','미들 블로커','미들 블로커','리베로'],
};

type Side='n'|'e'|'s'|'w';
export interface ExampleGround {id:string;sport:SportId;name:string;sections:Record<Side,{name:string;view:string}>;food:[name:string,kind:string,walk:number][];parking:[name:string,full:string,tip:string][]}
const FOOD:[string,string,number][]=[['예시 국밥집','국밥',5],['예시 치킨집','치킨 · 포장',3],['예시 분식집','떡볶이 · 김밥',7],['예시 카페','커피',2]];
export const EXAMPLE_GROUNDS:ExampleGround[]=[
 {id:'jamsil',sport:'baseball',name:'잠실 야구장',food:FOOD,parking:[['예시 제1주차장','경기 90분 전','경기 끝나고 출구가 많이 막혀요.'],['예시 공영주차장','경기 60분 전','걸어서 12분, 나갈 때는 더 빨라요.']],
  sections:{s:{name:'중앙석',view:'투수와 타자가 정면으로 보여요.'},e:{name:'1루 쪽',view:'홈팀 응원석과 가까워요. 1루 접전이 잘 보여요.'},w:{name:'3루 쪽',view:'원정팀 응원석과 가까워요. 홈으로 들어오는 주자가 잘 보여요.'},n:{name:'외야석',view:'경기장 전체가 한눈에 들어와요. 홈플레이트는 멀어요.'}}},
 {id:'sangam',sport:'football',name:'서울 월드컵 경기장',food:FOOD,parking:[['예시 남측주차장','경기 80분 전','평일 저녁에는 더 빨리 차요.'],['예시 공원주차장','경기 50분 전','걸어서 15분 걸려요.']],
  sections:{n:{name:'N석',view:'홈 응원석이에요. 경기 내내 서서 응원해요.'},e:{name:'E석',view:'옆에서 경기 전체 흐름이 잘 보여요.'},w:{name:'W석',view:'벤치와 가깝고 전체 흐름이 잘 보여요.'},s:{name:'S석',view:'원정 응원석이에요. 골대 뒤에서 봐요.'}}},
 {id:'suwon',sport:'basketball',name:'수원 KT아레나',food:FOOD,parking:[['예시 체육관 주차장','경기 60분 전','먼저 온 순서대로 들어가요.'],['예시 임시주차장','경기 30분 전','걸어서 8분 걸려요.']],
  sections:{n:{name:'골대 뒤 북쪽',view:'덩크와 골밑 싸움이 가까이 보여요.'},s:{name:'골대 뒤 남쪽',view:'골밑이 가까워요. 반대쪽 골대는 멀어요.'},e:{name:'동쪽 코트석',view:'코트 전체가 가장 고르게 보여요.'},w:{name:'벤치 뒤',view:'선수들과 가장 가까워요.'}}},
 {id:'jangchung',sport:'volleyball',name:'장충체육관',food:FOOD,parking:[['예시 체육관 주차장','경기 70분 전','자리가 적어서 대중교통이 편해요.'],['예시 민영주차장','경기 40분 전','걸어서 6분, 유료예요.']],
  sections:{n:{name:'엔드라인 뒤 북쪽',view:'서브와 공격 코스가 잘 보여요.'},s:{name:'엔드라인 뒤 남쪽',view:'수비 움직임이 잘 보여요.'},e:{name:'동쪽 관중석',view:'네트를 옆에서 봐서 랠리를 따라가기 쉬워요.'},w:{name:'벤치 쪽',view:'작전 시간 분위기가 가까이 느껴져요.'}}},
];
