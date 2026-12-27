-- TapNoir (www.tapnoir.com) shares the TapLoop / HolaTap Supabase project (ejhkjyofrazyxtxkohfo).
-- The existing `platform` column tells the sites apart. This migration ONLY ADDS:
--   • 'tapnoir' as an allowed platform in quote_requests, orders and stripe_events
--     ('taploop' stays the default; TapLoop and HolaTap keep working exactly as before)
--   • three optional columns in quote_requests for the TapNoir quote form
-- It does not touch digital_cards, nfc_cards, users or any other app table. Safe to run more than once.

-- 1. Allowed platforms: replace each table's platform check with one that also accepts 'tapnoir'.
do $$
declare
  t text;
  c record;
begin
  foreach t in array array['quote_requests', 'orders', 'stripe_events'] loop
    for c in
      select conname from pg_constraint
      where conrelid = format('public.%I', t)::regclass and contype = 'c'
        and pg_get_constraintdef(oid) ilike '%platform%'
    loop
      execute format('alter table public.%I drop constraint %I', t, c.conname);
    end loop;
    execute format(
      'alter table public.%I add constraint %I check (platform in (''taploop'', ''holatap'', ''tapnoir''))',
      t, t || '_platform_check'
    );
  end loop;
end $$;

-- 2. Optional details from the TapNoir quote form (nullable: other forms are not affected).
alter table public.quote_requests
  add column if not exists postal_code text,
  add column if not exists locale      text,
  add column if not exists source_page text;

comment on column public.quote_requests.postal_code is 'Optional ZIP / postal code (TapNoir form).';
comment on column public.quote_requests.locale      is 'Language of the page that sent the request: en-US or es-MX.';
comment on column public.quote_requests.source_page is 'Path of the page where the form was sent.';

-- The public insert policy on quote_requests ("Allow public quote request inserts") does not change:
-- it still requires solution_type, approximate_quantity > 0, full_name and email.

-- Useful queries
-- select * from quote_requests where platform = 'tapnoir' order by created_at desc;
-- select * from order_overview where platform = 'tapnoir';
