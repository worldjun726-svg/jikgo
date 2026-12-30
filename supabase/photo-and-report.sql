-- JIKGO! · 프로필 사진과 신고
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 내용을 통째로 붙여 넣고 Run 을 누르세요.
-- 이 파일 하나만 실행하면 됩니다. 여러 번 실행해도 안전하고, 저장된 회원 정보와 글은 바뀌지 않습니다.
-- (schema.sql, auth-upgrade.sql 은 예전에 이미 실행되어 있어야 합니다.)
--
-- 신고 확인(SQL Editor 에서):
--   select * from admin.reports;                       신고 목록. 맨 위가 아직 처리하지 않은 것
--   select admin.handle_report(3, '숨기기');           3번 신고의 글(또는 사진)을 사이트에서 숨기기
--   select admin.handle_report(3, '문제없음');         문제없다고 정리하기. 숨겨져 있었다면 다시 보인다
--   사진은 목록의 '사진' 칸 값을 복사해 브라우저 주소창에 붙여 넣으면 보입니다.

-- 1) 프로필 사진 칸. 사이트가 144x144 로 줄인 작은 사진만 들어간다. 탈퇴하면 함께 지워진다.
alter table public.profiles add column if not exists avatar text;
alter table public.profiles drop constraint if exists profiles_avatar_check;
alter table public.profiles add constraint profiles_avatar_check
  check (avatar is null or (char_length(avatar) <= 40000 and avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'));

-- 카카오·구글로 가입한 회원은 사진을 넣을 수 없다(화면뿐 아니라 서버에서도 막는다).
create or replace function public.profiles_avatar_email_only() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.avatar is not null and not exists (
    select 1 from auth.users
     where id = new.id and coalesce(raw_app_meta_data->>'provider', 'email') = 'email'
  ) then
    raise exception '이메일로 가입한 회원만 프로필 사진을 넣을 수 있어요.';
  end if;
  return new;
end $$;
revoke all on function public.profiles_avatar_email_only() from public, anon, authenticated;
drop trigger if exists profiles_avatar_email_only on public.profiles;
create trigger profiles_avatar_email_only before insert or update of avatar on public.profiles
  for each row execute function public.profiles_avatar_email_only();

-- 2) 관리자만 보는 신고 기록. admin 스키마는 사이트(Data API)에 공개되지 않는다.
create schema if not exists admin;
revoke all on schema admin from public, anon, authenticated;
create table if not exists admin.report_log (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  reporter_id uuid not null references auth.users(id) on delete cascade,
  target_user uuid not null references auth.users(id) on delete cascade,
  kind        text not null check (kind in ('글','사진')),
  comment_id  bigint references public.comments(id) on delete set null,
  content     text not null,   -- 신고한 순간의 글 또는 사진. 나중에 지우거나 바꿔도 확인할 수 있게 남긴다
  reason      text not null check (reason in ('욕설·비방','음란·불쾌함','광고·도배','개인정보 노출','기타')),
  detail      text not null default '' check (char_length(detail) <= 200),
  result      text check (result in ('숨기기','문제없음')),
  handled_at  timestamptz
);
create index if not exists report_log_reporter_idx on admin.report_log (reporter_id, created_at);
create table if not exists admin.hidden_photos (
  user_id   uuid primary key references auth.users(id) on delete cascade,
  hidden_at timestamptz not null default now()
);
revoke all on admin.report_log, admin.hidden_photos from public, anon, authenticated;

-- 3) 글쓴이 사진 보기: 보이는 팬 톡 글을 쓴 회원의 사진만 돌려준다. 이메일 같은 다른 정보는 주지 않는다.
create or replace function public.fan_photos(p_ids uuid[]) returns table (id uuid, avatar text)
language sql stable security definer set search_path = public as $$
  select p.id, p.avatar from public.profiles p
   where p.id = any (p_ids[1:100]) and p.avatar is not null
     and exists (select 1 from public.comments c where c.user_id = p.id and not c.hidden)
     and not exists (select 1 from admin.hidden_photos h where h.user_id = p.id);
$$;
revoke all on function public.fan_photos(uuid[]) from public;
grant execute on function public.fan_photos(uuid[]) to anon, authenticated;

-- 4) 신고하기: 가입을 마친 회원만. 같은 것을 또 신고하면 한 번만 세고, 서로 다른 3명이 신고하면 먼저 숨긴다.
create or replace function public.report_content(p_comment bigint, p_kind text, p_reason text, p_detail text default '')
returns void language plpgsql security definer set search_path = public as $$
declare
  me uuid := auth.uid();
  c  public.comments%rowtype;
  what text;
begin
  if me is null or not exists (select 1 from public.profiles where id = me and nickname is not null and terms_agreed_at is not null) then
    raise exception '회원만 신고할 수 있어요.';
  end if;
  select * into c from public.comments where id = p_comment and not hidden;
  if not found then raise exception '이미 없어진 글이에요.'; end if;
  if c.user_id = me then raise exception '내 글은 신고할 수 없어요.'; end if;
  if p_kind = '사진' then
    select avatar into what from public.fan_photos(array[c.user_id]);
    if what is null then raise exception '이미 없어진 사진이에요.'; end if;
  else
    what := c.body;
  end if;
  if exists (select 1 from admin.report_log r where r.reporter_id = me and r.result is null and r.kind = p_kind
              and case when p_kind = '사진' then r.target_user = c.user_id else r.comment_id = c.id end) then
    return;
  end if;
  if (select count(*) from admin.report_log where reporter_id = me and created_at > now() - interval '1 day') >= 20 then
    raise exception '오늘은 더 신고할 수 없어요.';
  end if;
  insert into admin.report_log (reporter_id, target_user, kind, comment_id, content, reason, detail)
  values (me, c.user_id, p_kind, c.id, what, p_reason, left(btrim(coalesce(p_detail, '')), 200));

  if p_kind = '글' and (select count(distinct reporter_id) from admin.report_log where kind = '글' and comment_id = c.id and result is null) >= 3 then
    update public.comments set hidden = true where id = c.id;
  elsif p_kind = '사진' and (select count(distinct reporter_id) from admin.report_log where kind = '사진' and target_user = c.user_id and result is null) >= 3 then
    insert into admin.hidden_photos (user_id) values (c.user_id) on conflict do nothing;
  end if;
end $$;
revoke all on function public.report_content(bigint, text, text, text) from public, anon;
grant execute on function public.report_content(bigint, text, text, text) to authenticated;

-- 5) 준이 보는 신고 목록과 처리
create or replace view admin.reports as
select r.id as 번호, coalesce(r.result, '확인 필요') as 상태, r.kind as 종류, r.reason as 사유, r.detail as 설명,
       case when r.kind = '글' then r.content end as 신고된글,
       case when r.kind = '사진' then r.content end as 사진,
       case when r.kind = '글' then coalesce(c.hidden, true) else h.user_id is not null end as 지금안보임,
       t.nickname as 쓴사람, m.nickname as 신고한사람,
       to_char(r.created_at at time zone 'Asia/Seoul', 'YYYY-MM-DD HH24:MI') as 신고시각
from admin.report_log r
left join public.comments c on c.id = r.comment_id
left join admin.hidden_photos h on h.user_id = r.target_user
left join public.profiles t on t.id = r.target_user
left join public.profiles m on m.id = r.reporter_id
order by r.result is not null, r.id desc;
revoke all on admin.reports from public, anon, authenticated;

create or replace function admin.handle_report(p_no bigint, p_result text) returns text
language plpgsql set search_path = public as $$
declare r admin.report_log%rowtype;
begin
  if p_result is null or p_result not in ('숨기기','문제없음') then raise exception '''숨기기'' 또는 ''문제없음''만 쓸 수 있어요.'; end if;
  select * into r from admin.report_log where id = p_no;
  if not found then raise exception '%번 신고가 없어요.', p_no; end if;
  if r.kind = '글' then
    update public.comments set hidden = (p_result = '숨기기') where id = r.comment_id;
  elsif p_result = '숨기기' then
    insert into admin.hidden_photos (user_id) values (r.target_user) on conflict do nothing;
  else
    delete from admin.hidden_photos where user_id = r.target_user;
  end if;
  -- 같은 글(사진)에 들어온 신고를 한꺼번에 정리한다.
  update admin.report_log x set result = p_result, handled_at = now()
   where x.id = r.id or (x.kind = r.kind
     and case when r.kind = '사진' then x.target_user = r.target_user else x.comment_id = r.comment_id end);
  return p_no || '번 신고: ' || p_result || ' 처리했어요.';
end $$;
revoke all on function admin.handle_report(bigint, text) from public, anon, authenticated;

-- 사이트가 새 기능을 바로 알아보게 한다.
notify pgrst, 'reload schema';
