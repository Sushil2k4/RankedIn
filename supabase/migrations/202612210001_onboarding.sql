begin;
create table public.workspace_setup (
  owner_id text primary key default (auth.jwt()->>'sub') check (owner_id <> ''),
  loaded boolean not null default false,
  revision integer not null default 0 check (revision >= 0),
  created_at timestamptz not null default now()
);
alter table public.workspace_setup enable row level security;
revoke all on public.workspace_setup from public, anon, authenticated;
grant select, insert (loaded), update (loaded,revision), delete on public.workspace_setup to authenticated;
create policy own_setup on public.workspace_setup for all to authenticated
  using (owner_id = (select auth.jwt()->>'sub')
    and (select auth.jwt()->>'iss') = 'https://picked-whale-1785.clerk.accounts.dev');
commit;
