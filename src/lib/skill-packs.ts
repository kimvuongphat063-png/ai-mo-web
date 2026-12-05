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
