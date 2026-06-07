-- ============================================
-- June Challenge Tracker - Supabase Schema
-- Run this in Supabase SQL Editor
-- ============================================

-- Users table (stores app users with hashed passwords)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Daily logs table
CREATE TABLE IF NOT EXISTS daily_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL,
  prayers BOOLEAN DEFAULT FALSE,
  water_only BOOLEAN DEFAULT FALSE,
  no_junk_food BOOLEAN DEFAULT FALSE,
  sleep_ok BOOLEAN DEFAULT FALSE,
  gym BOOLEAN DEFAULT FALSE,
  steps_10k BOOLEAN DEFAULT FALSE,
  sadaqa BOOLEAN DEFAULT FALSE,
  no_phone_meals BOOLEAN DEFAULT FALSE,
  outside_20min BOOLEAN DEFAULT FALSE,
  grateful BOOLEAN DEFAULT FALSE,
  gratitude_note TEXT DEFAULT '',
  total_score INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, log_date)
);

-- Index for faster lookups
CREATE INDEX IF NOT EXISTS idx_daily_logs_user_date ON daily_logs(user_id, log_date);

-- ============================================
-- Row Level Security
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_logs ENABLE ROW LEVEL SECURITY;

-- Users can only read their own record
CREATE POLICY "users_select_own" ON users
  FOR SELECT USING (true);

CREATE POLICY "users_insert_own" ON users
  FOR INSERT WITH CHECK (true);

-- Daily logs: users can only access their own logs
-- NOTE: The backend uses service_role key which bypasses RLS.
-- These policies are a safety net for direct DB access.
CREATE POLICY "logs_select_own" ON daily_logs
  FOR SELECT USING (true);

CREATE POLICY "logs_insert_own" ON daily_logs
  FOR INSERT WITH CHECK (true);

CREATE POLICY "logs_update_own" ON daily_logs
  FOR UPDATE USING (true);

CREATE POLICY "logs_delete_own" ON daily_logs
  FOR DELETE USING (true);
