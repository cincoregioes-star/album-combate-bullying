-- ============================================================
-- PAINEL DO PILOTO — v4: pedido de reinício do álbum
-- O aluno pede pelo app; o professor autoriza (ou recusa) no painel;
-- na próxima vez que o app abrir com internet, o aparelho é zerado.
-- Rode este arquivo inteiro no SQL Editor do Supabase (uma vez).
-- ============================================================
alter table public.cbp_alunos add column if not exists reinicio_pedido_em timestamptz;
alter table public.cbp_alunos add column if not exists reinicio_autorizado_em timestamptz;

-- aluno: pede o reinício (só o aparelho vinculado ao código)
create or replace function public.cbp_aluno_pedir_reinicio(p_codigo text, p_device text) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update cbp_alunos set reinicio_pedido_em = now(), reinicio_autorizado_em = null
   where codigo = upper(trim(p_codigo)) and device_id = p_device;
  get diagnostics n = row_count;
  return json_build_object('ok', n = 1);
end $$;

-- aluno: consulta se o professor já respondeu
create or replace function public.cbp_aluno_reinicio_status(p_codigo text, p_device text) returns json
language plpgsql security definer set search_path = public as $$
declare a cbp_alunos;
begin
  select * into a from cbp_alunos where codigo = upper(trim(p_codigo)) and device_id = p_device;
  if a.id is null then return json_build_object('ok', false); end if;
  return json_build_object('ok', true, 'pedido', a.reinicio_pedido_em is not null, 'autorizado', a.reinicio_autorizado_em is not null);
end $$;

-- aluno: avisa que o aparelho já foi zerado
create or replace function public.cbp_aluno_reinicio_feito(p_codigo text, p_device text) returns json
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update cbp_alunos set reinicio_pedido_em = null, reinicio_autorizado_em = null,
         figurinhas = 0, simulados = 0, pacotes = 0, ultimo_uso = now()
   where codigo = upper(trim(p_codigo)) and device_id = p_device and reinicio_autorizado_em is not null;
  get diagnostics n = row_count;
  return json_build_object('ok', n = 1);
end $$;

-- painel: lista os pedidos da escola (ou de todas, para a Secretaria)
create or replace function public.cbp_pedidos_reinicio(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u cbp_usuarios := cbp_sessao(p_token);
begin
  return coalesce((
    select json_agg(json_build_object('id', a.id, 'numero', a.numero, 'codigo', a.codigo, 'figurinhas', a.figurinhas,
             'turma', t.nome, 'escola', e.nome, 'pedido_em', a.reinicio_pedido_em,
             'autorizado', a.reinicio_autorizado_em is not null) order by a.reinicio_pedido_em)
      from cbp_alunos a join cbp_turmas t on t.id = a.turma_id join cbp_escolas e on e.id = t.escola_id
     where a.reinicio_pedido_em is not null and (u.perfil = 'secretaria' or t.escola_id = u.escola_id)), '[]'::json);
end $$;

-- painel: autoriza (true) ou recusa (false)
create or replace function public.cbp_responder_reinicio(p_token uuid, p_aluno uuid, p_autorizar boolean) returns json
language plpgsql security definer set search_path = public as $$
declare u cbp_usuarios := cbp_sessao(p_token); a cbp_alunos;
begin
  select * into a from cbp_alunos where id = p_aluno;
  if a.id is null or not cbp_pode_turma(u, a.turma_id) then return json_build_object('ok', false, 'erro', 'Sem permissão.'); end if;
  if a.reinicio_pedido_em is null then return json_build_object('ok', false, 'erro', 'Esse pedido não existe mais.'); end if;
  if p_autorizar then update cbp_alunos set reinicio_autorizado_em = now() where id = a.id;
  else update cbp_alunos set reinicio_pedido_em = null, reinicio_autorizado_em = null where id = a.id; end if;
  return json_build_object('ok', true);
end $$;

revoke all on function public.cbp_aluno_pedir_reinicio(text, text) from public, anon, authenticated;
revoke all on function public.cbp_aluno_reinicio_status(text, text) from public, anon, authenticated;
revoke all on function public.cbp_aluno_reinicio_feito(text, text) from public, anon, authenticated;
revoke all on function public.cbp_pedidos_reinicio(uuid) from public, anon, authenticated;
revoke all on function public.cbp_responder_reinicio(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.cbp_aluno_pedir_reinicio(text, text) to anon, authenticated;
grant execute on function public.cbp_aluno_reinicio_status(text, text) to anon, authenticated;
grant execute on function public.cbp_aluno_reinicio_feito(text, text) to anon, authenticated;
grant execute on function public.cbp_pedidos_reinicio(uuid) to anon, authenticated;
grant execute on function public.cbp_responder_reinicio(uuid, uuid, boolean) to anon, authenticated;
