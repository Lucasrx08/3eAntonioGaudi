-- Initialisation d'une nouvelle base. Appliquer ensuite studio.sql, editorial.sql et settings.sql.
-- Aucun compte et aucun lien de classe ne sont provisionnés par ce fichier.
create schema ma3e_private;
revoke all on schema ma3e_private from public, anon, authenticated;

create table ma3e_private.teachers (
  user_id uuid primary key references auth.users(id)
);
create table ma3e_private.access (
  key_hash text primary key check (key_hash ~ '^[a-f0-9]{64}$')
);
create table ma3e_private.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null check (category in ('classe', 'orientation', 'dnb', 'certifications', 'stage')),
  body bytea not null,
  created_at timestamptz not null default now(),
  unique (category, title)
);

create function public.ma3e_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce(auth.jwt()->>'aal' = 'aal2', false)
    and exists (select 1 from ma3e_private.teachers where user_id = auth.uid())
$$;

create function ma3e_private.allowed(k text) returns boolean
language sql stable set search_path = '' as $$
  select public.ma3e_teacher()
    or exists (select 1 from ma3e_private.access where key_hash = encode(sha256(convert_to(k, 'UTF8')), 'hex'))
$$;

-- Les lectures sont définies dans studio.sql avec le contrôle de publication.
revoke all on function public.ma3e_teacher() from public, anon, authenticated;
grant execute on function public.ma3e_teacher() to authenticated;
