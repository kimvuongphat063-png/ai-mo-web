import { NextResponse } from "next/server";
import { z } from "zod";
import { authorizeMutation } from "@/lib/auth-csrf";
import { patchLicenseAction } from "@/lib/licenses";

const PatchLicenseSchema = z.object({
  action: z.enum(["suspend", "activate", "revoke", "revoke_activation"]),
  activationId: z.string().trim().min(1).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authorizeMutation(request, "admin");
  if (auth.error) return auth.error;

  const { id } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu JSON không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = PatchLicenseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Thao tác không hợp lệ." },
      { status: 400 },
    );
  }

  try {
    const result = await patchLicenseAction(
      id,
      parsed.data.action,
      parsed.data.activationId,
    );
    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Thao tác thất bại." },
        { status: 400 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[api/admin/licenses/[id]] PATCH error:", err);
    return NextResponse.json(
      { error: "Lỗi máy chủ khi cập nhật giấy phép." },
      { status: 500 },
    );
  }
}
