# Notas para agentes

- Analítica: Mixpanel (Web SDK por CDN, proyecto en la UE, token en `ANALYTICS.mpToken` de `index.html`). Klaviyo para emails.
- Todo evento nuevo pasa por `T('<nombre>', {props})`, que lo envía como `guia_<nombre>`. Nombres en snake_case y en español. Añádelo a `TRACKING_PLAN.md`.
- No llames a `mixpanel.*` directamente: `GuiaAnalytics` aplica el consentimiento (aviso `#ck`) y la cola de eventos.
- Identidad: `GuiaAnalytics.identify(email)` solo al enviar el email. No hay login ni logout, así que no hay `reset()`.
- Wrapped (`wrapped/index.html`): eventos con `WA.track('<nombre>')` → `wrapped_<nombre>`; documéntalos en `TRACKING_PLAN.md`. No metas datos de clientes sin cifrar en el repo: usa `tools/wrapped_build.py`.
