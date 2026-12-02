"""Reglas puras de la marca de la organizacion: validacion y normalizacion.

Sin base de datos ni sistema de ficheros: el repositorio aplica lo que aqui
se decide. El tipo de imagen se detecta por los primeros bytes del fichero,
nunca por la extension ni el Content-Type, que el cliente puede falsificar.
"""

from __future__ import annotations

import xml.etree.ElementTree as ET

LOGO_PESO_MAX = 512 * 1024
"""Tope de peso de un logo, en bytes."""

LOGO_LADO_MAX = 1024
"""Tope de ancho y alto de un logo, en pixeles."""

EXTENSIONES = {"png", "jpg", "webp", "svg"}
"""Extensiones admitidas, sin punto."""


def branding_validar_logo(datos: bytes) -> str:
    """Comprueba que los bytes son un logo valido y devuelve su extension.

    Lanza ValueError con mensaje para el usuario si el peso, el tipo o las
    dimensiones no cumplen. La extension sale de los primeros bytes, no de lo
    que dice el cliente.
    """
    if len(datos) > LOGO_PESO_MAX:
        raise ValueError("El logo no puede superar 512 KB")

    if datos.startswith(b"\x89PNG\r\n\x1a\n"):
        _dimensiones_png(datos)
        return "png"

    if datos.startswith(b"\xff\xd8\xff"):
        _dimensiones_jpeg(datos)
        return "jpg"

    if datos[:4] == b"RIFF" and datos[8:12] == b"WEBP":
        _dimensiones_webp(datos)
        return "webp"

    if datos.lstrip()[:1] == b"<":
        texto = datos.decode("utf-8", errors="replace")
        if "<!DOCTYPE" in texto or "<!ENTITY" in texto:
            raise ValueError("El fichero no es una imagen valida (PNG, JPEG, WebP o SVG)")
        try:
            raiz = ET.fromstring(datos)
        except ET.ParseError:
            raise ValueError("El SVG no es valido") from None
        nombre = raiz.tag
        if nombre == "svg" or nombre.rsplit("}", 1)[-1] == "svg":
            return "svg"
        raise ValueError("El SVG no tiene una raiz <svg>")

    raise ValueError("El fichero no es una imagen valida (PNG, JPEG, WebP o SVG)")


def branding_normalizar_texto(valor: str | None, maximo: int) -> str | None:
    """Textos de marca: sin espacios sobrantes y recortados a su tope.

    None o vacio devuelven None, que es "no hay texto propio".
    """
    if valor is None:
        return None
    limpio = valor.strip()
    if not limpio:
        return None
    return limpio[:maximo]


def branding_extension_mime(ext: str) -> str:
    """Content-Type del logo segun su extension."""
    return {
        "png": "image/png",
        "jpg": "image/jpeg",
        "webp": "image/webp",
        "svg": "image/svg+xml",
    }[ext]


def _comprobar_dimensiones(ancho: int, alto: int) -> None:
    if ancho <= 0 or alto <= 0:
        raise ValueError("No se pudo leer el tamano de la imagen")
    if ancho > LOGO_LADO_MAX or alto > LOGO_LADO_MAX:
        raise ValueError("El logo no puede superar 1024 x 1024 px")


def _dimensiones_png(datos: bytes) -> None:
    # El primer chunk debe ser IHDR; su ancho y alto van en big-endian.
    if datos[12:16] != b"IHDR" or len(datos) < 24:
        raise ValueError("No se pudo leer el tamano de la imagen")
    ancho = int.from_bytes(datos[16:20], "big")
    alto = int.from_bytes(datos[20:24], "big")
    _comprobar_dimensiones(ancho, alto)


def _dimensiones_jpeg(datos: bytes) -> None:
    # Marcadores: 0xFF, tipo, longitud (2 bytes, incluye la longitud). El SOF
    # (0xC0-0xCF, menos DHT/JPG/DAC) trae alto y ancho en big-endian.
    i = 2
    while i + 4 <= len(datos):
        if datos[i] != 0xFF:
            break
        tipo = datos[i + 1]
        if tipo == 0xD8:  # SOI, sin longitud
            i += 2
            continue
        if 0xC0 <= tipo <= 0xCF and tipo not in (0xC4, 0xC8, 0xCC):
            if i + 7 <= len(datos):
                alto = int.from_bytes(datos[i + 3 : i + 5], "big")
                ancho = int.from_bytes(datos[i + 5 : i + 7], "big")
                _comprobar_dimensiones(ancho, alto)
                return
            break
        if len(datos) < i + 4 or tipo in (0x00, 0xFF):
            break
        i += 2 + int.from_bytes(datos[i + 2 : i + 4], "big")
    raise ValueError("No se pudo leer el tamano de la imagen")


def _dimensiones_webp(datos: bytes) -> None:
    # Chunk RIFF: 12..16 indica el formato; cada uno trae las dimensiones
    # de una forma distinta, siempre little-endian.
    if len(datos) < 30:
        raise ValueError("No se pudo leer el tamano de la imagen")
    chunk = datos[12:16]
    if chunk == b"VP8X":
        ancho = 1 + int.from_bytes(datos[24:27], "little")
        alto = 1 + int.from_bytes(datos[27:30], "little")
    elif chunk == b"VP8 ":
        ancho = int.from_bytes(datos[26:28], "little") & 0x3FFF
        alto = int.from_bytes(datos[28:30], "little") & 0x3FFF
    elif chunk == b"VP8L":
        ancho = 1 + (datos[21] | (datos[22] & 0x3F) << 8)
        alto = 1 + ((datos[22] >> 6) | datos[23] << 2 | (datos[24] & 0x0F) << 10)
    else:
        raise ValueError("No se pudo leer el tamano de la imagen")
    _comprobar_dimensiones(ancho, alto)
