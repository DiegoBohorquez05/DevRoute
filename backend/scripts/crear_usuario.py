r"""
Crea un usuario Docente o Administrador (Supabase Auth + fila en public.usuarios).

Uso (desde la carpeta backend/):
    .\.venv\Scripts\python.exe scripts\crear_usuario.py
    .\.venv\Scripts\python.exe scripts\crear_usuario.py --rol Docente

- Lee SUPABASE_URL de backend/.env.
- La clave secreta (sb_secret_... o service_role) y la contraseña se piden por
  consola: no se muestran ni se guardan en ningún archivo.
- Valida el dominio del correo según el rol.
- Si falla el registro en public.usuarios, elimina la cuenta de Auth recién
  creada para no dejar usuarios a medias.
"""
import argparse
import base64
import getpass
import json
import os
import re
import sys
import urllib.error
import urllib.request
from pathlib import Path

from dotenv import load_dotenv

load_dotenv(Path(__file__).resolve().parent.parent / ".env")

# Dominio de correo exigido por rol (el estudiante, @uts.edu.co, se registra solo).
DOMINIOS = {
    "Administrador": "@administrador.edu.co",  # TODO: confirmar el dominio definitivo
    "Docente": "@correo.uts.edu.co",
}
# Ids sembrados en 001_init_core.sql
ID_ROL = {"Docente": 2, "Administrador": 3}

CORREO = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


def cabeceras(clave: str, con_bearer: bool, extra: dict | None) -> dict:
    h = {"apikey": clave, "Content-Type": "application/json"}
    if con_bearer:
        h["Authorization"] = f"Bearer {clave}"
    if extra:
        h.update(extra)
    return h


def clasificar_clave(clave: str) -> str:
    """Devuelve 'publica', 'secreta' o 'desconocida' sin revelar la clave."""
    if clave.startswith("sb_publishable_"):
        return "publica"
    if clave.startswith("sb_secret_"):
        return "secreta"
    partes = clave.split(".")
    if len(partes) == 3:  # JWT clásico (anon / service_role)
        try:
            relleno = "=" * (-len(partes[1]) % 4)
            rol = json.loads(base64.urlsafe_b64decode(partes[1] + relleno)).get("role")
        except Exception:
            return "desconocida"
        if rol == "service_role":
            return "secreta"
        if rol == "anon":
            return "publica"
    return "desconocida"


def llamar(metodo, url, clave, cuerpo=None, con_bearer=True, extra=None):
    datos = json.dumps(cuerpo).encode("utf-8") if cuerpo is not None else None
    peticion = urllib.request.Request(
        url, data=datos, method=metodo, headers=cabeceras(clave, con_bearer, extra)
    )
    try:
        with urllib.request.urlopen(peticion, timeout=20) as r:
            texto = r.read()
            return r.status, (json.loads(texto) if texto else None)
    except urllib.error.HTTPError as e:
        try:
            detalle = json.loads(e.read())
        except Exception:
            detalle = {}
        return e.code, detalle
    except urllib.error.URLError as e:
        sys.exit(f"No se pudo conectar con Supabase: {e.reason}")


def mensaje_de(cuerpo) -> str:
    cuerpo = cuerpo or {}
    return cuerpo.get("msg") or cuerpo.get("message") or str(cuerpo)


def pedir_clave_nueva() -> str:
    while True:
        a = getpass.getpass("Contraseña (mínimo 8 caracteres): ")
        b = getpass.getpass("Repite la contraseña: ")
        if len(a) < 8:
            print("  La contraseña debe tener al menos 8 caracteres.")
        elif a != b:
            print("  Las contraseñas no coinciden.")
        else:
            return a


def main() -> None:
    parser = argparse.ArgumentParser(description="Crea un usuario Administrador o Docente.")
    parser.add_argument("--rol", choices=list(DOMINIOS), default="Administrador")
    parser.add_argument("--correo")
    parser.add_argument("--nombre")
    args = parser.parse_args()

    base = os.getenv("SUPABASE_URL", "").rstrip("/")
    if not base:
        sys.exit("Falta SUPABASE_URL en backend/.env (ej.: https://xxxx.supabase.co).")

    clave_servicio = os.getenv("SUPABASE_SERVICE_ROLE_KEY") or getpass.getpass(
        "Clave secreta de Supabase (no se muestra): "
    )
    clave_servicio = clave_servicio.strip()
    if not clave_servicio:
        sys.exit("No se ingresó la clave secreta.")
    tipo = clasificar_clave(clave_servicio)
    if tipo == "publica":
        sys.exit(
            "Esa es la clave PÚBLICA (anon / publishable). Necesitas la clave secreta: "
            "'secret' (sb_secret_...) o 'service_role' en Project Settings → API Keys."
        )
    if tipo == "desconocida":
        print("Aviso: no reconozco el formato de la clave; intento de todos modos.")

    dominio = DOMINIOS[args.rol]
    correo = (args.correo or input(f"Correo (debe terminar en {dominio}): ")).strip().lower()
    if not CORREO.match(correo):
        sys.exit("El correo no tiene un formato válido.")
    if not correo.endswith(dominio):
        sys.exit(f"Un {args.rol} debe usar un correo que termine en {dominio}.")
    nombre = (args.nombre or input("Nombre completo: ")).strip()
    if not nombre:
        sys.exit("El nombre es obligatorio.")
    clave = pedir_clave_nueva()

    # 1) Cuenta en Supabase Auth. Las claves nuevas (sb_secret_...) se prueban
    #    primero solo en "apikey"; si responde 401, se repite también como Bearer.
    modos = [False, True] if clave_servicio.startswith("sb_") else [True]
    for con_bearer in modos:
        estado, cuerpo = llamar(
            "POST",
            f"{base}/auth/v1/admin/users",
            clave_servicio,
            {
                "email": correo,
                "password": clave,
                "email_confirm": True,
                "user_metadata": {"nombre": nombre},
            },
            con_bearer=con_bearer,
        )
        if estado != 401:
            break
    if estado not in (200, 201):
        sys.exit(f"\nNo se pudo crear la cuenta (HTTP {estado}): {mensaje_de(cuerpo)}")
    id_usuario = cuerpo["id"]

    # 2) Fila en public.usuarios con el rol (solo posible con la clave secreta).
    estado, cuerpo = llamar(
        "POST",
        f"{base}/rest/v1/usuarios",
        clave_servicio,
        {
            "id_usuario": id_usuario,
            "nombre": nombre,
            "correo": correo,
            "id_rol": ID_ROL[args.rol],
        },
        con_bearer=con_bearer,
        extra={"Prefer": "return=minimal"},
    )
    if estado not in (200, 201, 204):
        llamar("DELETE", f"{base}/auth/v1/admin/users/{id_usuario}", clave_servicio, con_bearer=con_bearer)
        print(f"\nNo se pudo registrar el perfil (HTTP {estado}): {mensaje_de(cuerpo)}")
        print("Se eliminó la cuenta de Auth para no dejarla a medias.")
        print("Pista: ¿ejecutaste 002_ajuste_trigger_usuarios.sql en Supabase?")
        sys.exit(1)

    # 3) Confirmación.
    estado, filas = llamar(
        "GET",
        f"{base}/rest/v1/usuarios?id_usuario=eq.{id_usuario}&select=nombre,correo,activo,roles(nombre)",
        clave_servicio,
        con_bearer=con_bearer,
    )
    print("\nUsuario creado.")
    if estado == 200 and filas:
        f = filas[0]
        print(f"  Nombre: {f['nombre']}\n  Correo: {f['correo']}\n  Rol:    {f['roles']['nombre']}\n  Activo: {f['activo']}")
    else:
        print("  Se creó, pero no pude confirmar la fila; revísala en el Table Editor.")


if __name__ == "__main__":
    main()