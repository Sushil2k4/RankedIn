begin;
alter table public.candidates
  add column project text check (length(project) <= 600),
  add column email text check (length(email) <= 254),
  add column starter boolean not null default false;
alter table public.jobs add column starter boolean not null default false;
grant insert (starter, project, email), update (project, email) on public.candidates to authenticated;
grant insert (starter) on public.jobs to authenticated;

-- Even edits outside Express promote the entire row to ordinary personal data.
create function private.keep_edits() returns trigger language plpgsql set search_path = '' as $$
begin
  new.starter := false;
  return new;
end;
$$;
create trigger keep_edits before update on public.candidates for each row execute function private.keep_edits();
create trigger keep_edits before update on public.jobs for each row execute function private.keep_edits();
create index candidates_starter on public.candidates(owner_id) where starter;
create index jobs_starter on public.jobs(owner_id) where starter;
commit;
