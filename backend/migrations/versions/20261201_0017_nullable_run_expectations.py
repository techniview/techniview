"""Allow practice executions without expected output."""

import sqlalchemy as sa
from alembic import op
from sqlalchemy.dialects import mysql

revision = "20261201_0017"
down_revision = "20261030_0016"
branch_labels = None
depends_on = None


def upgrade() -> None:
    text_type = sa.Text().with_variant(mysql.MEDIUMTEXT(), "mysql")
    op.alter_column(
        "submission_case_results",
        "expected_output",
        existing_type=text_type,
        nullable=True,
    )
    op.alter_column(
        "submission_case_results",
        "execution_expected_output",
        existing_type=text_type,
        nullable=True,
    )


def downgrade() -> None:
    op.execute(
        sa.text(
            "UPDATE submission_case_results "
            "SET expected_output = '' WHERE expected_output IS NULL"
        )
    )
    op.execute(
        sa.text(
            "UPDATE submission_case_results "
            "SET execution_expected_output = '' "
            "WHERE execution_expected_output IS NULL"
        )
    )
    text_type = sa.Text().with_variant(mysql.MEDIUMTEXT(), "mysql")
    op.alter_column(
        "submission_case_results",
        "execution_expected_output",
        existing_type=text_type,
        nullable=False,
    )
    op.alter_column(
        "submission_case_results",
        "expected_output",
        existing_type=text_type,
        nullable=False,
    )
