# Plan de eventos · Guía Monk

Todos los eventos se envían como `guia_<nombre>` y llevan las propiedades comunes del README.

## Embudo principal

| Orden | Evento | Se dispara cuando | Propiedades propias |
|---|---|---|---|
| 1 | `guia_vista` | Se abre la guía | `reanuda`, `ultimo_paso`, `referrer` |
| 2 | `guia_empezada` | Pulsa empezar o retomar | `reanuda`, `destino` |
| 3 | `guia_cuenta_calculada` | Calcula su cuenta de horas | `horas_movil`, `edad`, `anos_movil`, `dias_al_ano` |
| 4 | `guia_email_enviado` | Deja el email (se identifica al usuario) | `marketing` |
| 5 | `guia_plan_firmado` | Firma su plan | campos del plan |
| 6 | `guia_primer_monkeo` | **Momento de valor:** hace su primer monkeo | campos del plan |

## Navegación

| Evento | Se dispara cuando | Propiedades propias |
|---|---|---|
| `guia_paso_visto` | Llega a un paso | `desde`, `via`, `primera_vez`, `segundos_paso_anterior` |
| `guia_apartado_pulsado` | Salta a un apartado | `destino`, `origen` |
| `guia_paso_saltado` | Se salta un paso | |
| `guia_continuar_bloqueado` | Pulsa continuar sin completar | `motivo` |
| `guia_bloqueo_email` | Intenta pasar el muro del email | `destino` |
| `guia_oculta` / `guia_vuelve` | Cambia de pestaña o vuelve | `segundos_en_paso` |
| `guia_reiniciada` | Empieza de cero | |
| `guia_enlace_externo` | Abre un enlace externo | `href` |
| `guia_cookies_aceptadas` | Acepta el aviso de cookies | |

## Respuestas dentro de la guía

| Evento | Propiedades propias |
|---|---|
| `guia_uso_elegido` | `opcion`, `horas_movil` |
| `guia_edad_fijada` | `edad` |
| `guia_recuperar_fijado` | `horas_recupera`, `anos_recupera` |
| `guia_prioridad_marcada` | `prioridad`, `activa`, `n_prioridades` |
| `guia_senal_marcada` / `guia_peor_senal` | `senal`, `id_senal`, `activa`, `n_senales` |
| `guia_sitio_elegido` | `sitio`, `escalon`, `escalon_recomendado`, `desde_recomendacion` |
| `guia_recompensa_elegida` | `recompensa` |
| `guia_ancla_elegida` | `ancla` |
| `guia_horario_fijado` | `hora_monkeo`, `hora_recupera` |
| `guia_campo_rellenado` | `campo`, `valor` o `rellenado` |
| `guia_casilla_marcada` | `casilla`, `activa` |
| `guia_checklist_marcado` | `item`, `activo` |
| `guia_bucle_ejemplo` / `guia_bucle_paso` | `ejemplo`, `paso_bucle`, `nombre` |
| `guia_demo_monk` | `estado` |
| `guia_perfil_abierto` / `guia_perfil_ejemplo` | |
| `guia_firma_bloqueada` / `guia_firma_deshecha` / `guia_monkeo_deshecho` | `faltan` |
| `guia_plan_copiado` | `ok` |
| `guia_cuenta_error` / `guia_email_error` | `motivo` |

> `guia_campo_rellenado` envía el texto libre de "sitio", "preparación" e "identidad" (no el nombre ni el email). Revísalo si no quieres texto libre en Mixpanel.
