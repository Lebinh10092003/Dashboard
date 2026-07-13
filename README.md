# Fermat Social Dashboard

Dashboard thống kê tương tác cho Facebook Page và Zalo OA, hỗ trợ đồng bộ dữ liệu thực qua API và xuất dữ liệu sang Google Sheets.

## Tính năng chính

- Đăng nhập và đăng xuất bằng tài khoản ChatGPT.
- Quản lý kết nối Facebook Page và Zalo OA.
- Mã hóa Access Token trước khi lưu vào cơ sở dữ liệu.
- Đồng bộ bài đăng, lượt tương tác và bình luận.
- Theo dõi lịch sử đồng bộ và trạng thái kết nối.
- Tổng hợp số liệu theo khoảng thời gian.
- Kết nối và đẩy dữ liệu sang Google Sheets.
- Giao diện Light SaaS Analytics, tối ưu cho desktop và mobile.
- Có dữ liệu minh họa khi chưa cấu hình API.

## Công nghệ

- Next.js / Vinext
- React + TypeScript
- Cloudflare Workers
- Cloudflare D1 + Drizzle ORM
- Facebook Graph API
- Zalo Open API
- Google Sheets API

## Chạy dự án cục bộ

```bash
npm ci
npm run dev
```

Kiểm tra chất lượng mã nguồn:

```bash
npm run lint
npm test
npm run build
```

## Cấu hình bảo mật

Ứng dụng cần biến môi trường `CONNECTOR_ENCRYPTION_KEY` ở môi trường triển khai để mã hóa thông tin kết nối. Không đưa khóa này, Facebook Access Token, Zalo OA Access Token hoặc thông tin xác thực Google vào repository.

Các Access Token được nhập trong trang Cấu hình của dashboard sau khi người dùng đăng nhập.

## Cơ sở dữ liệu

Các bảng và migration nằm trong:

- `db/`
- `drizzle/`

## Triển khai

Dự án được thiết kế để triển khai trên ChatGPT Sites/Cloudflare Workers với D1. File cấu hình môi trường triển khai cần được thiết lập riêng cho từng workspace.

## Demo

https://fermat-social-dashboard.astral-rhea-8040.chatgpt.site
