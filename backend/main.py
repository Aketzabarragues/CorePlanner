"""Aplicacion FastAPI de CorePlanner."""

from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from starlette.responses import Response
from starlette.types import Scope

from .api import (
    activity,
    auth,
    branding,
    capacity_incidents,
    capacity_policies,
    departments,
    dependencies,
    gantt,
    kanban,
    me,
    members,
    my_work,
    non_working_days,
    overview,
    people,
    projects,
    roles,
    skills,
    task_statuses,
    tasks,
    users,
    work_calendar,
)
from .config import get_settings
from .database import create_all, dispose_engine, engine
from .migrations import apply_migrations

settings = get_settings()

UPLOADS_DIR = settings.uploads_dir
BRANDING_DIR = UPLOADS_DIR / "branding"
"""Los logos de marca viven en una subcarpeta de los uploads."""

# El mount exige que el directorio exista: se crea aqui y se repite en el
# lifespan por si se borra entre arranques.
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
BRANDING_DIR.mkdir(parents=True, exist_ok=True)


class StaticFilesSeguridad(StaticFiles):
    """Ficheros estaticos con cabeceras que limitan un SVG same-origin.

    Un logo SVG servido desde el propio origen no podria ejecutar scripts ni
    leer el sitio si el navegador abriera su contenido.
    """

    def file_response(
        self,
        full_path: os.PathLike,
        stat_result: os.stat_result,
        scope: Scope,
        status_code: int = 200,
    ) -> Response:
        respuesta = super().file_response(full_path, stat_result, scope, status_code)
        respuesta.headers["Content-Security-Policy"] = (
            "default-src 'none'; style-src 'unsafe-inline'; sandbox"
        )
        respuesta.headers["X-Content-Type-Options"] = "nosniff"
        return respuesta


@asynccontextmanager
async def lifespan(app: FastAPI):
    await create_all()
    await apply_migrations(engine)
    UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
    BRANDING_DIR.mkdir(parents=True, exist_ok=True)
    yield
    await dispose_engine()


app = FastAPI(
    title=settings.app_name,
    version="0.1.0",
    description="Gestor ligero de capacidad para equipos de ingenieria.",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix=settings.api_prefix)
app.include_router(capacity_incidents.router, prefix=settings.api_prefix)
app.include_router(capacity_policies.router, prefix=settings.api_prefix)
app.include_router(me.router, prefix=settings.api_prefix)
app.include_router(users.router, prefix=settings.api_prefix)
app.include_router(roles.router, prefix=settings.api_prefix)
app.include_router(projects.router, prefix=settings.api_prefix)
app.include_router(overview.router, prefix=settings.api_prefix)
app.include_router(my_work.router, prefix=settings.api_prefix)
app.include_router(task_statuses.router, prefix=settings.api_prefix)
app.include_router(tasks.router, prefix=settings.api_prefix)
app.include_router(dependencies.router, prefix=settings.api_prefix)
app.include_router(members.router, prefix=settings.api_prefix)
app.include_router(gantt.router, prefix=settings.api_prefix)
app.include_router(kanban.router, prefix=settings.api_prefix)
app.include_router(departments.router, prefix=settings.api_prefix)
app.include_router(people.router, prefix=settings.api_prefix)
app.include_router(skills.router, prefix=settings.api_prefix)
app.include_router(non_working_days.router, prefix=settings.api_prefix)
app.include_router(work_calendar.router, prefix=settings.api_prefix)
app.include_router(activity.router, prefix=settings.api_prefix)
app.include_router(branding.router, prefix=settings.api_prefix)

# Ficheros subidos: logos de marca. El directorio existe: se creo arriba,
# antes del mount, que lo exige.
app.mount("/uploads", StaticFilesSeguridad(directory=UPLOADS_DIR), name="uploads")


@app.get("/health", tags=["sistema"])
async def health() -> dict[str, str]:
    return {"status": "ok"}
