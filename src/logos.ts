// 앱 팀 ID ↔ K리그 공식 구단 코드. scripts/ 의 자료 수집이 이 표를 읽는다.
// 구단 엠블럼은 허락을 받을 때까지 쓰지 않는다(준 결정, 2026-12-30). 모든 종목이 팀 색과 글자 아이콘을 쓴다.
export const clubCodes: Record<string,string> = {
 jeonbuk:'K05',ulsan:'K01',seoul:'K09',pohang:'K03',gimcheon:'K35',
 daejeon:'K10',gwangju:'K22',gangwon:'K21',anyang:'K27',suwonfc:'K29',
 jeju:'K04',daegu:'K17',incheon:'K18',suwon:'K02',busan:'K06',
 seongnam:'K08',bucheon:'K26',jeonnam:'K07',seoule:'K31',asan:'K34',
 cheongju:'K37',cheonan:'K38',gimpo:'K36',ansan:'K32',gyeongnam:'K20',hwaseong:'K39',
 paju:'K40',gimhae:'K41',yongin:'K42',
};
