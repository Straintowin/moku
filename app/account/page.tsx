import { redirect } from "next/navigation";
import { Account } from "@/components/account";
import { lamps } from "@/lib/lamps";
import { SiteShell } from "@/components/site-shell";

export default async function AccountPage({ searchParams }: {
  searchParams: Promise<{ lamp?: string | string[]; mode?: string | string[]; inquiry?: string | string[]; order?: string | string[]; view?: string | string[] }>;
}) {
  const { lamp, mode, inquiry, order, view } = await searchParams;
  const selected = lamps.find((item) => item.slug === lamp);
  const ordering = order === "1" || inquiry === "1";
  if (process.env.VERCEL && (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY)) {
    console.error("[MOKU /account] Supabase configuration is missing.");
  }
  if (ordering && !process.env.NEXT_PUBLIC_SUPABASE_URL) {
    redirect(selected ? `/order-preview?lamp=${selected.slug}` : "/order-preview");
  }
  return (
    <SiteShell catalog>
      <main className="frame account-page">
        <Account initialLamp={selected?.slug ?? ""} lampName={selected?.name} registration={mode === "register"} ordering={ordering} profile={view === "profile"} />
      </main>
    </SiteShell>
  );
}
