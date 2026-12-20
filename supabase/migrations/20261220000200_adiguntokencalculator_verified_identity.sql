-- Additive product-local session hardening. Apply only after existing product baseline.
create or replace function adiguntokencalculator_private.has_verified_session()
returns boolean language sql stable security definer set search_path = ''
as $$
 select (select auth.uid()) is not null
  and (select auth.jwt()->>'is_anonymous') is distinct from 'true'
  and case when jsonb_typeof((select auth.jwt()->'exp'))='number' then (select auth.jwt()->>'exp')::numeric>extract(epoch from statement_timestamp()) else false end
  and exists (
   select 1 from adiguntokencalculator_private.verified_sessions verified
   join auth.sessions provider on provider.id=verified.session_id and provider.user_id=verified.user_id
   join auth.users account on account.id=verified.user_id
   where verified.user_id=(select auth.uid())
    and verified.session_id::text=(select auth.jwt()->>'session_id')
    and verified.expires_at>statement_timestamp()
    and (provider.not_after is null or provider.not_after>statement_timestamp())
    and account.email_confirmed_at is not null and account.is_anonymous is not true
  );
$$;
create or replace function adiguntokencalculator_private.revoke_own_product_session(worker_proof text)
returns boolean language plpgsql volatile security definer set search_path = ''
as $$
begin
 if auth.uid() is null or auth.jwt()->>'is_anonymous'='true'
  or adiguntokencalculator_private.worker_is_authorized(worker_proof) is not true then return false; end if;
 delete from adiguntokencalculator_private.verified_sessions
 where user_id=auth.uid() and session_id::text=auth.jwt()->>'session_id';
 return true;
end;
$$;
create or replace function public.adiguntokencalculator_revoke_own_product_session(worker_proof text)
returns boolean language sql volatile security invoker set search_path = ''
as $$select adiguntokencalculator_private.revoke_own_product_session(worker_proof);$$;
revoke execute on function adiguntokencalculator_private.revoke_own_product_session(text),public.adiguntokencalculator_revoke_own_product_session(text) from public,anon,authenticated;
grant execute on function adiguntokencalculator_private.revoke_own_product_session(text),public.adiguntokencalculator_revoke_own_product_session(text) to authenticated;
-- Existing verified helper grants remain unchanged; private tables remain RPC-only.
