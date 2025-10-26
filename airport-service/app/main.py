# app/main.py
from fastapi import FastAPI, Depends, HTTPException, Security, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from sqlalchemy.orm import Session

from . import models, schemas, crud, auth
from .database import SessionLocal, engine, Base

app = FastAPI(
    title="Airport Service",
    version="1.0.0",
    description=(
        "CRUD za letališča in letala. "
        "Za zaščitene rute uporabi Authorization header: `Bearer <JWT>`.\n\n"
        "Ta storitev se povezuje na `user-service` za preverjanje uporabnika."
    ),
    openapi_tags=[
        {"name": "Health", "description": "Stanje storitve"},
        {"name": "Airports", "description": "Operacije nad letališči"},
        {"name": "Planes", "description": "Operacije nad letali"},
    ],
)

security = HTTPBearer()  # pokaže “Authorize” v /docs

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ustvari tabele ob zagonu
Base.metadata.create_all(bind=engine)

# Health
@app.get(
    "/",
    tags=["Health"],
    responses={
        200: {
            "description": "OK",
            "content": {"application/json": {"example": {"message": "Airport Service is running 🚀"}}},
        }
    },
)
def health():
    return {"message": "Airport Service is running 🚀"}

# Dependency za DB session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# ------------------ AIRPORT ROUTES ------------------ #

@app.get(
    "/airports",
    response_model=list[schemas.AirportOut],
    tags=["Airports"],
    responses={
        200: {
            "description": "Seznam letališč",
            "content": {"application/json": {"example": [{"id": 1, "name": "Brnik", "location": "Ljubljana"}]}},
        },
        500: {"description": "Napaka strežnika"},
    },
)
def list_airports(db: Session = Depends(get_db)):
    return crud.get_airports(db)


@app.get(
    "/airports/{airport_id}",
    response_model=schemas.AirportOut,
    tags=["Airports"],
    responses={
        200: {
            "description": "Najdeno",
            "content": {"application/json": {"example": {"id": 1, "name": "Brnik", "location": "Ljubljana"}}},
        },
        404: {"description": "Letališče ne obstaja", "content": {"application/json": {"example": {"detail": "Letališče ne obstaja"}}}},
    },
)
def get_airport(airport_id: int, db: Session = Depends(get_db)):
    airport = crud.get_airport(db, airport_id)
    if not airport:
        raise HTTPException(status_code=404, detail="Letališče ne obstaja")
    return airport


@app.post(
    "/airports",
    response_model=schemas.AirportOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Airports"],
    responses={
        201: {
            "description": "Ustvarjeno",
            "content": {"application/json": {"example": {"id": 2, "name": "Maribor", "location": "Slovenija"}}},
        },
        400: {"description": "Slab vnos", "content": {"application/json": {"example": {"detail": "Bad Request"}}}},
        401: {"description": "Neavtorizirano", "content": {"application/json": {"example": {"detail": "Invalid token"}}}},
        500: {"description": "Napaka strežnika"},
    },
)
def create_airport(
    airport: schemas.AirportCreate,
    token: HTTPAuthorizationCredentials = Security(security),     # prikaže “Authorize”
    current_user=Depends(auth.get_current_user),                  # preveri JWT prek user-service
    db: Session = Depends(get_db),
):
    return crud.create_airport(db, airport)


@app.put(
    "/airports/{airport_id}",
    response_model=schemas.AirportOut,
    tags=["Airports"],
    responses={
        200: {"description": "Posodobljeno"},
        400: {"description": "Slab vnos"},
        401: {"description": "Neavtorizirano"},
        404: {"description": "Letališče ne obstaja", "content": {"application/json": {"example": {"detail": "Letališče ne obstaja"}}}},
    },
)
def update_airport(
    airport_id: int,
    airport: schemas.AirportCreate,
    token: HTTPAuthorizationCredentials = Security(security),
    current_user=Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    updated = crud.update_airport(db, airport_id, airport)
    if not updated:
        raise HTTPException(status_code=404, detail="Letališče ne obstaja")
    return updated


@app.delete(
    "/airports/{airport_id}",
    tags=["Airports"],
    responses={
        200: {"description": "Izbrisano", "content": {"application/json": {"example": {"success": True}}}},
        401: {"description": "Neavtorizirano"},
        404: {"description": "Letališče ne obstaja", "content": {"application/json": {"example": {"detail": "Letališče ne obstaja"}}}},
    },
)
def delete_airport(
    airport_id: int,
    token: HTTPAuthorizationCredentials = Security(security),
    current_user=Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    deleted = crud.delete_airport(db, airport_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Letališče ne obstaja")
    return {"success": True}


# ------------------ PLANE ROUTES ------------------ #

@app.get(
    "/planes",
    response_model=list[schemas.PlaneOut],
    tags=["Planes"],
    responses={
        200: {
            "description": "Seznam letal",
            "content": {"application/json": {"example": [{"id": 1, "model": "Cessna 172", "capacity": 4, "airport_id": 1}]}}
        },
        500: {"description": "Napaka strežnika"},
    },
)
def list_planes(db: Session = Depends(get_db)):
    return crud.get_planes(db)


@app.get(
    "/planes/{plane_id}",
    response_model=schemas.PlaneOut,
    tags=["Planes"],
    responses={
        200: {"description": "Najdeno", "content": {"application/json": {"example": {"id": 1, "model": "Cessna 172", "capacity": 4, "airport_id": 1}}}},
        404: {"description": "Letalo ne obstaja", "content": {"application/json": {"example": {"detail": "Letalo ne obstaja"}}}},
    },
)
def get_plane(plane_id: int, db: Session = Depends(get_db)):
    plane = crud.get_plane(db, plane_id)
    if not plane:
        raise HTTPException(status_code=404, detail="Letalo ne obstaja")
    return plane


@app.post(
    "/planes",
    response_model=schemas.PlaneOut,
    status_code=status.HTTP_201_CREATED,
    tags=["Planes"],
    responses={
        201: {"description": "Ustvarjeno", "content": {"application/json": {"example": {"id": 2, "model": "Piper PA-28", "capacity": 4, "airport_id": 1}}}},
        400: {"description": "Slab vnos"},
        401: {"description": "Neavtorizirano"},
        500: {"description": "Napaka strežnika"},
    },
)
def create_plane(
    plane: schemas.PlaneCreate,
    token: HTTPAuthorizationCredentials = Security(security),
    current_user=Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    return crud.create_plane(db, plane)


@app.put(
    "/planes/{plane_id}",
    response_model=schemas.PlaneOut,
    tags=["Planes"],
    responses={
        200: {"description": "Posodobljeno"},
        400: {"description": "Slab vnos"},
        401: {"description": "Neavtorizirano"},
        404: {"description": "Letalo ne obstaja"},
    },
)
def update_plane(
    plane_id: int,
    plane: schemas.PlaneCreate,
    token: HTTPAuthorizationCredentials = Security(security),
    current_user=Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    updated = crud.update_plane(db, plane_id, plane)
    if not updated:
        raise HTTPException(status_code=404, detail="Letalo ne obstaja")
    return updated


@app.delete(
    "/planes/{plane_id}",
    tags=["Planes"],
    responses={
        200: {"description": "Izbrisano", "content": {"application/json": {"example": {"success": True}}}},
        401: {"description": "Neavtorizirano"},
        404: {"description": "Letalo ne obstaja"},
    },
)
def delete_plane(
    plane_id: int,
    token: HTTPAuthorizationCredentials = Security(security),
    current_user=Depends(auth.get_current_user),
    db: Session = Depends(get_db),
):
    deleted = crud.delete_plane(db, plane_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Letalo ne obstaja")
    return {"success": True}
