import {c} from './jikgo/ui';
const Heading=({title,description}:{title:string;description:string})=><div className={c('jv-head')}><h2>{title}<em>.</em></h2><p>{description}</p></div>;

// 이용약관 · 개인정보 수집·이용 안내 (초안)
// 실제 서비스 운영 전에 운영자 정보와 문구를 검토해 확정해야 한다.
const DRAFT = <p className={c('legal-draft')}>초안입니다. 운영자 정보와 세부 내용은 서비스 운영 전에 확정됩니다.</p>;

export function TermsPage(){
 return <article className={c('legal')}>
  <Heading title="이용약관" description="JIKGO!(직고, 이하 '사이트')를 이용할 때 지켜야 할 기본 약속입니다."/>
  {DRAFT}
  <section><h2>1. 목적</h2><p>이 약관은 사이트가 제공하는 스포츠 직관 정보와 커뮤니티 기능을 이용하는 조건과 절차를 정합니다.</p></section>
  <section><h2>2. 회원가입과 계정</h2><ul>
   <li>회원은 이메일·비밀번호 또는 카카오·Google 계정으로 가입할 수 있습니다.</li>
   <li>닉네임은 다른 회원과 겹칠 수 없으며, 타인을 사칭하거나 불쾌감을 주는 닉네임은 제한될 수 있습니다.</li>
   <li>계정과 비밀번호 관리 책임은 회원에게 있습니다.</li>
  </ul></section>
  <section><h2>3. 게시물</h2><ul>
   <li>회원이 남긴 글의 책임은 작성한 회원에게 있습니다.</li>
   <li>욕설·비방·광고·개인정보 노출 등 다른 이용자에게 피해를 주는 글과 프로필 사진은 예고 없이 숨겨질 수 있습니다. 여러 회원이 신고하면 운영자가 확인할 때까지 먼저 숨겨집니다.</li>
  </ul></section>
  <section><h2>4. 정보의 정확성</h2><p>순위와 기록은 화면에 적은 출처와 날짜의 공개 자료이며, 실시간이 아니거나 오류가 있을 수 있습니다. '예시'라고 적힌 내용은 실제 정보가 아닙니다. 예매와 일정은 반드시 공식 채널에서 확인해 주세요.</p></section>
  <section><h2>5. 탈퇴</h2><p>회원은 언제든 나 → 계정 관리 → 회원 탈퇴에서 직접 탈퇴할 수 있으며, 탈퇴하면 계정 정보, 닉네임, MY팀, 작성한 글이 바로 삭제됩니다.</p></section>
 </article>;
}

export function PrivacyPage(){
 return <article className={c('legal')}>
  <Heading title="개인정보 수집·이용 안내" description="회원가입과 서비스 제공에 필요한 최소한의 정보만 받습니다."/>
  {DRAFT}
  <section><h2>수집하는 항목</h2><table><thead><tr><th>구분</th><th>항목</th><th>목적</th></tr></thead><tbody>
   <tr><td>필수</td><td>이메일, 비밀번호(암호화 저장), 닉네임</td><td>회원 식별, 로그인, 글 작성자 표시</td></tr>
   <tr><td>카카오 로그인 시</td><td>카카오 회원번호, 닉네임, 프로필 사진(동의한 경우), 이메일(동의한 경우)</td><td>간편 로그인, 회원 식별</td></tr>
   <tr><td>Google 로그인 시</td><td>Google 계정 고유 식별자, 이메일, 이름, 프로필 사진</td><td>간편 로그인, 회원 식별</td></tr>
   <tr><td>선택</td><td>MY팀, 소식 메일 수신 여부</td><td>맞춤 화면 제공, 경기·이벤트 소식 안내</td></tr>
   <tr><td>선택 (이메일 가입 회원)</td><td>프로필 사진(작게 줄여서 저장)</td><td>팬 톡 글 작성자 표시. 글을 쓰면 비회원을 포함한 모두에게 닉네임과 함께 보임</td></tr>
   <tr><td>신고할 때</td><td>신고한 회원, 신고 사유와 설명, 신고된 글 또는 사진</td><td>신고 처리. 운영자만 볼 수 있음</td></tr>
   <tr><td>예전 기능(경기 예측, 관심 선수, 직관 동행·양도)을 쓴 경우</td><td>예측 기록, 저장한 선수, 모집 글(경기·좌석 구역·정가·양도 가격), 신청 내용, 1:1 대화 메시지, 후기·별점, 신고·차단 기록</td><td>지금은 새로 받지 않으며, 탈퇴할 때까지 보관</td></tr>
  </tbody></table></section>
  <section><h2>보관 기간</h2><p>회원 탈퇴 시 지체 없이 파기합니다(동행·양도 글, 신청, 대화, 후기, 신고·차단 기록 포함). 1:1 대화는 대화한 두 사람과, 신고된 경우 신고 처리를 위해 운영자만 볼 수 있습니다. 다만 관련 법령에 따라 보관해야 하는 정보는 정해진 기간 동안 보관합니다.</p></section>
  <section><h2>처리 위탁</h2><p>회원 정보는 Supabase(인증·데이터베이스)에 저장되며, 사이트는 GitHub Pages로 제공됩니다.</p></section>
  <section><h2>동의를 거부할 권리</h2><p>필수 항목에 동의하지 않으면 회원가입을 할 수 없지만, 글 보기, 직고뷰 등 로그인이 필요 없는 기능은 그대로 이용할 수 있습니다. 선택 항목은 동의하지 않아도 가입할 수 있습니다.</p></section>
 </article>;
}
