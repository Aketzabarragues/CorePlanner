"""Pruebas de la marca de la organizacion (FASE 1: solo backend).

Cubren el GET publico, el acceso por rol, la validacion de los logos por los
bytes (nunca por extension ni Content-Type), la sustitucion sin ficheros
huerfanos y las cabeceras de seguridad de /uploads. El directorio de uploads
queda redirigido al tmp de la prueba: nada toca backend/uploads/ real.
"""

from __future__ import annotations

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy import select
from sqlalchemy.ext.asyncio import async_sessionmaker

from backend.auth import hash_password
from backend.database import create_engine, get_db
from backend.main import StaticFilesSeguridad, app
from backend.models import Base, CompanyRole, OrganizationBranding, User
from backend.services import branding_repository

PASSWORD = "clave-de-prueba"

PNG_1x1 = (
    b"\x89PNG\r\n\x1a\n"
    + b"\x00\x00\x00\x0dIHDR"
    + (1).to_bytes(4, "big")
    + (1).to_bytes(4, "big")
    + b"\x08\x06\x00\x00\x00"
)
"""PNG de 1x1 con IHDR valido, el minimo que pasa la validacion."""

PNG_ANCHO_2048 = (
    b"\x89PNG\r\n\x1a\n"
    + b"\x00\x00\x00\x0dIHDR"
    + (2048).to_bytes(4, "big")
    + (1).to_bytes(4, "big")
    + b"\x08\x06\x00\x00\x00"
)
"""PNG con ancho fuera de tope: la cabecera se lee, la dimension no pasa."""


@pytest.fixture
async def client(monkeypatch, tmp_path):
    engine = create_engine("sqlite+aiosqlite:///:memory:")
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    factory = async_sessionmaker(engine, expire_on_commit=False)

    async def override_get_db():
        async with factory() as session:
            yield session

    app.dependency_overrides[get_db] = override_get_db
    monkeypatch.setattr(
        branding_repository, "branding_dir", lambda: tmp_path / "branding"
    )

    # El mount real apunta a backend/uploads: se redirige al tmp de la prueba
    # para que /uploads se pruebe sin tocar el directorio real.
    montaje = next(r for r in app.routes if getattr(r, "path", None) == "/uploads")
    original = montaje.app
    montaje.app = StaticFilesSeguridad(directory=tmp_path, check_dir=False)

    try:
        async with factory() as session:
            ids = await _seed(session)
        transport = ASGITransport(app=app)
        async with AsyncClient(transport=transport, base_url="http://test") as http:
            http.ids = ids
            http.tmp = tmp_path
            http.factory = factory
            yield http
    finally:
        montaje.app = original
        app.dependency_overrides.pop(get_db, None)
    await engine.dispose()


async def _seed(session) -> dict[str, int]:
    gerente = User(
        name="Gerente",
        email="gerente@example.com",
        hashed_password=hash_password(PASSWORD),
        company_role=CompanyRole.GERENTE.value,
    )
    tecnico = User(
        name="Tecnico",
        email="tecnico@example.com",
        hashed_password=hash_password(PASSWORD),
        company_role=CompanyRole.TECNICO.value,
    )
    session.add_all([gerente, tecnico])
    await session.commit()
    return {"gerente": gerente.id, "tecnico": tecnico.id}


async def _auth(client: AsyncClient, email: str) -> dict[str, str]:
    response = await client.post(
        "/api/auth/login", json={"email": email, "password": PASSWORD}
    )
    assert response.status_code == 200, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


async def _subir(
    client: AsyncClient,
    headers: dict[str, str],
    datos: bytes,
    name: str,
    content_type: str = "application/octet-stream",
    slot: str | None = None,
):
    params = {"slot": slot} if slot is not None else None
    return await client.post(
        "/api/branding/logo",
        headers=headers,
        params=params,
        files={"file": (name, datos, content_type)},
    )


async def _filas_de_marca(client: AsyncClient) -> list[OrganizationBranding]:
    async with client.factory() as session:
        resultado = await session.execute(select(OrganizationBranding))
        return list(resultado.scalars().all())


async def test_get_sin_token_es_publico_y_crea_la_fila(client: AsyncClient):
    response = await client.get("/api/branding")

    assert response.status_code == 200, response.text
    assert set(response.json()) == {
        "app_name",
        "logo_url",
        "login_logo_url",
        "login_message",
    }
    assert response.json() == {
        "app_name": None,
        "logo_url": None,
        "login_logo_url": None,
        "login_message": None,
    }

    # La fila id=1 se crea sola y no se duplica al repetir el GET.
    await client.get("/api/branding")
    filas = await _filas_de_marca(client)
    assert len(filas) == 1
    assert filas[0].id == 1


async def test_el_parche_y_el_logo_exigen_autenticacion(client: AsyncClient):
    assert (
        await client.patch("/api/branding", json={"app_name": "X"})
    ).status_code == 401
    assert (
        await _subir(client, {}, PNG_1x1, "logo.png")
    ).status_code == 401
    assert (
        await client.delete("/api/branding/logo")
    ).status_code == 401


async def test_el_tecnico_no_tocha_la_marca(client: AsyncClient):
    headers = await _auth(client, "tecnico@example.com")

    assert (
        await client.patch("/api/branding", headers=headers, json={"app_name": "X"})
    ).status_code == 403
    assert (
        await _subir(client, headers, PNG_1x1, "logo.png")
    ).status_code == 403
    assert (
        await client.delete("/api/branding/logo", headers=headers)
    ).status_code == 403


async def test_el_gerente_guarda_textos_y_el_get_publico_lo_devuelve(
    client: AsyncClient,
):
    headers = await _auth(client, "gerente@example.com")

    response = await client.patch(
        "/api/branding",
        headers=headers,
        json={"app_name": "  CorePlanner  "},
    )

    assert response.status_code == 200, response.text
    assert response.json()["app_name"] == "CorePlanner"
    # PATCH parcial: lo que no viene no se toca.
    publico = await client.get("/api/branding")
    assert publico.json()["app_name"] == "CorePlanner"
    assert publico.json()["login_message"] is None

    limpieza = await client.patch(
        "/api/branding", headers=headers, json={"login_message": ""}
    )
    assert limpieza.status_code == 200
    assert limpieza.json()["login_message"] is None


async def test_el_null_explicito_limpia_el_texto_y_lo_ausente_no_toca(
    client: AsyncClient,
):
    headers = await _auth(client, "gerente@example.com")
    await client.patch(
        "/api/branding",
        headers=headers,
        json={"app_name": "Acme", "login_message": "Bienvenido"},
    )

    # Null explicito: limpia el texto.
    limpio = await client.patch(
        "/api/branding", headers=headers, json={"app_name": None}
    )
    assert limpio.status_code == 200, limpio.text
    assert limpio.json()["app_name"] is None
    # El otro texto no se toca: el PATCH es parcial.
    assert limpio.json()["login_message"] == "Bienvenido"

    # Ausente: no toca nada.
    parcial = await client.patch(
        "/api/branding", headers=headers, json={"login_message": "Hola"}
    )
    assert parcial.status_code == 200
    assert parcial.json()["app_name"] is None
    assert parcial.json()["login_message"] == "Hola"


async def test_una_subida_valida_guarda_el_fichero_y_devuelve_la_url(
    client: AsyncClient,
):
    headers = await _auth(client, "gerente@example.com")

    response = await _subir(client, headers, PNG_1x1, "cualquier-nombre.png")

    assert response.status_code == 200, response.text
    url = response.json()["logo_url"]
    assert url is not None
    assert url.startswith("/uploads/branding/logo.png?v=")
    assert (client.tmp / "branding" / "logo.png").is_file()
    assert (client.tmp / "branding" / "logo.png").read_bytes() == PNG_1x1


async def test_rechaza_lo_que_no_es_imagen(client: AsyncClient):
    headers = await _auth(client, "gerente@example.com")

    # Texto renombrado a .png con Content-Type de imagen: los bytes mandan.
    r = await _subir(
        client, headers, b"hola mundo", "logo.png", "image/png"
    )
    assert r.status_code == 422, r.text
    assert "no es una imagen valida" in r.json()["detail"]

    # PNG con cabecera falsa: no lleva IHDR.
    r = await _subir(
        client,
        headers,
        b"\x89PNG\r\n\x1a\n" + b"\x00\x00\x00\x0dXDRF" + b"\x00" * 12,
        "logo.png",
    )
    assert r.status_code == 422, r.text
    assert "tamano de la imagen" in r.json()["detail"]

    # PNG con ancho fuera de tope.
    r = await _subir(client, headers, PNG_ANCHO_2048, "logo.png")
    assert r.status_code == 422, r.text
    assert "1024 x 1024" in r.json()["detail"]

    # SVG sin raiz <svg>.
    r = await _subir(client, headers, b"<rect width='1' height='1'/>", "logo.svg")
    assert r.status_code == 422, r.text
    assert "raiz <svg>" in r.json()["detail"]

    # SVG con DOCTYPE.
    r = await _subir(
        client,
        headers,
        b"<!DOCTYPE svg><svg xmlns='http://www.w3.org/2000/svg'/>",
        "logo.svg",
    )
    assert r.status_code == 422, r.text
    assert "no es una imagen valida" in r.json()["detail"]

    # Peso por encima del tope.
    r = await _subir(
        client,
        headers,
        PNG_1x1 + b"\x00" * (512 * 1024 + 1),
        "logo.png",
    )
    assert r.status_code == 422, r.text
    assert "512 KB" in r.json()["detail"]


async def test_sustituir_png_por_svg_deja_un_solo_fichero(client: AsyncClient):
    headers = await _auth(client, "gerente@example.com")

    assert (
        await _subir(client, headers, PNG_1x1, "logo.png")
    ).status_code == 200
    respuesta = await _subir(
        client, headers, b"<svg xmlns='http://www.w3.org/2000/svg'/>", "logo.svg"
    )
    assert respuesta.status_code == 200, respuesta.text

    ficheros = sorted(p.name for p in (client.tmp / "branding").iterdir())
    assert ficheros == ["logo.svg"]
    assert respuesta.json()["logo_url"].startswith("/uploads/branding/logo.svg?v=")
    filas = await _filas_de_marca(client)
    assert len(filas) == 1


async def test_la_ranura_login_es_independiente_de_la_app(client: AsyncClient):
    headers = await _auth(client, "gerente@example.com")

    assert (
        await _subir(
            client,
            headers,
            b"<svg xmlns='http://www.w3.org/2000/svg'/>",
            "login.svg",
            slot="login",
        )
    ).status_code == 200
    assert (
        await _subir(client, headers, PNG_1x1, "logo.png")
    ).status_code == 200

    ficheros = sorted(p.name for p in (client.tmp / "branding").iterdir())
    assert ficheros == ["login.svg", "logo.png"]
    publico = (await client.get("/api/branding")).json()
    assert publico["logo_url"].startswith("/uploads/branding/logo.png?v=")
    assert publico["login_logo_url"].startswith("/uploads/branding/login.svg?v=")


async def test_borrar_el_logo_quita_fichero_y_url(client: AsyncClient):
    headers = await _auth(client, "gerente@example.com")

    assert (await _subir(client, headers, PNG_1x1, "logo.png")).status_code == 200
    borrado = await client.delete("/api/branding/logo", headers=headers)
    assert borrado.status_code == 204

    assert not (client.tmp / "branding" / "logo.png").exists()
    publico = (await client.get("/api/branding")).json()
    assert publico["logo_url"] is None


async def test_un_svg_invalido_no_deja_fichero(client: AsyncClient):
    headers = await _auth(client, "gerente@example.com")

    respuesta = await _subir(client, headers, b"<svg", "logo.svg")

    assert respuesta.status_code == 422
    assert "no es valido" in respuesta.json()["detail"]
    assert not (client.tmp / "branding").exists() or not list(
        (client.tmp / "branding").iterdir()
    )


async def test_el_upload_deja_cabeceras_de_seguridad(client: AsyncClient):
    (client.tmp / "branding").mkdir(parents=True, exist_ok=True)
    (client.tmp / "branding" / "logo.svg").write_bytes(
        b"<svg xmlns='http://www.w3.org/2000/svg'/>"
    )

    response = await client.get("/uploads/branding/logo.svg")

    assert response.status_code == 200
    assert response.headers["content-security-policy"] == (
        "default-src 'none'; style-src 'unsafe-inline'; sandbox"
    )
    assert response.headers["x-content-type-options"] == "nosniff"
