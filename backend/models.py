from typing import Optional
from pydantic import BaseModel, Field


class AngelBase(BaseModel):
    name: str = Field(..., min_length=1)
    status: str = Field(default="Ready")  # Ready, Dressing, On Runway, Finished
    experience_years: int = Field(default=1, ge=0)
    wings_qualified: bool = Field(default=False)


class AngelCreate(AngelBase):
    pass


class AngelUpdate(BaseModel):
    name: Optional[str] = Field(default=None, min_length=1)
    status: Optional[str] = None
    experience_years: Optional[int] = Field(default=None, ge=0)
    wings_qualified: Optional[bool] = None


class WingsBase(BaseModel):
    title: str = Field(..., min_length=1)
    weight_lbs: float = Field(..., gt=0)
    theme_collection: str = Field(..., min_length=1)
    is_assigned: bool = Field(default=False)


class WingsCreate(WingsBase):
    pass


class WingsUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1)
    weight_lbs: Optional[float] = Field(default=None, gt=0)
    theme_collection: Optional[str] = Field(default=None, min_length=1)
    is_assigned: Optional[bool] = None


class SegmentBase(BaseModel):
    title: str = Field(..., min_length=1)
    musical_artist: str = Field(..., min_length=1)
    order_sequence: int = Field(..., ge=1)
    status: str = Field(default="Upcoming")  # Upcoming, Live, Done


class SegmentCreate(SegmentBase):
    pass


class SegmentUpdate(BaseModel):
    title: Optional[str] = Field(default=None, min_length=1)
    musical_artist: Optional[str] = Field(default=None, min_length=1)
    order_sequence: Optional[int] = Field(default=None, ge=1)
    status: Optional[str] = None


class LookBase(BaseModel):
    segment_id: int
    angel_id: int
    wings_id: Optional[int] = None
    walk_order: int = Field(..., ge=1)
    walk_status: str = Field(default="Queued")  # Queued, Walking, Done


class LookCreate(LookBase):
    pass


class LookUpdate(BaseModel):
    segment_id: Optional[int] = None
    angel_id: Optional[int] = None
    wings_id: Optional[int] = None
    walk_order: Optional[int] = Field(default=None, ge=1)
    walk_status: Optional[str] = None


class LoginRequest(BaseModel):
    crew_id: str
    passcode: str
    role: str = "Show Director"


class RegisterRequest(BaseModel):
    full_name: str
    crew_email: str
    role: str = "Wardrobe Stylist"
    passcode: str
