"use client";

import { Check, Search } from "lucide-react";
import { useState } from "react";

type Item = Record<string, string | number | null>;

export const IndustryPicker = ({ items, selected }: { items: Item[]; selected: string[] }) => {
  const [q, setQ] = useState("");
  const [chosen, setChosen] = useState(selected);
  const term = q.trim();
  const groups = new Map<string, string[]>();
  for (const item of [...items].reverse()) {
    const key = `${item.chapter ?? "سایر"}|${item.grp ?? "دسته‌بندی‌نشده"}`;
    groups.set(key, [...(groups.get(key) ?? []), String(item.name)]);
  }
  return (
    <div
      className="ui-panel"
      onChange={(e) => setChosen([...e.currentTarget.querySelectorAll<HTMLInputElement>("input[name=industry]:checked")].map((x) => x.value))}
    >
      <div className="flex flex-wrap items-center gap-3">
        <span className="relative grow">
          <Search aria-hidden className="absolute start-3 top-3.5 size-4 opacity-50" />
          <input type="search" aria-label="جست‌وجوی گروه یا زمینه فعالیت" placeholder="جست‌وجوی گروه یا زمینه فعالیت" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && e.preventDefault()} className="ui-input !ps-9" />
        </span>
        <span className="ui-muted" aria-live="polite">{chosen.length.toLocaleString("fa-IR")} مورد انتخاب شده</span>
      </div>
      <div className="grid max-h-96 items-start gap-2 overflow-y-auto p-1 md:grid-cols-2">
        {[...groups].map(([key, names]) => {
          const [chapter, group] = key.split("|");
          const match = key.includes(term) ? names : names.filter((n) => n.includes(term));
          const count = names.filter((n) => chosen.includes(n)).length;
          return (
            <details key={`${key}-${!!term}`} hidden={!match.length} open={!!term || names.some((n) => selected.includes(n)) || undefined} className="rounded-lg border border-mainBorder p-2">
              <summary className="cursor-pointer font-semibold">
                {group} <span className="ui-muted">({chapter}){count > 0 && ` — ${count.toLocaleString("fa-IR")} انتخاب`}</span>
              </summary>
              <div className="flex flex-wrap gap-2 pt-2">
                {names.map((n) => (
                  <label key={n} className="ui-chip" hidden={!match.includes(n)}>
                    <input type="checkbox" name="industry" value={n} defaultChecked={chosen.includes(n)} className="sr-only" />
                    <Check aria-hidden className="ui-tick size-4" />
                    {n}
                  </label>
                ))}
              </div>
            </details>
          );
        })}
        {!items.length && <span className="ui-muted">هنوز گروهی تعریف نشده است.</span>}
      </div>
    </div>
  );
};

const hints: Record<string, string> = {
  فعال: "در حال فعالیت اقتصادی",
  غیرفعال: "فعالیت متوقف شده",
  "تعلیق‌شده": "توقف موقت",
};

export const StatusPicker = ({ options, value }: { options: string[]; value: string }) => (
  <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
    {(options.includes(value) ? options : [value, ...options]).map((o) => (
      <label key={o} className="ui-choice">
        <input type="radio" name="status" value={o} defaultChecked={o === value} className="sr-only" />
        <span>
          <strong className="block">{o}</strong>
          <span className="ui-muted">{hints[o]}</span>
        </span>
        <Check aria-hidden className="ui-tick size-4" />
      </label>
    ))}
  </div>
);
