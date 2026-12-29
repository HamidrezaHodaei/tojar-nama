import json
import os
import re
from functools import wraps

import click
import pymysql
from flask import Flask, g, jsonify, request, session
from werkzeug.security import check_password_hash, generate_password_hash

app = Flask(__name__)
app.json.ensure_ascii = False
app.config.update(SECRET_KEY=os.environ["SECRET_KEY"], SESSION_COOKIE_SAMESITE="Lax",
                  SESSION_COOKIE_SECURE=os.getenv("COOKIE_SECURE") == "1")

RESOURCES = {"companies", "products", "production", "exports", "imports", "workforce", "assets",
             "stopped_markets", "industries", "export_plans", "problems", "solutions", "followups", "sources"}
RIGHTS = {"viewer": {"GET"}, "expert": {"GET", "POST", "PUT"},
          "manager": {"GET", "POST", "PUT", "DELETE"}, "admin": {"GET", "POST", "PUT", "DELETE"}}


def db():
    if "db" not in g:
        g.db = pymysql.connect(
            host=os.getenv("DB_HOST", "127.0.0.1"), user=os.environ["DB_USER"],
            password=os.environ["DB_PASSWORD"], database=os.environ["DB_NAME"],
            charset="utf8mb4", cursorclass=pymysql.cursors.DictCursor)
    return g.db


@app.teardown_appcontext
def close(_):
    if "db" in g:
        g.db.close()


def run(sql, args=()):
    cur = db().cursor()
    cur.execute(sql, args)
    return cur


def fail(message, code):
    return jsonify(error=message), code


@app.errorhandler(pymysql.MySQLError)
def db_error(e):
    code = e.args[0] if e.args else 0
    if code == 1062:
        return fail("رکورد تکراری است", 409)
    if code == 1451:
        return fail("این رکورد وابسته دارد و حذف نمی‌شود", 409)
    if code in (1048, 1264, 1265, 1292, 1364, 1366, 1406, 1452, 3819):
        return fail("داده ناقص یا نامعتبر است", 422)
    app.logger.exception(e)
    return fail("خطای سرور", 500)


def guard(view):
    @wraps(view)
    def wrapped(**kw):
        user = run("SELECT id,role FROM users WHERE id=%s", [session.get("uid")]).fetchone()
        if not user:
            return fail("ابتدا وارد شوید", 401)
        if request.method not in RIGHTS[user["role"]]:
            return fail("دسترسی ندارید", 403)
        g.user = user
        return view(**kw)
    return wrapped


@app.post("/api/login")
def login():
    data = request.get_json()
    user = run("SELECT * FROM users WHERE username=%s", [str(data.get("username", ""))]).fetchone()
    if not user or not check_password_hash(user["password_hash"], str(data.get("password", ""))):
        return fail("نام کاربری یا رمز نادرست است", 401)
    session.clear()
    session["uid"] = user["id"]
    return jsonify(role=user["role"])


@app.post("/api/logout")
def logout():
    session.clear()
    return "", 204


def columns(table):
    rows = run("SELECT column_name c, extra e FROM information_schema.columns "
               "WHERE table_schema=DATABASE() AND table_name=%s", [table]).fetchall()
    readable = [r["c"] for r in rows]
    writable = {r["c"] for r in rows
                if r["c"] not in ("id", "created_at", "updated_at")
                and "VIRTUAL GENERATED" not in r["e"] and "STORED GENERATED" not in r["e"]}
    # Keep historical production.idle_reason values in the database, but do not
    # expose the retired field through the API or accept new writes to it.
    if table == "production":
        readable = [name for name in readable if name != "idle_reason"]
        writable.discard("idle_reason")
    return readable, writable


def audit(table, action, data):
    company = data.get("company_id") or (data.get("id") if table == "companies" else None)
    run("INSERT INTO audit_log(company_id,user_id,action,data) VALUES(%s,%s,%s,%s)",
        [company, g.user["id"], f"{table}.{action}", json.dumps(data, ensure_ascii=False, default=str)])


@app.route("/api/<table>", methods=["GET", "POST"])
@guard
def collection(table):
    if table not in RESOURCES:
        return fail("یافت نشد", 404)
    readable, writable = columns(table)
    if request.method == "GET":
        where, args = ["1=1"], []
        for key, value in request.args.items():
            if key in readable:
                where.append(f"`{key}`=%s")
                args.append(value)
        company = request.args.get("company_id")
        if company and "company_id" not in readable:
            for key, parent in (("product_id", "products"), ("problem_id", "problems")):
                if key in readable:
                    where.append(f"{key} IN (SELECT id FROM {parent} WHERE company_id=%s)")
                    args.append(company)
        q = request.args.get("q")
        if q and table == "companies":
            where.append("(INSTR(name,%s) OR INSTR(national_id,%s))")
            args += [q, q]
        page = max(request.args.get("page", 1, type=int), 1)
        order = "id DESC" if "id" in readable else "year DESC"
        selected = ",".join(f"`{name}`" for name in readable)
        return jsonify(run(f"SELECT {selected} FROM {table} WHERE {' AND '.join(where)} "
                           f"ORDER BY {order} LIMIT %s OFFSET %s", args + [(size := 1000 if table == "industries" else 50), (page - 1) * size]).fetchall())
    return save(table, writable)


@app.route("/api/<table>/<int:item>", methods=["PUT", "DELETE"])
@guard
def member(table, item):
    if table not in RESOURCES - {"workforce"}:
        return fail("یافت نشد", 404)
    old = run(f"SELECT * FROM {table} WHERE id=%s", [item]).fetchone()
    if not old:
        return fail("یافت نشد", 404)
    if request.method == "DELETE":
        if table == "companies":
            mine = "(SELECT id FROM {} WHERE company_id=%s)"
            run(f"DELETE FROM followups WHERE problem_id IN {mine.format('problems')}", [item])
            run("DELETE FROM solutions WHERE company_id=%s", [item])
            for child in ("production", "exports", "stopped_markets"):
                run(f"DELETE FROM {child} WHERE product_id IN {mine.format('products')}", [item])
            for child in ("problems", "products", "imports", "workforce", "assets", "export_plans"):
                run(f"DELETE FROM {child} WHERE company_id=%s", [item])
        if table == "industries" and run("SELECT 1 FROM companies WHERE JSON_CONTAINS(industry, JSON_QUOTE(%s))", [old["name"]]).fetchone():
            return fail("این صنعت در پرونده‌ها استفاده شده و حذف نمی‌شود", 409)
        run(f"DELETE FROM {table} WHERE id=%s", [item])
        audit(table, "delete", old)
        db().commit()
        return "", 204
    return save(table, columns(table)[1], old)


def save(table, writable, old=None):
    body = request.get_json()
    if not isinstance(body, dict) or not body or set(body) - writable:
        return fail("فیلدهای ارسالی نامعتبر است", 422)
    if table == "companies" and "national_id" in body and not re.fullmatch(r"\d{11}", str(body["national_id"])):
        return fail("شناسه ملی باید ۱۱ رقم باشد", 422)
    if table == "sources" and "approval" in body and g.user["role"] not in ("admin", "manager"):
        return fail("تأیید فقط توسط مدیر انجام می‌شود", 403)
    if table == "companies" and "industry" in body and not (isinstance(body["industry"], list) and body["industry"]):
        return fail("حداقل یک صنعت انتخاب کنید", 422)
    if table == "export_plans":
        period = body.get("period", (old or {}).get("period", "legacy"))
        period_fields = {
            "legacy": {"company_id", "period", "proposal", "potential_products", "target_markets", "entry_barriers",
                       "capacity_actions", "finance_needs", "infra_needs", "gov_support", "expected_growth", "priority", "expert_note"},
            "war": {"company_id", "period", "war_actions", "war_products", "war_markets", "war_disruptions",
                    "war_logistics", "war_supply_actions", "war_finance_needs", "war_support", "war_expected_exports",
                    "war_priority", "war_timeline", "war_expert_note"},
            "post_war": {"company_id", "period", "postwar_proposal", "postwar_products", "postwar_target_markets",
                         "postwar_market_requirements", "postwar_capacity_actions", "postwar_distribution",
                         "postwar_finance_needs", "postwar_infra_needs", "postwar_gov_support", "postwar_expected_growth",
                         "postwar_priority", "postwar_timeline", "postwar_expert_note"},
        }
        if period not in period_fields or set(body) - period_fields.get(period, set()):
            return fail("فیلدهای ارسالی با دسته انتخاب‌شده مطابقت ندارد", 422)
        if period == "war" and not str(body.get("war_actions") or "").strip():
            return fail("اقدامات فوری و کوتاه‌مدت را وارد کنید", 422)
        if period == "post_war" and not str(body.get("postwar_proposal") or "").strip():
            return fail("برنامه پیشنهادی توسعه صادرات پس از جنگ را وارد کنید", 422)
    if table == "industries" and old and body.get("name"):
        for c in run("SELECT id,industry FROM companies").fetchall():
            names = json.loads(c["industry"])
            if old["name"] in names:
                names = [body["name"] if n == old["name"] else n for n in names]
                run("UPDATE companies SET industry=%s WHERE id=%s", [json.dumps(names, ensure_ascii=False), c["id"]])
    values = [json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list)) else v for v in body.values()]
    if old:
        run(f"UPDATE {table} SET {','.join(f'`{k}`=%s' for k in body)} WHERE id=%s", values + [old["id"]])
        item = old["id"]
    else:
        item = run(f"INSERT INTO {table}({','.join(f'`{k}`' for k in body)}) "
                   f"VALUES({','.join(['%s'] * len(body))})", values).lastrowid
    audit(table, "update" if old else "create", {**(old or {}), **body, "id": item})
    db().commit()
    return jsonify(id=item), 200 if old else 201


@app.cli.command("create-user")
@click.argument("username")
@click.argument("role", type=click.Choice(list(RIGHTS)))
@click.password_option()
def create_user(username, role, password):
    run("INSERT INTO users(username,password_hash,role) VALUES(%s,%s,%s)",
        [username, generate_password_hash(password), role])
    db().commit()

import sys

sys.modules.setdefault("app", sys.modules[__name__])
import reports  # noqa: E402,F401
