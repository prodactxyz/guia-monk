-- Datos del Wrapped 2026 para las personas en Autoenfoque (etapa «Hábito consolidado»).
-- Supabase MONK APP · editor SQL · solo lectura. Exporta el resultado como CSV y pásalo a
-- tools/wrapped_build.py. El CSV tiene emails: no lo subas al repo ni lo mandes por email.
--
-- Reglas (las mismas del dashboard):
--   · No cuentan las sesiones que arranca el modo descanso (started_by = 'break').
--   · Año = 2026, hora de Madrid.
--   · La etapa se calcula igual que en el panel: racha de 4+ semanas con 3+ días y rutina de 50 % o más.
--   · Un dato que no se puede calcular sale vacío y esa pantalla no aparece en su Wrapped.
with h as (select (now() at time zone 'Europe/Madrid')::date hoy),
-- 1 · Etapa del hábito (copia de la consulta del panel)
d as (select distinct user_id, (start_time at time zone 'Europe/Madrid')::date dia from sessions, h
  where coalesce(started_by,'') <> 'break' and (start_time at time zone 'Europe/Madrid')::date <= h.hoy),
s56 as (select user_id, extract(hour from start_time at time zone 'Europe/Madrid')::int / 2 franja, started_by from sessions, h
  where coalesce(started_by,'') <> 'break' and (start_time at time zone 'Europe/Madrid')::date > h.hoy - 56
  and (start_time at time zone 'Europe/Madrid')::date <= h.hoy),
fr as (select user_id, max(c)::float / sum(c) rf from (select user_id, franja, count(*) c from s56 group by 1, 2) z group by 1),
sc as (select user_id, avg((started_by = 'schedule')::int)::float sch from s56 group by 1),
u as (select user_id, min(dia) primero, max(dia) ultimo from d group by 1),
w as (select d.user_id, (h.hoy - d.dia) / 7 sem, count(*) dias from d, h where d.dia > h.hoy - 56 group by 1, 2),
m as (select u.user_id, u.primero, u.ultimo, h.hoy,
  (select coalesce(min(g), 8) from generate_series(0, 7) g
    where not exists (select 1 from w where w.user_id = u.user_id and w.sem = g and w.dias >= 3)) racha,
  round(100 * greatest(coalesce(fr.rf, 0), coalesce(sc.sch, 0))) rutina
  from u cross join h left join fr using (user_id) left join sc using (user_id)),
a as (select pu.id user_id, lower(pu.email) email, (pu.created_at at time zone 'Europe/Madrid')::date alta
  from public.users pu join m on m.user_id = pu.id
  where (m.ultimo > m.hoy - 30 and m.hoy - m.primero >= 14 and m.racha >= 4 and m.rutina >= 50)
     -- Cuentas de prueba (Xavier y Mauro), para revisar su Wrapped con el año completo
     or lower(pu.email) in ('xavier@prodact.xyz', 'mauroflecha@gmail.com')),
-- 2 · Sus sesiones de 2026
s as (select s.user_id, (s.start_time at time zone 'Europe/Madrid') ini, (s.end_time at time zone 'Europe/Madrid') fin, s.started_by
  from sessions s join a using (user_id)
  where coalesce(s.started_by,'') <> 'break'
    and s.start_time >= timestamptz '2026-01-01 00:00 Europe/Madrid' and s.start_time < timestamptz '2027-01-01 00:00 Europe/Madrid'),
dd as (select distinct user_id, ini::date dia from s),
tot as (select user_id,
  round(sum(extract(epoch from (fin - ini))) filter (where fin > ini) / 3600.0) horas_ano,
  round(100.0 * count(*) filter (where coalesce(started_by,'') <> 'schedule') / count(*)) pct_manual
  from s group by 1),
dias as (select dd.user_id, count(*) dias_uso_ano, count(*) filter (where dd.dia > h.hoy - 30) dias_30 from dd, h group by 1),
-- 3 · Su semana: % de semanas (desde su alta o desde el 1 de enero) en las que usó Monk ese día
nw as (select a.user_id, greatest(1, ceil((least(h.hoy, date '2026-12-31') - greatest(a.alta, date '2026-01-01') + 1) / 7.0))::int nsem from a, h),
sw as (select user_id, extract(isodow from dia)::int dw, count(*) semanas from dd group by 1, 2),
sem as (select nw.user_id,
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 1), 0) / nw.nsem)) "semana_L",
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 2), 0) / nw.nsem)) "semana_M",
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 3), 0) / nw.nsem)) "semana_X",
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 4), 0) / nw.nsem)) "semana_J",
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 5), 0) / nw.nsem)) "semana_V",
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 6), 0) / nw.nsem)) "semana_S",
  least(100, round(100.0 * coalesce(max(sw.semanas) filter (where sw.dw = 7), 0) / nw.nsem)) "semana_D"
  from nw left join sw using (user_id) group by nw.user_id, nw.nsem),
-- 4 · Racha más larga de 2026: semanas seguidas con 3+ días de uso
wd as (select user_id, date_trunc('week', dia)::date sw from dd group by 1, 2 having count(*) >= 3),
isl as (select user_id, sw - (row_number() over (partition by user_id order by sw))::int * 7 g from wd),
racha as (select user_id, max(c) racha_semanas from (select user_id, g, count(*) c from isl group by 1, 2) z group by 1),
-- 5 · Su hora: la hora a la que más arranca su horario en las últimas 8 semanas, y los días en que lo hace
hs as (select s.user_id, to_char(s.ini, 'HH24:MI') hm, extract(isodow from s.ini)::int dw from s, h
  where s.started_by = 'schedule' and s.ini::date > h.hoy - 56),
hora as (select distinct on (user_id) user_id, hm from hs group by user_id, hm order by user_id, count(*) desc, hm),
hdias as (select x.user_id, string_agg(substr('LMXJVSD', x.dw, 1), '' order by x.dw) horario_dias
  from (select distinct hs.user_id, hs.dw from hs join hora on hora.user_id = hs.user_id and hora.hm = hs.hm) x group by 1)
select a.email, '' nombre, a.alta fecha_alta,
  dias.dias_uso_ano, tot.horas_ano, null::int horas_recuperadas,
  sem."semana_L", sem."semana_M", sem."semana_X", sem."semana_J", sem."semana_V", sem."semana_S", sem."semana_D",
  hora.hm horario_hora, hdias.horario_dias, tot.pct_manual,
  coalesce(racha.racha_semanas, 0) racha_semanas, dias.dias_30,
  null::int rutina_30, null::int pct_horario_30, null::int semanas3_30, '' codigo,
  case when lower(a.email) in ('xavier@prodact.xyz', 'mauroflecha@gmail.com') then 'Prueba' else 'Autoenfoque' end arquetipo
from a
left join tot using (user_id) left join dias using (user_id) left join sem using (user_id)
left join racha using (user_id) left join hora using (user_id) left join hdias using (user_id)
order by a.email;
