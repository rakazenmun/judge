begin;
create table if not exists public.wn_submissions (
 id serial primary key, owner text not null, problem text not null, source text,
 verdict text not null default 'Queued', passed int default 0, total int, done int default 0,
 first int, created timestamptz default now(), started timestamptz);
alter table public.wn_submissions
 add column if not exists ms int, add column if not exists kb int, add column if not exists log text,
 add column if not exists tests jsonb, add column if not exists tries int not null default 0,
 add column if not exists score int, add column if not exists parts jsonb;
create index if not exists wn_history on public.wn_submissions(owner,id desc);
create index if not exists wn_queue on public.wn_submissions(id) where verdict in ('Queued','Running');

create table if not exists public.wn_problems (
 id serial primary key, code text unique, owner text not null, state text not null default 'draft',
 rev int not null default 1, draft jsonb not null, note text, updated timestamptz not null default now(),
 build text, build_rev int, build_at timestamptz, build_tries int not null default 0,
 built int, report jsonb, tests jsonb, live jsonb, live_tests jsonb);
create index if not exists wn_mine on public.wn_problems(owner);

create table if not exists public.wn_marks (
 owner text not null, problem text not null,
 color text not null check (color in ('green','yellow','orange','red')),
 primary key (owner,problem));

create table if not exists public.wn_notes (
 owner text not null, problem text not null, body text not null,
 primary key (owner,problem));

create table if not exists public.wn_settings (key text primary key, value jsonb not null);

alter table public.wn_submissions enable row level security;
alter table public.wn_problems enable row level security;
alter table public.wn_marks enable row level security;
alter table public.wn_notes enable row level security;
alter table public.wn_settings enable row level security;
revoke all on public.wn_submissions, public.wn_problems, public.wn_marks, public.wn_notes, public.wn_settings from public, anon, authenticated;
grant select,insert,update,delete on public.wn_submissions, public.wn_problems, public.wn_marks, public.wn_notes, public.wn_settings to service_role;
grant usage on sequence public.wn_submissions_id_seq, public.wn_problems_id_seq to service_role;

create or replace function public.wn_judge(op text, payload jsonb)
returns jsonb language plpgsql security invoker set search_path = '' as $$
declare
  uid text := payload->>'owner';
  boss boolean := coalesce((payload->>'admin')::boolean,false);
  job integer := (payload->>'id')::integer;
  prob text := payload->>'problem';
  p public.wn_problems;
  result jsonb;
begin
  if op='health' then
    perform 1 from public.wn_problems limit 1;
    return 'true'::jsonb;
  elsif op='version' then return '4'::jsonb;
  elsif op='settings' then
    select coalesce(jsonb_object_agg(key,value),'{}'::jsonb) into result from public.wn_settings;
    return result;
  elsif op='set' then
    insert into public.wn_settings values(payload->>'key',payload->'value')
      on conflict (key) do update set value=excluded.value;
    return 'true'::jsonb;

  elsif op in ('status','history') then
    select coalesce(jsonb_agg(t order by t.id desc),'[]'::jsonb) into result from (
      select id,problem,verdict,score,passed,total,first,ms,kb,created,owner=uid as mine from public.wn_submissions
      where (op='status' or owner=uid) and (prob is null or problem=prob)
      order by id desc limit 100
    ) t;
    return result;
  elsif op='submission' then
    select to_jsonb(s)-'owner'-'started'-'tries'-'done' into result from public.wn_submissions s
      where id=job and (owner=uid or boss);
    return coalesce(result,'null'::jsonb);
  elsif op='me' then
    return jsonb_build_object(
      'solved',(select coalesce(jsonb_object_agg(problem,ok),'{}'::jsonb) from (
        select problem,bool_or(verdict='AC') ok from public.wn_submissions where owner=uid group by problem) s),
      'scores',(select coalesce(jsonb_object_agg(problem,best),'{}'::jsonb) from (
        select problem,max(score) best from public.wn_submissions where owner=uid and score is not null group by problem) s),
      'marks',(select coalesce(jsonb_object_agg(problem,color),'{}'::jsonb) from public.wn_marks where owner=uid),
      'notes',(select coalesce(jsonb_object_agg(problem,body),'{}'::jsonb) from public.wn_notes where owner=uid),
      'total',(select count(*) from public.wn_submissions where owner=uid));
  elsif op='mark' then
    if payload->>'color' is null then delete from public.wn_marks where owner=uid and problem=prob;
    else insert into public.wn_marks values(uid,prob,payload->>'color')
      on conflict (owner,problem) do update set color=excluded.color; end if;
    return 'true'::jsonb;
  elsif op='note' then
    if payload->>'text'='' then delete from public.wn_notes where owner=uid and problem=prob;
    else insert into public.wn_notes values(uid,prob,payload->>'text')
      on conflict (owner,problem) do update set body=excluded.body; end if;
    return 'true'::jsonb;

  elsif op='submit' then
    perform pg_advisory_xact_lock(hashtext(uid));
    if (select count(*) from public.wn_submissions where owner=uid and verdict in ('Queued','Running'))>=2
      then return 'null'::jsonb; end if;
    insert into public.wn_submissions(owner,problem,source) values(uid,prob,payload->>'source') returning id into job;
    return jsonb_build_object('id',job);
  elsif op='claim' then
    update public.wn_submissions set verdict=case when tries<3 then 'Queued' else 'Judge error' end
      where verdict='Running' and started<now()-interval '20 minutes';
    update public.wn_submissions set verdict='Running',started=now(),tries=tries+1
      where id=(select id from public.wn_submissions where verdict='Queued' order by id limit 1 for update skip locked)
      returning jsonb_build_object('id',id,'problem',problem,'source',source) into result;
    return coalesce(result,'null'::jsonb);
  elsif op='finish' then
    update public.wn_submissions set verdict=payload->>'verdict',passed=(payload->>'passed')::int,
      total=(payload->>'total')::int,first=(payload->>'first')::int,ms=(payload->>'ms')::int,
      kb=(payload->>'kb')::int,log=payload->>'log',tests=payload->'tests',
      score=(payload->>'score')::int,parts=payload->'parts'
      where id=job and verdict='Running';
    return 'true'::jsonb;
  elsif op='retry' then
    update public.wn_submissions set verdict=case when tries<3 then 'Queued' else 'Judge error' end
      where id=job and verdict='Running';
    return 'true'::jsonb;

  elsif op='catalog' then
    select coalesce(jsonb_agg(jsonb_build_object('code',q.code,'live',q.live,'rev',q.rev,'solved',(
      select count(distinct s.owner) from public.wn_submissions s where s.problem=q.code and s.verdict='AC')) order by q.code),'[]'::jsonb)
      into result from public.wn_problems q where q.live is not null or q.state='deleted';
    return result;
  elsif op='tests' then
    select live_tests into result from public.wn_problems where code=prob and live is not null;
    return coalesce(result,'null'::jsonb);
  elsif op='seed' then
    insert into public.wn_problems(code,owner,state,draft,built,build,report,tests,live,live_tests)
      values(prob,'wnbase','published',payload->'draft',1,'ok',payload->'report',payload->'tests',payload->'live',payload->'tests')
      on conflict (code) do update set draft=excluded.draft,report=excluded.report,tests=excluded.tests,
        live=excluded.live,live_tests=excluded.live_tests,updated=now()
      where public.wn_problems.owner='wnbase' and public.wn_problems.rev=1;
    return 'true'::jsonb;

  elsif op='desk' then
    select coalesce(jsonb_agg(t order by t.updated desc),'[]'::jsonb) into result from (
      select id,code,draft->>'name' as name,state,build,built=rev as ready,live is not null as published,updated,owner=uid as mine,owner='wnbase' as base
      from public.wn_problems where (owner=uid or boss) and state<>'deleted') t;
    return result;
  elsif op='create' then
    if (select count(*) from public.wn_problems where owner=uid and live is null and state<>'deleted')>=30 then return 'null'::jsonb; end if;
    insert into public.wn_problems(owner,draft) values(uid,payload->'draft') returning id into job;
    return jsonb_build_object('id',job);
  elsif op='claimBuild' then
    update public.wn_problems set build=case when build_tries<3 then 'queued' else 'failed' end
      where build='running' and build_at<now()-interval '20 minutes';
    update public.wn_problems set build='running',build_at=now(),build_rev=rev,build_tries=build_tries+1
      where id=(select id from public.wn_problems where build='queued' order by build_at limit 1 for update skip locked)
      returning jsonb_build_object('id',id,'rev',rev,'draft',draft) into result;
    return coalesce(result,'null'::jsonb);
  elsif op='finishBuild' then
    update public.wn_problems set build=case when (payload#>>'{report,ok}')::boolean then 'ok' else 'failed' end,
      report=payload->'report',
      built=case when (payload#>>'{report,ok}')::boolean then build_rev else built end,
      tests=case when (payload#>>'{report,ok}')::boolean then payload->'tests' else tests end
      where id=job and build='running' and build_rev=(payload->>'rev')::int;
    return 'true'::jsonb;
  elsif op='retryBuild' then
    update public.wn_problems set build=case when build_tries<3 then 'queued' else 'failed' end,
      report=case when build_tries<3 then report else
        '{"ok":false,"errors":["The build service failed. Try again."],"warnings":[],"tests":[],"solutions":[]}'::jsonb end
      where id=job and build='running';
    return 'true'::jsonb;

  elsif op in ('get','save','build','review','decide','delete') then
    select * into p from public.wn_problems where id=job and (owner=uid or boss) and state<>'deleted' for update;
    if not found then return 'null'::jsonb; end if;
    if op='delete' then
      if p.code is null then delete from public.wn_problems where id=job;
      else update public.wn_problems set state='deleted',rev=rev+1,draft='{}',note=null,build=null,built=null,
        report=null,tests=null,live=null,live_tests=null,updated=now() where id=job; end if;
      return 'true'::jsonb;
    elsif op='save' then
      if p.rev<>(payload->>'rev')::int then return jsonb_build_object('error','This problem changed in another tab. Reload it first.'); end if;
      update public.wn_problems set draft=payload->'draft',rev=rev+1,state='draft',note=null,updated=now() where id=job;
    elsif op='build' then
      if p.build in ('queued','running') and p.build_rev is not distinct from p.rev then return jsonb_build_object('error','A build is already running.'); end if;
      if (select count(*) from public.wn_problems where owner=p.owner and id<>job and build in ('queued','running'))>=2
        then return jsonb_build_object('error','Wait for your other builds to finish.'); end if;
      update public.wn_problems set build='queued',build_at=now(),build_tries=0,build_rev=rev where id=job;
    elsif op='review' then
      if p.built is distinct from p.rev then return jsonb_build_object('error','Build the current version first.'); end if;
      update public.wn_problems set state='pending',note=null,updated=now() where id=job;
    elsif op='decide' then
      if not boss then return 'null'::jsonb; end if;
      if p.state<>'pending' or p.built is distinct from p.rev or p.rev<>(payload->>'rev')::int
        then return jsonb_build_object('error','This version is not waiting for review.'); end if;
      if (payload->>'approve')::boolean then
        perform pg_advisory_xact_lock(77001);
        update public.wn_problems set state='published',note=null,live=payload->'live',live_tests=tests,updated=now(),
          code=coalesce(code,(select lpad((coalesce(max(q.code::int),-1)+1)::text,3,'0') from public.wn_problems q where q.code ~ '^[0-9]{1,6}$'))
          where id=job;
      else
        update public.wn_problems set state='rejected',note=payload->>'note',updated=now() where id=job;
      end if;
    end if;
    select to_jsonb(q)-'live'-'live_tests'-'owner'-'build_at'-'build_tries'
      ||jsonb_build_object('mine',q.owner=uid,'published',q.live is not null)
      into result from public.wn_problems q where q.id=job;
    if not coalesce((payload->>'full')::boolean,false) then
      result := (result-'tests')||jsonb_build_object('samples',(select coalesce(jsonb_agg(t),'[]'::jsonb)
        from jsonb_array_elements(coalesce(p.tests,'[]'::jsonb)) t where (t->>'sample')::boolean));
    end if;
    return result;
  else raise exception 'Unknown operation'; end if;
end $$;
revoke execute on function public.wn_judge(text,jsonb) from public, anon, authenticated;
grant execute on function public.wn_judge(text,jsonb) to service_role;
notify pgrst, 'reload schema';
commit;
