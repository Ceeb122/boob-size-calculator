-- Wedding Card Wholesale Management System schema (Supabase/PostgreSQL)
-- Multi-tenant ready via nullable business_id on all operational tables.

create extension if not exists "pgcrypto";

create type public.card_category as enum ('SIMPLE', 'FANCY');
create type public.customer_type as enum ('RUNNING', 'RESELLER');
create type public.payment_type as enum ('CASH', 'CREDIT');
create type public.ledger_entry_type as enum ('DEBIT', 'CREDIT');

create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  name text not null,
  created_at timestamptz not null default now(),
  unique (business_id, name)
);

create table if not exists public.suppliers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  name text not null,
  contact_info text,
  outstanding_payable numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  unique (business_id, name)
);

create table if not exists public.cards (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  card_number text not null,
  company_id uuid not null references public.companies(id),
  category public.card_category not null,
  base_price_per_100 numeric(12,2) not null check (base_price_per_100 >= 0),
  printing_cost_per_100 numeric(12,2) not null default 0,
  current_stock integer not null default 0 check (current_stock >= 0),
  supplier_id uuid references public.suppliers(id),
  low_stock_threshold integer not null default 50,
  created_at timestamptz not null default now(),
  unique (business_id, card_number)
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  customer_type public.customer_type not null,
  name text,
  shop_name text,
  owner_name text,
  phone text not null,
  credit_limit numeric(12,2) default 0,
  outstanding_balance numeric(12,2) not null default 0,
  created_at timestamptz not null default now(),
  check (
    (customer_type = 'RUNNING' and name is not null)
    or (customer_type = 'RESELLER' and shop_name is not null and owner_name is not null)
  )
);

create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  customer_id uuid not null references public.customers(id),
  customer_type public.customer_type not null,
  payment_type public.payment_type not null,
  total_amount numeric(12,2) not null check (total_amount >= 0),
  paid_amount numeric(12,2) not null default 0,
  due_amount numeric(12,2) not null default 0,
  sale_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  sale_id uuid not null references public.sales(id) on delete cascade,
  card_id uuid not null references public.cards(id),
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,2) not null check (unit_price >= 0),
  subtotal numeric(12,2) not null check (subtotal >= 0),
  discount_percentage numeric(5,2) not null default 0,
  discount_amount numeric(12,2) not null default 0,
  pricing_breakdown jsonb,
  created_at timestamptz not null default now()
);

create table if not exists public.purchases (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  supplier_id uuid not null references public.suppliers(id),
  card_id uuid not null references public.cards(id),
  quantity integer not null check (quantity > 0),
  invoice_number text not null,
  unit_cost numeric(12,2) not null,
  total_cost numeric(12,2) not null,
  purchase_date date not null default current_date,
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  entity_type text not null check (entity_type in ('CUSTOMER', 'SUPPLIER')),
  customer_id uuid references public.customers(id),
  supplier_id uuid references public.suppliers(id),
  amount numeric(12,2) not null check (amount > 0),
  payment_date date not null default current_date,
  payment_mode text,
  reference_number text,
  notes text,
  created_at timestamptz not null default now(),
  check ((entity_type = 'CUSTOMER' and customer_id is not null and supplier_id is null)
      or (entity_type = 'SUPPLIER' and supplier_id is not null and customer_id is null))
);

create table if not exists public.reseller_ledgers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  customer_id uuid not null references public.customers(id),
  sale_id uuid references public.sales(id),
  payment_id uuid references public.payments(id),
  entry_type public.ledger_entry_type not null,
  amount numeric(12,2) not null check (amount > 0),
  entry_date date not null default current_date,
  remarks text,
  created_at timestamptz not null default now()
);

create table if not exists public.supplier_ledgers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid references public.businesses(id) on delete set null,
  supplier_id uuid not null references public.suppliers(id),
  purchase_id uuid references public.purchases(id),
  payment_id uuid references public.payments(id),
  entry_type public.ledger_entry_type not null,
  amount numeric(12,2) not null check (amount > 0),
  entry_date date not null default current_date,
  remarks text,
  created_at timestamptz not null default now()
);

create index if not exists idx_cards_company on public.cards(company_id);
create index if not exists idx_cards_category on public.cards(category);
create index if not exists idx_sales_customer on public.sales(customer_id, sale_date desc);
create index if not exists idx_purchases_supplier on public.purchases(supplier_id, purchase_date desc);
create index if not exists idx_customers_type on public.customers(customer_type);

create or replace function public.fn_after_purchase_insert()
returns trigger
language plpgsql
as $$
begin
  update public.cards
  set current_stock = current_stock + new.quantity,
      supplier_id = new.supplier_id
  where id = new.card_id;

  update public.suppliers
  set outstanding_payable = outstanding_payable + new.total_cost
  where id = new.supplier_id;

  insert into public.supplier_ledgers (business_id, supplier_id, purchase_id, entry_type, amount, entry_date, remarks)
  values (new.business_id, new.supplier_id, new.id, 'DEBIT', new.total_cost, new.purchase_date, concat('Purchase invoice: ', new.invoice_number));

  return new;
end;
$$;

create or replace function public.fn_after_sale_item_insert()
returns trigger
language plpgsql
as $$
begin
  update public.cards
  set current_stock = current_stock - new.quantity
  where id = new.card_id;

  return new;
end;
$$;

create or replace function public.fn_after_sale_insert()
returns trigger
language plpgsql
as $$
begin
  if new.payment_type = 'CREDIT' then
    update public.customers
    set outstanding_balance = outstanding_balance + new.due_amount
    where id = new.customer_id;

    if new.customer_type = 'RESELLER' then
      insert into public.reseller_ledgers (business_id, customer_id, sale_id, entry_type, amount, entry_date, remarks)
      values (new.business_id, new.customer_id, new.id, 'DEBIT', new.due_amount, new.sale_date, 'Credit sale');
    end if;
  end if;

  return new;
end;
$$;

create or replace function public.fn_after_payment_insert()
returns trigger
language plpgsql
as $$
begin
  if new.entity_type = 'CUSTOMER' then
    update public.customers
    set outstanding_balance = greatest(outstanding_balance - new.amount, 0)
    where id = new.customer_id;

    insert into public.reseller_ledgers (business_id, customer_id, payment_id, entry_type, amount, entry_date, remarks)
    values (new.business_id, new.customer_id, new.id, 'CREDIT', new.amount, new.payment_date, 'Payment received');
  elsif new.entity_type = 'SUPPLIER' then
    update public.suppliers
    set outstanding_payable = greatest(outstanding_payable - new.amount, 0)
    where id = new.supplier_id;

    insert into public.supplier_ledgers (business_id, supplier_id, payment_id, entry_type, amount, entry_date, remarks)
    values (new.business_id, new.supplier_id, new.id, 'CREDIT', new.amount, new.payment_date, 'Payment made');
  end if;

  return new;
end;
$$;

drop trigger if exists trg_purchase_insert on public.purchases;
create trigger trg_purchase_insert
after insert on public.purchases
for each row execute function public.fn_after_purchase_insert();

drop trigger if exists trg_sale_item_insert on public.sale_items;
create trigger trg_sale_item_insert
after insert on public.sale_items
for each row execute function public.fn_after_sale_item_insert();

drop trigger if exists trg_sale_insert on public.sales;
create trigger trg_sale_insert
after insert on public.sales
for each row execute function public.fn_after_sale_insert();

drop trigger if exists trg_payment_insert on public.payments;
create trigger trg_payment_insert
after insert on public.payments
for each row execute function public.fn_after_payment_insert();
