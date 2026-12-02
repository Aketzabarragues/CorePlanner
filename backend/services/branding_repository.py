"""Persistencia de la marca de la organizacion.

La fila id=1 vive en la base de datos; los logos viven en ficheros bajo
<uploads_dir>/branding/, escritos de forma atomica. El directorio se lee por
branding_dir() para que los tests puedan redirigirlo sin tocar el settings
global.
"""

from __future__ import annotations

import os
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import get_settings
from ..models import OrganizationBranding
from .branding import branding_normalizar_texto

RANURAS = {"app": "logo_filename", "login": "login_logo_filename"}
"""Ranura -> columna de la fila de marca."""

_NOMBRE_FICHERO = {"app": "logo", "login": "login"}


def branding_dir() -> Path:
    """Directorio de los logos de marca."""
    return get_settings().uploads_dir / "branding"


async def branding_obtener(session: AsyncSession) -> OrganizationBranding:
    """La fila de marca, creada si falta. Siempre hay exactamente una."""
    resultado = await session.execute(
        select(OrganizationBranding).where(OrganizationBranding.id == 1)
    )
    registro = resultado.scalar_one_or_none()
    if registro is None:
        registro = OrganizationBranding(id=1)
        session.add(registro)
        await session.commit()
    branding_dir().mkdir(parents=True, exist_ok=True)
    return registro


async def branding_guardar_textos(
    session: AsyncSession,
    app_name: str | None,
    login_message: str | None,
    limpiar_app_name: bool = False,
    limpiar_login_message: bool = False,
) -> OrganizationBranding:
    """Textos de marca aplicados por partes.

    Solo se toca el campo cuyo valor viene informado. None no borra; el
    vacio explicito limpia.
    """
    registro = await branding_obtener(session)
    if app_name is not None:
        registro.app_name = branding_normalizar_texto(app_name, 60)
    elif limpiar_app_name:
        registro.app_name = None
    if login_message is not None:
        registro.login_message = branding_normalizar_texto(login_message, 200)
    elif limpiar_login_message:
        registro.login_message = None
    await session.commit()
    return registro


async def branding_guardar_logo(
    session: AsyncSession, ranura: str, datos: bytes, extension: str
) -> OrganizationBranding:
    """Escribe el logo de forma atomica y apunta la columna a su fichero.

    Si la extension cambio, se borra el fichero anterior de la ranura. Si el
    commit falla, el fichero recien escrito se retira.
    """
    registro = await branding_obtener(session)
    columna = RANURAS[ranura]
    fichero = f"{_NOMBRE_FICHERO[ranura]}.{extension}"
    destino = branding_dir() / fichero
    temporal = destino.with_name(f".{fichero}.{os.getpid()}.tmp")

    try:
        temporal.write_bytes(datos)
        os.replace(temporal, destino)
    finally:
        temporal.unlink(missing_ok=True)

    antiguo = getattr(registro, columna)
    setattr(registro, columna, fichero)
    try:
        await session.commit()
    except BaseException:
        destino.unlink(missing_ok=True)
        raise
    # Sin huerfanos: el fichero de la extension anterior deja de existir.
    if antiguo is not None and antiguo != fichero:
        (branding_dir() / antiguo).unlink(missing_ok=True)
    return registro


async def branding_quitar_logo(session: AsyncSession, ranura: str) -> OrganizationBranding:
    """Borra el logo de la ranura y deja su columna a NULL."""
    registro = await branding_obtener(session)
    columna = RANURAS[ranura]
    fichero = getattr(registro, columna)
    setattr(registro, columna, None)
    await session.commit()
    if fichero is not None:
        (branding_dir() / fichero).unlink(missing_ok=True)
    return registro


def branding_url_logo(registro: OrganizationBranding, ranura: str) -> str | None:
    """URL del logo de la ranura con el mtime como cache-busting.

    None si no hay logo o el fichero no esta en disco (marca caida).
    """
    fichero = getattr(registro, RANURAS[ranura])
    if fichero is None:
        return None
    ruta = branding_dir() / fichero
    if not ruta.is_file():
        return None
    return f"/uploads/branding/{fichero}?v={int(ruta.stat().st_mtime)}"
