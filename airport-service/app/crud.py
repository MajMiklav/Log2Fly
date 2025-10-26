from sqlalchemy.orm import Session
from . import models, schemas

def get_airports(db: Session):
    return db.query(models.Airport).all()

def get_airport(db: Session, airport_id: int):
    return db.query(models.Airport).filter(models.Airport.id == airport_id).first()

def create_airport(db: Session, airport: schemas.AirportCreate):
    db_airport = models.Airport(**airport.dict())
    db.add(db_airport)
    db.commit()
    db.refresh(db_airport)
    return db_airport

def update_airport(db: Session, airport_id: int, airport: schemas.AirportCreate):
    db_airport = get_airport(db, airport_id)
    if db_airport:
        db_airport.name = airport.name
        db_airport.location = airport.location
        db.commit()
        db.refresh(db_airport)
    return db_airport

def delete_airport(db: Session, airport_id: int):
    db_airport = get_airport(db, airport_id)
    if not db_airport:
        return False
    db.delete(db_airport)
    db.commit()
    return True

# --- PLANE ---

def get_planes(db: Session):
    return db.query(models.Plane).all()

def get_plane(db: Session, plane_id: int):
    return db.query(models.Plane).filter(models.Plane.id == plane_id).first()

def create_plane(db: Session, plane: schemas.PlaneCreate):
    db_plane = models.Plane(**plane.dict())
    db.add(db_plane)
    db.commit()
    db.refresh(db_plane)
    return db_plane

def update_plane(db: Session, plane_id: int, plane: schemas.PlaneCreate):
    db_plane = get_plane(db, plane_id)
    if db_plane:
        db_plane.model = plane.model
        db_plane.capacity = plane.capacity
        db_plane.airport_id = plane.airport_id
        db.commit()
        db.refresh(db_plane)
    return db_plane

def delete_plane(db: Session, plane_id: int):
    db_plane = get_plane(db, plane_id)
    if not db_plane:
        return False
    db.delete(db_plane)
    db.commit()
    return True