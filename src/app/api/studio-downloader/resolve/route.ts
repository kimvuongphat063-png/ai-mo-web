import { NextResponse } from "next/server";
import { z } from "zod";
import { PrismaClient } from "@/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { getSession } from "@/lib/auth";
import { consumeCredits, refundCredits } from "@/lib/credits";
import { normalizeLicenseKey } from "@/lib/licenses";

export const runtime = "nodejs";
export const maxDuration = 30;

const TIKWM_BASE = "https://www.tikwm.com";
const BROWSER_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

const PREVIEW_LIMIT = 5;

const ResolveSchema = z.object({
  input: z.string().trim().min(2).max(500),
  platformHint: z
    .enum(["auto", "tiktok", "douyin", "rednote", "facebook", "instagram", "youtube"])
    .default("auto"),
  unlock: z.boolean().default(false),
  licenseKey: z.string().trim().max(80).optional(),
});

export type DetectedPlatform =
  | "tiktok"
  | "douyin"
  | "rednote"
  | "facebook"
  | "instagram"
  | "youtube";

export interface ResolvedVideoItem {
  videoId: string;
  platform: DetectedPlatform;
  url: string;
  title: string;
  author: string;
  authorId: string;
  authorAvatar: string;
  thumbnail: string;
  duration: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  shareCount: number;
  engagementRate: number;
  createdAt: string;
  hashtags: string[];
  downloadUrlHd: string;
  downloadUrlSd: string;
  downloadUrlWm: string;
  musicUrl: string;
  musicTitle: string;
  images: string[];
  isVideo: boolean;
}

let cachedPrisma: PrismaClient | null = null;
function getPrisma(): PrismaClient {
  if (!cachedPrisma) {
    const url = process.env.DATABASE_URL;
    const adapter = url ? new PrismaPg({ connectionString: url }) : undefined;
    cachedPrisma = new (PrismaClient as unknown as new (opts: unknown) => PrismaClient)(
      adapter ? { adapter } : {},
    );
  }
  return cachedPrisma;
}

function absTikwmUrl(raw: unknown): string {
  const s = String(raw || "").trim();
  if (!s) return "";
  if (s.startsWith("/")) return `${TIKWM_BASE}${s}`;
  return s;
}

function safeInt(val: unknown): number {
  const n = Number(val);
  return Number.isFinite(n) && n > 0 ? Math.round(n) : 0;
}

function epochToIso(epoch: unknown): string {
  const ts = Number(epoch);
  if (!Number.isFinite(ts) || ts <= 0) return "";
  try {
    return new Date(ts * 1000).toISOString();
  } catch {
    return "";
  }
}

function extractHashtags(text: string): string[] {
  const matches = text.match(/#[\p{L}\p{N}_]+/gu) || [];
  const seen = new Set<string>();
  const out: string[] = [];
  for (const m of matches) {
    const tag = m.slice(1);
    if (tag && !seen.has(tag.toLowerCase())) {
      seen.add(tag.toLowerCase());
      out.push(tag);
    }
  }
  return out.slice(0, 12);
}

function parseTikwmItem(data: Record<string, unknown>, fallbackUrl = ""): ResolvedVideoItem {
  const videoId = String(data.video_id || data.id || "");
  const authorObj =
    data.author && typeof data.author === "object"
      ? (data.author as Record<string, unknown>)
      : {};
  const authorId = String(authorObj.unique_id || data.author_id || "");
  const author = String(authorObj.nickname || authorId || "TikTok");
  const authorAvatar = absTikwmUrl(authorObj.avatar);
  const title = String(data.title || "").trim() || `TikTok_${videoId}`;

  const hdplay = absTikwmUrl(data.hdplay);
  const play = absTikwmUrl(data.play);
  const wmplay = absTikwmUrl(data.wmplay);
  const musicUrl = absTikwmUrl(data.music);
  const musicInfo =
    data.music_info && typeof data.music_info === "object"
      ? (data.music_info as Record<string, unknown>)
      : {};

  const cover = absTikwmUrl(data.origin_cover || data.ai_dynamic_cover || data.cover);
  const rawImages = Array.isArray(data.images) ? data.images : [];
  const images = rawImages.map((u) => absTikwmUrl(u)).filter(Boolean);

  const viewCount = safeInt(data.play_count);
  const likeCount = safeInt(data.digg_count);
  const commentCount = safeInt(data.comment_count);
  const shareCount = safeInt(data.share_count);
  const engagementRate =
    viewCount > 0
      ? Number((((likeCount + commentCount + shareCount) / viewCount) * 100).toFixed(2))
      : 0;

  const canonical =
    authorId && videoId
      ? `https://www.tiktok.com/@${authorId}/video/${videoId}`
      : fallbackUrl || (videoId ? `https://www.tiktok.com/video/${videoId}` : "");

  return {
    videoId,
    platform: "tiktok",
    url: canonical,
    title,
    author,
    authorId,
    authorAvatar,
    thumbnail: cover,
    duration: safeInt(data.duration),
    viewCount,
    likeCount,
    commentCount,
    shareCount,
    engagementRate,
    createdAt: epochToIso(data.create_time),
    hashtags: extractHashtags(title),
    downloadUrlHd: hdplay || play,
    downloadUrlSd: play || hdplay,
    downloadUrlWm: wmplay,
    musicUrl,
    musicTitle: String(musicInfo.title || ""),
    images,
    isVideo: images.length === 0,
  };
}

function classifyInput(
  raw: string,
  hint: string,
): {
  platform: DetectedPlatform | null;
  kind: "video" | "channel";
  normalizedUrl: string;
  tiktokUsername?: string;
} {
  const cleaned = raw.trim();

  // Plain @handle -> TikTok channel
  if (/^@?[a-zA-Z0-9._]{2,32}$/.test(cleaned) && !cleaned.includes("http")) {
    const handle = cleaned.replace(/^@/, "");
    return {
      platform: "tiktok",
      kind: "channel",
      normalizedUrl: `https://www.tiktok.com/@${handle}`,
      tiktokUsername: handle,
    };
  }

  // Extract first URL if user pasted share text (e.g. Douyin / RedNote / TikTok mobile share)
  const urlMatch = cleaned.match(/https?:\/\/[^\s"'<>]+/i);
  const urlStr = urlMatch ? urlMatch[0] : cleaned.startsWith("www.") ? `https://${cleaned}` : cleaned;

  let parsed: URL;
  try {
    parsed = new URL(urlStr);
  } catch {
    return {
      platform: hint !== "auto" ? (hint as DetectedPlatform) : null,
      kind: "video",
      normalizedUrl: cleaned,
    };
  }

  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { platform: null, kind: "video", normalizedUrl: cleaned };
  }

  const host = parsed.hostname.toLowerCase();
  const path = parsed.pathname.replace(/\/+$/, "");
  const pathLower = path.toLowerCase();

  // TikTok
  if (host.includes("tiktok.com")) {
    const userMatch = path.match(/^\/@([\w.-]+)$/);
    if (userMatch) {
      return {
        platform: "tiktok",
        kind: "channel",
        normalizedUrl: `https://www.tiktok.com/@${userMatch[1]}`,
        tiktokUsername: userMatch[1],
      };
    }
    return {
      platform: "tiktok",
      kind: "video",
      normalizedUrl: urlStr,
    };
  }

  // Douyin
  if (host.includes("douyin.com") || host.includes("iesdouyin.com")) {
    const isUser = pathLower.startsWith("/user/") && !parsed.searchParams.has("modal_id");
    return {
      platform: "douyin",
      kind: isUser ? "channel" : "video",
      normalizedUrl: urlStr,
    };
  }

  // RedNote / Xiaohongshu
  if (
    host.includes("xiaohongshu.com") ||
    host.includes("rednote.com") ||
    host.includes("xhslink.com")
  ) {
    const isUser = pathLower.startsWith("/user/");
    return {
      platform: "rednote",
      kind: isUser ? "channel" : "video",
      normalizedUrl: urlStr,
    };
  }

  // Facebook
  if (host.includes("facebook.com") || host.includes("fb.com") || host.includes("fb.watch")) {
    const isSingle =
      host.includes("fb.watch") ||
      pathLower.includes("/reel/") ||
      pathLower.includes("/videos/") ||
      pathLower.includes("/watch") ||
      pathLower.includes("/share/") ||
      pathLower.includes("/permalink.php") ||
      pathLower.includes("/posts/pfbid") ||
      parsed.searchParams.has("v") ||
      parsed.searchParams.has("story_fbid");
    return {
      platform: "facebook",
      kind: isSingle ? "video" : "channel",
      normalizedUrl: urlStr,
    };
  }

  // Instagram
  if (host.includes("instagram.com")) {
    const isSingle = /^\/(reel|reels|p|tv|stories)\//i.test(pathLower);
    return {
      platform: "instagram",
      kind: isSingle ? "video" : "channel",
      normalizedUrl: urlStr,
    };
  }

  // YouTube
  if (host.includes("youtube.com") || host.includes("youtu.be")) {
    const isChannel =
      !host.includes("youtu.be") &&
      !parsed.searchParams.has("v") &&
      !pathLower.startsWith("/watch") &&
      !pathLower.startsWith("/shorts/") &&
      !pathLower.startsWith("/live/") &&
      !pathLower.startsWith("/playlist");
    return {
      platform: "youtube",
      kind: isChannel ? "channel" : "video",
      normalizedUrl: urlStr,
    };
  }

  return {
    platform: hint !== "auto" ? (hint as DetectedPlatform) : null,
    kind: "video",
    normalizedUrl: urlStr,
  };
}

async function tikwmPost(endpoint: string, params: Record<string, string>) {
  const form = new URLSearchParams(params);
  const res = await fetch(`${TIKWM_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "User-Agent": BROWSER_UA,
      Accept: "application/json, text/plain, */*",
      "Content-Type": "application/x-www-form-urlencoded",
      Referer: `${TIKWM_BASE}/`,
    },
    body: form.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    throw new Error(`TikWM HTTP ${res.status}`);
  }
  const payload = (await res.json()) as Record<string, unknown>;
  if (payload.code !== 0) {
    const msg = String(payload.msg || "Không đọc được dữ liệu TikTok");
    throw new Error(msg);
  }
  return payload;
}

async function verifyActiveStudioLicense(rawKey: string): Promise<boolean> {
  const normalized = normalizeLicenseKey(rawKey);
  if (!normalized || normalized.length < 10) return false;
  try {
    const db = getPrisma();
    const lic = await db.license.findFirst({
      where: {
        key: normalized,
        productSlug: "studio-downloader",
        status: "active",
        deletedAt: null,
      },
      select: { expiresAt: true },
    });
    if (!lic) return false;
    if (lic.expiresAt && lic.expiresAt.getTime() < Date.now()) return false;
    return true;
  } catch {
    return false;
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Dữ liệu yêu cầu không hợp lệ." },
      { status: 400 },
    );
  }

  const parsed = ResolveSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Vui lòng dán link video, kênh hoặc @username hợp lệ." },
      { status: 400 },
    );
  }

  const { input, platformHint, unlock, licenseKey } = parsed.data;
  const target = classifyInput(input, platformHint);

  if (!target.platform) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Chưa nhận diện được nền tảng. Hãy dán link TikTok, Douyin, RedNote, Facebook, Instagram, YouTube hoặc gõ @username TikTok.",
      },
      { status: 400 },
    );
  }

  // ── 1. TIKTOK SINGLE VIDEO (100% live on Web · 0đ bandwidth via direct CDN) ──
  if (target.platform === "tiktok" && target.kind === "video") {
    try {
      const payload = await tikwmPost("/api/", {
        url: target.normalizedUrl,
        hd: "1",
      });
      const data = payload.data as Record<string, unknown> | undefined;
      if (!data || typeof data !== "object") {
        return NextResponse.json(
          { ok: false, error: "Không tìm thấy video TikTok công khai từ link này." },
          { status: 404 },
        );
      }
      const item = parseTikwmItem(data, target.normalizedUrl);
      return NextResponse.json({
        ok: true,
        mode: "video",
        platform: "tiktok",
        item,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      const friendly = /limit|frequent|fast|1 req/i.test(msg)
        ? "Hệ thống đang có nhiều lượt yêu cầu cùng lúc. Anh chờ 2 giây rồi bấm lại nhé!"
        : `Không bóc tách được video TikTok (${msg || "link có thể ở chế độ riêng tư"}).`;
      return NextResponse.json({ ok: false, error: friendly }, { status: 502 });
    }
  }

  // ── 2. TIKTOK CHANNEL / PROFILE VIRAL ANALYZER ──────────────────────────────
  if (target.platform === "tiktok" && target.kind === "channel" && target.tiktokUsername) {
    const username = target.tiktokUsername;

    // Check unlock permission BEFORE spending or calling upstream if unlock requested
    let isUnlocked = false;
    let unlockSource: "preview" | "license" | "credit_wallet" = "preview";
    let walletAfter: { balance: number; dailyImageLeft: number; dailyVideoLeft: number } | null =
      null;
    let chargedUserId: string | null = null;
    const unlockRefId = `sd_unlock:${username}:${Date.now()}`;

    if (unlock) {
      if (licenseKey && (await verifyActiveStudioLicense(licenseKey))) {
        isUnlocked = true;
        unlockSource = "license";
      } else {
        const session = await getSession();
        if (!session) {
          return NextResponse.json(
            {
              ok: false,
              code: "unauthenticated",
              error:
                "Vui lòng đăng nhập để dùng 7 Credit tặng miễn phí (mở khóa toàn bộ danh sách & xuất Excel chỉ tốn 5 Credits).",
            },
            { status: 401 },
          );
        }

        const consumed = await consumeCredits(
          session.userId,
          "channel_unlock",
          "studio-downloader",
        );
        if (!consumed.ok) {
          return NextResponse.json(
            {
              ok: false,
              code: "insufficient_credits",
              balance: consumed.balance,
              required: consumed.required,
              error: `Mở khóa toàn bộ danh sách viral & xuất Excel cần ${consumed.required} credits (Ví còn ${consumed.balance}). Hãy nạp Credit từ 29k hoặc dùng Key AI Mở Studio Pro.`,
            },
            { status: 402 },
          );
        }
        isUnlocked = true;
        unlockSource = "credit_wallet";
        chargedUserId = session.userId;
        walletAfter = {
          balance: consumed.balance,
          dailyImageLeft: consumed.dailyImageLeft,
          dailyVideoLeft: consumed.dailyVideoLeft,
        };
      }
    }

    try {
      const payload = await tikwmPost("/api/user/posts", {
        unique_id: `@${username}`,
        count: "33",
        cursor: "0",
      });
      const data = (payload.data || {}) as Record<string, unknown>;
      const rawVideos = Array.isArray(data.videos) ? data.videos : [];

      if (rawVideos.length === 0) {
        if (chargedUserId) {
          await refundCredits(chargedUserId, 5, "refund:studio-downloader:empty", unlockRefId).catch(() => {});
        }
        return NextResponse.json(
          {
            ok: false,
            error: `Không tìm thấy video công khai trên kênh @${username}. Kiểm tra lại tên kênh hoặc quyền riêng tư.`,
          },
          { status: 404 },
        );
      }

      const items = rawVideos
        .filter((v): v is Record<string, unknown> => Boolean(v && typeof v === "object"))
        .map((v) => parseTikwmItem(v));

      // Sort by highest views (Top Viral first!)
      items.sort((a, b) => b.viewCount - a.viewCount);

      const totalViews = items.reduce((sum, i) => sum + i.viewCount, 0);
      const totalLikes = items.reduce((sum, i) => sum + i.likeCount, 0);
      const avgEngagement =
        items.length > 0
          ? Number(
              (
                items.reduce((sum, i) => sum + i.engagementRate, 0) / items.length
              ).toFixed(2),
            )
          : 0;

      const visibleItems = isUnlocked ? items : items.slice(0, PREVIEW_LIMIT);
      const lockedTeasers = isUnlocked
        ? []
        : items.slice(PREVIEW_LIMIT).map((v, idx) => ({
            rank: PREVIEW_LIMIT + idx + 1,
            viewCount: v.viewCount,
            likeCount: v.likeCount,
            duration: v.duration,
          }));

      return NextResponse.json({
        ok: true,
        mode: "channel",
        platform: "tiktok",
        channel: {
          username,
          author: items[0]?.author || username,
          avatar: items[0]?.authorAvatar || "",
          profileUrl: `https://www.tiktok.com/@${username}`,
          totalScanned: items.length,
          hasMoreOnDesktop: Boolean(data.hasMore),
          totalViews,
          totalLikes,
          avgEngagement,
        },
        unlocked: isUnlocked,
        unlockSource,
        previewLimit: PREVIEW_LIMIT,
        items: visibleItems,
        lockedTeasers,
        wallet: walletAfter,
      });
    } catch (err) {
      if (chargedUserId) {
        await refundCredits(chargedUserId, 5, "refund:studio-downloader:error", unlockRefId).catch(() => {});
      }
      const msg = err instanceof Error ? err.message : "";
      const friendly = /limit|frequent|fast|1 req/i.test(msg)
        ? "TikWM đang giới hạn tốc độ tạm thời. Vui lòng đợi 2 giây rồi bấm Quét lại."
        : `Không quét được kênh @${username} (${msg || "vui lòng kiểm tra tên kênh"}).`;
      return NextResponse.json({ ok: false, error: friendly }, { status: 502 });
    }
  }

  // ── 3. YOUTUBE SINGLE VIDEO PREVIEW (oEmbed 0đ) ─────────────────────────────
  if (target.platform === "youtube" && target.kind === "video") {
    try {
      const oembedUrl = `https://www.youtube.com/oembed?url=${encodeURIComponent(
        target.normalizedUrl,
      )}&format=json`;
      const res = await fetch(oembedUrl, {
        headers: { "User-Agent": BROWSER_UA },
        cache: "no-store",
      });
      if (res.ok) {
        const meta = (await res.json()) as Record<string, unknown>;
        return NextResponse.json({
          ok: true,
          mode: "desktop_handoff",
          platform: "youtube",
          kind: "video",
          url: target.normalizedUrl,
          preview: {
            title: String(meta.title || "Video YouTube"),
            author: String(meta.author_name || ""),
            thumbnail: String(meta.thumbnail_url || ""),
          },
          reason:
            "YouTube giới hạn tải luồng HD/4K và âm thanh tách rời từ IP server. Bản AI Mở Studio Desktop tải trực tiếp bằng IP máy tính của bạn (HD/4K + MP3 + AI Dubbing tiếng Việt) tốc độ tối đa, không giới hạn.",
        });
      }
    } catch {
      // fall through to generic desktop handoff
    }
  }

  // ── 4. DOUYIN / REDNOTE / FACEBOOK / INSTAGRAM / YT CHANNEL (Hybrid Handoff) ─
  // Future hook: when RAPIDAPI_KEY / APIFY_TOKEN is configured, web-side resolvers can be enabled here.
  const platformReasons: Record<DetectedPlatform, string> = {
    tiktok: "Tải toàn bộ kênh hàng trăm video mượt nhất trên Desktop App.",
    douyin:
      "Douyin yêu cầu Cookie trình duyệt Trung Quốc & chữ ký thiết bị — AI Mở Studio Desktop tự đồng bộ Cookie trình duyệt và tải video/cả kênh Douyin không logo sắc nét ngay trên máy bạn (0đ Proxy).",
    rednote:
      "RedNote (Xiaohongshu) chặn IP máy chủ datacenter. AI Mở Studio Desktop đọc trực tiếp luồng ảnh/video gốc không watermark bằng Cookie máy bạn, tải được cả bộ ảnh & toàn bộ kênh.",
    facebook:
      target.kind === "channel"
        ? "Quét toàn bộ bài đăng, Reels, Video & chỉ số Like/Comment/Share của Fanpage đối thủ cần chạy bằng phiên đăng nhập máy khách để không bị checkpoint. AI Mở Studio Desktop quét 100+ bài & xuất Excel (.csv) chỉ trong 1 cú click."
        : "Video / Reels Facebook cần phiên trình duyệt máy khách để lấy luồng HD 1080p ổn định. AI Mở Studio Desktop tải trực tiếp cực nhanh & hỗ trợ tải hàng loạt.",
    instagram:
      "Instagram Reels & Profile yêu cầu phiên Cookie trình duyệt để tải chất lượng gốc không bị chặn đăng nhập. AI Mở Studio Desktop hỗ trợ tải lẻ & quét cả kênh Reels dễ dàng.",
    youtube:
      "Tải toàn bộ kênh / Playlist YouTube chất lượng 1080p–4K kèm dịch & lồng tiếng AI Dubbing chạy mượt 100% trên AI Mở Studio Desktop.",
  };

  return NextResponse.json({
    ok: true,
    mode: "desktop_handoff",
    platform: target.platform,
    kind: target.kind,
    url: target.normalizedUrl,
    reason: platformReasons[target.platform],
  });
}
