-- Concede acesso administrativo à conta já existente.
-- Idempotente: não cria registros duplicados.
insert into public.user_roles (user_id, role)
select u.id, 'admin'::public.app_role
from auth.users as u
where lower(trim(u.email)) = 'makisilva15@gmail.com'
on conflict (user_id, role) do nothing;