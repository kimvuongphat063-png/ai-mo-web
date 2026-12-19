import { NextResponse } from "next/server";
import { z } from "zod";
import { deactivateLicense } from "@/lib/licenses";

const DeactivateSchema = z.object({
  key: z.string().trim().min(4).max(128),
  hwid: z.string().trim().min(4).max(256),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Dữ liệu JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = DeactivateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "bad_request",
        message: "Thiếu mã giấy phép hoặc mã thiết bị (HWID).",
      },
      { status: 400 },
    );
  }

  try {
    const result = await deactivateLicense(parsed.data);
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/license/deactivate] error:", err);
    return NextResponse.json(
      {
        ok: false,
        code: "server_error",
        message: "Lỗi máy chủ khi gỡ giấy phép.",
      },
      { status: 500 },
    );
  }
}
