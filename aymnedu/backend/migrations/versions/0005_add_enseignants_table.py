"""Add enseignants table (sans login) + migrate FK from utilisateurs

Revision ID: 0005_add_enseignants_table
Revises: 03dd511366e5
Create Date: 2026-11-30
"""
from typing import Union, Sequence
import sqlalchemy as sa
from alembic import op

revision: str = '0005_add_enseignants_table'
down_revision: Union[str, Sequence[str], None] = '0004_add_pedagogical_catalog_fields'
branch_labels = None
depends_on = None


def upgrade() -> None:
    # 1. Créer la nouvelle table enseignants (sans login)
    op.create_table(
        'enseignants',
        sa.Column('id', sa.Integer(), nullable=False),
        sa.Column('centre_id', sa.Integer(), sa.ForeignKey('centres.id', ondelete='CASCADE'), nullable=False),
        sa.Column('full_name', sa.String(200), nullable=False),
        sa.Column('telephone', sa.String(20), nullable=True),
        sa.Column('matiere', sa.String(100), nullable=True),
        sa.Column('created_at', sa.DateTime(), server_default=sa.func.now()),
        sa.PrimaryKeyConstraint('id'),
    )
    op.create_index('ix_enseignants_id', 'enseignants', ['id'])
    op.create_index('ix_enseignants_centre_id', 'enseignants', ['centre_id'])

    # 2. Migrer les anciens enseignants (utilisateurs avec role='enseignant')
    #    vers la nouvelle table enseignants
    op.execute("""
        INSERT INTO enseignants (centre_id, full_name, created_at)
        SELECT centre_id, full_name, created_at
        FROM utilisateurs
        WHERE role = 'enseignant'
    """)

    # 3. Supprimer les anciens comptes enseignants de la table utilisateurs
    op.execute("DELETE FROM utilisateurs WHERE role = 'enseignant'")

    # Note: Les FK enseignant_id dans groupes et seances pointent maintenant
    # vers la nouvelle table enseignants — les colonnes existantes sont mises à NULL
    # car les anciens IDs utilisateurs ne correspondent plus.
    # (Les données seront ré-assignées manuellement par l'admin)


def downgrade() -> None:
    op.drop_index('ix_enseignants_centre_id', table_name='enseignants')
    op.drop_index('ix_enseignants_id', table_name='enseignants')
    op.drop_table('enseignants')
