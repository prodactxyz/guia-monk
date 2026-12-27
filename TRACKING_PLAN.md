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
| `guia_pantalla_NN_<pantalla>` | Un evento distinto por pantalla: `_01_portada`, `_02_cuenta`, `_03_resultado`, `_04_prioridades`, `_05_email`, `_06_automatico`, `_07_bucle`, `_08_voluntad`, `_09_vuelta`, `_10_monk`, `_11_senal`, `_12_sitio`, `_13_recompensa`, `_14_horario`, `_15_identidad`, `_16_que_esperar`, `_17_plan`, `_18_primer_monkeo`. A Klaviyo sigue llegando como «Guía · paso visto» | `pantalla`, `desde`, `via`, `primera_vez`, `segundos_paso_anterior` |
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
| 3 | `wrapped_abierto` | Abre su wrapped desde el enlace del email. Desde `w26-3-sueltalo` es el concepto B «Suéltalo» | `n_pantallas`, `pantallas` (ids separados por comas), `con_horas` |
| 4 | `wrapped_pantalla_NN_<id>` | Un evento distinto por escena, numerado según las escenas que tiene esa persona (cada escena sale solo si tiene el dato). Ids posibles: `portada`, `espiral`, `horas`, `origen`, `semana`, `hora`, `racha`, `casa`, `recuperadas`, `tarjeta`, `mazo`, `plan`, `adios` | `indice`, `pantalla`, `primera_vez`, `segundos_anterior` |
| 5 | `wrapped_completado` | Llega a la última pantalla | `pantallas_vistas` |
| 6 | `wrapped_compartir_pulsado` | Pulsa «Compartir» o «Guardar imagen» en la tarjeta | `metodo` (`menu_del_movil`, `guardar_imagen`), `dato`, `con_nombre` |
| 7 | `wrapped_compartido` | El menú del móvil confirma el envío, o abre WhatsApp Web | `metodo` (`menu_del_movil`, `whatsapp_web`) |
| 8 | `wrapped_amigo_vista` | Un amigo abre el enlace compartido | `codigo`, `tiene_codigo` |
| 9 | `wrapped_amigo_comprar_pulsado` | El amigo pulsa el botón al producto | `codigo`, `tiene_codigo` |

La compra del amigo se mide en Shopify/Klaviyo con su código de Regala (`Regala · amigo ha comprado`).

## Resto

| Evento | Se dispara cuando | Propiedades propias |
|---|---|---|
| `wrapped_email_empezado` | Toca el campo del email | |
| `wrapped_email_error` | Email mal escrito o fallo de red | `motivo` |
| `wrapped_compartir_menu_abierto` | Se abre el menú de compartir del móvil (desde `w26-2`; la imagen se prepara antes del toque) | `metodo`, `imagen_lista` |
| `wrapped_compartir_cancelado` | Cierra el menú de compartir sin enviar | `metodo`, `motivo` |
| `wrapped_compartir_salio_a_app` | La página pasa a segundo plano con el menú abierto: normalmente se ha ido a WhatsApp. Va con `sendBeacon` | `metodo` |
| `wrapped_compartir_alternativa_vista` | Sin menú de compartir (ordenador): ve descargar imagen + WhatsApp Web | |
| `wrapped_imagen_descargada` | Descarga su imagen | |
| `wrapped_guia_abierta` | Abre su plan en la guía | |
| `wrapped_cerrado` | Pulsa la × | `indice` |
| `wrapped_error` | Enlace sin clave, wrapped no encontrado o no se puede descifrar | `motivo` |
| `wrapped_cookies_aceptadas` | Acepta el aviso de cookies | |
| `wrapped_gesto_completado` | Completa el gesto de mantener el dedo en el Monk (portada, espiral, horas) | `pantalla` |
| `wrapped_respuesta` | Contesta una pregunta dentro del wrapped. También se guarda en su perfil de Klaviyo como evento `Wrapped · respuesta` | `pregunta`, `respuesta` |
| `wrapped_tarjeta_diseno` | Cambia de diseño de tarjeta (desde `w26-9-final`) | `diseno` (`marco`, `paisaje`, `recuerdos`) |
| `wrapped_tarjeta_frase` | Pulsa «Cambiar frase» | `frase` |
| `wrapped_tarjeta_foto` | Pulsa «Cambiar foto» | `foto` |
| `wrapped_dejar_resena` | Pulsa «Dejar mi reseña» en la última pantalla (abre Okendo) | |
| `wrapped_oculto` | La página pasa a segundo plano (va con `sendBeacon`) | `pantalla` |

> Preguntas (`pregunta`): `como_nos_conocio`, `quien_lo_usa`, `seguimiento_ia`, `que_le_falta`, `nps` (0 a 10), y las que salen de tocar el wrapped: `hora_2027`, `dias_2027`, `lo_cambia_por`, `dato_tarjeta` (esta última solo va a Mixpanel).
>
> Hasta `w26-2` las pantallas eran: portada, horas, recuperado, equivalencias, semana, se_escapa, racha, arquetipo, te_falta, plan, mapa, compartir. Esa versión sigue en `wrapped/inicio.html`, que ahora solo se usa para pedir el wrapped y para el enlace del amigo.

## Encuesta diciembre 2026 (`/encuesta-diciembre/`)

Mismo proyecto de Mixpanel y mismo aviso de cookies (`monk_guia_cookies`) que la guía y el Wrapped: quien ya aceptó en uno no lo vuelve a ver. Eventos `encuesta_<nombre>` con `sesion`, `version_encuesta` y los `utm_*`. Al pasar la pantalla del email se identifica con el email, igual que el Wrapped, así que el recorrido encuesta → Wrapped se sigue por persona. Las respuestas no van a Mixpanel: se guardan en Klaviyo.

Mixpanel se envía sin lotes (`batch_requests:false`), y los eventos que salen al cerrar la página van con `sendBeacon`.

| # | Evento | Cuándo | Propiedades |
|---|---|---|---|
| 1 | `encuesta_vista` | Abre la página | `email_en_enlace`, `retomada`, `referrer` |
| 2 | `encuesta_empezada` | Pulsa «Empezar» | `email_en_enlace` |
| 3 | `encuesta_pregunta_NN_<pregunta>` | Un evento distinto por pantalla: `_01_email`, `_02_origen`, `_03_origen_detalle` … `_23_contacto` | `indice`, `pregunta`, `numero`, `obligatoria`, `primera_vez`, `segundos_anterior` |
| 4 | `encuesta_enviada` | Klaviyo confirma el envío (entra en la lista de respuestas y salta el email del Wrapped) | `respondidas`, `satisfaccion`, `recomendado`, `contacto` |

Otros:

| Evento | Cuándo | Propiedades |
|---|---|---|
| `encuesta_email_confirmado` | Pasa la pantalla del email (aquí se identifica) | `cambiado` (escribió otro email distinto al del enlace) |
| `encuesta_pregunta_saltada` | Sigue sin contestar una pregunta opcional | `pregunta`, `indice` |
| `encuesta_abandonada` | Cierra o sale de la pestaña sin enviar | `indice`, `pregunta`, `respondidas` |
| `encuesta_wrapped_pulsado` | Pulsa «Ver mi Wrapped ahora» en la pantalla final (solo sale si el email trae su enlace) | — |
| `encuesta_error` | Falta un dato obligatorio o falla el envío | `motivo` (`validacion`, `envio`), `pregunta`, `detalle` |
| `encuesta_cookies_aceptadas` | Acepta el aviso de cookies | |

## Guía «Mejora tu hábito» (`mejoratuhabito/`)

Eventos `guia_<nombre>` en Mixpanel (proyecto UE) desde `GuiaAnalytics.track`, solo con consentimiento: el banner de Shopify si existe; si no, el aviso propio `#ck` (`localStorage.monk_guia_cookies`). Al dejar el email se identifica en Mixpanel y Klaviyo; con la casilla de marketing se suscribe a la lista UnAW4K. Nuevo: `guia_cookies_aceptadas`. Lo que pasa antes de responder al aviso espera en memoria con su hora: se envía si acepta y se borra si rechaza. Se envía sin lotes (`batch_requests:false`), igual que el Wrapped, y el distinct ID es el email desde que la persona lo deja.
