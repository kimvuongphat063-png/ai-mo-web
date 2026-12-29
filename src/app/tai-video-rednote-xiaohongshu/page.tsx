import type { Metadata } from "next";
import { StudioSeoLanding } from "@/components/studio-seo-landing";

export const metadata: Metadata = {
  title:
    "Tải Video & Ảnh RedNote (Xiaohongshu) Không Logo Gốc 1080p | AI Mở Studio",
  description:
    "Công cụ tải video và trọn bộ ảnh gốc RedNote / Tiểu Hồng Thư (Xiaohongshu) không dính watermark, hỗ trợ link rút gọn xhslink.com và quét toàn bộ kênh RedNote.",
  alternates: {
    canonical: "https://www.heyaimo.com/tai-video-rednote-xiaohongshu",
  },
};

export default function TaiVideoRednotePage() {
  return (
    <StudioSeoLanding
      config={{
        slug: "tai-video-rednote-xiaohongshu",
        platform: "rednote",
        eyebrow: "REDNOTE / XIAOHONGSHU · VIDEO & ALBUM ẢNH GỐC",
        h1: "Tải Video RedNote",
        highlight: "(Xiaohongshu) Không Logo",
        subtitle:
          "Bóc tách trực tiếp luồng video MP4 gốc và trọn bộ ảnh chất lượng cao từ Tiểu Hồng Thư (xiaohongshu.com, rednote.com, xhslink.com) mà không cần chụp màn hình hay cắt viền.",
        steps: [
          {
            title: "Copy link bài đăng hoặc kênh RedNote",
            desc: "Sao chép link bài viết /explore/... hoặc link chia sẻ xhslink.com trực tiếp từ ứng dụng RedNote / Xiaohongshu.",
          },
          {
            title: "Tự đọc luồng CDN gốc không watermark",
            desc: "AI Mở Studio đọc trực tiếp cấu trúc dữ liệu bài đăng để lấy file video/ảnh gốc trên CDN trước khi nền tảng đóng dấu watermark.",
          },
          {
            title: "Tải trọn bộ album ảnh & toàn bộ kênh",
            desc: "Chỉ 1 lần quét trên Desktop Pro là bạn có thể tải toàn bộ video, album ảnh và xuất danh sách caption + hashtag của KOL RedNote ra Excel.",
          },
        ],
        benefits: [
          "Tải cả Video MP4 gốc lẫn Album nhiều ảnh không dính logo Xiaohongshu",
          "Hỗ trợ link rút gọn xhslink.com và link trang cá nhân /user/profile/",
          "Không phụ thuộc yt-dlp (engine trích xuất chuyên biệt riêng cho RedNote)",
          "Dùng Cookie mã hóa trên máy bạn — không bao giờ tốn phí Proxy",
        ],
        faqs: [
          {
            q: "Tại sao yt-dlp thông thường không tải được RedNote / Xiaohongshu?",
            a: "yt-dlp không hỗ trợ ổn định Xiaohongshu. AI Mở Studio có bộ trích xuất riêng đọc trực tiếp cấu trúc __INITIAL_STATE__ và luồng CDN gốc xhscdn để lấy video & ảnh sắc nét không logo.",
          },
          {
            q: "Bài viết RedNote dạng nhiều ảnh (carousel) có tải được hết không?",
            a: "Có! AI Mở Studio tự động nhận diện bài đăng album ảnh và tải trọn bộ toàn bộ các ảnh gốc không watermark về cùng một thư mục.",
          },
          {
            q: "Có lấy được caption và hashtag tiếng Trung của bài RedNote không?",
            a: "Có. Toàn bộ tiêu đề, mô tả, hashtag và lượt thích đều được lưu lại và xuất thành file Excel (.csv) để bạn dịch và lên kịch bản nội dung.",
          },
          {
            q: "Làm sao để không bị RedNote yêu cầu xác minh liên tục?",
            a: "Trong bản Desktop Pro, bạn chỉ cần nhập Cookie đăng nhập RedNote của trình duyệt 1 lần (được mã hóa Windows DPAPI), sau đó tải mượt bằng chính IP mạng nhà bạn.",
          },
        ],
      }}
    />
  );
}
