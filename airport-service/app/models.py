from sqlalchemy import Column, Integer, String, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

class Airport(Base):
    __tablename__ = "airports"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    location = Column(String, nullable=False)

    planes = relationship("Plane", back_populates="airport")

class Plane(Base):
    __tablename__ = "planes"

    id = Column(Integer, primary_key=True, index=True)
    model = Column(String, nullable=False)
    capacity = Column(Integer, nullable=False)
    airport_id = Column(Integer, ForeignKey("airports.id"))

    airport = relationship("Airport", back_populates="planes")
