import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailPage } from "@/components/detail-page";
import { FreeSkillDownloadPanel, SKILL_PACK_CONFIGS } from "@/components/free-skill-guide";
import { getSession } from "@/lib/auth";
import { findCmsProduct, toStoreProduct } from "@/lib/cms";
import type { Product } from "@/lib/store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await findCmsProduct(slug);
  if (!item || item.kind !== "resource") {
    return { title: "Không tìm thấy tài nguyên — AI MỞ" };
  }
  const product = toStoreProduct(item) as Product;
  return {
    title: `${product.name} — Tài nguyên miễn phí | AI MỞ`,
    description: product.description,
    alternates: {
      canonical: `https://heyaimo.com/free-resources/${product.slug}`,
    },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const item = await findCmsProduct(slug);
  if (!item || item.kind !== "resource") notFound();

  const product = toStoreProduct(item) as Product;
  const hasSkillPanel = Boolean(SKILL_PACK_CONFIGS[slug]);
  const session = hasSkillPanel ? await getSession() : null;

  return (
    <div>
      {hasSkillPanel && (
        <div className="pt-8">
          <FreeSkillDownloadPanel
            slug={slug}
            isLoggedIn={Boolean(session)}
            userEmail={session?.email}
          />
        </div>
      )}
      <DetailPage product={product} />
    </div>
  );
}
