import { notFound } from "next/navigation";
import { setRequestLocale } from "next-intl/server";

import { PageMain } from "@/components/views/records/PageMain";
import { CompanyWizard } from "@/components/views/records/CompanyWizard";

export default async function Page({ params }: { params: Promise<{ locale: string; id: string }> }) {
  const { locale, id } = await params;
  setRequestLocale(locale);
  if (!/^\d+$/.test(id)) notFound();
  return (
    <PageMain>
      <CompanyWizard id={id} />
    </PageMain>
  );
}
