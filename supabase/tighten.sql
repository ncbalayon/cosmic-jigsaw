-- Fixes from Supabase's security and performance checker (16 Dec 2026).
-- Run once: Supabase > SQL Editor > New query > paste > Run. Safe to run again.
-- Faster policies: evaluate auth.uid() once per query, and only for signed-in users.
alter policy "see own admin row" on public.admins to authenticated using ((select auth.uid()) = user_id);
alter policy "delete own progress" on public.progress to authenticated using ((select auth.uid()) = user_id);
alter policy "insert own progress" on public.progress to authenticated with check ((select auth.uid()) = user_id);
alter policy "read own progress" on public.progress to authenticated using ((select auth.uid()) = user_id);
alter policy "update own progress" on public.progress to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
alter policy "own votes delete" on public.belief_votes using (user_id = (select auth.uid()));
alter policy "own votes insert" on public.belief_votes with check (user_id = (select auth.uid()));
alter policy "own votes read" on public.belief_votes using (user_id = (select auth.uid()));
alter policy "own votes update" on public.belief_votes using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
alter policy "add own suggestions" on public.suggestions to authenticated with check (((select auth.uid()) = user_id) and status = 'new' and reply is null);
alter policy "admins update suggestions" on public.suggestions to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
-- One read rule and one delete rule for suggestions, instead of two each (same access as before).
drop policy if exists "admins read all suggestions" on public.suggestions;
drop policy if exists "read own suggestions" on public.suggestions;
drop policy if exists "read own or admin" on public.suggestions;
create policy "read own or admin" on public.suggestions for select to authenticated using (((select auth.uid()) = user_id) or (select public.is_admin()));
drop policy if exists "admins delete suggestions" on public.suggestions;
drop policy if exists "delete own suggestions" on public.suggestions;
drop policy if exists "delete own or admin" on public.suggestions;
create policy "delete own or admin" on public.suggestions for delete to authenticated using (((select auth.uid()) = user_id) or (select public.is_admin()));
create index if not exists suggestions_user_id_idx on public.suggestions(user_id);
-- Helper functions that visitors should not call through the public API.
revoke execute on function public.rls_auto_enable() from public, anon, authenticated;
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;
-- Note: belief_counts() and belief_ranking() stay public on purpose: they only return vote totals.
