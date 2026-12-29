import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { consumeCredits, refundCredits } from "@/lib/credits";
import { CREDIT_COSTS } from "@/lib/credit-packs";

const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB safety cap for serverless upload
const DEFAULT_PROPAINTER_MODEL = "sczhou/propainter";

async function uploadToReplicateFiles(
  token: string,
  file: Blob,
  fileName: string,
): Promise<string> {
  const form = new FormData();
  form.append("content", file, fileName);

  const res = await fetch("https://api.replicate.com/v1/files", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: form,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Upload file lên Replicate thất bại (${res.status}): ${errText.slice(0, 140)}`);
  }

  const data = (await res.json()) as { urls?: { get?: string } };
  if (!data.urls?.get) {
    throw new Error("Replicate không trả về URL tệp tạm.");
  }
  return data.urls.get;
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json(
      {
        ok: false,
        code: "unauthenticated",
        message: "Vui lòng đăng nhập để sử dụng Video AI ProPainter.",
      },
      { status: 401 },
    );
  }

  const replicateToken = process.env.REPLICATE_API_TOKEN?.trim();
  if (!replicateToken) {
    return NextResponse.json(
      {
        ok: false,
        code: "gpu_not_configured",
        message:
          "Động cơ Video GPU ProPainter đang chờ bật biến môi trường REPLICATE_API_TOKEN trên Vercel. Bạn có thể chọn chạy AI MI-GAN trực tiếp trên trình duyệt ngay bây giờ.",
      },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Dữ liệu form video không hợp lệ." },
      { status: 400 },
    );
  }

  const videoFile = formData.get("video");
  const maskFile = formData.get("mask");

  if (!(videoFile instanceof Blob) || !(maskFile instanceof Blob)) {
    return NextResponse.json(
      { ok: false, code: "bad_request", message: "Thiếu file video hoặc ảnh mask vùng xóa." },
      { status: 400 },
    );
  }

  if (videoFile.size > MAX_VIDEO_BYTES) {
    return NextResponse.json(
      {
        ok: false,
        code: "file_too_large",
        message: "Video GPU ProPainter hỗ trợ tối đa 25 MB (≤ 30 giây). Hãy cắt ngắn video trước khi gửi.",
      },
      { status: 413 },
    );
  }

  // Deduct 5 credits atomically
  const creditRes = await consumeCredits(
    session.userId,
    "video_pro",
    "xoa-logo-anh-video",
  );
  if (!creditRes.ok) {
    return NextResponse.json(
      {
        ok: false,
        code: "insufficient_credits",
        balance: creditRes.balance,
        required: CREDIT_COSTS.video_pro,
        message: `Video AI ProPainter cần ${CREDIT_COSTS.video_pro} credits (Ví hiện còn ${creditRes.balance}). Hãy nạp thêm Credit để tiếp tục.`,
      },
      { status: 402 },
    );
  }

  const jobRef = `start_${Date.now()}_${session.userId.slice(0, 8)}`;

  try {
    const [videoUrl, maskUrl] = await Promise.all([
      uploadToReplicateFiles(replicateToken, videoFile, "input.mp4"),
      uploadToReplicateFiles(replicateToken, maskFile, "mask.png"),
    ]);

    const version = process.env.REPLICATE_PROPAINTER_VERSION?.trim();
    const endpoint = version
      ? "https://api.replicate.com/v1/predictions"
      : `https://api.replicate.com/v1/models/${DEFAULT_PROPAINTER_MODEL}/predictions`;

    const payload: Record<string, unknown> = {
      input: {
        video: videoUrl,
        mask: maskUrl,
        fp16: true,
        resize_ratio: 1,
      },
    };
    if (version) payload.version = version;

    const predRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${replicateToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    if (!predRes.ok) {
      const errText = await predRes.text().catch(() => "");
      throw new Error(`Replicate từ chối tạo job (${predRes.status}): ${errText.slice(0, 160)}`);
    }

    const pred = (await predRes.json()) as { id: string; status: string };

    return NextResponse.json({
      ok: true,
      predictionId: pred.id,
      status: pred.status,
      balance: creditRes.balance,
      dailyImageLeft: creditRes.dailyImageLeft,
      dailyVideoLeft: creditRes.dailyVideoLeft,
    });
  } catch (err) {
    // Automatically refund 5 credits if starting the GPU job failed
    const refunded = await refundCredits(
      session.userId,
      CREDIT_COSTS.video_pro,
      jobRef,
      "refund_propainter_start_error",
    ).catch(() => ({ refunded: false, balance: creditRes.balance }));

    console.error("[api/video-inpaint/start] error:", err);
    return NextResponse.json(
      {
        ok: false,
        code: "gpu_error",
        refunded: refunded.refunded,
        balance: refunded.balance,
        message:
          "Không khởi tạo được job GPU ProPainter (đã hoàn lại 5 credits cho bạn): " +
          (err instanceof Error ? err.message : "Lỗi máy chủ"),
      },
      { status: 502 },
    );
  }
}
