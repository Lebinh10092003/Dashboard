// In-memory mock database store for local development

export type MockPost = {
  id: number;
  ownerEmail: string;
  connectorId: number;
  providerPostId: string;
  provider: "facebook" | "zalo";
  channelName: string;
  message: string;
  permalink: string;
  publishedAt: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  impressions: number;
  updatedAt: string;
};

export type MockConnector = {
  id: number;
  ownerEmail: string;
  provider: "facebook" | "zalo";
  name: string;
  externalId: string;
  apiVersion: string;
  status: string;
  lastError: string | null;
  lastSyncedAt: string | null;
  syncInterval: number;
  createdAt: string;
  updatedAt: string;
};

export type MockSyncRun = {
  id: number;
  ownerEmail: string;
  connectorId: number;
  startedAt: string;
  completedAt: string | null;
  status: string;
  fetchedCount: number;
  error: string | null;
};

export type MockSheetConfig = {
  ownerEmail: string;
  endpoint: string;
  sheetName: string;
  updatedAt: string;
};

// Initial mock data setup
let connectors: MockConnector[] = [
  {
    id: 1,
    ownerEmail: "dev@local.dev",
    provider: "facebook",
    name: "Fermat Science Page",
    externalId: "1029384756",
    apiVersion: "v25.0",
    status: "connected",
    lastError: null,
    lastSyncedAt: new Date(Date.now() - 3600000 * 2).toISOString(), // 2 hours ago
    syncInterval: 60,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 2,
    ownerEmail: "dev@local.dev",
    provider: "zalo",
    name: "Fermat Education OA",
    externalId: "oa_987654321",
    apiVersion: "v2.0",
    status: "connected",
    lastError: null,
    lastSyncedAt: new Date(Date.now() - 3600000 * 4).toISOString(), // 4 hours ago
    syncInterval: 30,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
    updatedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
];

let nextConnectorId = 3;
let nextSyncRunId = 5;

// Generate rich mock posts spanning the last 15 days
let posts: MockPost[] = [];
const now = new Date();

// Post contents for mock
const fbMessages = [
  "Khám phá chuỗi bài giảng AI & Machine Learning ứng dụng thực tế. Cùng các kỹ sư tại Fermat xây dựng mô hình đầu tiên của bạn ngay hôm nay! #AI #MachineLearning #Fermat",
  "Fermat vinh dự được bình chọn là một trong những startup EdTech tiêu biểu năm 2026. Xin chân thành cảm ơn sự đồng hành của quý học viên và đối tác! 🌟🚀 #EdTech #Awards",
  "Bạn có biết: Tối ưu hóa thuật toán tìm kiếm đường đi có thể giảm 30% chi phí vận chuyển? Cùng đón đọc bài phân tích sâu về ứng dụng Graph Theory vào Logistics.",
  "Livestream tối nay: Tọa đàm 'Lộ trình nghề nghiệp của Kỹ sư Dữ liệu (Data Engineer) trong kỷ nguyên trí tuệ nhân tạo'. Đặt câu hỏi tại phần bình luận nhé!",
  "Cập nhật tài liệu ôn tập Toán Cao Cấp và Đại Số Tuyến Tính miễn phí dành cho các bạn sinh viên kỹ thuật. Nhấp vào liên kết bên dưới để tải về! 📚✏️",
  "Thông báo tuyển dụng vị trí Frontend Developer (React/Next.js). Môi trường làm việc năng động, sáng tạo, nhiều cơ hội thử thách công nghệ mới.",
  "Gợi ý 5 cuốn sách lập trình kinh điển mà bất cứ ai theo đuổi ngành phần mềm cũng nên đọc ít nhất một lần. Chia sẻ ngay nếu bạn thấy hữu ích!",
  "Fermat chính thức ra mắt tính năng Smart Analytics Dashboard giúp doanh nghiệp theo dõi hiệu quả truyền thông trực quan hơn bao giờ hết.",
];

const zaloMessages = [
  "[Tin nổi bật] Fermat Education khai giảng khóa học Python nâng cao vào tuần tới. Đăng ký sớm để nhận ưu đãi 20% học phí.",
  "[Tư vấn miễn phí] Lựa chọn lộ trình học Khoa học Dữ liệu phù hợp với người mới bắt đầu. Gửi tin nhắn để được hỗ trợ 1-1.",
  "Bản tin công nghệ Fermat tuần này: Xu hướng phát triển của mô hình ngôn ngữ lớn (LLM) và ứng dụng thực tế vào sản phẩm SaaS.",
  "[Sự kiện] Workshops 'Làm chủ Docker & Kubernetes' dành cho DevOps Engineers và Backend Developers. Đăng ký ngay, số lượng có hạn!",
  "Chia sẻ bộ tài liệu tự học Git & Github từ cơ bản đến nâng cao. Nhấn vào link để tải trực tiếp về điện thoại.",
  "[Thông báo] Lịch nghỉ mát hè 2026 của Fermat Tech. Bộ phận hỗ trợ khách hàng vẫn hoạt động 24/7 để phục vụ quý khách.",
  "Mẹo tối ưu hiệu năng ứng dụng React bằng cách sử dụng useMemo và useCallback đúng cách. Tránh re-render không cần thiết.",
];

// Generate posts
for (let i = 0; i < 45; i++) {
  const date = new Date();
  date.setDate(now.getDate() - Math.floor(i / 3)); // 3 posts per day
  date.setHours(9 + (i % 3) * 4, Math.floor(Math.random() * 60));

  const isFb = i % 2 === 0;
  const msgArray = isFb ? fbMessages : zaloMessages;
  const message = msgArray[i % msgArray.length];

  // Base metrics that slowly grow or vary
  const seed = Math.sin(i) * 10 + 15;
  const likes = Math.max(10, Math.floor(seed * (isFb ? 25 : 12) + Math.random() * 40));
  const comments = Math.max(2, Math.floor(likes * (isFb ? 0.35 : 0.2) + Math.random() * 10));
  const shares = isFb ? Math.max(1, Math.floor(likes * 0.15 + Math.random() * 5)) : 0;
  const reach = Math.floor((likes + comments + shares) * (isFb ? 15.5 : 8.2) + Math.random() * 100);
  const impressions = Math.floor(reach * 1.4);

  posts.push({
    id: i + 1,
    ownerEmail: "dev@local.dev",
    connectorId: isFb ? 1 : 2,
    providerPostId: `post_id_${100000 + i}`,
    provider: isFb ? "facebook" : "zalo",
    channelName: isFb ? "Fermat Science Page" : "Fermat Education OA",
    message,
    permalink: isFb ? "https://facebook.com/fermat/posts/" + i : "https://zalo.me/oa/posts/" + i,
    publishedAt: date.toISOString(),
    likes,
    comments,
    shares,
    reach,
    impressions,
    updatedAt: date.toISOString(),
  });
}

let syncRuns: MockSyncRun[] = [
  {
    id: 1,
    ownerEmail: "dev@local.dev",
    connectorId: 1,
    startedAt: new Date(Date.now() - 3600000 * 2.1).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: "success",
    fetchedCount: 8,
    error: null,
  },
  {
    id: 2,
    ownerEmail: "dev@local.dev",
    connectorId: 2,
    startedAt: new Date(Date.now() - 3600000 * 4.1).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 4).toISOString(),
    status: "success",
    fetchedCount: 6,
    error: null,
  },
  {
    id: 3,
    ownerEmail: "dev@local.dev",
    connectorId: 1,
    startedAt: new Date(Date.now() - 3600000 * 8.1).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    status: "success",
    fetchedCount: 5,
    error: null,
  },
  {
    id: 4,
    ownerEmail: "dev@local.dev",
    connectorId: 2,
    startedAt: new Date(Date.now() - 3600000 * 12.2).toISOString(),
    completedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
    status: "error",
    fetchedCount: 0,
    error: "Connection timeout while fetching Zalo posts.",
  },
];

let sheetConfig: MockSheetConfig = {
  ownerEmail: "dev@local.dev",
  endpoint: "https://script.google.com/macros/s/AKfycbyFakeEndpointExec/exec",
  sheetName: "Dashboard MXH Fermat",
  updatedAt: new Date().toISOString(),
};

// Export operations for Mock Database Store
export const mockDb = {
  getConnectors: () => [...connectors],

  getPosts: (from?: string | null, to?: string | null) => {
    let result = [...posts];
    if (from) {
      result = result.filter((p) => p.publishedAt >= from);
    }
    if (to) {
      const toEndOfDay = `${to}T23:59:59.999Z`;
      result = result.filter((p) => p.publishedAt <= toEndOfDay);
    }
    return result;
  },

  getSyncRuns: () => [...syncRuns].sort((a, b) => b.id - a.id).slice(0, 12),

  getSheetConfig: () => ({ ...sheetConfig }),

  saveSheetConfig: (endpoint: string, sheetName: string) => {
    sheetConfig.endpoint = endpoint;
    sheetConfig.sheetName = sheetName;
    sheetConfig.updatedAt = new Date().toISOString();
    return { ...sheetConfig };
  },

  addConnector: (connector: Omit<MockConnector, "id" | "ownerEmail" | "status" | "lastError" | "lastSyncedAt" | "createdAt" | "updatedAt">) => {
    const newConn: MockConnector = {
      ...connector,
      id: nextConnectorId++,
      ownerEmail: "dev@local.dev",
      status: "connected",
      lastError: null,
      lastSyncedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    connectors.unshift(newConn);

    // Also auto-generate some mock posts for this new connector to make it fun!
    const isFb = connector.provider === "facebook";
    const msgArray = isFb ? fbMessages : zaloMessages;
    for (let i = 0; i < 5; i++) {
      const date = new Date();
      date.setHours(date.getHours() - i * 3);

      const likes = Math.floor(50 + Math.random() * 150);
      const comments = Math.floor(likes * 0.2);
      const shares = isFb ? Math.floor(likes * 0.1) : 0;
      const reach = (likes + comments + shares) * 10;

      posts.unshift({
        id: posts.length + 1,
        ownerEmail: "dev@local.dev",
        connectorId: newConn.id,
        providerPostId: `post_new_${1000 + i}`,
        provider: connector.provider,
        channelName: connector.name,
        message: msgArray[i % msgArray.length] + ` [Đồng bộ mới - ${connector.name}]`,
        permalink: isFb ? "https://facebook.com/posts/new/" + i : "https://zalo.me/oa/new/" + i,
        publishedAt: date.toISOString(),
        likes,
        comments,
        shares,
        reach,
        impressions: reach * 1.3,
        updatedAt: date.toISOString(),
      });
    }

    return newConn;
  },

  deleteConnector: (id: number) => {
    connectors = connectors.filter((c) => c.id !== id);
    posts = posts.filter((p) => p.connectorId !== id);
    syncRuns = syncRuns.filter((r) => r.connectorId !== id);
    return true;
  },

  triggerSync: (connectorId?: number) => {
    const targets = connectorId
      ? connectors.filter((c) => c.id === connectorId)
      : [...connectors];

    if (!targets.length) return { ok: false, error: "Không tìm thấy kênh cần đồng bộ" };

    let newlyFetched = 0;
    const results = [];

    for (const conn of targets) {
      const runId = nextSyncRunId++;
      const newRun: MockSyncRun = {
        id: runId,
        ownerEmail: "dev@local.dev",
        connectorId: conn.id,
        startedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        status: "success",
        fetchedCount: 3,
        error: null,
      };
      syncRuns.unshift(newRun);

      // update connector sync status
      conn.status = "connected";
      conn.lastError = null;
      conn.lastSyncedAt = new Date().toISOString();
      conn.updatedAt = new Date().toISOString();

      // Add a couple of fresh mock posts
      const isFb = conn.provider === "facebook";
      const randomMsg = isFb
        ? "Cập nhật dữ liệu tương tác tự động thành công vào lúc " + new Date().toLocaleTimeString("vi-VN")
        : "[Thông báo tự động] Đồng bộ dữ liệu định kỳ hoàn tất lúc " + new Date().toLocaleTimeString("vi-VN");

      const likes = Math.floor(80 + Math.random() * 200);
      const comments = Math.floor(likes * 0.25);
      const shares = isFb ? Math.floor(likes * 0.12) : 0;
      const reach = (likes + comments + shares) * 12;

      posts.unshift({
        id: posts.length + 1,
        ownerEmail: "dev@local.dev",
        connectorId: conn.id,
        providerPostId: `post_sync_${Date.now()}_${conn.id}`,
        provider: conn.provider,
        channelName: conn.name,
        message: randomMsg,
        permalink: isFb ? "https://facebook.com/fermat/posts/sync" : "https://zalo.me/oa/sync",
        publishedAt: new Date().toISOString(),
        likes,
        comments,
        shares,
        reach,
        impressions: reach * 1.5,
        updatedAt: new Date().toISOString(),
      });

      newlyFetched += 3;
      results.push({ id: conn.id, ok: true, count: 3 });
    }

    return { ok: true, fetchedTotal: newlyFetched, results };
  },
};
