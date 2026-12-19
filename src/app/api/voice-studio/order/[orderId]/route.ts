import { NextResponse } from "next/server";
import {
  ensureLicenseForVoiceStudioOrder,
  getCoffeeOrderStatus,
} from "@/lib/coffee-orders";
import { getVoiceStudioDownloadUrl } from "@/lib/voice-studio-plans";

export async function GET(
  request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;
  if (!orderId) {
    return NextResponse.json({ error: "Thiếu mã đơn hàng." }, { status: 400 });
  }

  try {
    const order = await getCoffeeOrderStatus(orderId);
    if (!order || !order.appSlug.startsWith("voice-studio:")) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng." },
        { status: 404 },
      );
    }

    if (order.status !== "paid") {
      return NextResponse.json({
        orderId: order.orderId,
        status: order.status,
        expiresAt: order.expiresAt,
      });
    }

    const { searchParams } = new URL(request.url);
    const buyerEmail = searchParams.get("email") || null;
    const buyerName = searchParams.get("name") || null;

    const license = await ensureLicenseForVoiceStudioOrder({
      orderId: order.orderId,
      appSlug: order.appSlug,
      buyerEmail,
      buyerName,
    });

    return NextResponse.json({
      orderId: order.orderId,
      status: "paid",
      paidAt: order.paidAt,
      license,
      downloadUrl: getVoiceStudioDownloadUrl(),
    });
  } catch (err) {
    console.error("[api/voice-studio/order/[orderId]] GET error:", err);
    return NextResponse.json(
      { error: "Không thể kiểm tra trạng thái đơn hàng." },
      { status: 500 },
    );
  }
}
