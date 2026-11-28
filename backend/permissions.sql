-- À exécuter après les migrations d'installation de la base.
revoke all on function public.ma3e_list(text), public.ma3e_read(text, uuid) from public, anon, authenticated;
grant execute on function public.ma3e_list(text), public.ma3e_read(text, uuid) to anon, authenticated;
revoke all on function public.ma3e_editorial() from public;
grant execute on function public.ma3e_editorial() to anon, authenticated;
