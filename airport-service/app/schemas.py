from pydantic import BaseModel

# ---------- AIRPORT ----------

class AirportBase(BaseModel):
    name: str
    location: str

class AirportCreate(AirportBase):
    model_config = {
        "json_schema_extra": {
            "example": {
                "name": "Brnik",
                "location": "Ljubljana"
            }
        }
    }

class Airport(AirportBase):
    id: int
    # Pydantic v2
    model_config = {"from_attributes": True}

class AirportOut(Airport):
    pass


# ---------- PLANE ----------

class PlaneBase(BaseModel):
    model: str
    capacity: int
    airport_id: int

class PlaneCreate(PlaneBase):
    model_config = {
        "json_schema_extra": {
            "example": {
                "model": "Cessna 172",
                "capacity": 4,
                "airport_id": 1
            }
        }
    }

class Plane(PlaneBase):
    id: int
    model_config = {"from_attributes": True}

class PlaneOut(Plane):
    pass
