import { NextResponse } from "next/server";
import { z } from "zod";
import { verifyLicense } from "@/lib/licenses";

const VerifySchema = z.object({
  key: z.string().trim().min(4).max(128),
  hwid: z.string().trim().min(4).max(256),
  appVersion: z.string().trim().max(64).optional().nullable(),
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

  const parsed = VerifySchema.safeParse(body);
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
    const result = await verifyLicense(parsed.data);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, code: result.code, message: result.message },
        { status: result.status },
      );
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/license/verify] error:", err);
    return NextResponse.json(
      {
        ok: false,
        code: "server_error",
        message: "Lỗi máy chủ khi xác thực giấy phép.",
      },
      { status: 500 },
    );
  }
}
