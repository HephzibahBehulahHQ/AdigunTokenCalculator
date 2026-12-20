-- Read-only preflight. Returns structure/privileges only; no user, token or secret values.
select to_regnamespace('adiguntokencalculator_private') is not null as product_schema,
 to_regprocedure('public.adiguntokencalculator_has_verified_product_session()') is not null as verified_helper,
 to_regprocedure('adiguntokencalculator_private.worker_is_authorized(text)') is not null as worker_guard;
select column_name,data_type from information_schema.columns
 where table_schema='auth' and ((table_name='sessions' and column_name in ('id','user_id','not_after')) or (table_name='users' and column_name in ('id','email_confirmed_at','is_anonymous')))
 order by table_name,column_name;
select has_function_privilege('authenticated','public.adiguntokencalculator_has_verified_product_session()','EXECUTE') as auth_helper_allowed,
 has_function_privilege('anon','public.adiguntokencalculator_has_verified_product_session()','EXECUTE') as anon_helper_allowed;
