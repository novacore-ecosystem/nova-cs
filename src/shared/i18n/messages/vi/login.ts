import type { login as en } from "@/shared/i18n/messages/en/login";
import type { Messages } from "@/shared/i18n/messages/types";

export const login: Messages<typeof en> = {
  headline: "Một nơi để chăm sóc khách hàng.",
  intro: "Trả lời chat, yêu cầu và email tại một nơi.",
  workspace: "Không gian NovaCore",
  signIn: "Đăng nhập",
  signInHint: "Dùng tài khoản NovaCore để mở không gian làm việc.",
  tenant: "Tenant",
  tenantRequired: "Hãy chọn tenant của bạn trước",
  username: "Tên đăng nhập",
  password: "Mật khẩu",
  devAccounts: "Tài khoản phát triển (đăng nhập giả lập, mật khẩu bất kỳ)",
  usernameRequired: "Nhập tên đăng nhập",
  passwordRequired: "Nhập mật khẩu",
};
