import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  CREDIT_COSTS,
  CREDIT_PACKS,
  WELCOME_FREE_CREDITS,
} from "@/lib/credit-packs";
import { getOrCreateWallet } from "@/lib/credits";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({
      authenticated: false,
      balance: 0,
      welcomeBonus: WELCOME_FREE_CREDITS,
      costs: CREDIT_COSTS,
      packs: Object.values(CREDIT_PACKS),
    });
  }

  try {
    const wallet = await getOrCreateWallet(session.userId);
    return NextResponse.json({
      authenticated: true,
      userEmail: session.email,
      balance: wallet.balance,
      totalPurchased: wallet.totalPurchased,
      totalSpent: wallet.totalSpent,
      welcomeBonus: WELCOME_FREE_CREDITS,
      costs: CREDIT_COSTS,
      packs: Object.values(CREDIT_PACKS),
    });
  } catch (err) {
    console.error("[api/credits] GET error:", err);
    return NextResponse.json(
      { error: "Không tải được ví Credit." },
      { status: 500 },
    );
  }
}
