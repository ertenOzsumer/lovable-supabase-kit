# Quick Reference (1 page)

## Supabase
1) Run schema:
   - SQL Editor → paste `schema.sql` → Run
   - Or `psql -f schema.sql`
2) Deploy function:
   - `supabase functions deploy form-submit`
   - Copy public URL: `https://<ref>.functions.supabase.co/form-submit`

## Lovable Form
- Set form action to the function URL (POST JSON) or embed `examples/lovable-embed.html` logic.
- Map fields:
  - Name → `name`
  - Email → `email`
  - Law Firm → `law_firm`
  - Message → `message`

## Kit Automation
- Create “New subscriber via webhook or form” trigger.
- Send confirmation/welcome email (text provided by client).
- (Optional) Use a connector (Zapier/Make/n8n) to pass new row from Supabase to Kit.

## Security
- Table private (RLS on). Insert only via Edge Function using service role key.
- Unique `email` prevents duplicates; upsert handles re-submits.
