"""Add period-specific export planning fields without changing existing records."""

import os
from getpass import getpass

import pymysql


db = pymysql.connect(
    host=os.getenv("DB_HOST", "127.0.0.1"),
    user=os.getenv("DB_USER", "app"),
    password=os.getenv("DB_PASSWORD") or getpass("DB password: "),
    database=os.getenv("DB_NAME", "profiles"),
    charset="utf8mb4",
    autocommit=True,
)
cur = db.cursor()

cur.execute(
    "CREATE TABLE IF NOT EXISTS export_plans ("
    "id INT AUTO_INCREMENT PRIMARY KEY, "
    "company_id INT NOT NULL, "
    "proposal TEXT, potential_products TEXT, target_markets TEXT, entry_barriers TEXT, "
    "capacity_actions TEXT, finance_needs TEXT, infra_needs TEXT, gov_support TEXT, "
    "expected_growth VARCHAR(100), priority VARCHAR(20), expert_note TEXT, "
    "FOREIGN KEY(company_id) REFERENCES companies(id)) CHARACTER SET utf8mb4"
)

columns = {
    "period": "VARCHAR(20) NOT NULL DEFAULT 'legacy'",
    "war_actions": "TEXT NULL",
    "war_products": "TEXT NULL",
    "war_markets": "TEXT NULL",
    "war_disruptions": "TEXT NULL",
    "war_logistics": "TEXT NULL",
    "war_supply_actions": "TEXT NULL",
    "war_finance_needs": "TEXT NULL",
    "war_support": "TEXT NULL",
    "war_expected_exports": "VARCHAR(100) NULL",
    "war_priority": "VARCHAR(20) NULL",
    "war_timeline": "VARCHAR(30) NULL",
    "war_expert_note": "TEXT NULL",
    "postwar_proposal": "TEXT NULL",
    "postwar_products": "TEXT NULL",
    "postwar_target_markets": "TEXT NULL",
    "postwar_market_requirements": "TEXT NULL",
    "postwar_capacity_actions": "TEXT NULL",
    "postwar_distribution": "TEXT NULL",
    "postwar_finance_needs": "TEXT NULL",
    "postwar_infra_needs": "TEXT NULL",
    "postwar_gov_support": "TEXT NULL",
    "postwar_expected_growth": "VARCHAR(100) NULL",
    "postwar_priority": "VARCHAR(20) NULL",
    "postwar_timeline": "VARCHAR(30) NULL",
    "postwar_expert_note": "TEXT NULL",
}

cur.execute(
    "SELECT column_name FROM information_schema.columns "
    "WHERE table_schema=DATABASE() AND table_name='export_plans'"
)
existing = {row[0] for row in cur.fetchall()}
for name, definition in columns.items():
    if name not in existing:
        cur.execute(f"ALTER TABLE export_plans ADD COLUMN `{name}` {definition}")

# New category-specific records do not populate the legacy proposal column.
cur.execute("ALTER TABLE export_plans MODIFY proposal TEXT NULL")

print("export_plans schema updated; existing records retained as period='legacy'.")
cur.close()
db.close()
