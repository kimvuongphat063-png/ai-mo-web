import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { consumeCredits } from "@/lib/credits";

const ConsumeSchema = z.object({
  action: z.enum(["image", "video"]),
  toolSlug: z.string().trim().min(1).max(80).default("xoa-logo-anh-video"),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        code: "unauthenticated",
        message: "Vui lòng đăng nhập để nhận 7 Credit miễn phí và sử dụng công cụ.",
      },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = ConsumeSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Loại tác vụ không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const result = await consumeCredits(
      session.userId,
      parsed.data.action,
      parsed.data.toolSlug,
    );

    if (!result.ok) {
      return NextResponse.json(
        {
          ok: false,
          code: "insufficient_credits",
          balance: result.balance,
          required: result.required,
          message: `Bạn cần ${result.required} credit (hiện còn ${result.balance}). Hãy nạp thêm Credit để tiếp tục.`,
        },
        { status: 402 },
      );
    }

    return NextResponse.json({
      ok: true,
      balance: result.balance,
      cost: result.cost,
    });
  } catch (err) {
    console.error("[api/credits/consume] POST error:", err);
    return NextResponse.json(
      { ok: false, code: "server_error", message: "Lỗi máy chủ khi trừ Credit." },
      { status: 500 },
    );
  }
}
