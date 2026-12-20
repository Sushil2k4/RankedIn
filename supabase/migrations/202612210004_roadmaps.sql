begin;
-- Snapshots intentionally survive source edits, deletion and sample cleanup. Never join by ID alone.
create table public.learning_roadmaps (
  owner_id text not null default (auth.jwt()->>'sub') check(owner_id <> ''),
  id uuid not null default gen_random_uuid(),
  fingerprint text not null check (fingerprint ~ '^[0-9a-f]{64}$'),
  snapshot jsonb not null check (jsonb_typeof(snapshot) = 'object' and octet_length(snapshot::text) <= 150000),
  saved boolean not null default false,
  completed text[] not null default '{}' check (private.valid_labels(completed)),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id,id)
);
create trigger stamp_update before update on public.learning_roadmaps
  for each row execute function private.stamp_update();
alter table public.learning_roadmaps enable row level security;
revoke all on public.learning_roadmaps from public, anon, authenticated;
grant select, insert (fingerprint,snapshot), update (saved,completed), delete
  on public.learning_roadmaps to authenticated;
create policy own_plans on public.learning_roadmaps for all to authenticated
  using (owner_id = (select auth.jwt()->>'sub')
    and (select auth.jwt()->>'iss') = 'https://picked-whale-1785.clerk.accounts.dev');
create index saved_library on public.learning_roadmaps(owner_id,created_at desc,id) where saved;
create index recent_plan on public.learning_roadmaps(owner_id,fingerprint,created_at desc);
create index expired_drafts on public.learning_roadmaps(owner_id,created_at) where not saved;
commit;
