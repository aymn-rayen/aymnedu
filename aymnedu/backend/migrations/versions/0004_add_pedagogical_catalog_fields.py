"""add pedagogical catalog fields: cycle, filiere, type_cours

Revision ID: 0004_add_pedagogical_catalog_fields
Revises: 0003_add_license_vouchers_and_superadmin
Create Date: 2026-11-29 04:55:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect


# revision identifiers, used by Alembic.
revision: str = '0004_add_pedagogical_catalog_fields'
down_revision: Union[str, Sequence[str], None] = '0003_add_license_vouchers_and_superadmin'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def _column_exists(table: str, column: str) -> bool:
    bind = op.get_bind()
    inspector = inspect(bind)
    cols = [c["name"] for c in inspector.get_columns(table)]
    return column in cols


def upgrade() -> None:
    # 1. Eleves table
    if not _column_exists("eleves", "cycle"):
        op.add_column("eleves", sa.Column("cycle", sa.String(50), nullable=True))
    if not _column_exists("eleves", "filiere"):
        op.add_column("eleves", sa.Column("filiere", sa.String(100), nullable=True))

    # 2. Groupes table
    if not _column_exists("groupes", "type_cours"):
        op.add_column("groupes", sa.Column("type_cours", sa.String(50), server_default="soutien_scolaire", nullable=True))
    if not _column_exists("groupes", "cycle"):
        op.add_column("groupes", sa.Column("cycle", sa.String(50), nullable=True))
    if not _column_exists("groupes", "filiere"):
        op.add_column("groupes", sa.Column("filiere", sa.String(100), nullable=True))


def downgrade() -> None:
    if _column_exists("groupes", "filiere"):
        op.drop_column("groupes", "filiere")
    if _column_exists("groupes", "cycle"):
        op.drop_column("groupes", "cycle")
    if _column_exists("groupes", "type_cours"):
        op.drop_column("groupes", "type_cours")

    if _column_exists("eleves", "filiere"):
        op.drop_column("eleves", "filiere")
    if _column_exists("eleves", "cycle"):
        op.drop_column("eleves", "cycle")
