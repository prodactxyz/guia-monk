# guia-monk

Repositorio publicado con GitHub Pages en https://prodactxyz.github.io/guia-monk/ (la raíz redirige a `/wrapped/`).

Contiene cuatro páginas:

- **Guía «Mejora tu hábito»**: [`/mejoratuhabito/`](https://prodactxyz.github.io/guia-monk/mejoratuhabito/)
- **Wrapped 2026**: [`/wrapped/`](https://prodactxyz.github.io/guia-monk/wrapped/), la página que abre el enlace del email de Klaviyo
- **Wrapped beta**: `/wrapped-beta/`, el diseño nuevo, de prueba
- **Encuesta de diciembre de 2026**: [`/encuesta-diciembre/`](https://prodactxyz.github.io/guia-monk/encuesta-diciembre/)

Para trabajar en el repositorio, solo o con Claude, lee antes [`AGENTS.md`](AGENTS.md).

## Guía «Mejora tu hábito» (`/mejoratuhabito/`)

Guía interactiva para mejorar el hábito con Monk, en un solo archivo: `mejoratuhabito/index.html`. Al dejar el email, la persona queda identificada en Mixpanel y Klaviyo; si marca la casilla de marketing, se apunta además a la lista de la guía en Klaviyo. Los eventos están en `TRACKING_PLAN.md`.

## Wrapped 2026 (`/wrapped/`)

Resumen del año de cada cliente. Desde diciembre de 2026 es el concepto B de Mauro, **«Suéltalo»**: un solo Monk real te acompaña por toda la web y hay dos gestos, mantener el dedo y girar. Cada escena sale solo si esa persona tiene el dato.

1. **Portada** (`/wrapped/` → `wrapped/inicio.html`): pide el email con el que creó su cuenta de Monk y manda a Klaviyo el evento `Wrapped · solicitado`. Siempre responde lo mismo, para no revelar quién tiene wrapped.
2. **Su wrapped** (`/wrapped/?id=<id>#k=<clave>`, `wrapped/index.html` + `juguete.js` + `juguete.css` + `assets/`): el enlace le llega por email. Descifra `wrapped/data/<id>.json` con la clave del enlace y arranca las escenas. Las respuestas a las preguntas van a Mixpanel (`wrapped_respuesta`) y a su perfil de Klaviyo (`Wrapped · respuesta`). La tarjeta final se comparte como imagen; si tiene código de Regala, el enlace lleva a la página del amigo.
3. **Amigo** (`/wrapped/?a=<código>&n=<nombre>&h=<horas>` → `wrapped/inicio.html`): lo que ve quien recibe el enlace: la tarjeta y un botón al producto con el 10 % de su código de Regala.

### Privacidad

- El repo es público, así que los datos de cada persona van **cifrados** (AES-256-GCM) con una clave propia. La clave solo está en Klaviyo y en el enlace del email, en el `#fragmento`, que no se envía a ningún servidor. La página lo borra de la barra antes de cargar Mixpanel.
- Nunca subas `fuera/` (está en `.gitignore`): ahí quedan las claves.

### Cómo se cargan los clientes

1. Exporta de Supabase un CSV con una fila por persona de Enfoque manual y las columnas que lista `tools/wrapped_build.py`.
2. `pip install cryptography && python3 tools/wrapped_build.py clientes.csv`
3. Sube `wrapped/data/` al repo e importa `fuera/klaviyo_wrapped.csv` en Klaviyo (añade a cada perfil `wrapped_id`, `wrapped_key`, `wrapped_url` y `wrapped_arquetipo`).
4. Flow de Klaviyo: disparador `Wrapped · solicitado`, filtro «`wrapped_id` existe», email con el botón a `{{ person.wrapped_url }}`.

Demo con datos inventados: `/wrapped/?id=demo2026#k=AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8`

## Wrapped beta (`/wrapped-beta/`)

El Wrapped con el diseño nuevo: una web animada que se baja con el dedo, hecha con la plantilla de escenas de Mauro. Usa los mismos enlaces y los mismos datos cifrados que `/wrapped/`. Demo: `/wrapped-beta/?id=demo2026#k=AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8`

## Encuesta diciembre 2026 (`/encuesta-diciembre/`)

Encuesta de 13 preguntas, una por pantalla, para la campaña «Entrevista a referral». El email 1 de Klaviyo enlaza a `/encuesta-diciembre/?email={{ email }}`, que deja el email ya rellenado.

- Al enviarla guarda las respuestas en el perfil de Klaviyo (propiedades `monk_enc_*`) y añade a la persona a la lista «Encuesta clientes dic 2026 (respuestas)». Entrar en esa lista dispara el email con su Wrapped.
- Usa la API pública de Klaviyo (`a.klaviyo.com/client/…` con el ID público de la cuenta): no lleva claves privadas.
- Las respuestas a medias se guardan solo en el navegador de la persona (`localStorage`) y se borran al enviar.
- Opciones cerradas (las de la semana del 14 dic). Las de varias respuestas se guardan juntas separadas por `; `. La 10 es de 0 a 10 y se guarda en `monk_enc_satisfaccion`.
- Si el enlace trae `#w=<enlace del Wrapped>` (el email 1 lo añade con `{{ person.wrapped_url }}`), la pantalla final muestra «Ver mi Wrapped ahora». Va en el fragmento para que no llegue a ningún servidor; solo se acepta un enlace de `/guia-monk/wrapped/` con su clave.
