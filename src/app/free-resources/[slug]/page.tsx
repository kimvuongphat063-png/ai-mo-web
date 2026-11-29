import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailPage } from "@/components/detail-page";
import { FreeSkillDownloadPanel } from "@/components/free-skill-guide";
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
  const session = slug === "social-media-content" ? await getSession() : null;

  return (
    <div>
      {slug === "social-media-content" && (
        <div className="pt-8">
          <FreeSkillDownloadPanel
            isLoggedIn={Boolean(session)}
            userEmail={session?.email}
          />
        </div>
      )}
      <DetailPage product={product} />
    </div>
  );
}
