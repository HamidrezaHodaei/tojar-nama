import json
import os
from getpass import getpass

import pymysql

db = pymysql.connect(host=os.getenv("DB_HOST", "127.0.0.1"), user=os.getenv("DB_USER", "app"),
                     password=os.getenv("DB_PASSWORD") or getpass("DB password: "),
                     database=os.getenv("DB_NAME", "profiles"), charset="utf8mb4", autocommit=True)
cur = db.cursor(pymysql.cursors.DictCursor)

cur.execute("SHOW FULL TABLES WHERE Table_type='BASE TABLE'")
backup = {}
for row in cur.fetchall():
    table = next(iter(row.values()))
    cur.execute(f"SELECT * FROM `{table}`")
    backup[table] = cur.fetchall()
with open("backup.json", "x", encoding="utf-8") as f:
    json.dump(backup, f, ensure_ascii=False, default=str)
print("backup.json saved")

skipped = False
for name in ("migrate_phones.sql", "migrate_v5.sql"):
    with open(os.path.join(os.path.dirname(__file__), name), encoding="utf-8") as f:
        for sql in filter(str.strip, f):
            if skipped and sql.startswith("UPDATE production"):
                continue
            try:
                cur.execute(sql)
                skipped = False
            except pymysql.MySQLError as e:
                if e.args[0] not in (1060, 1050):
                    raise
                skipped = True
print("database updated")
