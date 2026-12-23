-- ============================================================
-- WORK → TO-DO LIST CHẤM ĐIỂM (12/2026)
-- Chạy 1 lần trong Supabase → SQL Editor → Run. Chạy lại cũng không sao.
-- Thêm cột "impact" (mức tác động 1–5) cho bảng work_tasks.
-- Việc cũ (không có impact) bị ẩn khỏi trang Work; trang Work có nút để xoá hẳn chúng.
-- ============================================================

alter table public.work_tasks add column if not exists impact smallint
  check (impact is null or impact between 1 and 5);
