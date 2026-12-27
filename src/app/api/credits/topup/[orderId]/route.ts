import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getCoffeeOrderStatus } from "@/lib/coffee-orders";
import { parseCreditOrderAppSlug } from "@/lib/credit-packs";
import { ensureCreditsForPaidOrder } from "@/lib/credits";

export async function GET(
  _request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Chưa đăng nhập." }, { status: 401 });
  }

  const { orderId } = await context.params;
  if (!orderId) {
    return NextResponse.json({ error: "Thiếu mã đơn hàng." }, { status: 400 });
  }

  try {
    const order = await getCoffeeOrderStatus(orderId);
    if (!order || !order.appSlug.startsWith("credits:")) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn nạp Credit." },
        { status: 404 },
      );
    }

    const parsed = parseCreditOrderAppSlug(order.appSlug);
    if (!parsed || parsed.userId !== session.userId) {
      return NextResponse.json({ error: "Không có quyền xem đơn này." }, { status: 403 });
    }

    if (order.status !== "paid") {
      return NextResponse.json({
        orderId: order.orderId,
        status: order.status,
        expiresAt: order.expiresAt,
      });
    }

    const credited = await ensureCreditsForPaidOrder({
      orderId: order.orderId,
      appSlug: order.appSlug,
    });

    return NextResponse.json({
      orderId: order.orderId,
      status: "paid",
      paidAt: order.paidAt,
      addedCredits: credited?.addedCredits ?? 0,
      balance: credited?.balance ?? 0,
    });
  } catch (err) {
    console.error("[api/credits/topup/[orderId]] GET error:", err);
    return NextResponse.json(
      { error: "Lỗi kiểm tra đơn nạp Credit." },
      { status: 500 },
    );
  }
}
