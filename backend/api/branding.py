"""Endpoints de la marca de la organizacion.

GET es la unica ruta publica de la API: la pantalla de acceso lo necesita
antes de autenticar. El resto es del gerente, porque es el que configura la
organizacion.
"""

from __future__ import annotations

from fastapi import APIRouter, Depends, File, HTTPException, Query, UploadFile, status

from ..models import OrganizationBranding
from ..schemas import BrandingOut, BrandingUpdate
from ..security import SessionDep, require_manager
from ..services import branding_repository
from ..services.branding import LOGO_PESO_MAX, branding_validar_logo

router = APIRouter(prefix="/branding", tags=["branding"])


def _salida(registro: OrganizationBranding) -> BrandingOut:
    return BrandingOut(
        app_name=registro.app_name,
        logo_url=branding_repository.branding_url_logo(registro, "app"),
        login_logo_url=branding_repository.branding_url_logo(registro, "login"),
        login_message=registro.login_message,
    )


@router.get("", response_model=BrandingOut)
async def get_branding(session: SessionDep) -> BrandingOut:
    """Marca de la organizacion, publica para la pantalla de acceso."""
    registro = await branding_repository.branding_obtener(session)
    return _salida(registro)


@router.patch("", response_model=BrandingOut, dependencies=[Depends(require_manager())])
async def update_branding(
    session: SessionDep, cambios: BrandingUpdate
) -> BrandingOut:
    """Textos de marca por partes: solo lo que viene en el body."""
    # `exclude_unset` separa lo ausente de lo explicito: lo ausente no se
    # toca, el vacio y el null explicito limpian el texto.
    presentes = cambios.model_dump(exclude_unset=True)
    registro = await branding_repository.branding_guardar_textos(
        session,
        app_name=presentes["app_name"] if "app_name" in presentes else None,
        login_message=presentes["login_message"] if "login_message" in presentes else None,
        limpiar_app_name="app_name" in presentes and presentes["app_name"] is None,
        limpiar_login_message=(
            "login_message" in presentes and presentes["login_message"] is None
        ),
    )
    return _salida(registro)


@router.post(
    "/logo", response_model=BrandingOut, dependencies=[Depends(require_manager())]
)
async def upload_logo(
    session: SessionDep,
    file: UploadFile = File(...),
    slot: str = Query("app", pattern="^(app|login)$"),
) -> BrandingOut:
    """Logo de la ranura indicada, validado por los bytes, no por el nombre."""
    datos = await file.read(LOGO_PESO_MAX + 1)
    if len(datos) > LOGO_PESO_MAX:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="El logo no puede superar 512 KB",
        )
    try:
        extension = branding_validar_logo(datos)
    except ValueError as err:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT, detail=str(err)
        ) from None
    registro = await branding_repository.branding_guardar_logo(
        session, slot, datos, extension
    )
    return _salida(registro)


@router.delete(
    "/logo",
    status_code=status.HTTP_204_NO_CONTENT,
    dependencies=[Depends(require_manager())],
)
async def remove_logo(
    session: SessionDep,
    slot: str = Query("app", pattern="^(app|login)$"),
) -> None:
    """Quita el logo de la ranura: el fichero y su columna."""
    await branding_repository.branding_quitar_logo(session, slot)
