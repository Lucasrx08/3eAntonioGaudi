create table ma3e_private.settings (
  singleton boolean primary key default true check (singleton),
  school_year integer not null check (school_year between 2020 and 2099)
);
insert into ma3e_private.settings(school_year) values (2026);

create function public.ma3e_settings() returns integer
language sql stable security definer set search_path = '' as $$
  select school_year from ma3e_private.settings where singleton
$$;
revoke all on function public.ma3e_settings() from public, anon, authenticated;
grant execute on function public.ma3e_settings() to anon, authenticated;

create function public.ma3e_set_year(year_start integer) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not public.ma3e_teacher() then raise insufficient_privilege; end if;
  update ma3e_private.settings set school_year = year_start where singleton;
end
$$;
revoke all on function public.ma3e_set_year(integer) from public, anon, authenticated;
grant execute on function public.ma3e_set_year(integer) to authenticated;
