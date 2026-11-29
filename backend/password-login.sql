-- Autorise la connexion directe au portail pour les comptes enseignants inscrits.
create or replace function public.ma3e_teacher() returns boolean
language sql stable security definer set search_path = '' as $$
  select public.ma3e_member()
    and (
      coalesce(auth.jwt()->>'aal' = 'aal2', false)
      or coalesce(auth.jwt()->'amr' @> '[{"method":"password"}]'::jsonb, false)
    );
$$;
