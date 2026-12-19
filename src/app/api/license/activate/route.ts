import { NextResponse } from "next/server";
import { z } from "zod";
import { activateLicense } from "@/lib/licenses";

const ActivateSchema = z.object({
  key: z.string().trim().min(4).max(128),
  hwid: z.string().trim().min(4).max(256),
  deviceName: z.string().trim().max(128).optional().nullable(),
  osInfo: z.string().trim().max(128).optional().nullable(),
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

  const parsed = ActivateSchema.safeParse(body);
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
    const result = await activateLicense(parsed.data);
    if (!result.ok) {
      return NextResponse.json(
        { ok: false, code: result.code, message: result.message },
        { status: result.status },
      );
    }
    return NextResponse.json(result);
  } catch (err) {
    console.error("[api/license/activate] error:", err);
    return NextResponse.json(
      {
        ok: false,
        code: "server_error",
        message: "Lỗi máy chủ khi kích hoạt giấy phép.",
      },
      { status: 500 },
    );
  }
}
