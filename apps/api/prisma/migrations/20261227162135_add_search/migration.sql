-- Bỏ dấu tiếng Việt khi tìm kiếm
CREATE EXTENSION IF NOT EXISTS unaccent;

-- unaccent() gốc không IMMUTABLE nên không dùng được trong cột sinh tự động và chỉ mục.
-- Hàm bọc này khai báo IMMUTABLE và chỉ rõ từ điển (kèm tên schema) để kết quả cố định.
CREATE OR REPLACE FUNCTION f_unaccent(text) RETURNS text
LANGUAGE sql IMMUTABLE PARALLEL SAFE STRICT
AS $$ SELECT public.unaccent('public.unaccent', $1) $$;

-- AlterTable: cột tsvector do database tự tính từ title/name (cấu hình 'simple': chữ thường, tách từ)
ALTER TABLE "Song" ADD COLUMN "searchVector" tsvector
  GENERATED ALWAYS AS (to_tsvector('simple', f_unaccent("title"))) STORED;
ALTER TABLE "Artist" ADD COLUMN "searchVector" tsvector
  GENERATED ALWAYS AS (to_tsvector('simple', f_unaccent("name"))) STORED;
ALTER TABLE "Album" ADD COLUMN "searchVector" tsvector
  GENERATED ALWAYS AS (to_tsvector('simple', f_unaccent("title"))) STORED;

-- CreateIndex: chỉ mục GIN (giữ đúng tên mà Prisma sinh ra để không bị lệch)
CREATE INDEX "Song_searchVector_idx" ON "Song" USING GIN ("searchVector");
CREATE INDEX "Artist_searchVector_idx" ON "Artist" USING GIN ("searchVector");
CREATE INDEX "Album_searchVector_idx" ON "Album" USING GIN ("searchVector");