-- 個別チャットの予約送信（独自改造）。時刻が来たら5分ごとの見回りで、手打ちと同じ送り方で送る。
-- status: pending（待ち）/ sending（送信中）/ sent / failed / canceled
CREATE TABLE IF NOT EXISTS scheduled_chat_messages (
  id TEXT PRIMARY KEY,
  friend_id TEXT NOT NULL,
  message_type TEXT NOT NULL,
  content TEXT NOT NULL,
  scheduled_at TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  error TEXT,
  created_at TEXT NOT NULL,
  sent_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_scheduled_chat_messages_due ON scheduled_chat_messages (status, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_scheduled_chat_messages_friend ON scheduled_chat_messages (friend_id, status);
