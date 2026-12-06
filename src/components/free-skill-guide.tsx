"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy, Download, Lock, LogIn, Sparkles, Terminal, UserPlus } from "lucide-react";
import { SKILL_PACK_CONFIGS } from "@/lib/skill-packs";

const CLAUDE_PROMPT =
  "Giải nén file này vào một thư mục cố định rồi cài nó thành plugin Claude Code giúp mình.";
const CODEX_PROMPT =
  "Giải nén file này, rồi chép từng thư mục trong skills/ vào .agents/skills/ của dự án này. Thư mục nào đã có thì giữ nguyên.";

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
    <section className="max-w-7xl mx-auto px-4 sm:px-6 pb-16 space-y-6 sm:space-y-8">
      <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
        <Link href="/products" className="hover:text-emerald-400 transition-colors">
          ← Quay lại Sản phẩm số
        </Link>
        <span>/</span>
        <span className="text-white truncate">{config.fileName}</span>
      </div>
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
