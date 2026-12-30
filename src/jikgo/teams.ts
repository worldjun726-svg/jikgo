// "MY홈" 화면의 MY팀 자료. 팀 목록과 종목별 순위표를 한곳에 둔다.
// 축구(K리그)는 매일 받아 오는 공식 자료(public/data)를 쓰고, 나머지 종목은 아래에 적은 날짜의 순위를 옮겨 적었다.
import type {Sport} from './data';

export type LeagueId='k1'|'k2'|'kbo'|'kbl'|'vm'|'vw'|'lck';
export interface MyTeam {id:string;sport:Sport;league:LeagueId;name:string;short:string;code:string;color:string}
export const LEAGUES:Record<LeagueId,{name:string;sport:Sport}>={
 kbo:{name:'KBO 리그',sport:'야구'},k1:{name:'K리그1',sport:'축구'},k2:{name:'K리그2',sport:'축구'},kbl:{name:'KBL',sport:'농구'},
 vm:{name:'V-리그 남자',sport:'배구'},vw:{name:'V-리그 여자',sport:'배구'},lck:{name:'LCK',sport:'e스포츠'},
};
const make=(league:LeagueId,rows:string)=>rows.trim().split('\n').map((line):MyTeam=>{const [id,name,short,code,color]=line.split('|').map(s=>s.trim());return {id,name,short,code,color,league,sport:LEAGUES[league].sport}});

// id 는 서버에 저장되는 값(favorites.item_id, comments.target)이라 바꾸면 안 된다. K리그 id 는 예전부터 쓰던 값이다.
export const TEAMS:MyTeam[]=[
 ...make('kbo',`
kbo-kt|KT 위즈|KT|KT|#111111
kbo-samsung|삼성 라이온즈|삼성|SS|#074CA1
kbo-kia|KIA 타이거즈|KIA|HT|#C8102E
kbo-lg|LG 트윈스|LG|LG|#A50034
kbo-doosan|두산 베어스|두산|OB|#131230
kbo-ssg|SSG 랜더스|SSG|SG|#CE0E2D
kbo-lotte|롯데 자이언츠|롯데|LT|#041E42
kbo-nc|NC 다이노스|NC|NC|#315288
kbo-hanwha|한화 이글스|한화|HH|#D9480F
kbo-kiwoom|키움 히어로즈|키움|WO|#570514`),
 ...make('k1',`
seoul|FC 서울|서울|서울|#ba3240
daejeon|대전 하나|대전|대전|#287d67
ulsan|울산 HD|울산|울산|#2362b7
gangwon|강원 FC|강원|강원|#c25a18
jeonbuk|전북 현대|전북|전북|#16784d
incheon|인천 유나이티드|인천|인천|#2c5687
jeju|제주 SK|제주|제주|#c25a18
anyang|FC 안양|안양|안양|#6f4395
pohang|포항 스틸러스|포항|포항|#a93435
gimcheon|김천 상무|김천|김천|#a14e37
bucheon|부천 FC|부천|부천|#b43e45
gwangju|광주 FC|광주|광주|#8f6a10`),
 ...make('k2',`
suwon|수원 삼성|수원삼성|수원|#2767a9
suwonfc|수원 FC|수원FC|수원|#345e98
seoule|서울 이랜드|서울E|서울|#243957
daegu|대구 FC|대구|대구|#2b7896
hwaseong|화성 FC|화성|화성|#b85a20
busan|부산 아이파크|부산|부산|#bf3446
asan|충남 아산|아산|아산|#2a68b0
gimpo|김포 FC|김포|김포|#2f7464
seongnam|성남 FC|성남|성남|#404954
gyeongnam|경남 FC|경남|경남|#b63745
paju|파주 프런티어 FC|파주|파주|#163866
cheonan|천안 시티|천안|천안|#3d7391
cheongju|충북 청주|청주|청주|#a23c3b
yongin|용인 FC|용인|용인|#217947
ansan|안산 그리너스|안산|안산|#24846f
jeonnam|전남 드래곤즈|전남|전남|#8a6a10
gimhae|김해 FC 2008|김해|김해|#ce292f`),
 ...make('kbl',`
kbl-jkj|안양 정관장|정관장|JK|#B3282D
kbl-samsung|서울 삼성|삼성|SS|#0B4DA2
kbl-sk|서울 SK|SK|SK|#C8102E
kbl-lg|창원 LG|LG|LG|#A50034
kbl-kogas|대구 한국가스공사|가스공사|KG|#1B4B9B
kbl-db|원주 DB|DB|DB|#00704A
kbl-sono|고양 소노|소노|SN|#2D6EB5
kbl-kcc|부산 KCC|KCC|KC|#123A7A
kbl-kt|수원 KT|KT|KT|#111827
kbl-mobis|울산 현대모비스|모비스|HM|#B01E28`),
 ...make('vm',`
vm-kal|대한항공|대한항공|KA|#0b6fa8
vm-hyundai|현대캐피탈|현대캐피탈|HC|#0B2A5B
vm-kb|KB손해보험|KB손보|KB|#7A5C00
vm-woori|우리카드|우리카드|WC|#1E40AF
vm-kepco|한국전력|한국전력|KE|#C8102E
vm-ok|OK저축은행|OK|OK|#C2410C
vm-samsung|삼성화재|삼성화재|SF|#074CA1`),
 ...make('vw',`
vw-hyundai|현대건설|현대건설|HW|#1D4ED8
vw-heungkuk|흥국생명|흥국생명|HP|#DB2777
vw-jkj|정관장|정관장|JK|#B3282D
vw-gs|GS칼텍스|GS|GS|#00786C
vw-ibk|IBK기업은행|IBK|IB|#1B4F9C
vw-ex|한국도로공사|도로공사|EX|#1D4B8F
vw-soop|SOOP 수퍼스|SOOP|SP|#0B63CE`),
 ...make('lck',`
lck-gen|젠지|젠지|GE|#7A6000
lck-hle|한화생명e스포츠|한화생명|HL|#C2410C
lck-t1|T1|T1|T1|#C8102E
lck-dk|디플러스 기아|DK|DK|#0F766E
lck-kt|kt 롤스터|kt|KT|#C8102E
lck-brion|한진 브리온|브리온|BR|#0B4F3A
lck-ns|농심 레드포스|농심|NS|#B91C1C
lck-bnk|BNK 피어엑스|피어엑스|FX|#5B4636
lck-krx|키움 DRX|DRX|DX|#1D4ED8
lck-dn|DN 수퍼스|DN|DN|#1E293B`),
];
const byId=new Map(TEAMS.map(t=>[t.id,t]));
export const teamById=(id:string)=>byId.get(id);

// 일정과 순위 옆에 거는 리그 공식 홈페이지. 자료의 출처는 따로 적는다.
export const OFFICIAL:Record<Sport,{name:string;url:string}>={
 '야구':{name:'KBO',url:'https://www.koreabaseball.com/'},'축구':{name:'K리그',url:'https://www.kleague.com/'},'농구':{name:'KBL',url:'https://www.kbl.or.kr/'},
 '배구':{name:'KOVO',url:'https://www.kovo.co.kr/'},'e스포츠':{name:'LoL e스포츠',url:'https://lolesports.com/ko-KR/'},
};

// 순위표 한 줄: 팀, 경기, 승, 무, 패, 승점(승점으로 순위를 정하는 종목만)
export interface Standing {id:string;rank:number;played:number;w:number;d:number;l:number;points:number|null}
// example: 실제 기록이 아닌 예시 순위. 화면 문구는 진짜 자료가 들어온 뒤를 기준으로 적어 두었으니(2026-12-30 준 결정), 사람을 받기 전에 꼭 진짜 순위로 바꾼다.
export interface LeagueTable {label:string;source:string;url:string;rows:Standing[];example?:boolean}
const table=(label:string,source:string,url:string,text:string):LeagueTable=>({label,source,url,rows:text.trim().split('\n').map((line,i)=>{const [id,w,d,l,p]=line.split('|');return {id,rank:i+1,w:+w,d:+d,l:+l,played:+w+ +d+ +l,points:p?+p:null}})});
// V-리그는 옮겨 적을 수 있는 순위를 찾지 못해 두 리그 모두 예시로 채웠다.
const volleyball=(ids:string[]):LeagueTable=>({...table('예시 순위예요. 실제 기록이 아니에요','','',ids.map((id,i)=>id+'|'+['13|0|5|38','12|0|6|35','11|0|7|33','9|0|9|28','8|0|10|24','6|0|12|18','4|0|14|13'][i]).join('\n')),example:true});
export const TABLES:Partial<Record<LeagueId,LeagueTable>>={
 vm:volleyball(TEAMS.filter(t=>t.league==='vm').map(t=>t.id)),
 vw:volleyball(TEAMS.filter(t=>t.league==='vw').map(t=>t.id)),
 kbo:table('2026 정규시즌 최종','위키백과','https://en.wikipedia.org/wiki/2026_KBO_League_season',`
kbo-kt|90|5|49
kbo-samsung|83|3|58
kbo-kia|79|2|63
kbo-lg|78|1|65
kbo-doosan|73|5|66
kbo-ssg|65|5|74
kbo-lotte|64|3|77
kbo-nc|64|2|78
kbo-hanwha|57|4|83
kbo-kiwoom|50|4|90`),
 kbl:table('2026-27시즌 · 12월 27일 경기까지','KBL 레퍼런스','https://kbl-ref.com/',`
kbl-jkj|16|0|8
kbl-samsung|15|0|8
kbl-sk|12|0|9
kbl-lg|13|0|10
kbl-kogas|11|0|10
kbl-db|11|0|12
kbl-sono|10|0|12
kbl-kcc|11|0|14
kbl-kt|9|0|14
kbl-mobis|6|0|17`),
 lck:table('2026 정규시즌 · 8월 23일 경기까지','위키백과','https://en.wikipedia.org/wiki/2026_LCK_season',`
lck-gen|19|0|7
lck-hle|19|0|7
lck-t1|17|0|9
lck-dk|17|0|9
lck-kt|15|0|11
lck-brion|10|0|16
lck-ns|10|0|16
lck-bnk|10|0|16
lck-krx|7|0|19
lck-dn|6|0|20`),
};
// 승률은 무승부를 빼고 계산한다(KBO·KBL 방식).
export const winRate=(r:Standing)=>r.w+r.l?(r.w/(r.w+r.l)).toFixed(3).replace(/^0/,''):'-';
