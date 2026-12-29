"use client";

import { allProvinces, citiesOfProvince } from "iran-city";
import DateObject from "react-date-object";
import DatePicker from "react-multi-date-picker";
import persian from "react-date-object/calendars/persian";
import persianFa from "react-date-object/locales/persian_fa";

import { Check, CircleCheck, Factory, Inbox, Store } from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";

import { mainCountries, otherCountries } from "@/config/countries";
import { exportPlanPeriods, type ExportPlanPeriod } from "@/config/exportPlans";
import { Field, records } from "@/config/records";
import { Link } from "@/i18n/navigation";

import { CompanyList } from "./CompanyList";
import { IndustryPicker, StatusPicker } from "./pickers";

type Row = Record<string, string | number | null>;
const types: Record<string, [typeof Factory, string]> = {
  is_producer: [Factory, "کالا تولید می‌کند و ظرفیت تولید دارد."],
  is_trader: [Store, "کالا را خرید، فروش، صادر یا وارد می‌کند."],
};
const oldKinds: Record<string, string> = { export: "افزایش صادرات", company: "پیشنهاد شرکت", expert: "پیشنهاد کارشناس" };
const groups: [string, string[]][] = [
  ["اطلاعات شرکت", ["name", "national_id", "founded", "years_in_industry", "province", "city"]],
  ["مدیران و تماس", ["ceo", "ceo_phone", "contact", "contact_role", "contact_phone"]],
  ["فعالیت", ["industry", "status", "is_producer", "is_trader"]],
];

export const RecordsView = ({ module, company, preview }: {
  module: string;
  company?: string;
  preview?: boolean;
}) => {
  const title = records[module].title;
  const [exportPlanPeriod, setExportPlanPeriod] = useState<ExportPlanPeriod | "legacy" | "">("");
  const fields = useMemo(() => {
    const configured = module !== "export_plans"
      ? records[module].fields
      : exportPlanPeriod === "legacy"
        ? records.export_plans.fields
        : exportPlanPeriod
          ? exportPlanPeriods[exportPlanPeriod].fields
          : [];
    return configured.filter((f) => !company || f.k !== "company_id");
  }, [module, company, exportPlanPeriod]);
  const scope = [
    company ? `${module === "companies" ? "id" : "company_id"}=${company}` : "",
  ].filter(Boolean).join("&");
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [rows, setRows] = useState<Row[]>([]);
  const [refs, setRefs] = useState<Record<string, Row[]>>({});
  const [login, setLogin] = useState(false);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const list_ = module === "companies" && !company && !preview;
  const [ok, setOk] = useState("");
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(!!preview);
  const [edit, setEdit] = useState<Row | null>(null);
  const [industries, setIndustries] = useState<Row[]>([]);
  const single = module === "companies" && !!company;

  const load = useCallback(async () => {
    if (preview) {
      setLoading(false);
      if (module === "companies") {
        const r = await fetch("/api/industries");
        if (r.ok) setIndustries(await r.json());
      }
      return;
    }
    const res = await fetch(`/api/${module}?${scope}${q ? `&q=${encodeURIComponent(q)}` : ""}&page=${page}`);
    setLogin(res.status === 401);
    setLoading(false);
    if (!res.ok) return setError(res.status === 401 ? "" : "دریافت اطلاعات ناموفق بود");
    setRows(await res.json());
    if (module === "companies") setIndustries(await (await fetch("/api/industries")).json());
    for (const f of fields.filter((f) => records[f.t])) {
      const list = await (await fetch(`/api/${f.t}?company_id=${company ?? ""}`)).json();
      setRefs((r) => ({ ...r, [f.t]: list }));
    }
  }, [module, q, page, fields, scope, preview, company]);

  useEffect(() => {
    void load();
  }, [load]);

  const send = async (e: FormEvent<HTMLFormElement>, url: string) => {
    e.preventDefault();
    if (preview) return;
    const form = e.currentTarget;
    const body: Record<string, unknown> = Object.fromEntries(
      [...new FormData(form)].filter(([, v]) => v !== ""),
    );
    if (url === module && module === "companies") body.industry = new FormData(form).getAll("industry");
    if (url !== "login") for (const f of fields) if (f.t === "check") body[f.k] = f.k in body;
    if (company && url === module && records[module].fields.some((f) => f.k === "company_id"))
      body.company_id = company;
    if (module === "export_plans" && url === module && !body.period) {
      setError("ابتدا دوره توسعه صادرات را انتخاب کنید.");
      return;
    }
    const editing = url === module ? edit : null;
    if (editing) for (const f of fields) if (!(f.k in body)) body[f.k] = null;
    for (const k of ["founded", "started", "date", "received"])
      if (typeof body[k] === "string") body[k] = (body[k] as string).replace(/[۰-۹]/g, (c) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(c)));
    const unit = url === "production" ? String(body.unit ?? "").trim() : "";
    if (url === "production") delete body.unit;
    const res = await fetch(`/api/${url}${editing ? `/${editing.id}` : ""}`, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({ error: "سرور در دسترس نیست" }));
    setError(res.ok ? "" : data.error);
    setOk(res.ok && url !== "login" ? "رکورد ذخیره شد." : "");
    const product = refs.products?.find((r) => String(r.id) === String(body.product_id));
    if (res.ok && unit && product && unit !== product.unit) {
      const saved = await fetch(`/api/products/${product.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ unit }),
      });
      if (!saved.ok) setError("تولید ذخیره شد، ولی تغییر واحد انجام نشد.");
    }
    if (res.ok && url === "companies" && !editing) return window.location.assign(`/m/companies/${data.id}`);
    if (res.ok) {
      form.reset();
      setDraft({});
      if (module === "export_plans") setExportPlanPeriod("");
      setEdit(null);
      setOpen(false);
      await load();
    }
  };

  const startEdit = (row: Row) => {
    setEdit(row);
    setExportPlanPeriod(module === "export_plans" ? String(row.period ?? "legacy") as ExportPlanPeriod | "legacy" : "");
    setDraft({
      province: String(row.province ?? ""),
      ...(module === "export_plans" ? { period: String(row.period ?? "legacy") } : {}),
    });
    setOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const remove = async (row: Row) => {
    if (!window.confirm("این مورد برای همیشه حذف شود؟")) return;
    const res = await fetch(`/api/${module}/${row.id}`, { method: "DELETE" });
    if (!res.ok) return setError((await res.json()).error);
    await load();
  };
  const list = (v: unknown): string[] => {
    try {
      return JSON.parse(String(v ?? "[]"));
    } catch {
      return [String(v)];
    }
  };

  const label = (r: Row) => String(r.name ?? r.title);
  const input = (f: Field) => {
    const props = { name: f.k, required: f.req, className: "ui-input" };
    const value = String(edit?.[f.k] ?? (f.k === "status" && module === "companies" ? "فعال" : ""));
    if (f.t === "long") return <textarea {...props} rows={4} defaultValue={value} />;
    if (f.t === "date" || ["started", "date", "received"].includes(f.k))
      return <DatePicker name={f.k} value={value || undefined} calendar={persian} locale={persianFa} format="YYYY/MM/DD" containerClassName="w-full" inputClass="ui-input" />;
    if (f.t === "unit") {
      const product = String(draft.product_id ?? edit?.product_id ?? "");
      const unit = String(refs.products?.find((r) => String(r.id) === product)?.unit ?? "");
      return (
        <>
          <input {...props} key={`${product}-${unit}`} defaultValue={unit} list="units" placeholder="مثلاً تن" />
          <datalist id="units">
            {["تن", "کیلوگرم", "عدد", "دستگاه", "متر", "متر مربع", "متر مکعب", "لیتر"].map((u) => <option key={u} value={u} />)}
          </datalist>
        </>
      );
    }
    if (f.t === "chips")
      return (
        <span className="flex flex-wrap gap-2">
          {(value && !f.o!.includes(value) ? [value, ...f.o!] : f.o!).map((o) => (
            <label key={o} className="ui-chip">
              <input type="radio" name={f.k} value={o} required={f.req} defaultChecked={o === value} className="sr-only" />
              <Check aria-hidden className="ui-tick size-4" />
              {oldKinds[o] ?? o}
            </label>
          ))}
        </span>
      );
    if (f.k === "year") {
      const now = new DateObject({ calendar: persian }).year;
      const years = Array.from({ length: 21 }, (_, i) => String(now - i));
      return (
        <select {...props} defaultValue={value}>
          <option value="">انتخاب سال</option>
          {value && !years.includes(value) && <option>{value}</option>}
          {years.map((y) => <option key={y} value={y}>{Number(y).toLocaleString("fa-IR", { useGrouping: false })}</option>)}
        </select>
      );
    }
    if (f.k === "country") {
      const known = mainCountries.includes(value) || otherCountries.includes(value);
      return (
        <select {...props} defaultValue={value}>
          <option value="">انتخاب کشور</option>
          {value && !known && <option>{value}</option>}
          <optgroup label="شرکای پرتکرار">{mainCountries.map((c) => <option key={c}>{c}</option>)}</optgroup>
          <optgroup label="سایر کشورها">{otherCountries.map((c) => <option key={c}>{c}</option>)}</optgroup>
        </select>
      );
    }
    if (f.t === "industry")
      return (
        <>
          <IndustryPicker key={industries.length} items={industries} selected={list(edit?.industry ?? "[]")} />
          {!preview && <Link href="/m/industries" className="ui-btn justify-self-start">مدیریت گروه‌ها و زمینه‌ها</Link>}
        </>
      );
    if (f.k === "status" && module === "companies") return <StatusPicker options={f.o!} value={value} />;
    if (f.t === "province" || f.t === "city") {
      const province = allProvinces().find((p) => p.name === (draft.province ?? edit?.province));
      const names = f.t === "province" ? allProvinces().map((p) => p.name) : province ? citiesOfProvince(province.id).map((c) => c.name) : [];
      if (value && !names.includes(value) && (f.t === "province" || !draft.province || draft.province === edit?.province)) names.push(value);
      return (
        <select {...props} key={`${f.k}-${names.length}`} defaultValue={value}>
          <option value="">انتخاب کنید</option>
          {[...new Set(names)].map((n) => <option key={n}>{n}</option>)}
        </select>
      );
    }
    if (f.o || records[f.t])
      return (
        <select {...props} key={`${value}-${refs[f.t]?.length}`} defaultValue={value}>
          <option value="">انتخاب کنید</option>
          {value && f.o && !f.o.includes(value) && <option>{value}</option>}
          {f.o?.map((o) => <option key={o}>{o}</option>)}
          {refs[f.t]?.map((r) => <option key={r.id} value={r.id!}>{label(r)}</option>)}
        </select>
      );
    const ltr = ["number", "tel"].includes(f.t) || f.k === "hs_code" || f.k === "national_id";
    if (module === "industries" && f.k !== "name")
      return (
        <>
          <input {...props} list={f.k} defaultValue={value} />
          <datalist id={f.k}>{[...new Set(rows.map((r) => r[f.k]))].map((v) => <option key={String(v)} value={String(v ?? "")} />)}</datalist>
        </>
      );
    return <input {...props} type={f.t} step="any" dir={ltr ? "ltr" : "auto"} defaultValue={value} />;
  };

  const field = (f: Field) => {
    if (f.t === "check") {
      const [Icon, text] = types[f.k];
      return (
        <label key={f.k} className="ui-choice ui-type">
          <input type="checkbox" name={f.k} className="sr-only" defaultChecked={!!edit?.[f.k]} />
          <Icon aria-hidden className="size-7 shrink-0" />
          <span>
            <strong className="block">{f.l}</strong>
            <span className="ui-muted">{text}</span>
          </span>
          <CircleCheck aria-hidden className="ui-tick size-5" />
        </label>
      );
    }
    const wide = f.t === "industry" || f.t === "chips" || (f.k === "status" && module === "companies");
    const Wrap = wide ? "div" : "label";
    return (
      <Wrap key={f.k} className={`ui-field ${f.t === "long" || f.k === "title" || wide ? "col-span-full" : ""}`}>
        <span>
          {f.l} {f.req && <span className="text-red-500">*</span>}
        </span>
        {input(f)}
      </Wrap>
    );
  };

  if (login)
    return (
      <form onSubmit={(e) => send(e, "login")} className="ui-card mx-auto mt-12 grid max-w-sm gap-4">
        <h1 className="ui-h1">ورود به سامانه</h1>
        <p className="ui-muted">شناسنامه و ارزیابی بازرگانان و تولیدکنندگان</p>
        <label className="ui-field">نام کاربری<input name="username" required dir="ltr" className="ui-input" /></label>
        <label className="ui-field">رمز عبور<input name="password" type="password" required dir="ltr" className="ui-input" /></label>
        {error && <p role="alert" className="ui-alert ui-error">{error}</p>}
        <button className="ui-btn ui-primary">ورود</button>
      </form>
    );

  const grouped = module === "companies" ? groups : [["", fields.map((f) => f.k)] as [string, string[]]];
  const fieldsForExportRow = (row: Row): Field[] => {
    if (row.period === "war") return exportPlanPeriods.war.fields;
    if (row.period === "post_war") return exportPlanPeriods.post_war.fields;
    return records.export_plans.fields;
  };
  const exportPeriodTitle = (row: Row) => row.period === "war"
    ? exportPlanPeriods.war.title
    : row.period === "post_war"
      ? exportPlanPeriods.post_war.title
      : "سابقه ثبت‌شده پیش از دسته‌بندی";
  const cell = (row: Row, f: Field) => {
    if (f.t === "unit") return refs.products?.find((r) => r.id === row.product_id)?.unit ?? "—";
    if (f.t === "chips") return oldKinds[String(row[f.k])] ?? row[f.k];
    const ref = refs[f.t]?.find((r) => r.id === row[f.k]);
    if (ref) return label(ref);
    if (f.t === "check") return row[f.k] ? "بله" : "خیر";
    if (f.t === "industry") return list(row[f.k]).join("، ");
    return row[f.k] ?? "—";
  };

  const actions = (row: Row) => (
    <span className="flex flex-wrap gap-2">
                      {module === "companies" && !company && <Link href={`/m/companies/${row.id}`} className="ui-btn">مشاهده پرونده</Link>}
                      <button type="button" className="ui-btn" onClick={() => startEdit(row)}>ویرایش</button>
                      {!single && <button type="button" className="ui-btn text-red-500" onClick={() => remove(row)}>حذف</button>}
    </span>
  );

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className={company ? "ui-h2 !mb-0" : "ui-h1"}>{title}</h1>
        <button type="button" hidden={single || preview} className="ui-btn ui-primary" aria-expanded={open} onClick={() => {
          if (!open) {
            setEdit(null);
            setDraft({});
            if (module === "export_plans") setExportPlanPeriod("");
          }
          setOpen(!open);
        }}>
          {open ? "بستن فرم" : "ثبت مورد جدید"}
        </button>
      </div>
      <form
        key={edit?.id ?? "new"}
        hidden={!open}
        onSubmit={(e) => send(e, module)}
        onChange={(e) => setDraft(Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>)}
        className="ui-card"
      >
        {module === "export_plans" && (
          <label className="ui-field mb-5 block max-w-xl">
            <span>دوره توسعه صادرات <span className="text-red-500">*</span></span>
            <select
              name="period"
              required
              className="ui-input"
              value={exportPlanPeriod}
              disabled={!!edit}
              onChange={(e) => {
                const value = e.target.value as ExportPlanPeriod | "";
                setExportPlanPeriod(value);
                setDraft((current) => ({ ...current, period: value }));
              }}
            >
              <option value="">انتخاب دوره توسعه صادرات</option>
              <option value="war">توسعه صادرات در دوران جنگ</option>
              <option value="post_war">توسعه صادرات در دوران پس از جنگ</option>
              {edit && exportPlanPeriod === "legacy" && <option value="legacy">سابقه ثبت‌شده پیشین</option>}
            </select>
            {edit && <input type="hidden" name="period" value={exportPlanPeriod} />}
          </label>
        )}
        {module === "export_plans" && !exportPlanPeriod && (
          <p className="ui-muted mb-4">برای نمایش فیلدهای مرتبط، یکی از دو دوره را انتخاب کنید.</p>
        )}
        {grouped.map(([heading, keys]) => (
          <fieldset key={heading} className="mb-6">
            {heading && <legend className="ui-h2">{heading}</legend>}
            <div className={`grid gap-4 md:grid-cols-3`}>
              {fields.filter((f) => keys.includes(f.k) && f.t !== "check").map(field)}
              {keys.includes("is_producer") && (
                <div className="col-span-full grid grid-cols-2 gap-3">{fields.filter((f) => f.t === "check").map(field)}</div>
              )}
            </div>
          </fieldset>
        ))}
        {module === "production" && Number(draft.nominal) > 0 && draft.actual && (
          <p className="ui-alert ui-ok mb-4" aria-live="polite">
            بهره‌برداری: {((Number(draft.actual) * 100) / Number(draft.nominal)).toLocaleString("fa-IR", { maximumFractionDigits: 1 })}٪ — ظرفیت خالی: {(Number(draft.nominal) - Number(draft.actual)).toLocaleString("fa-IR")}
          </p>
        )}
        <div className="flex justify-end">
          <button disabled={preview} className="ui-btn ui-primary min-w-40">ذخیره</button>
        </div>
      </form>
      {error && <p role="alert" className="ui-alert ui-error">{error}</p>}
      {ok && <p role="status" className="ui-alert ui-ok">{ok}</p>}
      {module === "companies" && !preview && !company && (
        <input type="search" aria-label="جست‌وجو" value={q} onChange={(e) => {
          setQ(e.target.value);
          setPage(1);
        }} placeholder="جست‌وجوی نام یا شناسه ملی" className="ui-input max-w-md" />
      )}
      <div hidden={preview} className={list_ && rows.length ? "" : `ui-card !p-2 ${company ? "" : "overflow-x-auto"}`}>
        {loading ? (
          <div role="status" aria-label="در حال دریافت" className="grid gap-2 p-3">
            {[1, 2, 3].map((n) => <div key={n} className="h-9 animate-pulse rounded-md bg-mainBorder" />)}
          </div>
        ) : !rows.length ? (
          <div className="grid justify-items-center gap-3 p-10 text-center">
            <Inbox aria-hidden className="size-10 opacity-40" />
            <p className="ui-muted">{q ? "نتیجه‌ای برای این جست‌وجو پیدا نشد." : page > 1 ? "مورد دیگری وجود ندارد." : `هنوز موردی در «${title}» ثبت نشده است.`}</p>
            {!open && <button type="button" className="ui-btn" onClick={() => setOpen(true)}>ثبت اولین مورد</button>}
          </div>
        ) : list_ ? (
          <CompanyList rows={rows} onEdit={startEdit} onDelete={remove} />
        ) : module === "export_plans" ? (
          <div className="grid gap-4 p-2">
            {rows.map((row, n) => {
              const rowFields = fieldsForExportRow(row).filter((f) => f.k !== "company_id");
              return (
                <article key={row.id} className="ui-record">
                  <header className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="font-bold">{exportPeriodTitle(row)}</h3>
                      <p className="ui-muted">مورد {(n + 1).toLocaleString("fa-IR")}</p>
                    </div>
                    {actions(row)}
                  </header>
                  <dl className="ui-details">
                    {rowFields.map((f) => (
                      <div key={f.k} className={f.t === "long" ? "col-span-full" : undefined}>
                        <dt>{f.l}</dt>
                        <dd><bdi>{cell(row, f)}</bdi></dd>
                      </div>
                    ))}
                  </dl>
                </article>
              );
            })}
          </div>
        ) : company ? (
            <div className="grid gap-4 p-2">
              {rows.map((row, n) => (
                <article key={row.id} className="ui-record">
                  <header className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-bold">{String(row.title ?? row.name ?? row.goods ?? `مورد ${(n + 1).toLocaleString("fa-IR")}`)}</h3>
                    {actions(row)}
                  </header>
                  {grouped.map(([heading, keys]) => (
                    <section key={heading}>
                      {heading && <h4 className="ui-muted mb-2 font-semibold">{heading}</h4>}
                      <dl className="ui-details">
                        {fields.filter((f) => keys.includes(f.k)).map((f) => (
                          <div key={f.k} className={f.t === "long" ? "col-span-full" : undefined}>
                            <dt>{f.l}</dt>
                            <dd><bdi>{cell(row, f)}</bdi></dd>
                          </div>
                        ))}
                      </dl>
                    </section>
                  ))}
                </article>
              ))}
            </div>
        ) : (
          <table className="ui-table ui-stack">
            <thead>
              <tr>
                {fields.map((f) => <th key={f.k}>{f.l}</th>)}
                <th />
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.id}>
                  {fields.map((f) => <td key={f.k} data-label={f.l} className={f.t === "long" ? "ui-wide" : f.k === "title" ? "ui-mid" : f.t === "text" ? "min-w-36" : "whitespace-nowrap"}>{cell(row, f)}</td>)}
                  <td>
                    {actions(row)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {list_ && (page > 1 || rows.length === 50) && (
        <nav aria-label="صفحه‌بندی" className="flex items-center justify-center gap-3">
          <button type="button" className="ui-btn" disabled={page === 1} onClick={() => setPage(page - 1)}>قبلی</button>
          <span className="ui-muted">صفحه {page.toLocaleString("fa-IR")}</span>
          <button type="button" className="ui-btn" disabled={rows.length < 50} onClick={() => setPage(page + 1)}>بعدی</button>
        </nav>
      )}
    </div>
  );
};
