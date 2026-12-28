import os
from getpass import getpass

import pymysql

db = pymysql.connect(host=os.getenv("DB_HOST", "127.0.0.1"), user=os.getenv("DB_USER", "app"),
                     password=os.getenv("DB_PASSWORD") or getpass("DB password: "),
                     database=os.getenv("DB_NAME", "profiles"), charset="utf8mb4", autocommit=True)
cur = db.cursor()
# حذف محدودیت قدیمی نوع راهکار (export/company/expert)
cur.execute("SELECT constraint_name FROM information_schema.table_constraints "
            "WHERE table_schema=DATABASE() AND table_name='solutions' AND constraint_type='CHECK'")
for (name,) in cur.fetchall():
    cur.execute(f"ALTER TABLE solutions DROP CHECK `{name}`")
print("database updated")
