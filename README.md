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

## Wrapped 2026 (`/wrapped/`)

Resumen del año para quienes están en **Enfoque manual**, a un paso de Autoenfoque. Tres pantallas en un solo archivo, `wrapped/index.html`:

1. **Portada** (`/wrapped/`): pide el email con el que creó su cuenta de Monk y manda a Klaviyo el evento `Wrapped · solicitado`. Siempre responde lo mismo, para no revelar quién tiene wrapped.
2. **Su wrapped** (`/wrapped/?id=<id>#k=<clave>`): el enlace le llega por email. Descifra `wrapped/data/<id>.json` con la clave del enlace y enseña 12 historias. Al final, «Compartir por WhatsApp» genera la imagen de su resumen y abre el menú de compartir del móvil (en ordenador: descargar imagen + WhatsApp Web con el texto).
3. **Amigo** (`/wrapped/?a=<código>&n=<nombre>&h=<horas>`): lo que ve quien recibe el enlace: la tarjeta y un botón al producto con el 10 % de su código de Regala.

### Privacidad

- El repo es público, así que los datos de cada persona van **cifrados** (AES-256-GCM) con una clave propia. La clave solo está en Klaviyo y en el enlace del email, en el `#fragmento`, que no se envía a ningún servidor. La página lo borra de la barra antes de cargar Mixpanel.
- Nunca subas `fuera/` (está en `.gitignore`): ahí quedan las claves.

### Cómo se cargan los clientes

1. Exporta de Supabase un CSV con una fila por persona de Enfoque manual y las columnas que lista `tools/wrapped_build.py`.
2. `pip install cryptography && python3 tools/wrapped_build.py clientes.csv`
3. Sube `wrapped/data/` al repo e importa `fuera/klaviyo_wrapped.csv` en Klaviyo (añade a cada perfil `wrapped_id`, `wrapped_key`, `wrapped_url` y `wrapped_arquetipo`).
4. Flow de Klaviyo: disparador `Wrapped · solicitado`, filtro «`wrapped_id` existe», email con el botón a `{{ person.wrapped_url }}`.

Demo con datos inventados: `/wrapped/?id=demo2026#k=AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8`
