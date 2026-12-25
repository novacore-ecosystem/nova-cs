export const channels = {
  tabGeneral: "Chung",
  tabChannels: "Kênh",
  add: "Thêm tài khoản",
  empty: "Chưa kết nối tài khoản nào.",
  pick: "Chọn một tài khoản để xem cấu hình.",
  inactive: "Đã tắt",
  status: {
    needsAuthorization: "Cần cấp quyền lại",
    missing: "Chưa có token",
    expired: "Token hết hạn",
    connected: "Đã kết nối",
  },
  createTitle: "Kết nối Zalo Official Account",
  createDescription: "Dùng app đã tạo cho công ty bạn trên Zalo.",
  created: "Đã kết nối tài khoản",
  create: "Kết nối",
  save: "Lưu",
  saving: "Đang lưu...",
  saved: "Đã lưu tài khoản",
  defaultQueue: "Hàng đợi mặc định",
  queueHint: "Hội thoại từ tài khoản này sẽ chờ trong hàng đợi này",
  keepSecret: "Để trống để giữ giá trị hiện tại",
  copy: "Sao chép",
  copied: "Đã sao chép",
  webhookUrl: "Địa chỉ webhook",
  webhookEvents: "Sự kiện cần đăng ký",
  fields: {
    channel: "Kênh",
    externalId: "Id Official Account",
    name: "Tên hiển thị",
    appId: "App id",
    secretKey: "Secret key của app",
    accessToken: "Access token",
    refreshToken: "Refresh token",
    queue: "Hàng đợi",
    active: "Nhận và gửi tin nhắn",
  },
  tabs: {
    connection: "Kết nối",
    tokens: "Token",
    webhook: "Webhook",
  },
  kinds: {
    Zalo: "Zalo Official Account",
    Facebook: "Trang Facebook",
  },
  facebook: {
    createTitle: "Kết nối một Trang Facebook",
    createDescription: "Dùng ứng dụng Meta đã tạo cho công ty của bạn.",
    fields: {
      externalId: "Mã Trang (Page id)",
      appId: "Mã ứng dụng Meta",
      secretKey: "App secret",
      accessToken: "Page access token",
    },
    howTo: {
      connectionBody:
        "Trong Meta for Developers mở ứng dụng của bạn: mã ứng dụng và app secret nằm ở Settings > Basic. Mã Trang nằm ở phần Giới thiệu của Trang Facebook.",
      tokensBody:
        "Tạo Page access token dài hạn cho Trang trong Graph API explorer rồi dán vào đây. Không cần refresh token; hãy tạo token mới nếu Meta vô hiệu hóa token cũ.",
      webhookTitle: "Kết nối Facebook với NovaCore",
      webhookBody:
        "Trong ứng dụng Meta mở Messenger > Webhooks, dán URL ở trên, đăng ký Trang với các sự kiện được liệt kê, rồi nhắn thử tới Trang: tin nhắn sẽ hiện trong Hội thoại.",
    },
  },
  authorize: {
    button: "Kết nối với Zalo",
    hint: "Mở trang cấp quyền của Zalo và tự lưu token, không cần sao chép thủ công.",
    title: "Cho phép NovaCore dùng {{name}}",
    description:
      "Bạn sẽ được chuyển sang Zalo để chấp thuận quyền truy cập cho Official Account này. NovaCore lưu token đã mã hóa và tự gia hạn.",
    permissions: {
      read: "Nhận tin nhắn và sự kiện của Official Account",
      send: "Gửi tin nhắn tới người theo dõi bằng Official Account",
      profile: "Xem hồ sơ của người theo dõi nhắn tin cho bạn",
    },
    allow: "Cho phép",
    cancel: "Hủy",
    done: "Đã kết nối Zalo, token đã được lưu",
  },
  howTo: {
    connectionTitle: "Lấy các giá trị này ở đâu",
    connectionBody:
      "Vào trang nhà phát triển Zalo, mở app của bạn: app id và secret key nằm ở trang cài đặt app, id Official Account nằm ở trang Official Account. Mỗi công ty dùng app riêng; cần hỗ trợ tạo app, hãy liên hệ đội ngũ NovaCore.",
    tokensTitle: "Lấy token",
    tokensBody:
      "Tạo OA access token và refresh token cho app trong Zalo API explorer rồi dán cả hai vào đây. NovaCore tự làm mới access token; refresh token chỉ dùng được một lần nên đừng dùng cùng token ở nơi khác. Cấp quyền lại khi trạng thái yêu cầu.",
    webhookTitle: "Kết nối Zalo với NovaCore",
    webhookBody:
      "Trong app Zalo mở mục Webhook, dán địa chỉ ở trên và chọn các sự kiện được liệt kê. Sau đó nhắn thử vào Official Account: tin sẽ hiện trong Hội thoại.",
  },
} as const;
