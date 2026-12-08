-- =====================================================
-- SkillSwap Database Migration: Live Video Sessions
-- File: V2__add_live_session_fields.sql
-- =====================================================

-- 1. Add live session columns to sessions table
ALTER TABLE sessions
  ADD COLUMN IF NOT EXISTS meeting_room_id VARCHAR(100) NULL COMMENT 'Unique Jitsi meeting room identifier',
  ADD COLUMN IF NOT EXISTS started_at DATETIME NULL COMMENT 'Timestamp when session host started live video',
  ADD COLUMN IF NOT EXISTS completed_at DATETIME NULL COMMENT 'Timestamp when session was concluded',
  ADD COLUMN IF NOT EXISTS description VARCHAR(500) NULL COMMENT 'Session agenda or discussion topics';

-- 2. Index on meeting_room_id for quick lookup
CREATE INDEX IF NOT EXISTS idx_sessions_room_id ON sessions (meeting_room_id);

-- Note: When running on MySQL with native ENUM:
-- ALTER TABLE sessions MODIFY COLUMN status ENUM('PROPOSED', 'UPCOMING', 'LIVE', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'PROPOSED';
