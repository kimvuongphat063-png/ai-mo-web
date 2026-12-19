import { NextResponse } from "next/server";
import { z } from "zod";
import { createVoiceStudioOrder } from "@/lib/coffee-orders";
import { PAID_APP_ACCOUNT } from "@/lib/coffee-payment";

const CreateOrderSchema = z.object({
  planId: z.enum(["starter", "creator-pro", "studio-team"]),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = CreateOrderSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Vui lòng chọn gói bản quyền hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const order = await createVoiceStudioOrder(parsed.data.planId);
    return NextResponse.json({
      ...order,
      bank: PAID_APP_ACCOUNT.bank,
      accountNumber: PAID_APP_ACCOUNT.accountNumber,
      accountName: PAID_APP_ACCOUNT.accountName,
    });
  } catch (err) {
    console.error("[api/voice-studio/order] POST error:", err);
    return NextResponse.json(
      { error: "Không thể khởi tạo mã QR thanh toán. Vui lòng thử lại." },
      { status: 500 },
    );
  }
}
