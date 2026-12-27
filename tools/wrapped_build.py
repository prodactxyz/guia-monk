#!/usr/bin/env python3
"""Genera los wrapped cifrados a partir del CSV de clientes.

Uso:
    python3 tools/wrapped_build.py clientes.csv

Por cada fila crea wrapped/data/<id>.json, cifrado con AES-256-GCM y una clave
propia de esa persona. La clave NO se guarda en el repo: va solo en
fuera/klaviyo_wrapped.csv, que se importa en Klaviyo como propiedades del perfil
(wrapped_id, wrapped_key, wrapped_url, monk_fecha_alta, dias_uso_ano y
horas_recuperadas; las dos últimas son las que enseña el correo). El email que manda Klaviyo lleva el
enlace con la clave en el #fragmento, así que el repo público solo tiene datos
cifrados que nadie puede leer sin ese email.

Si fuera/klaviyo_wrapped.csv ya existe, cada persona conserva su id y su clave: se
actualizan sus datos y el enlace que ya está en Klaviyo sigue valiendo. El CSV anterior
se guarda en fuera/klaviyo_wrapped.antes.csv. Quien no estuviera recibe un enlace nuevo.

monk_fecha_alta sirve para que el email 1 de la campaña cuente los mismos
«días con Monk» que el Wrapped (desde el alta hasta el día del envío).

Columnas del CSV (una fila por persona):
    email, nombre, fecha_alta (AAAA-MM-DD),
    dias_uso_ano, horas_ano, horas_recuperadas (si falta, se queda vacío y esa
        pantalla no sale: nunca se inventa),
    fecha_datos (AAAA-MM-DD, el día en que se sacaron los datos; si falta, hoy),
    dias_2026 (un 0 o un 1 por cada día desde el 1 de enero hasta fecha_datos: 1 si ese día
        empezó alguna sesión, hora de Madrid. Es el calendario; si falta, sale sin meses),
    semana_L, semana_M, semana_X, semana_J, semana_V, semana_S, semana_D
        (% de semanas del año en que usó Monk ese día),
    horario_hora (HH:MM), horario_dias (letras LMXJVSD que cubre su horario),
    pct_manual (% de sesiones que arranca a mano),
    racha_semanas (semanas seguidas con 3+ días de uso),
    dias_30, rutina_30, pct_horario_30, semanas3_30 (últimos 30 días),
    codigo (su código de Regala, opcional)

Necesita: pip install cryptography
"""
import base64, csv, datetime, json, os, secrets, shutil, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

BASE = 'https://prodactxyz.github.io/guia-monk/wrapped/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'wrapped', 'data')
OUT = os.path.join(ROOT, 'fuera')

b64 = lambda b: base64.urlsafe_b64encode(b).decode().rstrip('=')
unb64 = lambda s: base64.urlsafe_b64decode(s + '=' * (-len(s) % 4))
INT = ['dias_uso_ano', 'horas_ano', 'horas_recuperadas', 'pct_manual', 'racha_semanas',
       'dias_30', 'rutina_30', 'pct_horario_30', 'semanas3_30']
DAYS = 'LMXJVSD'


def record(row):
    num = lambda k: int(round(float(row.get(k) or 0)))
    d = {k: num(k) for k in INT}
    d['email'] = (row['email'] or '').strip().lower()
    d['nombre'] = (row['nombre'] or '').strip().split(' ')[0].capitalize()
    d['fecha_alta'] = row['fecha_alta'].strip()[:10]
    d['fecha_datos'] = (row.get('fecha_datos') or '').strip()[:10] or datetime.date.today().isoformat()
    d['dias'] = ''.join(c for c in (row.get('dias_2026') or '') if c in '01')[:365]
    if '1' in d['dias']:
        d['dias_uso_ano'] = d['dias'].count('1')  # el número y el calendario dicen siempre lo mismo
    d['semana'] = {k: num('semana_' + k) for k in DAYS}
    d['horario_hora'] = (row.get('horario_hora') or '').strip()[:5]
    d['horario_dias'] = ''.join(c for c in (row.get('horario_dias') or '').upper() if c in DAYS)
    d['codigo'] = (row.get('codigo') or '').strip()
    return d


def seal(d, wid=None, key=None):
    wid = wid or secrets.token_hex(8)
    key = key or AESGCM.generate_key(bit_length=256)
    iv = secrets.token_bytes(12)
    ct = AESGCM(key).encrypt(iv, json.dumps(d, ensure_ascii=False).encode(), None)
    with open(os.path.join(DATA, wid + '.json'), 'w') as f:
        json.dump({'iv': b64(iv), 'ct': b64(ct)}, f)
    return wid, b64(key)


def main(path):
    os.makedirs(DATA, exist_ok=True)
    os.makedirs(OUT, exist_ok=True)
    rows = list(csv.DictReader(open(path, encoding='utf-8-sig')))
    salida, tenia = os.path.join(OUT, 'klaviyo_wrapped.csv'), {}
    if os.path.exists(salida):
        for r in csv.DictReader(open(salida, encoding='utf-8-sig')):
            if r.get('wrapped_id') and r.get('wrapped_key'):
                tenia[r['email'].strip().lower()] = (r['wrapped_id'], unb64(r['wrapped_key']))
        shutil.copy(salida, os.path.join(OUT, 'klaviyo_wrapped.antes.csv'))
    with open(os.path.join(OUT, 'klaviyo_wrapped.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['email', 'wrapped_id', 'wrapped_key', 'wrapped_url', 'wrapped_arquetipo', 'monk_fecha_alta',
                    'dias_uso_ano', 'horas_recuperadas'])
        for row in rows:
            d = record(row)
            wid, key = seal(d, *tenia.get(d['email'], (None, None)))
            w.writerow([row['email'].strip().lower(), wid, key, f'{BASE}?id={wid}#k={key}', 'Enfoque manual',
                        row['fecha_alta'].strip()[:10], d['dias_uso_ano'] or '', d['horas_recuperadas'] or ''])
    mismos = sum((row['email'] or '').strip().lower() in tenia for row in rows)
    print(f'{len(rows)} wrapped en wrapped/data/ ({mismos} con el mismo enlace de antes) · claves en fuera/klaviyo_wrapped.csv (no subir al repo)')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
