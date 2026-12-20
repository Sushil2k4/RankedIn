begin;
create table private.generation_leases(
  owner_id text primary key, until_at timestamptz not null
);
create table private.generation_budget(
  period text primary key, bucket timestamptz not null, calls int not null
);
alter table private.generation_leases enable row level security;
alter table private.generation_budget enable row level security;
revoke all on private.generation_leases,private.generation_budget from public,anon,authenticated;

-- Keep the original per-subject counter. Serialize a short reservation, never a provider call.
create function public.reserve_generation(roadmap boolean default false)
returns text language plpgsql security definer set search_path = '' as $$
declare
  subject text := auth.jwt()->>'sub';
  now_at timestamptz := clock_timestamp();
begin
  if nullif(subject,'') is null or (auth.jwt()->>'iss') is distinct from 'https://picked-whale-1785.clerk.accounts.dev' then
    raise insufficient_privilege;
  end if;
  if roadmap then
    insert into private.generation_leases as l values(subject,now_at + interval '45 seconds')
      on conflict(owner_id) do update set until_at=excluded.until_at where l.until_at <= now_at;
    if not found then return 'busy'; end if;
  end if;
  if not public.reserve_ai_call() then return 'user'; end if;
  insert into private.generation_budget as b values('minute',date_trunc('minute',now_at),1)
    on conflict(period) do update set bucket=excluded.bucket,
      calls=case when b.bucket < excluded.bucket then 1 else b.calls+1 end
      where b.bucket < excluded.bucket or b.calls < 10;
  if not found then return 'minute'; end if;
  insert into private.generation_budget as b values('day',date_trunc('day',now_at,'UTC'),1)
    on conflict(period) do update set bucket=excluded.bucket,
      calls=case when b.bucket < excluded.bucket then 1 else b.calls+1 end
      where b.bucket < excluded.bucket or b.calls < 100;
  if not found then return 'day'; end if;
  return 'ok';
end;
$$;
revoke all on function public.reserve_generation from public, anon, authenticated;
grant execute on function public.reserve_generation to authenticated;
commit;
