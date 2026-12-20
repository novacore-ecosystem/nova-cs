import type { shell as en } from "@/shared/i18n/messages/en/shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const shell: Messages<typeof en> = {
  appSwitcher: "Các ứng dụng NovaCore",
  searchPlaceholder: "Tìm hoặc chuyển nhanh đến…",
  toggleTheme: "Đổi giao diện sáng tối",
  lightTheme: "Chuyển sang giao diện sáng",
  darkTheme: "Chuyển sang giao diện tối",
  resetDemo: "Đặt lại dữ liệu mẫu",
  demoReset: "Đã đặt lại dữ liệu mẫu",
  demoReloading: "Đang tải lại không gian mẫu",
  signOut: "Đăng xuất",
  nav: {
    overview: "Tổng quan",
    customers: "Khách hàng",
    conversations: "Hội thoại",
    requests: "Yêu cầu liên hệ",
    mailbox: "Email hỗ trợ",
    insightsSetup: "Thống kê và thiết lập",
    analytics: "Thống kê phản hồi",
    settings: "Cài đặt",
  },
};
