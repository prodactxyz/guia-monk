# Mejora tu hábito · Guía Monk

Guía interactiva para usar el Monk y crear un hábito nuevo. Es una sola página estática (`index.html`), publicada con GitHub Pages.

## Cómo se publica

1. Cualquier cambio en `index.html` que llegue a la rama `main` se publica solo en GitHub Pages en un par de minutos.
2. Versión: `ANALYTICS.version` dentro de `index.html`. Súbela (`web-2`, `web-3`…) cuando cambie el contenido, para poder comparar versiones en Mixpanel.

## Analítica

| Destino | Qué recibe | Cuándo |
|---|---|---|
| Mixpanel (proyecto UE, `api-eu.mixpanel.com`) | Todos los eventos `guia_*` | Solo si el visitante acepta el aviso de cookies |
| Klaviyo (cuenta WTZech, lista UnAW4K) | Alta en la lista y perfil | Cuando deja su email y acepta la privacidad |
| Klaviyo (eventos `Guía · …`) | Los mismos eventos | Solo tras dejar el email y con consentimiento |

- **Consentimiento.** La guía muestra su propio aviso de cookies. Hasta que el visitante responde, los eventos esperan en memoria: si acepta, se envían con su hora real; si rechaza, se descartan y la librería de Mixpanel no llega a cargarse. La respuesta se guarda en `localStorage` (`monk_guia_cookies`).
- **Identidad.** El visitante es anónimo hasta que deja el email. Entonces se llama a `mixpanel.identify(email)` y su historial anónimo se une al perfil (Simplified ID Merge).
- **Depurar.** Abre la guía con `?debug_guia=1` y verás cada evento en la consola del navegador, además del modo debug de Mixpanel.
- **Propiedades comunes de cada evento:** `paso`, `apartado`, `indice_paso`, `email_dejado`, `horas_movil`, `edad`, `perfil_ejemplo`, `sesion`, `version_guia` y los `utm_*` de la URL.

Plan de eventos completo: [TRACKING_PLAN.md](TRACKING_PLAN.md).
