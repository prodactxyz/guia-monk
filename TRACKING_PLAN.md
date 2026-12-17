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

# Plan de eventos · Wrapped 2026 (`/wrapped/`)

Mismo proyecto de Mixpanel y mismo aviso de cookies que la guía. Todos los eventos se envían como `wrapped_<nombre>` y llevan `modo` (`portada`, `wrapped` o `amigo`), `sesion`, `version_wrapped` y los `utm_*`. En el wrapped también llevan `wrapped_id` y `arquetipo`, y el distinct ID del usuario es su email (va cifrado dentro de su wrapped; si falta, `wrapped:<wrapped_id>`). En la portada, al pedir el wrapped, también se identifica con el email que escribe.

## Embudo

| Orden | Evento | Se dispara cuando | Propiedades propias |
|---|---|---|---|
| 1 | `wrapped_portada_vista` | Abre la página para pedir su wrapped | `referrer` |
| 2 | `wrapped_email_enviado` | Pide su wrapped (Klaviyo recibe `Wrapped · solicitado`) | |
| 3 | `wrapped_abierto` | Abre su wrapped desde el enlace del email | `n_pantallas` |
| 4 | `wrapped_pantalla_NN_<id>` | Un evento distinto por pantalla: `wrapped_pantalla_01_portada`, `_02_horas`, `_03_recuperado`, `_04_equivalencias`, `_05_semana`, `_06_se_escapa`, `_07_racha`, `_08_arquetipo`, `_09_te_falta`, `_10_plan`, `_11_mapa`, `_12_compartir` | `indice`, `pantalla`, `primera_vez`, `segundos_anterior` |
| 5 | `wrapped_completado` | Llega a la última pantalla | `pantallas_vistas` |
| 6 | `wrapped_compartir_pulsado` | Pulsa «Compartir por WhatsApp» | |
| 7 | `wrapped_compartido` | El menú del móvil confirma el envío, o abre WhatsApp Web | `metodo` (`menu_del_movil`, `whatsapp_web`) |
| 8 | `wrapped_amigo_vista` | Un amigo abre el enlace compartido | `codigo`, `tiene_codigo` |
| 9 | `wrapped_amigo_comprar_pulsado` | El amigo pulsa el botón al producto | `codigo`, `tiene_codigo` |

La compra del amigo se mide en Shopify/Klaviyo con su código de Regala (`Regala · amigo ha comprado`).

## Resto

| Evento | Se dispara cuando | Propiedades propias |
|---|---|---|
| `wrapped_email_empezado` | Toca el campo del email | |
| `wrapped_email_error` | Email mal escrito o fallo de red | `motivo` |
| `wrapped_compartir_cancelado` | Cierra el menú de compartir sin enviar | `metodo`, `motivo` |
| `wrapped_compartir_alternativa_vista` | Sin menú de compartir (ordenador): ve descargar imagen + WhatsApp Web | |
| `wrapped_imagen_descargada` | Descarga su imagen | |
| `wrapped_guia_abierta` | Abre su plan en la guía | |
| `wrapped_cerrado` | Pulsa la × | `indice` |
| `wrapped_error` | Enlace sin clave, wrapped no encontrado o no se puede descifrar | `motivo` |
| `wrapped_cookies_aceptadas` | Acepta el aviso de cookies | |

> Pantallas (`pantalla`): portada, horas, recuperado, equivalencias, semana, se_escapa, racha, arquetipo, te_falta, plan, mapa, compartir.
