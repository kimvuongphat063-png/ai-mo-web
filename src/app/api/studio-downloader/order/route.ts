import { NextResponse } from "next/server";
import { z } from "zod";
import { createStudioDownloaderOrder } from "@/lib/coffee-orders";
import { PAID_APP_ACCOUNT } from "@/lib/coffee-payment";

const CreateOrderSchema = z.object({
  planId: z.enum(["monthly", "yearly", "agency"]).default("yearly"),
});

export async function POST(request: Request) {
  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Gói bản quyền AI Mở Studio không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const order = await createStudioDownloaderOrder(parsed.data.planId);
    return NextResponse.json({
      ...order,
      bank: PAID_APP_ACCOUNT.bank,
      accountNumber: PAID_APP_ACCOUNT.accountNumber,
      accountName: PAID_APP_ACCOUNT.accountName,
    });
  } catch (err) {
    console.error("[api/studio-downloader/order] POST error:", err);
    return NextResponse.json(
      { error: "Không thể khởi tạo mã QR thanh toán. Vui lòng thử lại." },
      { status: 500 },
    );
  }
}
