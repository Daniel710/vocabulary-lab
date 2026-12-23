create table public.player_progress (
  player uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  revision integer not null check (revision > 0),
  saves jsonb not null check (jsonb_typeof(saves) = 'object')
);
alter table public.player_progress enable row level security;
revoke all on public.player_progress from public, anon, authenticated;
grant select, insert, update on public.player_progress to authenticated;
create policy own_progress on public.player_progress for all to authenticated
  using (player = (select auth.uid())) with check (player = (select auth.uid()));
