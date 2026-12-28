"use client";

import { useEffect, useState } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

import { Link } from "@/i18n/navigation";

type Cell = string | number | null;
type Section = { title: string; columns: string[]; rows: Cell[][]; chart: number[] | null };
type Data = { company: Record<string, string> | null; kpis: [string, number][]; sections: Section[] };
const card = "report-card ui-card";
const colors = ["#1d7a8c", "#c08a2d", "#6b7f99"];
const show = (v: Cell, i: number, column: string) =>
  v === null ? "—" : column === "سال" || (i === 0 && !Number.isNaN(Number(v))) ? v : Number.isNaN(Number(v)) || v === "" ? v : Number(v).toLocaleString("fa-IR");

export const Dashboard = ({ company }: { company?: string }) => {
  const [data, setData] = useState<Data>();
  const [error, setError] = useState("");
  const query = company ? `?company_id=${encodeURIComponent(company)}` : "";

  useEffect(() => {
    fetch(`/api/dashboard${query}`)
      .then(async (r) => {
        if (r.ok) setData(await r.json());
        else setError(r.status === 401 ? "برای مشاهده داشبورد وارد شوید." : "دریافت گزارش ناموفق بود.");
      })
      .catch(() => setError("سرور در دسترس نیست."));
  }, [query]);

  if (error) return <p role="alert">{error} <Link href="/m/companies" className="underline">ورود</Link></p>;
  if (!data) return <div role="status" aria-label="در حال دریافت" className="ui-card h-64 animate-pulse" />;

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="ui-h1">{data.company ? `پرونده ${data.company.name}` : "داشبورد گزارش مدیریتی"}</h1>
        <div className="no-print flex gap-2">
          <a href={`/api/dashboard.xlsx${query}`} className="ui-btn">خروجی Excel</a>
          <button onClick={() => window.print()} className="ui-btn">چاپ / PDF</button>
        </div>
      </div>
      {data.company && (
        <p className={card}>
          شناسه ملی: {data.company.national_id} | {data.company.province}، {data.company.city} | صنعت: {data.company.industry}
          <br />
          مدیرعامل: {data.company.ceo} (<bdi dir="ltr">{data.company.ceo_phone}</bdi>) | رابط: {data.company.contact}، {data.company.contact_role} (<bdi dir="ltr">{data.company.contact_phone}</bdi>)
        </p>
      )}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 1xl:grid-cols-6">
        {data.kpis.map(([label, value]) => (
          <div key={label} className={card}>
            <p className="text-sm">{label}</p>
            <p className="text-3xl font-bold">{value.toLocaleString("fa-IR")}</p>
          </div>
        ))}
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        {data.sections.map((s) => (
          <section key={s.title} className={card}>
            <h2 className="ui-h2">{s.title}</h2>
            {!s.rows.length && <p className="text-sm">داده‌ای ثبت نشده است.</p>}
            {s.chart && s.rows.length > 0 && (
              <div dir="ltr" className="mb-3 h-56">
                <ResponsiveContainer>
                  <BarChart data={s.rows.map((r) => Object.fromEntries(s.columns.map((c, i) => [c, i ? Number(r[i]) : r[0]])))}>
                    <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                    <XAxis dataKey={s.columns[0]} tick={{ fontSize: 11 }} />
                    <YAxis width={70} tick={{ fontSize: 11 }} />
                    <Tooltip cursor={{ opacity: 0.1 }} contentStyle={{ color: "#111" }} />
                    <Legend />
                    {s.chart.map((i, n) => <Bar key={i} dataKey={s.columns[i]} fill={colors[n]} radius={4} />)}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
            {s.rows.length > 0 && (
              <div className="max-h-64 overflow-auto print:max-h-none">
                <table className="ui-table">
                  <thead>
                    <tr>{s.columns.map((c) => <th key={c}>{c}</th>)}</tr>
                  </thead>
                  <tbody>
                    {s.rows.map((r, n) => (
                      <tr key={n}>
                        {r.map((v, i) => <td key={i}>{show(v, i, s.columns[i])}</td>)}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        ))}
        <section className={card}>
          <h2 className="ui-h2">کشورهای پیشنهادی صادرات</h2>
          <p className="text-sm">تحلیل بازار بر اساس کد HS هنوز پیاده‌سازی نشده و به داده تجارت کشورها (مانند UN Comtrade) نیاز دارد.</p>
        </section>
      </div>
    </div>
  );
};
