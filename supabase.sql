-- Run once in the Supabase SQL Editor. Only the backend can invoke the RPC.
begin;
create table if not exists public.wn_submissions (
 id serial primary key, owner text not null, problem text not null, source text,
 verdict text not null default 'Queued', passed int default 0, total int, done int default 0,
 first int, created timestamptz default now(), started timestamptz);
create index if not exists wn_history on public.wn_submissions(owner,id desc);
alter table public.wn_submissions enable row level security;
revoke all on public.wn_submissions from public, anon, authenticated;
grant select,insert,update on public.wn_submissions to service_role;
grant usage on sequence public.wn_submissions_id_seq to service_role;

create or replace function public.wn_judge(op text, payload jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  uid text := payload->>'owner';
  job integer := (payload->>'id')::integer;
  result jsonb;
begin
  if op='health' then return 'true'::jsonb;
  elsif op in ('status','history') then
    select coalesce(jsonb_agg(t order by t.id desc),'[]'::jsonb) into result from (
      select id,problem,verdict,passed,total,done,first,created from public.wn_submissions
      where (op='status' or owner=uid) and (job is null or id=job)
      order by id desc limit 100
    ) t;
    return result;
  elsif op='submit' then
    perform pg_advisory_xact_lock(hashtext(uid));
    if (select count(*) from public.wn_submissions where owner=uid and verdict in ('Queued','Running'))>=2
      then return 'null'::jsonb; end if;
    insert into public.wn_submissions(owner,problem,source)
      values(uid,payload->>'problem',payload->>'source') returning id into job;
    return jsonb_build_object('id',job);
  elsif op='claim' then
    update public.wn_submissions set verdict='Judge error',source=null
      where verdict='Running' and started<now()-interval '35 minutes';
    update public.wn_submissions set verdict='Running',started=now()
      where id=(select id from public.wn_submissions where verdict='Queued' order by id limit 1 for update skip locked)
      returning jsonb_build_object('id',id,'problem',problem,'source',source) into result;
    return coalesce(result,'null'::jsonb);
  elsif op in ('progress','finish') then
    update public.wn_submissions set
      passed=coalesce((payload->>'passed')::integer,passed),
      total=coalesce((payload->>'total')::integer,total),
      done=coalesce((payload->>'done')::integer,done),
      first=coalesce((payload->>'first')::integer,first),
      verdict=case when op='finish' then payload->>'verdict' else verdict end,
      source=case when op='finish' then null else source end
      where id=job and verdict='Running';
    return 'true'::jsonb;
  else raise exception 'Unknown operation'; end if;
end $$;
revoke execute on function public.wn_judge(text,jsonb) from public, anon, authenticated;
grant execute on function public.wn_judge(text,jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
