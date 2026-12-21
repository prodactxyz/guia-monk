# Export de la app para el Wrapped 2026

Un CSV, **una fila por cliente** de la campaña «Entrevista a referral», con datos
reales de la app. Si un dato no existe para alguien, deja la celda **vacía**
(no pongas 0 ni una estimación): el script de build no genera el Wrapped de esa
persona y la lista para revisarla.

Periodo del «año»: del 1 de enero de 2026 (o la fecha de alta, si es posterior)
hasta el día del export. «Últimos 30 días»: los 30 días anteriores al export.
Un «día de uso» es un día con al menos un monkeo (sesión de bloqueo) iniciado.

| Columna | Qué es | Ejemplo |
|---|---|---|
| `email` | Email de la cuenta (el mismo que en Klaviyo/Shopify) | ana@ejemplo.com |
| `nombre` | Nombre de pila | Ana |
| `fecha_alta` | Primer monkeo, AAAA-MM-DD | 2026-02-14 |
| `dias_uso_ano` | Días de uso en el periodo | 212 |
| `horas_ano` | Horas totales con el móvil monkeado en el periodo | 1450 |
| `horas_recuperadas` | Horas monkeadas fuera de la franja de dormir (00:00–07:00). Si no se puede separar, déjala vacía y lo hablamos | 980 |
| `semana_L` … `semana_D` (7 columnas) | % de semanas del periodo en las que hubo uso ese día de la semana (0–100) | 82 |
| `horario_hora` | Hora de inicio del horario programado activo, HH:MM. Vacío si no tiene horario | 22:30 |
| `horario_dias` | Días que cubre ese horario, letras LMXJVSD | LMXJD |
| `pct_manual` | % de sesiones del periodo iniciadas a mano (acercando el móvil), no por horario | 55 |
| `racha_semanas` | Racha más larga de semanas seguidas con 3 o más días de uso | 7 |
| `dias_30` | Días de uso en los últimos 30 días | 19 |
| `rutina_30` | % de días de uso de los últimos 30 cuya primera sesión empezó a ±1 h de su hora habitual | 62 |
| `pct_horario_30` | % de sesiones de los últimos 30 días iniciadas por el horario | 45 |
| `semanas3_30` | % de semanas de los últimos 30 días con 3 o más días de uso | 75 |

El código de Regala (`codigo`) no hace falta: lo sacamos de Klaviyo (`regala_codigo`).

## Además, para las cifras de comparación

El Wrapped dice cosas como «vas por delante de X de cada 10 personas con Monk».
Para que sean reales, el mismo export con **todos los usuarios activos de 2026**
(no solo los de la campaña), o como mínimo estas columnas de cada uno:
`dias_30`, `pct_horario_30`, `semanas3_30`, `horario_hora`. No hace falta nombre
ni email: puede ir anonimizado.

## Cómo enviarlo

El CSV lleva datos personales: no lo subas al repo ni lo mandes por chat.
Pásalo por un canal privado (Drive compartido solo con Xavier, por ejemplo).
