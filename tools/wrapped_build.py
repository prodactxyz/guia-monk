#!/usr/bin/env python3
"""Genera los wrapped cifrados a partir del CSV de clientes.

Uso:
    python3 tools/wrapped_build.py clientes.csv

Por cada fila crea wrapped/data/<id>.json, cifrado con AES-256-GCM y una clave
propia de esa persona. La clave NO se guarda en el repo: va solo en
fuera/klaviyo_wrapped.csv, que se importa en Klaviyo como propiedades del perfil
(wrapped_id, wrapped_key, wrapped_url). El email que manda Klaviyo lleva el
enlace con la clave en el #fragmento, así que el repo público solo tiene datos
cifrados que nadie puede leer sin ese email.

Columnas del CSV (una fila por persona):
    email, nombre, fecha_alta (AAAA-MM-DD),
    dias_uso_ano, horas_ano, horas_recuperadas,
    semana_L, semana_M, semana_X, semana_J, semana_V, semana_S, semana_D
        (% de semanas del año en que usó Monk ese día),
    horario_hora (HH:MM), horario_dias (letras LMXJVSD que cubre su horario),
    pct_manual (% de sesiones que arranca a mano),
    racha_semanas (semanas seguidas con 3+ días de uso),
    dias_30, rutina_30, pct_horario_30, semanas3_30 (últimos 30 días),
    codigo o regala_codigo (su código de Regala, opcional)

Detalle de cada columna: tools/export_app.md. Plantilla: tools/plantilla_export.csv.
No se inventa nada: si a una fila le falta un dato obligatorio, esa persona se
salta y sale en la lista de pendientes.

Necesita: pip install cryptography
"""
import base64, csv, json, os, secrets, sys
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

BASE = 'https://prodactxyz.github.io/guia-monk/wrapped/'
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, 'wrapped', 'data')
OUT = os.path.join(ROOT, 'fuera')

b64 = lambda b: base64.urlsafe_b64encode(b).decode().rstrip('=')
INT = ['dias_uso_ano', 'horas_ano', 'horas_recuperadas', 'pct_manual', 'racha_semanas',
       'dias_30', 'rutina_30', 'pct_horario_30', 'semanas3_30']
DAYS = 'LMXJVSD'


REQ = ['email', 'nombre', 'fecha_alta'] + INT + ['semana_' + c for c in DAYS]


def missing(row):
    return [k for k in REQ if not (row.get(k) or '').strip()]


def record(row):
    num = lambda k: int(round(float(row[k])))
    d = {k: num(k) for k in INT}
    d['email'] = (row['email'] or '').strip().lower()
    d['nombre'] = (row['nombre'] or '').strip().split(' ')[0].capitalize()
    d['fecha_alta'] = row['fecha_alta'].strip()[:10]
    d['semana'] = {k: num('semana_' + k) for k in DAYS}
    d['horario_hora'] = (row.get('horario_hora') or '').strip()[:5]
    d['horario_dias'] = ''.join(c for c in (row.get('horario_dias') or '').upper() if c in DAYS)
    d['codigo'] = (row.get('codigo') or row.get('regala_codigo') or '').strip()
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
    with open(os.path.join(OUT, 'klaviyo_wrapped.csv'), 'w', newline='') as f:
        w = csv.writer(f)
        w.writerow(['email', 'wrapped_id', 'wrapped_key', 'wrapped_url', 'wrapped_arquetipo'])
        hechos, pendientes = 0, []
        for row in rows:
            falta = missing(row)
            if falta:
                pendientes.append(((row.get('email') or '?').strip(), falta))
                continue
            wid, key = seal(record(row))
            w.writerow([row['email'].strip().lower(), wid, key, f'{BASE}?id={wid}#k={key}', 'Enfoque manual'])
            hechos += 1
    print(f'{hechos} wrapped en wrapped/data/ · claves en fuera/klaviyo_wrapped.csv (no subir al repo)')
    if pendientes:
        print(f'{len(pendientes)} sin generar por datos que faltan:')
        for email, falta in pendientes:
            print(f'  {email}: {", ".join(falta)}')


if __name__ == '__main__':
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    main(sys.argv[1])
