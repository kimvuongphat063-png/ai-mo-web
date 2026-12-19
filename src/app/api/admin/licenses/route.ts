import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeApi } from "@/lib/auth";
import { authorizeMutation } from "@/lib/auth-csrf";
import { createLicenses, listLicenses } from "@/lib/licenses";

const CreateLicenseSchema = z.object({
  quantity: z.coerce.number().int().min(1).max(100).default(1),
  maxDevices: z.coerce.number().int().min(1).max(10).default(2),
  planName: z.string().trim().max(120).optional().nullable(),
  buyerName: z.string().trim().max(120).optional().nullable(),
  buyerEmail: z.string().trim().email().max(180).optional().nullable().or(z.literal("")),
  expiresAt: z.string().datetime().optional().nullable(),
  offlineHours: z.coerce.number().int().min(1).max(8760).optional(),
  note: z.string().trim().max(500).optional().nullable(),
  productSlug: z.string().trim().max(80).optional(),
});

export async function GET(request: Request) {
  const auth = await authorizeApi("admin");
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const search = searchParams.get("search") ?? "";
  const status = searchParams.get("status") ?? "all";

  try {
    const licenses = await listLicenses({ search, status });
    return NextResponse.json({ licenses });
  } catch (err) {
    console.error("[api/admin/licenses] GET error:", err);
    return NextResponse.json(
      { error: "Không tải được danh sách giấy phép." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  const auth = await authorizeMutation(request, "admin");
  if (auth.error) return auth.error;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = CreateLicenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thông tin tạo mã không hợp lệ.", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  try {
    const created = await createLicenses({
      quantity: parsed.data.quantity,
      maxDevices: parsed.data.maxDevices,
      planName: parsed.data.planName || null,
      buyerName: parsed.data.buyerName || null,
      buyerEmail: parsed.data.buyerEmail || null,
      expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
      offlineHours: parsed.data.offlineHours,
      note: parsed.data.note || null,
      productSlug: parsed.data.productSlug || "voice-studio",
    });
    return NextResponse.json({ created }, { status: 201 });
  } catch (err) {
    console.error("[api/admin/licenses] POST error:", err);
    return NextResponse.json(
      { error: "Không tạo được mã giấy phép." },
      { status: 500 },
    );
  }
}
