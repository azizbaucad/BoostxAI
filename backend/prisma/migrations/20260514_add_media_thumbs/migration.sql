-- Migration: add mediaThumbUrls column to Content
ALTER TABLE "Content" ADD COLUMN IF NOT EXISTS "mediaThumbUrls" TEXT[] DEFAULT '{}';
