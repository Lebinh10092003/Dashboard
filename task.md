# Task List — Nâng cấp Fermat Social Dashboard

## Phase 1: Backend — Date filter API

- [x] Sửa `app/api/dashboard/route.ts` — thêm query params `?from=` và `?to=`

## Phase 2: CSS Design System

- [x] Rewrite `app/globals.css` — design tokens, dark mode, fonts, animations

## Phase 3: Components — Tách files

- [x] Tạo `app/components/Icon.tsx`
- [x] Tạo `app/components/Toast.tsx`
- [x] Tạo `app/components/ConfirmModal.tsx`
- [x] Tạo `app/components/NetworkBadge.tsx`
- [x] Tạo `app/components/TrendChart.tsx`
- [x] Tạo `app/components/KpiCard.tsx`
- [x] Tạo `app/components/PostsView.tsx` — với pagination + date filter
- [x] Tạo `app/components/SourcesView.tsx` — với confirm modal
- [x] Tạo `app/components/ReportsView.tsx`
- [x] Tạo `app/components/SettingsView.tsx`
- [x] Tạo `app/components/ConnectorModal.tsx`
- [x] Tạo `app/components/CodeModal.tsx`
- [x] Tạo `app/components/LoginScreen.tsx`
- [x] Tạo `app/components/Sidebar.tsx`

## Phase 4: Main page

- [x] Rewrite `app/page.tsx` — orchestrator sử dụng các components
