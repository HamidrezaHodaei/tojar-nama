import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { PageMain } from "@/components/views/records/PageMain";
import { RecordsView } from "@/components/views/records/RecordsView";
import { records } from "@/config/records";

export default async function Page({ params }: { params: Promise<{ locale: string; module: string }> }) {
  const { locale, module } = await params;
  setRequestLocale(locale);
  if (!(module in records)) notFound();
  return (
    <PageMain>
      <RecordsView key={module} module={module} />
    </PageMain>
  );
}
