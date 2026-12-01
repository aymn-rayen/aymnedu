"""Add email column to enseignants table

Revision ID: 0006_add_enseignant_email
Revises: 0005_add_enseignants_table
Create Date: 2026-12-01
"""
from typing import Union, Sequence
import sqlalchemy as sa
from sqlalchemy import inspect
from alembic import op

revision: str = '0006_add_enseignant_email'
down_revision: Union[str, Sequence[str], None] = '0005_add_enseignants_table'
branch_labels = None
depends_on = None


def _column_exists(table: str, column: str) -> bool:
    bind = op.get_bind()
    inspector = inspect(bind)
    cols = [c["name"] for c in inspector.get_columns(table)]
    return column in cols


def upgrade() -> None:
    if not _column_exists('enseignants', 'email'):
        op.add_column('enseignants', sa.Column('email', sa.String(255), nullable=True))


def downgrade() -> None:
    if _column_exists('enseignants', 'email'):
        op.drop_column('enseignants', 'email')
