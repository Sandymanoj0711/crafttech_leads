"""baseline and widen text columns + indexes

Revision ID: 0001_baseline
Revises:
Create Date: 2026-12-12
"""
from alembic import op

revision = "0001_baseline"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    stmts = [
        "ALTER TABLE businesses ALTER COLUMN address TYPE TEXT",
        "ALTER TABLE businesses ALTER COLUMN website TYPE TEXT",
        "ALTER TABLE businesses ALTER COLUMN name TYPE TEXT",
        "ALTER TABLE businesses ALTER COLUMN category TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN address TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN website TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN name TYPE TEXT",
        "ALTER TABLE colleges ALTER COLUMN category TYPE TEXT",
        "CREATE INDEX IF NOT EXISTS ix_colleges_district_first_seen ON colleges (district, first_seen_at DESC)",
        "CREATE INDEX IF NOT EXISTS ix_businesses_district_first_seen ON businesses (district, first_seen_at DESC)",
    ]
    for stmt in stmts:
        op.execute(stmt)


def downgrade() -> None:
    op.execute("DROP INDEX IF EXISTS ix_colleges_district_first_seen")
    op.execute("DROP INDEX IF EXISTS ix_businesses_district_first_seen")
