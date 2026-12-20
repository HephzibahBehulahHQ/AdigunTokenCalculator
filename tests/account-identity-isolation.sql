-- Disposable PostgreSQL only. No production service or real user records.
create role anon;
create role authenticated;
create schema auth;grant usage on schema auth to authenticated;create schema extensions;create extension pgcrypto schema extensions;
create table auth.users(id uuid primary key,email text,email_confirmed_at timestamptz,is_anonymous boolean default false);
create table auth.sessions(id uuid primary key,user_id uuid references auth.users(id),not_after timestamptz);
create function auth.uid() returns uuid language sql stable as $$select (nullif(current_setting('request.jwt.claims',true),'')::jsonb->>'sub')::uuid$$;
create function auth.jwt() returns jsonb language sql stable as $$select coalesce(nullif(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb)$$;
\i /work/supabase/migrations/20261123000237_adiguntokencalculator_product_accounts.sql
\i /work/supabase/migrations/20261220000200_adiguntokencalculator_verified_identity.sql
insert into auth.users values ('11111111-1111-4111-8111-111111111111','a@example.test',now(),false),('22222222-2222-4222-8222-222222222222','b@example.test',now(),false);
insert into auth.sessions values ('33333333-3333-4333-8333-333333333333','11111111-1111-4111-8111-111111111111',null),('44444444-4444-4444-8444-444444444444','22222222-2222-4222-8222-222222222222',now()+interval '1 hour');
insert into adiguntokencalculator_private.product_accounts(user_id,login_email,password_hash) select id,email,'test-no-password' from auth.users;
insert into adiguntokencalculator_private.verified_sessions(session_id,user_id,expires_at) select id,user_id,now()+interval '1 hour' from auth.sessions;
insert into adiguntokencalculator_private.account_worker_key(proof_hash) values(sha256(convert_to(repeat('p',72),'UTF8')));
set role anon;
do $$begin begin perform public.adiguntokencalculator_has_verified_product_session();raise exception 'Anon identity unexpectedly allowed';exception when insufficient_privilege then null;end;begin perform public.adiguntokencalculator_revoke_own_product_session(repeat('p',72));raise exception 'Anon revocation allowed';exception when insufficient_privilege then null;end;end$$;
reset role;set role authenticated;
do $$begin
 perform set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"33333333-3333-4333-8333-333333333333","is_anonymous":false,"exp":4102444800}',false);
 assert public.adiguntokencalculator_has_verified_product_session(),'A verified';
 perform set_config('request.jwt.claims',jsonb_set(auth.jwt(),'{exp}','1')::text,false);assert not public.adiguntokencalculator_has_verified_product_session(),'Expired JWT denied';
 perform set_config('request.jwt.claims',jsonb_set(auth.jwt(),'{exp}','"invalid"')::text,false);assert not public.adiguntokencalculator_has_verified_product_session(),'Malformed JWT expiry denied';
 perform set_config('request.jwt.claims',jsonb_set(auth.jwt(),'{exp}','4102444800')::text,false);
 begin perform 1 from adiguntokencalculator_private.verified_sessions;raise exception 'Direct table access allowed';exception when insufficient_privilege then null;end;
 assert public.adiguntokencalculator_revoke_own_product_session('wrong') is false,'Wrong worker proof';
 assert public.adiguntokencalculator_has_verified_product_session(),'Wrong proof did not delete';
 perform set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","session_id":"33333333-3333-4333-8333-333333333333","is_anonymous":false,"exp":4102444800}',false);
 assert not public.adiguntokencalculator_has_verified_product_session(),'B cannot use A session id';
 assert public.adiguntokencalculator_revoke_own_product_session(repeat('p',72)),'Idempotent own-only revoke';
 perform set_config('request.jwt.claims','{"sub":"11111111-1111-4111-8111-111111111111","session_id":"33333333-3333-4333-8333-333333333333","is_anonymous":false,"exp":4102444800}',false);
 assert public.adiguntokencalculator_has_verified_product_session(),'B did not revoke A';
end$$;
reset role;update auth.sessions set not_after=now()-interval '1 second' where user_id='11111111-1111-4111-8111-111111111111';
set role authenticated;do $$begin assert not public.adiguntokencalculator_has_verified_product_session(),'Provider not_after enforced';end$$;reset role;
update auth.sessions set not_after=null;update auth.users set email_confirmed_at=null where email='a@example.test';
set role authenticated;do $$begin assert not public.adiguntokencalculator_has_verified_product_session(),'Unconfirmed user denied';end$$;reset role;
update auth.users set email_confirmed_at=now(),is_anonymous=true where email='a@example.test';
set role authenticated;do $$begin assert not public.adiguntokencalculator_has_verified_product_session(),'Anonymous user denied';end$$;reset role;
update auth.users set is_anonymous=false;
set role authenticated;do $$begin assert public.adiguntokencalculator_has_verified_product_session(),'A restored';assert public.adiguntokencalculator_revoke_own_product_session(repeat('p',72)),'A revoked own';assert not public.adiguntokencalculator_has_verified_product_session(),'Replay denied';perform set_config('request.jwt.claims','{"sub":"22222222-2222-4222-8222-222222222222","session_id":"44444444-4444-4444-8444-444444444444","is_anonymous":false,"exp":4102444800}',false);assert public.adiguntokencalculator_has_verified_product_session(),'B preserved';end$$;reset role;
select 'PASS: actual ACL, provider expiry/confirmation, A/B identity and own-only revocation' as result;
