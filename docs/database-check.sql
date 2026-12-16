-- Read-only health check. It changes nothing and shows no names, phone numbers or emails.
-- Supabase: SQL Editor > New query > paste all > Run. One table comes back.
with
q as (select query, calls, total_exec_time, mean_exec_time from extensions.pg_stat_statements)
select * from (
  select 1 as no, 'setting' as topic, name as item, current_setting(name) as value
  from pg_settings where name in ('server_version', 'shared_buffers', 'work_mem', 'maintenance_work_mem', 'max_connections', 'effective_cache_size')
  union all
  select 2, 'connections', coalesce(nullif(application_name, ''), backend_type) || ' (' || coalesce(state, 'background') || ')', count(*)::text
  from pg_stat_activity group by 3
  union all
  select 3, 'database', 'size', pg_size_pretty(pg_database_size(current_database()))
  union all
  select 3, 'database', 'reads answered from memory (want 99% or more)', round(100.0 * blks_hit / nullif(blks_hit + blks_read, 0), 2) || '%'
  from pg_stat_database where datname = current_database()
  union all
  select 3, 'database', 'temporary files written since ' || coalesce(stats_reset::date::text, 'the start'), temp_files || ' files, ' || pg_size_pretty(temp_bytes)
  from pg_stat_database where datname = current_database()
  union all
  select 4, 'table', relname::text, n_live_tup || ' rows, ' || pg_size_pretty(pg_total_relation_size(relid)) || ', full reads ' || seq_scan || ', index reads ' || coalesce(idx_scan, 0)
  from pg_stat_user_tables where schemaname = 'public'
  union all
  select 5, 'extension', extname::text, extversion from pg_extension
  union all
  select 6, 'realtime', 'tables being watched (the website uses none)', count(*)::text from pg_publication_tables where pubname = 'supabase_realtime'
  union all
  select 7, 'total time', left(regexp_replace(query, '\s+', ' ', 'g'), 110), calls || ' calls, ' || round(mean_exec_time::numeric, 2) || ' ms each, ' || round(total_exec_time::numeric / 1000, 1) || ' s in all'
  from (select * from q order by total_exec_time desc limit 12) t
  union all
  select 8, 'security', 'signed-in users have whole-table write access to ' || table_name || ' (should not be listed, except the tables below)', string_agg(privilege_type, ', ')
  from information_schema.role_table_grants
  where grantee in ('anon', 'authenticated') and table_schema = 'public' and privilege_type in ('INSERT', 'UPDATE', 'DELETE', 'TRUNCATE')
    and table_name not in ('tutor_details', 'tuitions', 'billing_entries', 'service_charge_rules', 'tutor_requests', 'support_tickets')
  group by table_name
  union all
  select 8, 'security', 'tables without row-level security (want 0)', count(*)::text
  from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and not c.relrowsecurity
  union all
  select 9, 'data', 'active tuitions created twice (want 0)', count(*)::text
  from (select 1 from public.tuitions where status = 'active' and request_id is not null group by request_id, tutor_id having count(*) > 1) d
  union all
  select 10, 'update', '0008 applied', (to_regclass('public.tutor_messages') is not null)::text
  union all
  select 10, 'update', '0009 applied', (to_regclass('public.tutor_requests_by_parent') is not null)::text
) r order by no, item;
