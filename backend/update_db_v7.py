import os
from getpass import getpass

import pymysql

# فصل بررسی ← گروه اصلی ← زمینه فعالیت (برگرفته از «برنامه مصاحبه‌ها»)
TREE = {
 "کالاهای منتخب صنعتی": {
  "صنعت مصنوعات پلاستیک": [
   "لوازم پلاستیکی منزل",
   "سایر محصولات پلاستیکی",
   "کیسه‌های بسته بندی"
  ],
  "فرش، گلیم و موکت": [
   "برخی فرش‌ها و موکت‌ها",
   "فرش دستباف",
   "گلیم‌های پشمی"
  ],
  "پلیمر و گرانول": [
   "ورق اتیلن پروپیلن و پلیمرهای دیگر",
   "کفش و دمپایی پلاستیکی"
  ],
  "اسباب بازی": [
   "سایر اسباب بازی‌ها",
   "وسایل پارک"
  ],
  "کولر": [
   "کولرهای آبی"
  ],
  "ظروف شیشه‌ای": [
   "ظروف شیشه‌ای آشپزخانه"
  ],
  "دارو": [
   "داروهای بسته بندی",
   "آنتی بیوتیک‌ها"
  ],
  "ماشین‌آلات صنعتی": [
   "بویلرهای بخار",
   "ماشین‌های نانوایی"
  ],
  "شیرهای صنعتی": [
   "شیرهای صنعتی"
  ],
  "تورربین": [
   "توربین‌های گازی و اجزاء و قطعات آن‌ها"
  ],
  "ترانسفورماتور": [
   "ترانفورماتورهای دی الکتریک"
  ],
  "کربن": [
   "کربن"
  ],
  "جوهر": [
   "جوهر غیر مشکی پرینت"
  ],
  "چرم": [
   "کیف و محفظه‌های چرمی"
  ]
 },
 "کاشی و سرامیک": {
  "کاشی و سرامیک": [
   "سرامیک غیر براق"
  ]
 },
 "محصولات کشاورزی و غذایی": {
  "پسته، مغز بادام و آجیل": [
   "پسته",
   "مغز بادام",
   "آجیل"
  ],
  "خرما": [
   "خرما"
  ],
  "میوه": [
   "سیب",
   "کشمش",
   "انجیر",
   "سایر میوه‌ها"
  ],
  "زعفران": [
   "زعفران"
  ],
  "مواد غذایی بسته بندی شده": [
   "رب گوجه",
   "مربا",
   "آبمیوه",
   "بیسکوییت و ویفر",
   "شکر قنادی (سوهان-پشمک-گز)"
  ],
  "محصولات گلخانه‌ای": [
   "گوجه فرنگی",
   "فلفل",
   "سایر سبزی خشک‌ها"
  ],
  "لبنیات و تخم مرغ": [
   "سایر پنیرها",
   "تخم مرغ",
   "کره",
   "خامه"
  ],
  "آلایش دامی": [
   "آلایش دامی"
  ],
  "میگو و ماهی": [
   "میگوی پخته‌ی منجمد",
   "ماهی منجمد"
  ]
 }
}

db = pymysql.connect(host=os.getenv("DB_HOST", "127.0.0.1"), user=os.getenv("DB_USER", "app"),
                     password=os.getenv("DB_PASSWORD") or getpass("DB password: "),
                     database=os.getenv("DB_NAME", "profiles"), charset="utf8mb4")
cur = db.cursor()
try:
    cur.execute("ALTER TABLE industries ADD chapter VARCHAR(150), ADD grp VARCHAR(150)")
except pymysql.MySQLError as e:
    if e.args[0] != 1060:
        raise
cur.execute("SELECT COUNT(*) FROM industries WHERE grp IS NOT NULL")
if cur.fetchone()[0]:
    print("already imported; nothing changed")
else:
    for chapter, groups in TREE.items():
        for group, names in groups.items():
            for name in names:
                cur.execute("INSERT INTO industries(name,chapter,grp) VALUES(%s,%s,%s) "
                            "ON DUPLICATE KEY UPDATE chapter=VALUES(chapter), grp=VALUES(grp)", (name, chapter, group))
    db.commit()
    print("database updated")
