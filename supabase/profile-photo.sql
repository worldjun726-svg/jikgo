-- JIKGO! · 프로필 사진 (이메일로 가입한 회원만)
-- auth-upgrade.sql 을 실행한 뒤에 실행하세요.
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 내용을 통째로 붙여 넣고 Run 을 누르세요.
-- 여러 번 실행해도 안전합니다. 저장된 회원 정보와 글은 바뀌지 않습니다.

-- 1) 프로필 표에 사진 칸을 만든다. 사이트가 192x192 로 줄인 작은 사진만 들어간다.
--    보기·수정 권한은 profiles 표의 기존 규칙(본인만)을 그대로 따른다. 탈퇴하면 함께 지워진다.
alter table public.profiles add column if not exists avatar text;
alter table public.profiles drop constraint if exists profiles_avatar_check;
alter table public.profiles add constraint profiles_avatar_check
  check (avatar is null or (char_length(avatar) <= 60000 and avatar ~ '^data:image/jpeg;base64,[A-Za-z0-9+/]+=*$'));

-- 2) 카카오·구글로 가입한 회원은 사진을 넣을 수 없다(화면뿐 아니라 서버에서도 막는다).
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
