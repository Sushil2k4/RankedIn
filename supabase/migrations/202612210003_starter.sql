begin;
-- Invoker rights throughout. Ownership defaults and every read/write use the existing JWT and RLS.
create function public.starter_workspace(
  operation text default 'status', expected_revision integer default 0,
  profiles jsonb default '[]', openings jsonb default '[]'
) returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  subject text := auth.jwt()->>'sub';
  setup public.workspace_setup%rowtype;
  inserted_people int := 0;
  inserted_jobs int := 0;
begin
  if nullif(subject,'') is null or (auth.jwt()->>'iss') is distinct from 'https://picked-whale-1785.clerk.accounts.dev' then
    raise insufficient_privilege;
  end if;
  if operation in ('empty','load','remove') then
    insert into public.workspace_setup(loaded) values(false) on conflict (owner_id) do nothing;
    select * into strict setup from public.workspace_setup where owner_id = subject for update;
    -- A stale tab or replay observes the committed result without undoing a later decision.
    if setup.revision = expected_revision and
       ((operation = 'load' and not setup.loaded) or (operation = 'remove' and setup.loaded)
        or (operation = 'empty' and setup.revision = 0)) then
      if operation = 'load' then
        if jsonb_array_length(profiles) is distinct from 20 or jsonb_array_length(openings) is distinct from 10 then
          raise check_violation;
        end if;
        insert into public.candidates(candidate_id,name,education,experience,skills,certifications,project,email,starter)
          select candidate_id,name,education,experience,skills,certifications,project,email,true
          from jsonb_to_recordset(profiles) as p(candidate_id text,name text,education text,
            experience float8,skills text[],certifications text[],project text,email text)
          on conflict (owner_id,candidate_id) do nothing;
        get diagnostics inserted_people = row_count;
        insert into public.jobs(job_id,title,minimum_experience,preferred_education,required_skills,starter)
          select job_id,title,minimum_experience,preferred_education,required_skills,true
          from jsonb_to_recordset(openings) as j(job_id text,title text,minimum_experience float8,
            preferred_education text,required_skills text[])
          on conflict (owner_id,job_id) do nothing;
        get diagnostics inserted_jobs = row_count;
      elsif operation = 'remove' then
        delete from public.candidates where owner_id = subject and starter;
        delete from public.jobs where owner_id = subject and starter;
      end if;
      update public.workspace_setup set loaded = operation = 'load', revision = revision + 1
        where owner_id = subject returning * into setup;
    end if;
  elsif operation = 'status' then
    select * into setup from public.workspace_setup where owner_id = subject;
  else
    raise check_violation;
  end if;
  return jsonb_build_object(
    'firstRun', coalesce(setup.revision,0) = 0
      and not exists(select from public.candidates where owner_id = subject)
      and not exists(select from public.jobs where owner_id = subject),
    'revision',coalesce(setup.revision,0),'loaded',coalesce(setup.loaded,false),
    'candidates',(select count(*) from public.candidates where owner_id = subject and starter),
    'jobs',(select count(*) from public.jobs where owner_id = subject and starter),
    'addedCandidates',inserted_people,'addedJobs',inserted_jobs);
end;
$$;
revoke all on function public.starter_workspace from public, anon, authenticated;
grant execute on function public.starter_workspace to authenticated;
commit;
