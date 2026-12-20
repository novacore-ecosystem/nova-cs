import type { overview as en } from "@/shared/i18n/messages/en/overview";
import type { Messages } from "@/shared/i18n/messages/types";

export const overview: Messages<typeof en> = {
  welcomeHint: "Những gì cần trả lời ngay bây giờ.",
  unassignedChats: "Chat chưa nhận",
  yourOpenChats: "Chat đang mở của bạn",
  unseenRequests: "Yêu cầu chưa xem",
  unreadEmails: "Email chưa đọc",
  allClear: "Không còn gì",
  nothingWaiting: "Không có gì đang chờ bạn.",
  needsAttention: "Cần bạn chú ý",
  yourRole: "Vai trò của bạn",
  teamWorkload: "Khối lượng công việc của nhóm",
  capChat: "Trả lời chat trực tiếp",
  capRequests: "Xử lý yêu cầu liên hệ",
  capMail: "Trả lời email hỗ trợ",
  capAnalytics: "Xem phân tích phản hồi",
  capSettings: "Đổi cài đặt hỗ trợ",
  welcome: "Chào mừng trở lại, {{name}}",
  longestWait: "Chờ lâu nhất {{wait}} · {{resolved}} đã giải quyết hôm nay",
  roleIn: "{{role}} tại {{tenant}}. Đây là những việc bạn có thể làm ở đây.",
  openCount: "{{count}} đang mở",
};
