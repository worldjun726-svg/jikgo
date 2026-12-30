-- JIKGO! · 라운지 글·댓글·좌석 후기, 좋아요·싫어요, 신고 10명 숨김
-- Supabase 대시보드 → SQL Editor → New query 에 이 파일 내용을 통째로 붙여 넣고 Run 을 누르세요.
-- 여러 번 실행해도 안전하고, 저장된 회원 정보와 글은 바뀌지 않습니다.
-- (photo-and-report.sql 은 이미 실행되어 있어야 합니다. 이 파일을 실행한 뒤에는 photo-and-report.sql 을 다시 실행하지 마세요.
--  다시 실행했다면 이 파일도 한 번 더 실행하면 됩니다.)
--
-- 실행한 뒤 딱 한 번: 숨긴 글을 볼 운영자를 정합니다. 따옴표 안에 내 사이트 닉네임을 적고 따로 Run 하세요.
--   select admin.add_operator('내닉네임');
-- 그러면 그 계정으로 로그인했을 때만 라운지에 '숨긴 글' 버튼이 보입니다.

-- 1) 라운지 글과 후기도 comments 표에 함께 담는다. target 으로 구분한다.
--    'lounge' 라운지 글 · 'post:12' 12번 글의 댓글 · 'ex:p1' 예시 글의 댓글 · 'rev:jamsil_1b' 좌석 후기 · 'team:kbo-lg' 팬 톡
alter table public.comments add column if not exists title   text;
alter table public.comments add column if not exists sport   text;
alter table public.comments add column if not exists stadium text;
alter table public.comments add column if not exists tag     text;
alter table public.comments add column if not exists star    numeric(2,1);
alter table public.comments add column if not exists post_id bigint references public.comments(id) on delete cascade; -- 글을 지우면 댓글도 함께 지워진다
create index if not exists comments_post_idx on public.comments (post_id);
create index if not exists comments_hidden_idx on public.comments (id) where hidden;
alter table public.comments drop constraint if exists comments_body_check;
alter table public.comments add constraint comments_body_check check (char_length(btrim(body)) between 1 and 500);

-- 욕설과 비하하는 말. 다 막을 수는 없어서 나머지는 신고로 거른다. '다시 발표', '3시발 열차', '시발점' 같은 보통 말은 막지 않는다.
create or replace function public.has_insult(t text) returns boolean
language sql immutable set search_path = public as $$
  select t ~ ('(^|[^0-9다몇])시[^가-힣[:space:]]*발(?!점|역|표|전|매|행|송|견|생|레|원|사|목|동|열차|버스)|씨[^가-힣[:space:]]*(발|팔)(?!라)|시팔|쓰발|ㅅ[^가-힣ㄱ-ㅎ[:space:]]*ㅂ|ㅂ[^가-힣ㄱ-ㅎ[:space:]]*ㅅ|ㅄ'
    || '|병[^가-힣[:space:]]*신|빙신|좆|개[[:space:]]?(새|세|쉐)끼|(이|저|그|미친)[[:space:]]?새끼(?![[:space:]]*(고양|강아|손|발|새|오리|곰|사자|호랑))|미친[[:space:]]?(놈|년)'
    || '|지랄|느금마|니[[:space:]]?(애|에)미|엠창|뒈져|뒤져라|찐따|틀딱|맘충|한남충|김치녀|된장녀|깜둥이|짱깨|쪽바리')
$$;

-- 글을 올릴 때 확인한다. 시각과 어느 글의 댓글인지는 브라우저가 보낸 값을 믿지 않고 서버가 정한다.
create or replace function public.comments_check() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.created_at := now();
  new.post_id := null;
  if new.target = 'lounge' then
    if coalesce(char_length(btrim(new.title)), 0) not between 1 and 80
       or coalesce(char_length(btrim(new.stadium)), 0) not between 1 and 16
       or coalesce(new.sport, '') not in ('야구','축구','농구','배구','e스포츠')
       or coalesce(new.tag, '') not in ('자유','시야','맛집','같이 ㄱ?','주차') then
      raise exception '제목과 경기장을 적어 주세요.';
    end if;
  else
    new.title := null; new.sport := null; new.stadium := null; new.tag := null;
    if char_length(new.body) > 300 then raise exception '300자 이내로 써 주세요.'; end if;
    if new.target ~ '^post:[0-9]{1,15}$' then
      select id into new.post_id from public.comments
       where id = substr(new.target, 6)::bigint and target = 'lounge' and not hidden;
      if new.post_id is null then raise exception '이미 없어진 글이에요.'; end if;
    elsif new.target !~ '^(team|ex|rev):[A-Za-z0-9_-]{1,60}$' then
      raise exception '글을 올릴 수 없는 곳이에요.';
    end if;
  end if;
  if new.target like 'rev:%' then
    if new.star is null or new.star not between 1 and 5 then raise exception '별점을 골라 주세요.'; end if;
  else
    new.star := null;
  end if;
  if public.has_insult(coalesce(new.title, '') || ' ' || coalesce(new.stadium, '') || ' ' || new.body) then
    raise exception '욕설이나 상대를 비하하는 말은 올릴 수 없어요.';
  end if;
  return new;
end $$;
revoke all on function public.has_insult(text) from public, anon, authenticated;
revoke all on function public.comments_check() from public, anon, authenticated;
drop trigger if exists comments_check on public.comments;
create trigger comments_check before insert on public.comments for each row execute function public.comments_check();

-- 2) 좋아요(1)·싫어요(-1). 한 사람이 글 하나에 하나만. 누가 눌렀는지는 공개하지 않고 숫자만 보여 준다.
create table if not exists public.votes (
  user_id    uuid not null references auth.users(id) on delete cascade,
  comment_id bigint not null references public.comments(id) on delete cascade,
  value      smallint not null check (value in (1, -1)),
  created_at timestamptz not null default now(),
  primary key (user_id, comment_id)
);
create index if not exists votes_comment_idx on public.votes (comment_id);
alter table public.votes enable row level security;
revoke all on public.votes from public, anon, authenticated;

create or replace function public.cast_vote(p_id bigint, p_value int) returns void
language plpgsql security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if me is null or not exists (select 1 from public.profiles where id = me and nickname is not null and terms_agreed_at is not null) then
    raise exception '회원만 누를 수 있어요.';
  end if;
  if not exists (select 1 from public.comments where id = p_id and not hidden) then raise exception '이미 없어진 글이에요.'; end if;
  if p_value = 0 then
    delete from public.votes where user_id = me and comment_id = p_id;
  else
    insert into public.votes (user_id, comment_id, value) values (me, p_id, p_value)
    on conflict (user_id, comment_id) do update set value = excluded.value;
  end if;
end $$;
revoke all on function public.cast_vote(bigint, int) from public, anon;
grant execute on function public.cast_vote(bigint, int) to authenticated;

-- 좋아요·싫어요·댓글 수와 내가 누른 것
create or replace function public.item_stats(p_ids bigint[])
returns table (id bigint, up bigint, down bigint, mine int, replies bigint)
language sql stable security definer set search_path = public as $$
  select c.id,
         (select count(*) from public.votes v where v.comment_id = c.id and v.value = 1),
         (select count(*) from public.votes v where v.comment_id = c.id and v.value = -1),
         coalesce((select v.value from public.votes v where v.comment_id = c.id and v.user_id = auth.uid()), 0)::int,
         (select count(*) from public.comments r where r.post_id = c.id and not r.hidden)
    from public.comments c where c.id = any (p_ids[1:200]) and not c.hidden;
$$;
revoke all on function public.item_stats(bigint[]) from public;
grant execute on function public.item_stats(bigint[]) to anon, authenticated;

-- 3) 신고: 서로 다른 회원 10명이 신고하면 모두에게 숨긴다(글·댓글·후기·팬 톡·프로필 사진 모두).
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
  -- 같은 글에 신고가 한꺼번에 들어와도 정확히 세도록 줄을 세운다.
  select * into c from public.comments where id = p_comment and not hidden for update;
  if not found then raise exception '이미 없어진 글이에요.'; end if;
  if c.user_id = me then raise exception '내 글은 신고할 수 없어요.'; end if;
  if p_kind = '사진' then
    select avatar into what from public.fan_photos(array[c.user_id]);
    if what is null then raise exception '이미 없어진 사진이에요.'; end if;
  else
    what := coalesce(c.title || E'\n', '') || c.body;
  end if;
  -- 글은 고칠 수 없으니 한 사람이 평생 한 번만 센다. 사진은 바뀔 수 있어 처리된 뒤에는 다시 신고할 수 있다.
  if exists (select 1 from admin.report_log r where r.reporter_id = me and r.kind = p_kind
              and case when p_kind = '사진' then r.target_user = c.user_id and r.result is null else r.comment_id = c.id end) then
    return;
  end if;
  if (select count(*) from admin.report_log where reporter_id = me and created_at > now() - interval '1 day') >= 20 then
    raise exception '오늘은 더 신고할 수 없어요.';
  end if;
  insert into admin.report_log (reporter_id, target_user, kind, comment_id, content, reason, detail)
  values (me, c.user_id, p_kind, c.id, what, p_reason, left(btrim(coalesce(p_detail, '')), 200));

  if p_kind = '글' and (select count(distinct reporter_id) from admin.report_log where kind = '글' and comment_id = c.id and result is null) >= 10 then
    update public.comments set hidden = true where id = c.id;
  elsif p_kind = '사진' and (select count(distinct reporter_id) from admin.report_log where kind = '사진' and target_user = c.user_id and result is null) >= 10 then
    insert into admin.hidden_photos (user_id) values (c.user_id) on conflict do nothing;
  end if;
end $$;
revoke all on function public.report_content(bigint, text, text, text) from public, anon;
grant execute on function public.report_content(bigint, text, text, text) to authenticated;

-- 4) 운영자: admin 스키마는 사이트에 공개되지 않아서, 이 SQL Editor 에서만 정할 수 있다.
create table if not exists admin.operators (user_id uuid primary key references auth.users(id) on delete cascade);
revoke all on admin.operators from public, anon, authenticated;
create or replace function admin.add_operator(p_nickname text) returns text
language plpgsql set search_path = public as $$
declare who uuid;
begin
  select id into who from public.profiles where lower(btrim(nickname)) = lower(btrim(p_nickname));
  if who is null then raise exception '"%" 닉네임을 쓰는 회원이 없어요. 사이트 MY홈에 보이는 닉네임을 그대로 적어 주세요.', p_nickname; end if;
  insert into admin.operators values (who) on conflict do nothing;
  return p_nickname || ' 님을 운영자로 정했어요.';
end $$;
revoke all on function admin.add_operator(text) from public, anon, authenticated;

create or replace function public.is_operator() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admin.operators where user_id = auth.uid());
$$;
revoke all on function public.is_operator() from public, anon;
grant execute on function public.is_operator() to authenticated;

-- 숨긴 글 목록. 운영자가 아니면 아무것도 돌려주지 않는다.
create or replace function public.hidden_items()
returns table (id bigint, target text, title text, body text, nickname text, created_at timestamptz, reporters bigint, reasons text)
language sql stable security definer set search_path = public as $$
  select c.id, c.target, c.title, c.body, c.nickname, c.created_at,
         (select count(distinct r.reporter_id) from admin.report_log r where r.comment_id = c.id and r.kind = '글' and r.result is distinct from '문제없음'),
         (select string_agg(x.reason || ' ' || x.n, ' · ' order by x.n desc, x.reason) from
           (select r.reason, count(*) n from admin.report_log r where r.comment_id = c.id and r.kind = '글' and r.result is distinct from '문제없음' group by r.reason) x)
    from public.comments c where c.hidden and public.is_operator()
   order by c.created_at desc limit 200;
$$;
revoke all on function public.hidden_items() from public, anon;
grant execute on function public.hidden_items() to authenticated;

-- 숨긴 글 처리: 다시 보이기 또는 완전히 삭제(되돌릴 수 없음). 숨겨진 글만 처리할 수 있다.
create or replace function public.review_hidden(p_id bigint, p_action text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if not public.is_operator() then raise exception '운영자만 할 수 있어요.'; end if;
  if p_action is null or p_action not in ('다시 보이기','삭제') then raise exception '알 수 없는 요청이에요.'; end if;
  if not exists (select 1 from public.comments where id = p_id and hidden) then raise exception '이미 처리한 글이에요.'; end if;
  update admin.report_log set result = case when p_action = '삭제' then '숨기기' else '문제없음' end, handled_at = now()
   where comment_id = p_id and kind = '글' and result is null;
  if p_action = '삭제' then
    delete from public.comments where id = p_id;
  else
    update public.comments set hidden = false where id = p_id;
  end if;
end $$;
revoke all on function public.review_hidden(bigint, text) from public, anon;
grant execute on function public.review_hidden(bigint, text) to authenticated;

-- 사이트가 새 기능을 바로 알아보게 한다.
notify pgrst, 'reload schema';
