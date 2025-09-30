create table if not exists public.scrapes (
  id bigserial primary key,
  url text not null,
  title text,
  html text,
  created_at timestamp with time zone default now()
);

alter table public.scrapes enable row level security;

create policy "Allow read scrapes" on public.scrapes for select using (true);

