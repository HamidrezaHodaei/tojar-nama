import io
import json

from flask import jsonify, request, send_file
from openpyxl import Workbook

from app import app, guard, run

# یک ردیف برای هر محصول/سال/کشور؛ آمار رسمی بر خوداظهاری مقدم است
EXP = ("(SELECT product_id,year,country,COALESCE(MAX(IF(layer='رسمی',volume,NULL)),MAX(volume)) volume,"
       "COALESCE(MAX(IF(layer='رسمی',usd,NULL)),MAX(usd)) usd FROM exports GROUP BY product_id,year,country)")


def build(company):
    cid = int(company) if company and company.isdigit() else None

    def q(sql, col="c.id"):
        return run(sql.replace("{f}", f"{col}={cid}" if cid else "1=1")).fetchall()

    def sec(title, cols, rows, chart=None):
        return {"title": title, "columns": cols, "rows": [list(r.values()) for r in rows], "chart": chart}

    pj = "JOIN products p ON p.id=t.product_id JOIN companies c ON c.id=p.company_id"
    total = q("SELECT COUNT(*) a, COALESCE(SUM(is_producer),0) b, COALESCE(SUM(is_trader),0) d FROM companies c WHERE {f}")[0]
    state = q("SELECT COALESCE(SUM(t.status='انجام‌شده'),0) a, COALESCE(SUM(t.status='رفع نسبی'),0) b, "
              "COALESCE(SUM(t.status NOT IN('انجام‌شده','رفع نسبی')),0) d FROM problems t JOIN companies c ON c.id=t.company_id WHERE {f}")[0]
    kpis = list(zip(["تعداد شرکت‌ها", "تولیدکننده", "بازرگان", "مشکل حل‌شده", "رفع نسبی", "حل‌نشده"],
                    [int(v) for v in (*total.values(), *state.values())]))
    problems = q("SELECT t.main_agency,t.status,t.referred_at,t.answered_at FROM problems t JOIN companies c ON c.id=t.company_id WHERE {f}")
    times = {}
    for p in problems:
        times[p["main_agency"]] = times.get(p["main_agency"], 0) + (p["status"] != "انجام‌شده")
    response = [{"a": k, "o": v} for k, v in times.items()]
    ind = {}
    grp = {r["name"]: r["grp"] for r in run("SELECT name,grp FROM industries").fetchall()}
    for c in q("SELECT industry,is_producer p,is_trader r FROM companies c WHERE {f}"):
        for name in {grp.get(n) or n for n in json.loads(c["industry"])}:
            row = ind.setdefault(name, {"i": name, "n": 0, "p": 0, "r": 0})
            row["n"] += 1
            row["p"] += c["p"]
            row["r"] += c["r"]

    sections = [
        sec("شرکت‌ها به تفکیک گروه صنعتی", ["گروه صنعتی", "کل", "تولیدکننده", "بازرگان"], list(ind.values()), [1, 2, 3]),
        sec("روند سالانه ارزش تجارت (دلار)", ["سال", "صادرات", "واردات"], q(
            f"SELECT year,SUM(e) e,SUM(i) i FROM (SELECT t.year,t.usd e,0 i FROM {EXP} t {pj} WHERE {{f}} UNION ALL "
            "SELECT t.year,0,t.usd FROM imports t JOIN companies c ON c.id=t.company_id WHERE {f}) x GROUP BY year ORDER BY year"), [1, 2]),
        sec("حجم تجارت به تفکیک واحد", ["سال", "نوع", "واحد", "حجم"], q(
            f"SELECT t.year,'صادرات' k,p.unit,SUM(t.volume) v FROM {EXP} t {pj} WHERE {{f}} GROUP BY t.year,p.unit UNION ALL "
            "SELECT t.year,'واردات',t.unit,SUM(t.volume) FROM imports t JOIN companies c ON c.id=t.company_id WHERE {f} GROUP BY t.year,t.unit ORDER BY year")),
        sec("بهره‌برداری از ظرفیت (٪)", ["محصول و سال", "بهره‌برداری"], q(
            f"SELECT CONCAT(p.name,' ',t.year,' (',p.unit,')') n,ROUND(SUM(t.actual)*100/SUM(t.nominal),1) u FROM production t {pj} WHERE {{f}} GROUP BY p.name,p.unit,t.year ORDER BY t.year DESC,u LIMIT 15"), [1]),
        sec("ظرفیت خالی صنایع", ["صنعت", "محصول", "واحد", "سال", "ظرفیت خالی"], q(
            f"SELECT c.industry,p.name,p.unit,t.year,SUM(t.idle) v FROM production t {pj} WHERE {{f}} GROUP BY c.industry,p.name,p.unit,t.year ORDER BY t.year DESC,v DESC")),
        sec("ظرفیت صادراتی استفاده‌نشده (رتبه‌بندی)", ["شرکت", "محصول", "سال", "واحد", "استفاده‌نشده"], q(
            f"SELECT c.name company,p.name,t.year,p.unit,t.export_allocatable-COALESCE((SELECT SUM(e.volume) FROM {EXP} e WHERE e.product_id=p.id AND e.year=t.year),0) v "
            f"FROM production t {pj} WHERE {{f}} HAVING v>0 ORDER BY v DESC LIMIT 30")),
        sec("دلایل عدم بهره‌برداری", ["علت", "تعداد"], q(
            f"SELECT t.idle_reason,COUNT(*) n FROM production t {pj} WHERE {{f}} AND t.idle_reason<>'' GROUP BY t.idle_reason ORDER BY n DESC LIMIT 10"), [1]),
        sec("مشکلات به تفکیک دسته‌بندی", ["ماهیت", "تعداد"], q(
            "SELECT t.nature,COUNT(*) n FROM problems t JOIN companies c ON c.id=t.company_id WHERE {f} GROUP BY t.nature ORDER BY n DESC"), [1]),
        sec("مشکلات به تفکیک دستگاه", ["دستگاه اصلی", "موارد باز"], response),
    ]
    head = q("SELECT name,national_id,province,city,industry,ceo,ceo_phone,contact,contact_role,contact_phone FROM companies c WHERE {f}") if cid else []
    return {"company": head[0] if head else None, "kpis": kpis, "sections": sections}


@app.get("/api/dashboard")
@guard
def dashboard():
    return jsonify(build(request.args.get("company_id")))


@app.get("/api/dashboard.xlsx")
@guard
def excel():
    data = build(request.args.get("company_id"))
    book = Workbook()
    book.remove(book.active)
    for title, cols, rows in [("شاخص‌ها", ["شاخص", "مقدار"], data["kpis"])] + [
            (s["title"], s["columns"], s["rows"]) for s in data["sections"]]:
        ws = book.create_sheet(title[:31].replace("/", "-"))
        ws.sheet_view.rightToLeft = True
        ws.append(cols)
        for row in rows:
            ws.append(list(row))
            for cell in ws[ws.max_row]:
                if cell.data_type == "f":
                    cell.data_type = "s"
    out = io.BytesIO()
    book.save(out)
    out.seek(0)
    return send_file(out, as_attachment=True, download_name="report.xlsx")
