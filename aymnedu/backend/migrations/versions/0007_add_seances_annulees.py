"""Add seances_annulees table

Revision ID: 0007_add_seances_annulees
Revises: 0006_add_enseignant_email
Create Date: 2026-12-01
"""
from typing import Union, Sequence
import sqlalchemy as sa
from sqlalchemy import inspect
from alembic import op

revision: str = '0007_add_seances_annulees'
down_revision: Union[str, Sequence[str], None] = '0006_add_enseignant_email'
branch_labels = None
depends_on = None


def _table_exists(table: str) -> bool:
    bind = op.get_bind()
    inspector = inspect(bind)
    return table in inspector.get_table_names()


def upgrade() -> None:
    if not _table_exists('seances_annulees'):
        op.create_table(
            'seances_annulees',
            sa.Column('id', sa.Integer(), nullable=False),
            sa.Column('centre_id', sa.Integer(), sa.ForeignKey('centres.id', ondelete='CASCADE'), nullable=False),
            sa.Column('groupe_id', sa.Integer(), sa.ForeignKey('groupes.id', ondelete='CASCADE'), nullable=False),
            sa.Column('date_seance', sa.Date(), nullable=False),
            sa.PrimaryKeyConstraint('id'),
            sa.UniqueConstraint('groupe_id', 'date_seance', name='uq_seance_annulee_groupe_date'),
        )
        op.create_index('ix_seances_annulees_id', 'seances_annulees', ['id'])
        op.create_index('ix_seances_annulees_centre_id', 'seances_annulees', ['centre_id'])
        op.create_index('ix_seances_annulees_groupe_id', 'seances_annulees', ['groupe_id'])


def downgrade() -> None:
    if _table_exists('seances_annulees'):
        op.drop_table('seances_annulees')
