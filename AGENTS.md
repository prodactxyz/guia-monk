# Instrucciones comunes para Claude (y otros agentes)

En este repositorio trabajan Xavier y Mauro, cada uno con su propio Claude. Ninguno de los dos Claude ve los chats ni los archivos del otro: **lo que no esté aquí o en un pull request, el otro no lo sabe**. Háblales en español sencillo y sin jerga.

`CLAUDE.md` solo importa este archivo. Edita siempre `AGENTS.md`.

## Qué hay

Webs estáticas de Monk, sin compilación ni dependencias, publicadas con GitHub Pages desde `main` en https://prodactxyz.github.io/guia-monk/.

| Carpeta | Qué es |
|---|---|
| `mejoratuhabito/` | Guía interactiva «Mejora tu hábito», en un solo `index.html` |
| `wrapped/` | Wrapped 2026, el resumen del año de cada cliente. Es el que enlaza el email de Klaviyo |
| `wrapped-beta/` | Wrapped con el diseño nuevo, de prueba. Lee los datos de `wrapped/data/` |
| `encuesta-diciembre/` | Encuesta de clientes de diciembre de 2026 |
| `tools/` | Scripts para generar los datos cifrados del Wrapped |
| `TRACKING_PLAN.md` | Todos los eventos de Mixpanel |

El funcionamiento de cada una está en `README.md`.

## Cómo trabajamos los dos

1. **Antes de empezar**, trae el último `main` y mira los pull requests abiertos. Si alguno toca los mismos archivos, avisa a quien te lo pide antes de seguir.
2. **Una rama por cambio**, creada desde `main`. No subas nada directamente a `main` ni a la rama del otro.
3. **Pull request en español** que diga qué cambia, qué has comprobado y qué queda pendiente. Es la forma de que el otro Claude se entere.
4. **Fusionar es publicar**: lo que entra en `main` sale en la web en un par de minutos. Fusiona solo cuando te lo pida la persona con la que trabajas.
5. Si cambias cómo funciona algo, actualiza `README.md` o `TRACKING_PLAN.md` en el mismo pull request. Si tomáis una decisión que el otro deba respetar, apúntala en este archivo.

## Privacidad: el repositorio es público

Cualquiera puede ver los archivos, todas las ramas, los pull requests y el historial. Borrar algo después no lo quita del historial.

- No subas emails, nombres ni datos de uso de clientes, ni exportaciones CSV, ni vídeos o capturas donde salgan.
- Tampoco los pongas en el texto de un commit, de un pull request o en una consulta SQL de `tools/`.
- Los datos del Wrapped solo entran cifrados, generados con `tools/wrapped_build.py`. Nunca subas `fuera/`: ahí están las claves.
- No subas claves privadas. El token de Mixpanel y el ID de cuenta de Klaviyo que hay en las páginas son públicos por diseño.

## Analítica

- Mixpanel (proyecto en la UE) se carga solo si la persona acepta las cookies. Las cuatro páginas comparten ese permiso en `localStorage.monk_guia_cookies`. Klaviyo se usa para los emails.
- No llames a `mixpanel.*` directamente: usa la función de cada página, que aplica el consentimiento.

| Página | Llamada | Evento que sale | Depurar en consola |
|---|---|---|---|
| Guía | `T('<nombre>', {…})` | `guia_<nombre>` | `?debug_guia=1` |
| Wrapped y beta | `WA.track('<nombre>', {…})` | `wrapped_<nombre>` | `?debug_wrapped=1` |
| Encuesta | `EA.track('<nombre>', {…})` | `encuesta_<nombre>` | `?debug_encuesta=1` |

- Nombres en snake_case y en español. Todo evento nuevo se añade a `TRACKING_PLAN.md`.
- Identidad: se identifica con el email (en la guía, solo cuando la persona lo deja). No hay login, así que no hay `reset()`.

## Probar en local

```
python3 -m http.server 8000
```

- Guía: http://localhost:8000/mejoratuhabito/
- Encuesta: http://localhost:8000/encuesta-diciembre/
- Wrapped con datos inventados: http://localhost:8000/wrapped/?id=demo2026#k=AAECAwQFBgcICQoLDA0ODxAREhMUFRYXGBkaGxwdHh8 (con `/wrapped-beta/` funciona igual)

Compruébalo en móvil (390 px de ancho) y en ordenador. **Ojo:** aunque sea en local, aceptar las cookies, dejar un email o enviar la encuesta manda datos reales a Mixpanel y Klaviyo, y puede disparar un email. Para probar, no aceptes las cookies ni envíes formularios salvo que haga falta, y usa solo tu propio email.
