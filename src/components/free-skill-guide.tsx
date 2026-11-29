"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Lock, LogIn, Sparkles, Terminal, UserPlus } from "lucide-react";

const CLAUDE_PROMPT =
  "Giải nén file này vào một thư mục cố định rồi cài nó thành plugin Claude Code giúp mình.";
const CODEX_PROMPT =
  "Giải nén file này, rồi chép từng thư mục trong skills/ vào .agents/skills/ của dự án này. Thư mục nào đã có thì giữ nguyên.";

export interface SkillPackConfig {
  slug: string;
  fileName: string;
  heading: string;
  description: string;
  skills: string[];
  usageExamples: string[];
}

export const SKILL_PACK_CONFIGS: Record<string, SkillPackConfig> = {
  "social-media-content": {
    slug: "social-media-content",
    fileName: "social-media-content.zip",
    heading: "Tải trọn bộ 18 Skill Content Mạng Xã Hội (social-media-content.zip)",
    description:
      "Bộ plugin & skill chuẩn hóa bởi AI Mở Studio dành cho Claude Code và Codex: nghiên cứu ngách, phân tích đối thủ, tạo hook, viết bài, lên kịch bản Reels, làm Carousel/Infographic và chấm điểm bài viết.",
    skills: [
      "hook-generator",
      "post-writer",
      "post-formatter",
      "post-scorer",
      "reels-scripting",
      "content-matrix",
      "competitor-analysis",
      "niche-research",
      "voice-builder",
      "newsletter-voice",
      "pinned-comment",
      "profile-optimizer",
      "quote-post",
      "gemini-carousel",
      "gemini-infographic",
      "graphic-designer",
      "youtube-thumbnail",
      "analytics-dashboard",
    ],
    usageExamples: [
      "Dùng hook-generator viết 10 câu mở đầu 3 giây cho video bán áo thun local brand.",
      "Dùng content-matrix lập lịch nội dung 7 ngày trên Facebook + TikTok cho shop mỹ phẩm.",
      "Dùng post-scorer chấm điểm bài viết bán hàng này và gợi ý sửa cho tăng tỷ lệ inbox.",
    ],
  },
  "aimo-y-tuong-thoi-trang": {
    slug: "aimo-y-tuong-thoi-trang",
    fileName: "aimo-y-tuong-thoi-trang.zip",
    heading: "Tải Skill Ý Tưởng Video Thời Trang — AI Mở Studio (aimo-y-tuong-thoi-trang.zip)",
    description:
      "Tìm cách kể chuyện, góc quay, bối cảnh và concept video bán hàng chuyên biệt cho shop thời trang, phụ kiện & lookbook. Kèm file mẫu brief.json và hướng dẫn kết quả mong đợi.",
    skills: ["y-tuong-thoi-trang", "brief-thoi-trang", "ket-qua-mong-doi"],
    usageExamples: [
      "Lên 5 ý tưởng quay video TikTok cho mẫu váy công sở giá 390k, đối tượng nữ 25-35 tuổi.",
      "Gợi ý góc quay cận cảnh chất vải và 3 bối cảnh quay lookbook bằng điện thoại tại shop.",
    ],
  },
  "aimo-viet-cau-mo-dau": {
    slug: "aimo-viet-cau-mo-dau",
    fileName: "aimo-viet-cau-mo-dau.zip",
    heading: "Tải Skill Viết Câu Mở Đầu / Hook Bán Hàng — AI Mở Studio (aimo-viet-cau-mo-dau.zip)",
    description:
      "Viết câu mở đầu (Hook 3 giây đầu) thu hút, đúng tệp khách và đúng sản phẩm cho video ngắn, bài viết bán hàng và quảng cáo. Kèm thư viện mẫu & tài liệu thực hành.",
    skills: ["hook-writer", "02-hook-writer.docx", "brief-hook-mau"],
    usageExamples: [
      "Viết 10 câu mở đầu đánh thẳng nỗi đau khách hàng hay mua nhầm hàng kém chất lượng.",
      "Đề xuất 5 hook kiểu đặt câu hỏi tò mò cho video review serum dưỡng da 30 giây.",
    ],
  },
  "aimo-phan-tich-video": {
    slug: "aimo-phan-tich-video",
    fileName: "aimo-phan-tich-video.zip",
    heading: "Tải Skill Phân Tích Video Mẫu & Tách Cấu Trúc — AI Mở Studio (aimo-phan-tich-video.zip)",
    description:
      "Phân tích video mẫu TikTok/Reels/Shorts: bóc tách hook, nhịp dựng, chuyển cảnh, góc máy, âm thanh và công thức nhân bản lại cho sản phẩm của bạn.",
    skills: ["rea-video", "video-structure-analyzer", "shot-breakdown"],
    usageExamples: [
      "Phân tích cấu trúc giữ chân người xem của video mẫu này theo từng mốc 0-3s, 3-15s, 15-30s.",
      "Chuyển công thức nhịp dựng của video mẫu sang kịch bản quay sản phẩm đồ gia dụng nhà mình.",
    ],
  },
  "aimo-ffmpeg-skill": {
    slug: "aimo-ffmpeg-skill",
    fileName: "aimo-ffmpeg-skill.zip",
    heading: "Tải Bộ Skill Xử Lý Video FFmpeg Tự Động — AI Mở Studio (aimo-ffmpeg-skill.zip)",
    description:
      "Bộ skill điều khiển FFmpeg bằng câu lệnh tự nhiên cho Claude Code & Codex: cắt ghép video, chèn phụ đề, đổi tỷ lệ 9:16, nén nhẹ file, tách âm thanh và render hàng loạt.",
    skills: ["ffmpeg-skill", "video-cut-merge", "subtitle-burn", "aspect-ratio-9-16", "audio-extract"],
    usageExamples: [
      "Cắt bỏ đoạn im lặng đầu cuối của video raw.mp4 và xuất ra tỷ lệ 9:16 cho TikTok.",
      "Gộp 3 clip sản phẩm lại với nhau, nén dung lượng dưới 15MB nhưng giữ độ nét 1080p.",
    ],
  },
};

function CopyPromptButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore clipboard failures
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold text-white border border-white/15 transition-colors cursor-pointer shrink-0"
    >
      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
      <span>{copied ? "Đã copy" : "Copy câu lệnh"}</span>
    </button>
  );
}

export function FreeSkillDownloadPanel({
  slug,
  isLoggedIn,
  userEmail,
}: {
  slug: string;
  isLoggedIn: boolean;
  userEmail?: string;
}) {
  const config = SKILL_PACK_CONFIGS[slug];
  if (!config) return null;

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-8">
      {/* Download Gate Box */}
      <div className="rounded-3xl bg-[#101420] border border-emerald-500/30 p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-mono font-bold uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Mở Studio · Skill Miễn Phí · Đăng Nhập Để Nhận</span>
            </div>
            <h2 className="text-2xl font-black text-white">{config.heading}</h2>
            <p className="text-sm text-slate-300 leading-relaxed">{config.description}</p>
          </div>

          <div className="shrink-0 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {isLoggedIn ? (
              <div className="space-y-2 text-left sm:text-right">
                <a
                  href={`/api/free-resources/${config.slug}/download`}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-black text-sm shadow-lg transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Tải {config.fileName} (Miễn phí)</span>
                </a>
                {userEmail && (
                  <p className="text-[11px] text-emerald-400 font-medium">
                    Đã đăng nhập ({userEmail}) — Sẵn sàng tải ngay
                  </p>
                )}
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row gap-2.5">
                <Link
                  href={`/login?next=/free-resources/${config.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#d4ff00] hover:brightness-95 text-black font-black text-sm transition-all"
                >
                  <LogIn className="w-4 h-4" />
                  <span>Đăng nhập để tải miễn phí</span>
                </Link>
                <Link
                  href={`/register?next=/free-resources/${config.slug}`}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-white font-bold text-sm transition-all"
                >
                  <UserPlus className="w-4 h-4 text-sky-400" />
                  <span>Tạo tài khoản miễn phí</span>
                </Link>
              </div>
            )}
          </div>
        </div>

        {!isLoggedIn && (
          <div className="mt-5 pt-4 border-t border-white/10 flex items-center gap-2 text-xs text-slate-400">
            <Lock className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span>
              Tài nguyên này hoàn toàn <strong className="text-white">0đ</strong>. Bạn chỉ cần đăng nhập tài khoản AI MỞ (10 giây) là nút tải file ZIP sẽ mở ngay.
            </span>
          </div>
        )}
      </div>

      {/* Installation Guide: Claude Code & Codex */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#101420] border border-white/10 p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/30 text-amber-400 flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[11px] font-mono font-bold uppercase text-amber-400">Cách cài 01</span>
              <h3 className="text-lg font-black text-white">Hướng dẫn cài cho Claude Code</h3>
            </div>
          </div>

          <ol className="space-y-3 text-sm text-slate-300 list-decimal pl-5 leading-relaxed">
            <li>
              Tải file <code className="px-1.5 py-0.5 rounded bg-white/10 text-white text-xs">{config.fileName}</code> ở trên về máy.
            </li>
            <li>Kéo thả file zip vào khung chat Claude Code và gõ nguyên văn câu lệnh sau:</li>
          </ol>

          <div className="rounded-2xl bg-[#090c14] border border-white/10 p-4 space-y-3">
            <p className="text-xs sm:text-sm font-mono text-emerald-300 leading-relaxed">
              &ldquo;{CLAUDE_PROMPT}&rdquo;
            </p>
            <CopyPromptButton text={CLAUDE_PROMPT} />
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-white">Bước cuối:</strong> Bấm đồng ý khi được hỏi. Cài xong thì mở cuộc trò chuyện mới để Claude Code nạp plugin.
          </p>
        </div>

        <div className="rounded-3xl bg-[#101420] border border-white/10 p-6 sm:p-7 space-y-4">
          <div className="flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-sky-500/15 border border-sky-400/30 text-sky-400 flex items-center justify-center">
              <Terminal className="w-4 h-4" />
            </span>
            <div>
              <span className="text-[11px] font-mono font-bold uppercase text-sky-400">Cách cài 02</span>
              <h3 className="text-lg font-black text-white">Hướng dẫn cài cho Codex</h3>
            </div>
          </div>

          <ol className="space-y-3 text-sm text-slate-300 list-decimal pl-5 leading-relaxed">
            <li>Mở Codex trong thư mục dự án làm content của bạn.</li>
            <li>Kéo thả file <code className="px-1.5 py-0.5 rounded bg-white/10 text-white text-xs">{config.fileName}</code> vào khung chat và gõ:</li>
          </ol>

          <div className="rounded-2xl bg-[#090c14] border border-white/10 p-4 space-y-3">
            <p className="text-xs sm:text-sm font-mono text-sky-300 leading-relaxed">
              &ldquo;{CODEX_PROMPT}&rdquo;
            </p>
            <CopyPromptButton text={CODEX_PROMPT} />
          </div>

          <p className="text-xs text-slate-400 leading-relaxed">
            <strong className="text-white">Bước cuối:</strong> Xong thì mở task mới để Codex nhận skill. Mỗi dự án content chỉ cần cài một lần.
          </p>
        </div>
      </div>

      {/* Skills / Components List & Usage Examples */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-3xl bg-[#101420] border border-white/10 p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-black text-white">Thành phần có trong gói Skill</h3>
            <span className="text-xs font-mono text-emerald-400 font-bold">
              {config.skills.length} modules · AI Mở Studio
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {config.skills.map((skill) => (
              <span
                key={skill}
                className="px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-slate-200"
              >
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="rounded-3xl bg-[#101420] border border-white/10 p-6 sm:p-7 space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <h3 className="text-lg font-black text-white">Cách sử dụng sau khi cài xong</h3>
            <span className="text-xs font-mono text-sky-400 font-bold">Ví dụ gọi Skill</span>
          </div>
          <div className="space-y-2.5">
            {config.usageExamples.map((example, idx) => (
              <div
                key={idx}
                className="rounded-xl bg-[#090c14] border border-white/10 p-3 flex items-center justify-between gap-3"
              >
                <p className="text-xs text-slate-300 leading-relaxed">&ldquo;{example}&rdquo;</p>
                <CopyPromptButton text={example} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
