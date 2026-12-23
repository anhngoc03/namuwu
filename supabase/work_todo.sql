-- ============================================================
-- WORK → TO-DO LIST CHẤM ĐIỂM (12/2026)
-- Chạy 1 lần trong Supabase → SQL Editor → Run. Chạy lại cũng không sao.
-- difficulty = độ khó 1–5 (bắt buộc với việc mới); impact = tác động, để trống
-- hoặc 4 (Lớn, ×1,5) / 5 (Rất lớn, ×2).
-- Việc cũ (không có cả hai) bị ẩn khỏi trang Work; trang Work có nút để xoá hẳn chúng.
-- ============================================================

alter table public.work_tasks add column if not exists impact smallint check (impact is null or impact between 1 and 5);
alter table public.work_tasks add column if not exists difficulty smallint check (difficulty is null or difficulty between 1 and 5);
