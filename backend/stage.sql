alter table ma3e_private.editorial drop constraint editorial_category_check,
  add constraint editorial_category_check check (category in ('classe','orientation','dnb','certifications','stage'));

create or replace function public.ma3e_edit(doc uuid,t text,c text,s text,p timestamptz,descr text,pdf text) returns uuid language plpgsql security definer set search_path='' as $$
declare bytes bytea; result uuid;
begin
if not public.ma3e_teacher() then raise insufficient_privilege;end if;
if s='delete' then delete from ma3e_private.documents where id=doc;return doc;end if;
if length(trim(t)) not between 1 and 100 or c not in ('classe','orientation','dnb','certifications','stage') or length(descr)>2000 or p is null or length(pdf)>6990508 then raise exception 'Saisie invalide';end if;
if pdf is not null then bytes:=decode(pdf,'base64');if substring(bytes from 1 for 5)<>convert_to('%PDF-','UTF8') or octet_length(bytes)>5242880 then raise exception 'PDF invalide';end if;end if;
if doc is null then insert into ma3e_private.documents(title,category,state,publication,description,body) values(trim(t),c,s,p,descr,bytes) returning id into result;
else update ma3e_private.documents set title=trim(t),category=c,state=s,publication=p,description=descr,body=coalesce(bytes,body) where id=doc returning id into result;end if;
if result is null then raise exception 'Document absent';end if;return result;end $$;
