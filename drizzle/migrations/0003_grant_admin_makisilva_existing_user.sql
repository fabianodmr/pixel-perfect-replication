-- Libera o acesso administrativo para a conta já cadastrada.
-- A operação é segura para reaplicação e não cria duplicatas.
insert into public.user_roles (user_id, role)
select
  u.id,
  'admin'::public.app_role
from auth.users as u
where lower(trim(u.email)) = 'makisilva15@gmail.com'
  and not exists (
    select 1
    from public.user_roles as ur
    where ur.user_id = u.id
      and ur.role = 'admin'::public.app_role
  );