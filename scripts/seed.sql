-- Clear existing mock data to avoid duplicate conflicts
DELETE FROM social_posts;
DELETE FROM sync_runs;
DELETE FROM connectors;
DELETE FROM users;

-- 1. Insert user
INSERT INTO users (email, display_name, role) 
VALUES ('dev@local.dev', 'Dev Admin', 'admin');

-- 2. Insert mock connectors
INSERT INTO connectors (id, owner_email, provider, name, external_id, token_cipher, token_iv, api_version, status, last_synced_at)
VALUES (1, 'dev@local.dev', 'facebook', 'Fermat Science Page', '1029384756', 'dummy_cipher', 'dummy_iv', 'v25.0', 'connected', datetime('now', '-2 hours'));

INSERT INTO connectors (id, owner_email, provider, name, external_id, token_cipher, token_iv, api_version, status, last_synced_at)
VALUES (2, 'dev@local.dev', 'zalo', 'Fermat Education OA', 'oa_987654321', 'dummy_cipher', 'dummy_iv', 'v2.0', 'connected', datetime('now', '-4 hours'));

-- 3. Insert mock sync runs
INSERT INTO sync_runs (id, owner_email, connector_id, started_at, completed_at, status, fetched_count)
VALUES (1, 'dev@local.dev', 1, datetime('now', '-2.1 hours'), datetime('now', '-2 hours'), 'success', 6);

INSERT INTO sync_runs (id, owner_email, connector_id, started_at, completed_at, status, fetched_count)
VALUES (2, 'dev@local.dev', 2, datetime('now', '-4.1 hours'), datetime('now', '-4 hours'), 'success', 6);

-- 4. Insert mock posts
INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (1, 'dev@local.dev', 1, 'post_real_100', 'facebook', 'Fermat Science Page', 'Khám phá chuỗi bài giảng AI & Machine Learning ứng dụng thực tế cùng Fermat Science. #AI #Fermat', 'https://facebook.com/fermat/posts/1', datetime('now', '-1 hours'), 125, 34, 12, 1850, 2400);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (2, 'dev@local.dev', 1, 'post_real_101', 'facebook', 'Fermat Science Page', 'Fermat vinh dự được bình chọn là startup EdTech tiêu biểu năm 2026. Cảm ơn các đối tác!', 'https://facebook.com/fermat/posts/2', datetime('now', '-1 days'), 85, 20, 6, 1100, 1400);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (3, 'dev@local.dev', 1, 'post_real_102', 'facebook', 'Fermat Science Page', 'Ứng dụng Graph Theory vào Logistics giúp doanh nghiệp tối ưu hóa đến 30% chi phí.', 'https://facebook.com/fermat/posts/3', datetime('now', '-2 days'), 96, 18, 5, 1240, 1620);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (4, 'dev@local.dev', 1, 'post_real_103', 'facebook', 'Fermat Science Page', 'Livestream Tọa đàm: Lộ trình phát triển cho Kỹ sư Dữ liệu trong kỷ nguyên AI.', 'https://facebook.com/fermat/posts/4', datetime('now', '-3 days'), 150, 48, 18, 2200, 2900);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (5, 'dev@local.dev', 1, 'post_real_104', 'facebook', 'Fermat Science Page', 'Tải tài liệu ôn tập Toán Cao Cấp miễn phí dành riêng cho sinh viên khối kỹ thuật.', 'https://facebook.com/fermat/posts/5', datetime('now', '-4 days'), 210, 55, 30, 3100, 4000);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (6, 'dev@local.dev', 2, 'post_real_105', 'zalo', 'Fermat Education OA', '[Khai giảng] Khóa học Python nâng cao vào thứ 2 tuần tới. Đăng ký sớm nhận ưu đãi 20%.', 'https://zalo.me/oa/1', datetime('now', '-5 hours'), 45, 12, 0, 450, 580);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (7, 'dev@local.dev', 2, 'post_real_106', 'zalo', 'Fermat Education OA', '[Tư vấn] Lộ trình học Data Science phù hợp cho người mới bắt đầu.', 'https://zalo.me/oa/2', datetime('now', '-1.5 days'), 38, 8, 0, 380, 490);

INSERT INTO social_posts (id, owner_email, connector_id, provider_post_id, provider, channel_name, message, permalink, published_at, likes, comments, shares, reach, impressions)
VALUES (8, 'dev@local.dev', 2, 'post_real_107', 'zalo', 'Fermat Education OA', 'Bản tin công nghệ: Xu hướng ứng dụng các mô hình ngôn ngữ lớn (LLM) trong doanh nghiệp.', 'https://zalo.me/oa/3', datetime('now', '-2.5 days'), 52, 15, 0, 520, 680);

-- 5. Insert sheet config
INSERT INTO sheet_configs (owner_email, endpoint, sheet_name, secret_cipher, secret_iv)
VALUES ('dev@local.dev', 'https://script.google.com/macros/s/AKfycbyFakeEndpointExec/exec', 'Dashboard MXH Fermat Local', 'dummy_cipher', 'dummy_iv');
