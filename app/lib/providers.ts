export type ProviderName = "facebook" | "zalo";

export type NormalizedPost = {
  providerPostId: string;
  message: string;
  permalink: string;
  publishedAt: string;
  likes: number;
  comments: number;
  shares: number;
  reach: number;
  impressions: number;
};

type ConnectorInput = {
  provider: ProviderName;
  externalId: string;
  apiVersion: string;
};

function asNumber(value: unknown) {
  const parsed = Number(value ?? 0);
  return Number.isFinite(parsed) ? parsed : 0;
}

async function readJson(response: Response) {
  const text = await response.text();
  let payload: unknown;
  try { payload = JSON.parse(text); } catch { payload = { message: text.slice(0, 300) }; }
  if (!response.ok) {
    const body = payload as { error?: { message?: string }; message?: string };
    throw new Error(body.error?.message || body.message || `API trả về mã ${response.status}`);
  }
  return payload as Record<string, unknown>;
}

export async function testProvider(connector: ConnectorInput, token: string) {
  if (connector.provider === "facebook") {
    const version = connector.apiVersion || "v25.0";
    const url = new URL(`https://graph.facebook.com/${version}/${encodeURIComponent(connector.externalId)}`);
    url.searchParams.set("fields", "id,name");
    url.searchParams.set("access_token", token);
    const payload = await readJson(await fetch(url.toString()));
    return { name: String(payload.name || connector.externalId), externalId: String(payload.id || connector.externalId) };
  }

  const url = new URL("https://openapi.zalo.me/v2.0/article/getlist");
  url.searchParams.set("access_token", token);
  url.searchParams.set("offset", "0");
  url.searchParams.set("limit", "1");
  url.searchParams.set("type", "normal");
  const payload = await readJson(await fetch(url.toString(), { headers: { access_token: token } }));
  if (asNumber(payload.error) !== 0) throw new Error(String(payload.message || "Zalo OA từ chối kết nối"));
  return { name: connector.externalId, externalId: connector.externalId };
}

export async function fetchProviderPosts(connector: ConnectorInput, token: string): Promise<NormalizedPost[]> {
  if (connector.provider === "facebook") return fetchFacebookPosts(connector, token);
  return fetchZaloArticles(token);
}

async function fetchFacebookPosts(connector: ConnectorInput, token: string) {
  const version = connector.apiVersion || "v25.0";
  const makeUrl = (withInsights: boolean) => {
    const url = new URL(`https://graph.facebook.com/${version}/${encodeURIComponent(connector.externalId)}/posts`);
    const base = "id,message,created_time,permalink_url,shares,reactions.limit(0).summary(true),comments.limit(0).summary(true)";
    url.searchParams.set("fields", withInsights ? `${base},insights.metric(post_impressions_unique,post_impressions)` : base);
    url.searchParams.set("limit", "50");
    url.searchParams.set("access_token", token);
    return url;
  };

  let payload: Record<string, unknown>;
  try { payload = await readJson(await fetch(makeUrl(true).toString())); }
  catch { payload = await readJson(await fetch(makeUrl(false).toString())); }
  const data = Array.isArray(payload.data) ? payload.data as Array<Record<string, unknown>> : [];
  return data.map((item) => {
    const reactions = item.reactions as { summary?: { total_count?: number } } | undefined;
    const comments = item.comments as { summary?: { total_count?: number } } | undefined;
    const shares = item.shares as { count?: number } | undefined;
    const insights = item.insights as { data?: Array<{ name?: string; values?: Array<{ value?: number }> }> } | undefined;
    const insight = (name: string) => asNumber(insights?.data?.find((metric) => metric.name === name)?.values?.[0]?.value);
    return {
      providerPostId: String(item.id || crypto.randomUUID()),
      message: String(item.message || "Bài đăng không có nội dung văn bản"),
      permalink: String(item.permalink_url || ""),
      publishedAt: String(item.created_time || new Date().toISOString()),
      likes: asNumber(reactions?.summary?.total_count),
      comments: asNumber(comments?.summary?.total_count),
      shares: asNumber(shares?.count),
      reach: insight("post_impressions_unique"),
      impressions: insight("post_impressions"),
    };
  });
}

async function fetchZaloArticles(token: string) {
  const url = new URL("https://openapi.zalo.me/v2.0/article/getlist");
  url.searchParams.set("access_token", token);
  url.searchParams.set("offset", "0");
  url.searchParams.set("limit", "50");
  url.searchParams.set("type", "normal");
  const payload = await readJson(await fetch(url.toString(), { headers: { access_token: token } }));
  if (asNumber(payload.error) !== 0) throw new Error(String(payload.message || "Không lấy được bài viết Zalo OA"));
  const container = payload.data as Record<string, unknown> | undefined;
  const candidates = container?.medias || container?.articles || container?.data || [];
  const items = Array.isArray(candidates) ? candidates as Array<Record<string, unknown>> : [];
  return items.map((item) => ({
    providerPostId: String(item.id || item.article_id || item.token || crypto.randomUUID()),
    message: String(item.title || item.description || "Bài viết Zalo OA"),
    permalink: String(item.link || item.url || ""),
    publishedAt: new Date(asNumber(item.create_date || item.created_time) * 1000 || Date.now()).toISOString(),
    likes: asNumber(item.total_like || item.likes),
    comments: asNumber(item.total_comment || item.comments),
    shares: asNumber(item.total_share || item.shares),
    reach: asNumber(item.total_view || item.views),
    impressions: asNumber(item.total_view || item.views),
  }));
}
