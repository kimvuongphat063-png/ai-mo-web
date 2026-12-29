import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { refundCredits } from "@/lib/credits";
import { CREDIT_COSTS } from "@/lib/credit-packs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const replicateToken = process.env.REPLICATE_API_TOKEN?.trim();
  if (!replicateToken) {
    return NextResponse.json(
      { error: "Chưa cấu hình REPLICATE_API_TOKEN." },
      { status: 503 },
    );
  }

  const { id } = await context.params;
  if (!id || !/^[a-zA-Z0-9_-]{8,80}$/.test(id)) {
    return NextResponse.json({ error: "Mã tiến trình không hợp lệ." }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: {
        Authorization: `Bearer ${replicateToken}`,
      },
      cache: "no-store",
    });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Không kiểm tra được trạng thái GPU (${res.status}).` },
        { status: 502 },
      );
    }

    const pred = (await res.json()) as {
      id: string;
      status: string;
      output?: string | string[] | { video?: string };
      error?: string | null;
      logs?: string | null;
    };

    if (pred.status === "failed" || pred.status === "canceled") {
      const refunded = await refundCredits(
        session.userId,
        CREDIT_COSTS.video_pro,
        pred.id,
        "refund_propainter_failed",
      ).catch(() => ({ refunded: false, balance: undefined }));

      return NextResponse.json({
        status: pred.status,
        error: pred.error || "Xử lý GPU thất bại.",
        refunded: refunded.refunded,
        balance: refunded.balance,
      });
    }

    let outputUrl: string | null = null;
    if (pred.status === "succeeded" && pred.output) {
      if (typeof pred.output === "string") {
        outputUrl = pred.output;
      } else if (Array.isArray(pred.output)) {
        outputUrl = pred.output.find((u) => typeof u === "string") ?? null;
      } else if (typeof pred.output === "object" && typeof pred.output.video === "string") {
        outputUrl = pred.output.video;
      }
    }

    return NextResponse.json({
      status: pred.status,
      outputUrl,
    });
  } catch (err) {
    console.error("[api/video-inpaint/status/[id]] GET error:", err);
    return NextResponse.json(
      { error: "Lỗi kiểm tra trạng thái GPU ProPainter." },
      { status: 500 },
    );
  }
}
