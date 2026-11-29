import { NextRequest, NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { getSession } from "@/lib/auth";

const DOWNLOADABLE_FILES: Record<string, { fileName: string; contentType: string }> = {
  "social-media-content": {
    fileName: "social-media-content.zip",
    contentType: "application/zip",
  },
  "aimo-y-tuong-thoi-trang": {
    fileName: "aimo-y-tuong-thoi-trang.zip",
    contentType: "application/zip",
  },
  "aimo-viet-cau-mo-dau": {
    fileName: "aimo-viet-cau-mo-dau.zip",
    contentType: "application/zip",
  },
  "aimo-phan-tich-video": {
    fileName: "aimo-phan-tich-video.zip",
    contentType: "application/zip",
  },
  "aimo-ffmpeg-skill": {
    fileName: "aimo-ffmpeg-skill.zip",
    contentType: "application/zip",
  },
};

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const entry = DOWNLOADABLE_FILES[slug];

  if (!entry) {
    return NextResponse.json({ error: "Không tìm thấy tài nguyên tải xuống." }, { status: 404 });
  }

  const session = await getSession();
  if (!session) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("next", `/free-resources/${slug}`);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const filePath = path.join(process.cwd(), "private-downloads", entry.fileName);
    const buffer = await readFile(filePath);
    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": entry.contentType,
        "Content-Disposition": `attachment; filename="${entry.fileName}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch (err) {
    console.error("[GET /api/free-resources/[slug]/download]", err);
    return NextResponse.json({ error: "Không thể đọc file tài nguyên lúc này." }, { status: 500 });
  }
}
