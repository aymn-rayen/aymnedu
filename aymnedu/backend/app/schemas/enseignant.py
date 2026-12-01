from pydantic import BaseModel, ConfigDict, field_validator
from typing import Optional


def _empty_to_none(v: Optional[str]) -> Optional[str]:
    if isinstance(v, str):
        v = v.strip()
        return v or None
    return v


class EnseignantCreate(BaseModel):
    full_name: str
    telephone: Optional[str] = None
    email: Optional[str] = None
    matiere: Optional[str] = None

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: Optional[str]) -> Optional[str]:
        return _empty_to_none(v)


class EnseignantUpdate(BaseModel):
    full_name: Optional[str] = None
    telephone: Optional[str] = None
    email: Optional[str] = None
    matiere: Optional[str] = None

    @field_validator("email", mode="before")
    @classmethod
    def normalize_email(cls, v: Optional[str]) -> Optional[str]:
        return _empty_to_none(v)


class EnseignantOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    telephone: Optional[str] = None
    email: Optional[str] = None
    matiere: Optional[str] = None
