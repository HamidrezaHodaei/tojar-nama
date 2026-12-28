"use client";

import { useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";

import { RecordsView } from "./RecordsView";

export const steps = [
  ["companies", "اطلاعات پایه", "برای اصلاح، دکمه ویرایش را بزنید."],
  ["products", "محصولات", "هر محصول تولیدی یا تجاری را با کد HS و واحد ثبت کنید."],
  ["production", "تولید و ظرفیت", "برای هر محصول و سال، ظرفیت اسمی و تولید واقعی را وارد کنید."],
  ["exports", "صادرات", "صادرات هر محصول به تفکیک سال و کشور."],
  ["imports", "واردات", "مواد اولیه و ماشین‌آلات وارداتی."],
  ["problems", "مشکلات و موانع", "مشکلات مطرح‌شده در مصاحبه."],
  ["solutions", "راهکارها", "راهکار شرکت و کارشناس."],
  ["export_plans", "توسعه صادرات", "پیشنهادها و راهکارهای افزایش صادرات."],
  ["followups", "پیگیری", "هر نوبت پیگیری را جداگانه ثبت کنید."],
];

export const CompanyWizard = ({ id }: { id: string }) => {
  const [step, setStep] = useState(0);
  const [key, , hint] = steps[step];
  const [info, setInfo] = useState<Record<string, string | number>>();
  useEffect(() => {
    fetch(`/api/companies?id=${id}`)
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => setInfo(rows[0]))
      .catch(() => setInfo(undefined));
  }, [id]);

  return (
    <div className="grid gap-4">
      <header className="ui-card flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="ui-h1">{info?.name ?? "پرونده شرکت"}</h1>
          {info && (
            <p className="ui-muted">
              شناسه ملی <bdi>{info.national_id}</bdi>، {info.province}، {String(info.industry).replace(/[\[\]"]/g, "")}، {[info.is_producer && "تولیدکننده", info.is_trader && "بازرگان"].filter(Boolean).join(" و ")}
            </p>
          )}
        </div>
        <span className="flex gap-2">
          <Link href={`/?company=${id}`} className="ui-btn">پرونده یک‌صفحه‌ای</Link>
          <button
            type="button"
            className="ui-btn text-red-500"
            onClick={async () => {
              if (!window.confirm("کل پرونده و همه اطلاعات آن برای همیشه حذف شود؟")) return;
              const res = await fetch(`/api/companies/${id}`, { method: "DELETE" });
              if (res.ok) window.location.assign("/m/companies");
              else window.alert((await res.json()).error);
            }}
          >
            حذف پرونده
          </button>
        </span>
      </header>
      <ol className="grid grid-cols-3 gap-2 md:grid-cols-5 xl:grid-cols-9">
        {steps.map(([k, name], i) => (
          <li key={k} className="min-w-0">
            <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} data-state={i < step ? "done" : undefined} className="ui-step">
              <span>{(i + 1).toLocaleString("fa-IR")}</span>
              {name}
            </button>
          </li>
        ))}
      </ol>
      <p className="ui-muted">{hint}</p>
      <RecordsView key={key} module={key} company={id} />
      <div className="flex justify-between">
        <button type="button" className="ui-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>مرحله قبل</button>
        <button type="button" className="ui-btn ui-primary" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>مرحله بعد</button>
      </div>
    </div>
  );
};
