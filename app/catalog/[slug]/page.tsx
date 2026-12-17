import { notFound } from "next/navigation";
import { LampCard } from "@/components/lamp-card";
import { SiteShell } from "@/components/site-shell";
import { lamps } from "@/lib/lamps";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ light?: string | string[] }>;
};

export default async function Product({ params, searchParams }: Props) {
  const { slug } = await params;
  const lamp = lamps.find((item) => item.slug === slug);
  if (!lamp) notFound();
  const { light } = await searchParams;

  return (
    <SiteShell catalog light={light === "day" || light === "evening" ? light : undefined}>
      <main className="frame catalog-page">
        <LampCard lamp={lamp} placement="product" />
      </main>
    </SiteShell>
  );
}
