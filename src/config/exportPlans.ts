import type { Field } from "./records";

export type ExportPlanPeriod = "war" | "post_war";

type ExportPlanConfig = {
  title: string;
  hint: string;
  fields: Field[];
};

export const exportPlanPeriods: Record<ExportPlanPeriod, ExportPlanConfig> = {
  war: {
    title: "توسعه صادرات در دوران جنگ",
    hint: "اقدامات فوری برای حفظ جریان صادرات، تداوم عرضه و مدیریت اختلال‌های ناشی از جنگ را ثبت کنید.",
    fields: [
      { k: "war_actions", l: "اقدامات فوری و کوتاه‌مدت برای حفظ یا توسعه صادرات", t: "long", req: true },
      { k: "war_products", l: "محصولات دارای اولویت صادرات در شرایط جنگ", t: "long", req: false },
      { k: "war_markets", l: "بازارهای فعال یا جایگزین و مشتریان قابل حفظ", t: "long", req: false },
      { k: "war_disruptions", l: "موانع و اختلال‌های صادراتی ناشی از جنگ", t: "long", req: false },
      { k: "war_logistics", l: "مسیرها و روش‌های جایگزین حمل‌ونقل و لجستیک", t: "long", req: false },
      { k: "war_supply_actions", l: "اقدامات لازم برای تداوم تولید، تأمین نهاده و عرضه", t: "long", req: false },
      { k: "war_finance_needs", l: "نیازهای فوری مالی، ارزی و بیمه‌ای", t: "long", req: false },
      { k: "war_support", l: "حمایت‌ها و تسهیلات فوری موردنیاز از دستگاه‌های دولتی", t: "long", req: false },
      { k: "war_expected_exports", l: "برآورد حجم یا ارزش صادرات قابل تحقق در دوران جنگ", t: "text", req: false },
      { k: "war_priority", l: "اولویت اقدام", t: "select", req: false, o: ["فوری", "بالا", "متوسط", "پایین"] },
      { k: "war_timeline", l: "زمان‌بندی اقدام", t: "select", req: false, o: ["فوری", "کوتاه‌مدت", "میان‌مدت"] },
      { k: "war_expert_note", l: "توضیحات کارشناس", t: "long", req: false },
    ],
  },
  post_war: {
    title: "توسعه صادرات در دوران پس از جنگ",
    hint: "برنامه میان‌مدت و بلندمدت توسعه بازارها، ظرفیت تولید و زیرساخت‌های صادراتی را ثبت کنید.",
    fields: [
      { k: "postwar_proposal", l: "برنامه پیشنهادی توسعه صادرات پس از جنگ", t: "long", req: true },
      { k: "postwar_products", l: "محصولات دارای ظرفیت توسعه صادرات", t: "long", req: false },
      { k: "postwar_target_markets", l: "بازارها و کشورهای هدف", t: "long", req: false },
      { k: "postwar_market_requirements", l: "الزامات ورود یا توسعه در بازارهای هدف (استاندارد، تعرفه و رقابت)", t: "long", req: false },
      { k: "postwar_capacity_actions", l: "اقدامات موردنیاز برای افزایش ظرفیت تولید", t: "long", req: false },
      { k: "postwar_distribution", l: "برنامه بازاریابی، شبکه توزیع و شرکای تجاری", t: "long", req: false },
      { k: "postwar_finance_needs", l: "نیازهای سرمایه‌گذاری، مالی و ارزی", t: "long", req: false },
      { k: "postwar_infra_needs", l: "نیازهای زیرساختی، حمل‌ونقل و لجستیکی", t: "long", req: false },
      { k: "postwar_gov_support", l: "حمایت‌ها و مشوق‌های دولتی موردنیاز", t: "long", req: false },
      { k: "postwar_expected_growth", l: "افزایش صادرات مورد انتظار (مقدار یا درصد)", t: "text", req: false },
      { k: "postwar_priority", l: "اولویت اجرا", t: "select", req: false, o: ["بالا", "متوسط", "پایین"] },
      { k: "postwar_timeline", l: "افق زمانی اجرا", t: "select", req: false, o: ["کوتاه‌مدت", "میان‌مدت", "بلندمدت"] },
      { k: "postwar_expert_note", l: "توضیحات کارشناس", t: "long", req: false },
    ],
  },
};
