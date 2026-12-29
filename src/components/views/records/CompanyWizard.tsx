"use client";

import { useEffect, useState } from "react";

import { Link } from "@/i18n/navigation";

import { RecordsView } from "./RecordsView";

export type WizardStep = {
  key: string;
  module: string;
  title: string;
  hint: string;
};

export const steps: WizardStep[] = [
  { key: "companies", module: "companies", title: "اطلاعات پایه", hint: "برای اصلاح، دکمه ویرایش را بزنید." },
  { key: "products", module: "products", title: "محصولات", hint: "هر محصول تولیدی یا تجاری را با کد HS و واحد ثبت کنید." },
  { key: "production", module: "production", title: "تولید و ظرفیت", hint: "برای هر محصول و سال، ظرفیت اسمی و تولید واقعی را وارد کنید." },
  { key: "exports", module: "exports", title: "صادرات", hint: "صادرات هر محصول به تفکیک سال و کشور." },
  { key: "imports", module: "imports", title: "واردات", hint: "مواد اولیه و ماشین‌آلات وارداتی." },
  { key: "problems", module: "problems", title: "مشکلات و موانع", hint: "مشکلات مطرح‌شده در مصاحبه." },
  { key: "solutions", module: "solutions", title: "راهکارها", hint: "راهکار شرکت و کارشناس." },
  {
    key: "export_plans",
    module: "export_plans",
    title: "توسعه صادرات",
    hint: "ابتدا دوره توسعه صادرات را انتخاب کنید تا فرم متناسب با همان دوره نمایش داده شود.",
  },
  { key: "followups", module: "followups", title: "پیگیری", hint: "هر نوبت پیگیری را جداگانه ثبت کنید." },
];

export const CompanyWizard = ({ id }: { id: string }) => {
  const [step, setStep] = useState(0);
  const currentStep = steps[step];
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
              شناسه ملی <bdi>{info.national_id}</bdi>، {info.province}، {String(info.industry).replace(/[\[\]"]/g, "")}
              ، {[info.is_producer && "تولیدکننده", info.is_trader && "بازرگان"].filter(Boolean).join(" و ")}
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
        {steps.map((item, i) => (
          <li key={item.key} className="min-w-0">
            <button type="button" onClick={() => setStep(i)} aria-current={i === step ? "step" : undefined} data-state={i < step ? "done" : undefined} className="ui-step">
              <span>{(i + 1).toLocaleString("fa-IR")}</span>
              {item.title}
            </button>
          </li>
        ))}
      </ol>
      <p className="ui-muted">{currentStep.hint}</p>
      <RecordsView
        key={currentStep.key}
        module={currentStep.module}
        company={id}
      />
      <div className="flex justify-between">
        <button type="button" className="ui-btn" disabled={step === 0} onClick={() => setStep(step - 1)}>مرحله قبل</button>
        <button type="button" className="ui-btn ui-primary" disabled={step === steps.length - 1} onClick={() => setStep(step + 1)}>مرحله بعد</button>
      </div>
    </div>
  );
};
