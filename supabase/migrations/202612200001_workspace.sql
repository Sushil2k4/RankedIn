begin;
create schema if not exists private;
-- Ordered labels have no independent identity. A profile or job is one atomic row.
create function private.valid_labels(labels text[]) returns boolean
language sql immutable strict set search_path = '' as $$
  select cardinality(labels) <= 100 and coalesce(array_ndims(labels),1) = 1
    and not exists (select 1 from unnest(labels) label
      where label is null or length(btrim(label)) not between 1 and 160);
$$;
create function private.stamp_update() returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := clock_timestamp();
  return new;
end;
$$;

create table public.candidates (
  owner_id text not null default (auth.jwt()->>'sub') check (owner_id <> ''),
  candidate_id text not null check (candidate_id ~ '^[a-zA-Z0-9_-]{1,64}$'),
  name text not null check (length(btrim(name)) between 1 and 160),
  education text not null check (length(btrim(education)) between 1 and 300),
  skills text[] not null check (private.valid_labels(skills)),
  experience double precision not null check (experience between 0 and 100),
  certifications text[] not null check (private.valid_labels(certifications)),
  position bigint generated always as identity,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, candidate_id),
  unique (owner_id, position)
);
create trigger stamp_update before update on public.candidates
  for each row execute function private.stamp_update();
alter table public.candidates enable row level security;
revoke all on public.candidates from public, anon, authenticated;
grant select, delete, insert (candidate_id, name, education, skills, experience, certifications),
  update (name, education, skills, experience, certifications) on public.candidates to authenticated;
create policy own_rows on public.candidates for all to authenticated
  using (owner_id = (select auth.jwt()->>'sub') and (select auth.jwt()->>'iss') = 'https://picked-whale-1785.clerk.accounts.dev')
  with check (owner_id = (select auth.jwt()->>'sub') and (select auth.jwt()->>'iss') = 'https://picked-whale-1785.clerk.accounts.dev');

create table public.jobs (
  owner_id text not null default (auth.jwt()->>'sub') check (owner_id <> ''),
  job_id text not null check (job_id ~ '^[a-zA-Z0-9_-]{1,64}$'),
  title text not null check (length(btrim(title)) between 1 and 160),
  required_skills text[] not null check (cardinality(required_skills) > 0 and private.valid_labels(required_skills)),
  minimum_experience double precision not null check (minimum_experience between 0 and 100),
  preferred_education text not null check (length(btrim(preferred_education)) between 1 and 300),
  position bigint generated always as identity,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner_id, job_id),
  unique (owner_id, position)
);
create trigger stamp_update before update on public.jobs
  for each row execute function private.stamp_update();
alter table public.jobs enable row level security;
revoke all on public.jobs from public, anon, authenticated;
grant select, delete, insert (job_id, title, required_skills, minimum_experience, preferred_education),
  update (title, required_skills, minimum_experience, preferred_education) on public.jobs to authenticated;
create policy own_rows on public.jobs for all to authenticated
  using (owner_id = (select auth.jwt()->>'sub') and (select auth.jwt()->>'iss') = 'https://picked-whale-1785.clerk.accounts.dev')
  with check (owner_id = (select auth.jwt()->>'sub') and (select auth.jwt()->>'iss') = 'https://picked-whale-1785.clerk.accounts.dev');

-- One counter per subject. The conditional upsert serializes concurrent function instances.
create table private.ai_usage (
  owner_id text primary key,
  bucket timestamptz not null,
  calls integer not null
);
alter table private.ai_usage enable row level security;
revoke all on private.ai_usage from public, anon, authenticated;
create function public.reserve_ai_call() returns boolean
language plpgsql security definer set search_path = '' as $$
declare
  subject text := auth.jwt()->>'sub';
  hour_start timestamptz := date_trunc('hour', now());
begin
  if nullif(subject,'') is null or (auth.jwt()->>'iss') is distinct from 'https://picked-whale-1785.clerk.accounts.dev' then
    return false;
  end if;
  insert into private.ai_usage as u values (subject, hour_start, 1)
  on conflict (owner_id) do update set bucket = hour_start,
    calls = case when u.bucket < hour_start then 1 else u.calls + 1 end
    where u.bucket < hour_start or u.calls < 20;
  return found;
end;
$$;
revoke all on function public.reserve_ai_call() from public, anon, authenticated;
grant execute on function public.reserve_ai_call() to authenticated;
commit;
