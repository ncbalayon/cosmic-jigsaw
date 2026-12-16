-- "Did you believe this?" poll on each case page.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.belief_votes (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  case_name text not null check (char_length(case_name) between 3 and 200),
  vote boolean not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, case_name)
);
alter table public.belief_votes enable row level security;

-- people can see, add, change and remove only their own vote
drop policy if exists "own votes read" on public.belief_votes;
create policy "own votes read" on public.belief_votes for select to authenticated using (user_id = auth.uid());
drop policy if exists "own votes insert" on public.belief_votes;
create policy "own votes insert" on public.belief_votes for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "own votes update" on public.belief_votes;
create policy "own votes update" on public.belief_votes for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "own votes delete" on public.belief_votes;
create policy "own votes delete" on public.belief_votes for delete to authenticated using (user_id = auth.uid());
grant select, insert, update, delete on public.belief_votes to authenticated;

create or replace function public.touch_belief_vote() returns trigger language plpgsql set search_path = '' as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists belief_votes_touch on public.belief_votes;
create trigger belief_votes_touch before update on public.belief_votes for each row execute function public.touch_belief_vote();

-- totals for one case, visible to everyone; "mine" is the signed-in reader's own vote (or null)
create or replace function public.belief_counts(p_case text)
returns table(yes integer, no integer, mine boolean)
language sql stable security definer set search_path = '' as $$
  select
    (select count(*)::int from public.belief_votes where case_name = p_case and vote),
    (select count(*)::int from public.belief_votes where case_name = p_case and not vote),
    (select v.vote from public.belief_votes v where v.case_name = p_case and v.user_id = auth.uid());
$$;
revoke all on function public.belief_counts(text) from public;
grant execute on function public.belief_counts(text) to anon, authenticated;

-- totals for every case that has votes, used by the "Most believed" page and the admin poll results
create or replace function public.belief_ranking()
returns table(case_name text, yes integer, no integer, total integer)
language sql stable security definer set search_path = '' as $$
  select v.case_name,
         count(*) filter (where v.vote)::int,
         count(*) filter (where not v.vote)::int,
         count(*)::int
  from public.belief_votes v
  group by v.case_name
  order by count(*) desc
  limit 500;
$$;
revoke all on function public.belief_ranking() from public;
grant execute on function public.belief_ranking() to anon, authenticated;
