import { setRequestLocale } from "next-intl/server";

import { Dashboard } from "@/components/views/records/Dashboard";
import { PageMain } from "@/components/views/records/PageMain";

export default async function Home({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ company?: string }>;
}) {
  setRequestLocale((await params).locale);
  return (
    <PageMain>
      <Dashboard company={(await searchParams).company} />
    </PageMain>
  );
}
