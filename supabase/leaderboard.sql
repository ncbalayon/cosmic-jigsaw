-- Quiz leaderboard. Already applied to the project on 16 Dec 2026; kept here as a record.
create table if not exists public.quiz_scores (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 40),
  best integer not null check (best between 0 and 10),
  updated_at timestamptz not null default now()
);
alter table public.quiz_scores enable row level security;
create policy "anyone reads scores" on public.quiz_scores for select to anon, authenticated using (true);
create policy "own score insert" on public.quiz_scores for insert to authenticated with check (user_id = (select auth.uid()));
create policy "own score update" on public.quiz_scores for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "own score delete" on public.quiz_scores for delete to authenticated using (user_id = (select auth.uid()));
grant select on public.quiz_scores to anon, authenticated;
grant insert, update, delete on public.quiz_scores to authenticated;
create index if not exists quiz_scores_best_idx on public.quiz_scores (best desc, updated_at);
