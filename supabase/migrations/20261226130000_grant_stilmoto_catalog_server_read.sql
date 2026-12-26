begin;

-- The server-only catalog reader uses the Supabase secret key.
-- Grant its role read access while keeping browser roles restricted to admins.
grant select on table public.stilmoto_products to service_role;

notify pgrst, 'reload schema';

commit;
