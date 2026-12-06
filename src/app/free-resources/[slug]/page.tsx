import type { Metadata } from "next";
import Link from "next/link";
import { Download, LogIn } from "lucide-react";
import { notFound } from "next/navigation";
import { DetailPage } from "@/components/detail-page";
import { FreeSkillDownloadPanel } from "@/components/free-skill-guide";
import { SKILL_PACK_CONFIGS } from "@/lib/skill-packs";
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

  const skillActionSlot = hasSkillPanel ? (
    session ? (
      <a
        href={`/api/free-resources/${slug}/download`}
        style={{ color: "#020617" }}
        className="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-400 text-slate-950 font-black text-sm hover:bg-emerald-300 transition-colors"
      >
        <Download className="w-4 h-4" />
        <span>Tải về máy</span>
      </a>
    ) : (
      <Link
        href={`/login?next=/free-resources/${slug}`}
        style={{ color: "#020617" }}
        className="inline-flex w-full items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#d4ff00] text-black font-black text-sm hover:brightness-95 transition-all"
      >
        <LogIn className="w-4 h-4" />
        <span>Đăng nhập để tải về máy</span>
      </Link>
    )
  ) : undefined;

  return (
    <div className="space-y-4">
      {hasSkillPanel ? (
        <div className="pt-6 sm:pt-8">
          <FreeSkillDownloadPanel
            slug={slug}
            isLoggedIn={Boolean(session)}
            userEmail={session?.email}
          />
        </div>
      ) : (
        <DetailPage product={product} actionSlot={skillActionSlot} />
      )}
    </div>
  );
}
