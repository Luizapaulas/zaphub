-- ZapHub: estrutura, regras de acesso e conteúdo inicial do time de CX.

create table if not exists public.zaphub_itens (
  colecao text not null,
  id text not null,
  dados jsonb not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now(),
  primary key (colecao, id)
);

create table if not exists public.zaphub_editores (
  email text primary key
);

create table if not exists public.zaphub_prefs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  dados jsonb not null default '{}'::jsonb
);

create table if not exists public.zaphub_perguntas (
  id uuid primary key default gen_random_uuid(),
  pergunta text not null,
  criado_em timestamptz not null default now()
);

create table if not exists public.zaphub_feedback_tags (
  id uuid primary key default gen_random_uuid(),
  acertou boolean not null,
  tags text[] not null default '{}',
  criado_em timestamptz not null default now()
);

-- Quem é do time: e-mail @zapsign.com.br ou alguém da lista de editores.
create or replace function public.zaphub_is_editor()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.zaphub_editores where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

create or replace function public.zaphub_is_member()
returns boolean language sql stable security definer set search_path = public as $$
  select lower(coalesce(auth.jwt() ->> 'email', '')) like '%@zapsign.com.br' or public.zaphub_is_editor();
$$;

alter table public.zaphub_itens enable row level security;
alter table public.zaphub_editores enable row level security;
alter table public.zaphub_prefs enable row level security;
alter table public.zaphub_perguntas enable row level security;
alter table public.zaphub_feedback_tags enable row level security;

create policy "time lê o conteúdo" on public.zaphub_itens for select to authenticated using (public.zaphub_is_member());
create policy "editores criam" on public.zaphub_itens for insert to authenticated with check (public.zaphub_is_editor());
create policy "editores alteram" on public.zaphub_itens for update to authenticated using (public.zaphub_is_editor()) with check (public.zaphub_is_editor());
create policy "editores excluem" on public.zaphub_itens for delete to authenticated using (public.zaphub_is_editor());

create policy "editores veem editores" on public.zaphub_editores for select to authenticated using (public.zaphub_is_editor());

create policy "cada pessoa lê as suas preferências" on public.zaphub_prefs for select to authenticated using (auth.uid() = user_id);
create policy "cada pessoa cria as suas preferências" on public.zaphub_prefs for insert to authenticated with check (auth.uid() = user_id and public.zaphub_is_member());
create policy "cada pessoa altera as suas preferências" on public.zaphub_prefs for update to authenticated using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "time registra perguntas" on public.zaphub_perguntas for insert to authenticated with check (public.zaphub_is_member());
create policy "editores leem perguntas" on public.zaphub_perguntas for select to authenticated using (public.zaphub_is_editor());
create policy "time avalia sugestões" on public.zaphub_feedback_tags for insert to authenticated with check (public.zaphub_is_member());
create policy "editores leem avaliações" on public.zaphub_feedback_tags for select to authenticated using (public.zaphub_is_editor());

alter publication supabase_realtime add table public.zaphub_itens;
