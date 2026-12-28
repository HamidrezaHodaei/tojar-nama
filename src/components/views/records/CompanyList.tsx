import { Factory, MapPin, Phone, Store, UserRound } from "lucide-react";

import { Link } from "@/i18n/navigation";

type Row = Record<string, string | number | null>;
const tones: Record<string, string> = { فعال: "ui-badge-ok", "تعلیق‌شده": "ui-badge-warn", غیرفعال: "ui-badge-off" };

const parse = (v: Row[string]): string[] => {
  try {
    return [JSON.parse(String(v ?? "[]"))].flat().map(String);
  } catch {
    return [String(v)];
  }
};

export const CompanyList = ({ rows, onEdit, onDelete }: { rows: Row[]; onEdit: (r: Row) => void; onDelete: (r: Row) => void }) => (
  <ul className="grid gap-4 lg:grid-cols-2 2xl:grid-cols-3">
    {rows.map((c) => {
      const industries = parse(c.industry);
      return (
        <li key={c.id} className="ui-card ui-company">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-extrabold break-words">
                <Link href={`/m/companies/${c.id}`}>{c.name}</Link>
              </h2>
              <p className="ui-muted">شناسه ملی <bdi>{c.national_id}</bdi></p>
            </div>
            <span className={`ui-badge ${tones[String(c.status)] ?? ""}`}>{c.status}</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {!!c.is_producer && <span className="ui-badge ui-badge-ok"><Factory aria-hidden className="size-3.5" />تولیدکننده</span>}
            {!!c.is_trader && <span className="ui-badge ui-badge-ok"><Store aria-hidden className="size-3.5" />بازرگان</span>}
            {industries.slice(0, 3).map((i) => <span key={i} className="ui-badge">{i}</span>)}
            {industries.length > 3 && <span className="ui-badge" title={industries.slice(3).join("، ")}>+{(industries.length - 3).toLocaleString("fa-IR")}</span>}
          </div>
          <dl className="grid gap-3 text-sm sm:grid-cols-3">
            {[
              [MapPin, "محل", [c.province, c.city].filter(Boolean).join("، ")],
              [UserRound, "مدیرعامل", c.ceo],
              [Phone, "تلفن رابط", c.contact_phone ?? c.ceo_phone],
            ].map(([Icon, label, value]) => {
              const I = Icon as typeof MapPin;
              return (
                <div key={String(label)} className="min-w-0">
                  <dt className="ui-muted flex items-center gap-1"><I aria-hidden className="size-3.5" />{String(label)}</dt>
                  <dd className="font-semibold break-words"><bdi>{value ? String(value) : "—"}</bdi></dd>
                </div>
              );
            })}
          </dl>
          <details className="ui-muted">
            <summary className="cursor-pointer">جزئیات بیشتر</summary>
            <p>تأسیس: <bdi>{c.founded ?? "—"}</bdi> | مدت فعالیت: {c.years_in_industry ?? "—"}</p>
            <p>رابط: {c.contact ?? "—"} {c.contact_role && `(${c.contact_role})`} | تلفن مدیرعامل: <bdi>{c.ceo_phone ?? "—"}</bdi></p>
          </details>
          <footer className="mt-auto flex flex-wrap items-center gap-2 border-t border-mainBorder pt-3">
            <Link href={`/m/companies/${c.id}`} className="ui-btn ui-primary">مشاهده پرونده</Link>
            <button type="button" className="ui-btn ms-auto" onClick={() => onEdit(c)}>ویرایش</button>
            <button type="button" className="ui-btn text-red-500" onClick={() => onDelete(c)}>حذف</button>
          </footer>
        </li>
      );
    })}
  </ul>
);
