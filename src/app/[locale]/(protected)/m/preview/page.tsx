import { setRequestLocale } from "next-intl/server";

import { PageMain } from "@/components/views/records/PageMain";
import { WizardPreview } from "@/components/views/records/WizardPreview";

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  setRequestLocale((await params).locale);
  return (
    <PageMain>
      <WizardPreview />
    </PageMain>
  );
}
