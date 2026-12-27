import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { createCreditTopupOrder } from "@/lib/coffee-orders";
import { PAID_APP_ACCOUNT } from "@/lib/coffee-payment";

const TopupSchema = z.object({
  packId: z.enum(["pack-50", "pack-150", "pack-500"]),
});

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập trước khi nạp Credit." },
      { status: 401 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = TopupSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Gói nạp Credit không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const order = await createCreditTopupOrder(parsed.data.packId, session.userId);
    return NextResponse.json({
      ...order,
      bank: PAID_APP_ACCOUNT.bank,
      accountNumber: PAID_APP_ACCOUNT.accountNumber,
      accountName: PAID_APP_ACCOUNT.accountName,
    });
  } catch (err) {
    console.error("[api/credits/topup] POST error:", err);
    return NextResponse.json(
      { error: "Không thể khởi tạo mã QR nạp Credit." },
      { status: 500 },
    );
  }
}
