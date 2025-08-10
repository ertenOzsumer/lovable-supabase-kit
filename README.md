# Lovable Form → Supabase → Kit (Follow-up Automation)

Turnkey setup to capture Lovable form submissions into **Supabase** and trigger a follow-up email via **Kit**.  
Includes SQL schema, a secure **Supabase Edge Function** (upsert with duplicate protection), example embed code, and handover docs.

---

## ✅ Deliverables Covered
- Supabase table `law_sphere_signups` (UUID PK, unique email) with RLS enabled
- Edge Function `form-submit` (validates input, upserts by email)
- Example HTML embed for Lovable (POST JSON to the function)
- Basic security hardening & duplicate protection
- Quick reference guide (1 page)

---

## 1) Supabase Setup

### Create Table
Run `schema.sql` in the SQL editor (or via `psql`):
```sql
-- see schema.sql
```

### Deploy Edge Function
```bash
# from project root (with Supabase CLI installed)
supabase functions deploy form-submit
```
Function environment variables (server-only):
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

> We keep `verify_jwt = false` for public forms. If you want stricter control, set `verify_jwt = true` and include a signed JWT from your frontend.

Copy your function URL:
```
https://<YOUR-PROJECT-REF>.functions.supabase.co/form-submit
```

---

## 2) Lovable Form Integration

**Field mapping:**
- Name → `name`
- Email → `email`
- Law Firm → `law_firm`
- Message → `message`

Two options:
1. Configure your Lovable form to `POST` JSON directly to the function URL (recommended).
2. Use the sample embed in `examples/lovable-embed.html` as a reference for fetch logic.

> On submit, the function **upserts by email** to prevent duplicates. A second submission with the same email returns `{ ok: true, duplicate: true }`.

---

## 3) Embedding in Kit

If Kit supports custom HTML blocks, embed the form (or Lovable’s form) and post to the same function URL.  
Just ensure the form JavaScript uses the **exact function endpoint** and `Content-Type: application/json`.

If Kit needs email automation only, use Supabase → Kit via **Zapier/Make/n8n**:
- Trigger: new row in `law_sphere_signups`
- Action: Add/Tag subscriber in Kit

---

## 4) Kit Automation (Follow-up Email)

- Create an automation in Kit: **Trigger = New subscriber (via webhook/form)**  
- Action: **Send email** (use the welcome text provided by the client)  
- Test by submitting the form → verify the email arrives

---

## 5) Security & Best Practices

- Table is private (RLS enabled). We only write via Edge Function using the **service role key**.
- Keep keys server-only in the function’s environment.
- Unique email constraint prevents exact duplicates; upsert preserves idempotence.
- Optional: add rate limiting (e.g., Supabase middleware/CDN rules) and CAPTCHA if needed.

---

## 6) Testing

- Submit the sample form (`examples/lovable-embed.html`) with a test email
- Check **Supabase → Table Editor** for a new row
- If automation is wired, confirm the email in Kit

---

## 7) Handover

- `docs/quick-reference.md` — 1-page cheatsheet
- (Optional) Record a 5-minute Loom: show submission → Supabase row → edit email in Kit

---

## Scripts / Tooling

This repo contains only the SQL, Edge Function, and examples.  
To run the function locally with the Supabase emulator, see Supabase CLI docs.

---

## License
MIT
