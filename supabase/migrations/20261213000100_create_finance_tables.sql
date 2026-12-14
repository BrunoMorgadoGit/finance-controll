-- Meu Mes: expenses and calendar events, scoped to the authenticated owner.
-- Safe to re-run: tables and indexes are created only when absent.

create table if not exists public.expenses (
  id text primary key check (char_length(btrim(id)) between 1 and 64),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  reason text not null default '' check (char_length(btrim(reason)) <= 120),
  amount numeric(11, 2) not null check (amount > 0 and amount <= 999999999.99),
  category text not null check (category in (
    'Alimentação', 'Transporte', 'Casa', 'Estudos', 'Saúde',
    'Lazer', 'Games', 'Contas', 'Outros'
  )),
  bank text not null check (bank in (
    'Nubank', 'Inter', 'Itaú', 'Banco do Brasil', 'C6 Bank',
    'Santander', 'Caixa', 'Outro'
  )),
  expense_date date not null,
  due_date date,
  paid boolean not null default true,
  created_at text not null default '' check (char_length(created_at) <= 40)
);

create table if not exists public.events (
  id text primary key check (char_length(btrim(id)) between 1 and 64),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 80),
  event_date date not null,
  event_time time without time zone,
  note text not null default '' check (char_length(btrim(note)) <= 180),
  created_at text not null default '' check (char_length(created_at) <= 40)
);

create index if not exists expenses_user_date_idx
  on public.expenses (user_id, expense_date desc);
create index if not exists expenses_user_due_date_idx
  on public.expenses (user_id, due_date)
  where due_date is not null;
create index if not exists events_user_date_idx
  on public.events (user_id, event_date, event_time);

alter table public.expenses enable row level security;
alter table public.expenses force row level security;
alter table public.events enable row level security;
alter table public.events force row level security;

drop policy if exists "Owners can manage their expenses" on public.expenses;
create policy "Owners can manage their expenses"
  on public.expenses
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Owners can manage their events" on public.events;
create policy "Owners can manage their events"
  on public.events
  for all
  to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

revoke all on table public.expenses, public.events from public, anon;
grant select, insert, update, delete
  on table public.expenses, public.events
  to authenticated;
