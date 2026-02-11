# Wedding Card Wholesale Management System Architecture

## Folder Structure

```text
app/
  (dashboard)/
    dashboard/page.tsx
    cards/page.tsx
    customers/page.tsx
    suppliers/page.tsx
    sales/page.tsx
    purchases/page.tsx
    layout.tsx
  auth/login/page.tsx
  globals.css
  layout.tsx
  page.tsx
components/
  layout/sidebar.tsx
  dashboard/kpi-cards.tsx
lib/
  actions/purchases.ts
  actions/sales.ts
  pricing/engine.ts
  queries/dashboard.ts
  supabase/client.ts
  supabase/server.ts
  types/domain.ts
supabase/
  schema.sql
```

## Clean Modular Architecture

- **Presentation layer**: Next.js App Router pages and reusable components.
- **Application layer**: server actions in `lib/actions` handle workflows.
- **Domain layer**: pricing engine in `lib/pricing/engine.ts` + shared domain types.
- **Data layer**: Supabase/Postgres in `supabase/schema.sql` and query modules.

## Core Module Coverage

1. **Inventory Module**
   - `cards` table for card designs
   - purchase trigger updates stock automatically
   - sale item trigger reduces stock automatically
   - low stock query in dashboard

2. **Pricing Engine**
   - Running: base + printing + margin
   - Reseller rule: 10% discount on base when base > 1500 and quantity >= 100
   - Optional manual total override supported

3. **Customer Module**
   - single `customers` table with `customer_type`
   - running customer and reseller constraints
   - outstanding balance auto-managed by sale/payment triggers

4. **Supplier Module**
   - `suppliers` + `supplier_ledgers`
   - purchase increments payable
   - supplier payment decrements payable

5. **Sales Module**
   - `sales` and `sale_items`
   - pricing breakdown persisted in `sale_items.pricing_breakdown`
   - credit sale pushes outstanding and ledger entry

6. **Purchase Module**
   - `purchases` stores invoice and cost
   - stock + supplier payable updated through DB triggers

7. **Dashboard**
   - total inventory value
   - total reseller outstanding
   - total supplier payable
   - low stock list
   - today's sales

## Multi-tenant SaaS Readiness

- Every operational table includes optional `business_id`.
- Current internal use can run with one business.
- Future SaaS upgrade path:
  1. enforce RLS per `business_id`
  2. attach users to businesses via membership table
  3. add billing plan tables and quota checks

## Supabase Setup Instructions

1. Create a new Supabase project.
2. In SQL editor, run `supabase/schema.sql`.
3. Configure Auth:
   - enable email OTP / magic link
   - set site URL to Vercel URL
4. Add environment variables in `.env.local` and Vercel:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
5. Recommended next steps:
   - add RLS policies for all tables
   - add service-role only routines for admin batch operations

## Deployment (Vercel)

1. Import repository in Vercel.
2. Set env vars listed above.
3. Build command: `npm run build`
4. Output: Next.js default
