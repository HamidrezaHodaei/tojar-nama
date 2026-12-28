"use client";

import { useState } from "react";

import { records } from "@/config/records";

import { steps } from "./CompanyWizard";
import { RecordsView } from "./RecordsView";

export const WizardPreview = () => {
  const [step, setStep] = useState(0);
  const [key, name, hint] = steps[step];
  const fields = records[key].fields.filter((f) => f.k !== "company_id");

  return (
    <div className="grid gap-4">
      <header className="ui-card">
        <h1 className="ui-h1">پیش‌نمایش ویزاردها</h1>
        <p className="ui-muted">فقط برای مشاهده است و هیچ اطلاعاتی ذخیره نمی‌شود.</p>
      </header>
      <div role="group" aria-label="انتخاب مرحله" className="flex flex-wrap gap-2">
        {steps.map(([k, label], i) => (
          <button key={k} type="button" aria-pressed={i === step} onClick={() => setStep(i)} className={`ui-btn ${i === step ? "ui-primary" : ""}`}>
            {(i + 1).toLocaleString("fa-IR")}. {label}
          </button>
        ))}
      </div>
      <p className="ui-muted">
        {name}: {hint} ({fields.length.toLocaleString("fa-IR")} فیلد، {fields.filter((f) => f.req).length.toLocaleString("fa-IR")} الزامی)
      </p>
      <RecordsView key={key} module={key} company="0" preview />
    </div>
  );
};
