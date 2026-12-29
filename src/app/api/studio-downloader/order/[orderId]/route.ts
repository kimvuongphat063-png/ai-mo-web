import { NextResponse } from "next/server";
import {
  ensureLicenseForStudioDownloaderOrder,
  getCoffeeOrderStatus,
} from "@/lib/coffee-orders";
import { getStudioDownloaderDownloadUrl } from "@/lib/studio-downloader-plans";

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
    if (!order || !order.appSlug.startsWith("studio-downloader:")) {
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

    const license = await ensureLicenseForStudioDownloaderOrder({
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
      downloadUrl: getStudioDownloaderDownloadUrl(),
    });
  } catch (err) {
    console.error("[api/studio-downloader/order/[orderId]] GET error:", err);
    return NextResponse.json(
      { error: "Không thể kiểm tra trạng thái đơn hàng." },
      { status: 500 },
    );
  }
}
