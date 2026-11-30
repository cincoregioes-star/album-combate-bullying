-- ============================================================
-- PAINEL DO PILOTO — v5: histórico dos reinícios
-- Antes de zerar, o aparelho manda uma cópia do progresso, que fica guardada no painel.
-- ============================================================
alter table public.cbp_alunos add column if not exists reinicio_autorizado_por uuid references public.cbp_usuarios(id) on delete set null;

create table if not exists public.cbp_reinicios (
  id uuid primary key default gen_random_uuid(),
  aluno_id uuid not null references public.cbp_alunos(id) on delete cascade,
  figurinhas int not null default 0,
  simulados int not null default 0,
  pacotes int not null default 0,
  ultimo_uso timestamptz,
  pedido_em timestamptz,
  autorizado_em timestamptz,
  autorizado_por uuid references public.cbp_usuarios(id) on delete set null,
  feito_em timestamptz not null default now(),
  copia jsonb
);
alter table public.cbp_reinicios enable row level security;
revoke all on public.cbp_reinicios from anon, authenticated;

create or replace function public.cbp_responder_reinicio(p_token uuid, p_aluno uuid, p_autorizar boolean) returns json
language plpgsql security definer set search_path = public as $$
declare u cbp_usuarios := cbp_sessao(p_token); a cbp_alunos;
begin
  select * into a from cbp_alunos where id = p_aluno;
  if a.id is null or not cbp_pode_turma(u, a.turma_id) then return json_build_object('ok', false, 'erro', 'Sem permissão.'); end if;
  if a.reinicio_pedido_em is null then return json_build_object('ok', false, 'erro', 'Esse pedido não existe mais.'); end if;
  if p_autorizar then update cbp_alunos set reinicio_autorizado_em = now(), reinicio_autorizado_por = u.id where id = a.id;
  else update cbp_alunos set reinicio_pedido_em = null, reinicio_autorizado_em = null, reinicio_autorizado_por = null where id = a.id; end if;
  return json_build_object('ok', true);
end $$;

-- o aparelho confirma o reinício e manda a cópia do progresso (guardada antes de zerar)
drop function if exists public.cbp_aluno_reinicio_feito(text, text);
create or replace function public.cbp_aluno_reinicio_feito(p_codigo text, p_device text, p_copia jsonb default null) returns json
language plpgsql security definer set search_path = public as $$
declare a cbp_alunos;
begin
  select * into a from cbp_alunos where codigo = upper(trim(p_codigo)) and device_id = p_device and reinicio_autorizado_em is not null;
  if a.id is null then return json_build_object('ok', false); end if;
  insert into cbp_reinicios(aluno_id, figurinhas, simulados, pacotes, ultimo_uso, pedido_em, autorizado_em, autorizado_por, copia)
  values (a.id, a.figurinhas, a.simulados, a.pacotes, a.ultimo_uso, a.reinicio_pedido_em, a.reinicio_autorizado_em, a.reinicio_autorizado_por,
          case when p_copia is not null and octet_length(p_copia::text) <= 800000 then p_copia else null end);
  update cbp_alunos set reinicio_pedido_em = null, reinicio_autorizado_em = null, reinicio_autorizado_por = null,
         figurinhas = 0, simulados = 0, pacotes = 0, ultimo_uso = now()
   where id = a.id;
  return json_build_object('ok', true);
end $$;

-- painel: histórico dos reinícios (sem a cópia completa, para ficar leve)
create or replace function public.cbp_historico_reinicios(p_token uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u cbp_usuarios := cbp_sessao(p_token);
begin
  return coalesce((
    select json_agg(json_build_object('id', r.id, 'aluno', a.id, 'numero', a.numero, 'codigo', a.codigo, 'turma', t.nome, 'escola', e.nome,
             'figurinhas', r.figurinhas, 'simulados', r.simulados, 'pacotes', r.pacotes, 'ultimo_uso', r.ultimo_uso,
             'pedido_em', r.pedido_em, 'feito_em', r.feito_em, 'autorizado_por', us.nome, 'tem_copia', r.copia is not null) order by r.feito_em desc)
      from cbp_reinicios r join cbp_alunos a on a.id = r.aluno_id join cbp_turmas t on t.id = a.turma_id join cbp_escolas e on e.id = t.escola_id
      left join cbp_usuarios us on us.id = r.autorizado_por
     where u.perfil = 'secretaria' or t.escola_id = u.escola_id), '[]'::json);
end $$;

-- painel: baixar a cópia completa de um reinício
create or replace function public.cbp_copia_reinicio(p_token uuid, p_id uuid) returns json
language plpgsql security definer set search_path = public as $$
declare u cbp_usuarios := cbp_sessao(p_token); r cbp_reinicios; a cbp_alunos;
begin
  select * into r from cbp_reinicios where id = p_id;
  select * into a from cbp_alunos where id = r.aluno_id;
  if r.id is null or not cbp_pode_turma(u, a.turma_id) then return json_build_object('ok', false, 'erro', 'Sem permissão.'); end if;
  return json_build_object('ok', true, 'copia', r.copia);
end $$;

revoke all on function public.cbp_aluno_reinicio_feito(text, text, jsonb) from public, anon, authenticated;
revoke all on function public.cbp_historico_reinicios(uuid) from public, anon, authenticated;
revoke all on function public.cbp_copia_reinicio(uuid, uuid) from public, anon, authenticated;
revoke all on function public.cbp_responder_reinicio(uuid, uuid, boolean) from public, anon, authenticated;
grant execute on function public.cbp_aluno_reinicio_feito(text, text, jsonb) to anon, authenticated;
grant execute on function public.cbp_historico_reinicios(uuid) to anon, authenticated;
grant execute on function public.cbp_copia_reinicio(uuid, uuid) to anon, authenticated;
grant execute on function public.cbp_responder_reinicio(uuid, uuid, boolean) to anon, authenticated;
notify pgrst, 'reload schema';
