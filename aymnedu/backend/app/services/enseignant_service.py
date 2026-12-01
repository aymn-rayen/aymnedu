from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models import Enseignant
from app.schemas.enseignant import EnseignantCreate, EnseignantUpdate


def list_enseignants(db: Session, centre_id: int) -> list[Enseignant]:
    return db.query(Enseignant).filter(
        Enseignant.centre_id == centre_id
    ).all()


def create_enseignant(db: Session, centre_id: int, data: EnseignantCreate) -> Enseignant:
    enseignant = Enseignant(
        full_name=data.full_name,
        telephone=data.telephone,
        email=data.email,
        matiere=data.matiere,
        centre_id=centre_id,
    )
    db.add(enseignant)
    db.commit()
    db.refresh(enseignant)
    return enseignant


def update_enseignant(db: Session, centre_id: int, enseignant_id: int, data: EnseignantUpdate) -> Enseignant:
    enseignant = db.query(Enseignant).filter(
        Enseignant.id == enseignant_id,
        Enseignant.centre_id == centre_id
    ).first()
    if not enseignant:
        raise HTTPException(status_code=404, detail="Enseignant non trouvé")
    if data.full_name is not None:
        enseignant.full_name = data.full_name
    if data.telephone is not None:
        enseignant.telephone = data.telephone
    if "email" in data.model_fields_set:
        enseignant.email = data.email
    if data.matiere is not None:
        enseignant.matiere = data.matiere
    db.commit()
    db.refresh(enseignant)
    return enseignant


def delete_enseignant(db: Session, centre_id: int, enseignant_id: int) -> None:
    enseignant = db.query(Enseignant).filter(
        Enseignant.id == enseignant_id,
        Enseignant.centre_id == centre_id
    ).first()
    if not enseignant:
        raise HTTPException(status_code=404, detail="Enseignant non trouvé")
    db.delete(enseignant)
    db.commit()
