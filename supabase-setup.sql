-- Supabaseセットアップ用SQL
-- ダッシュボードのSQL Editorで実行してください

-- notesテーブル作成
CREATE TABLE IF NOT EXISTS notes (
  id BIGSERIAL PRIMARY KEY,
  user_id TEXT NOT NULL,
  title TEXT,
  content TEXT,
  parent_document BIGINT REFERENCES notes(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_notes_user_id ON notes(user_id);
CREATE INDEX IF NOT EXISTS idx_notes_parent_document ON notes(parent_document);

-- RLS有効化
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

-- ポリシー作成（テスト用：全員アクセス可能）
DROP POLICY IF EXISTS "Enable all access for all users" ON notes;
CREATE POLICY "Enable all access for all users" ON notes
  FOR ALL USING (true) WITH CHECK (true);

-- 再帰的削除関数
CREATE OR REPLACE FUNCTION delete_children_notes_recursively(note_id BIGINT)
RETURNS SETOF notes AS $$
BEGIN
  DELETE FROM notes WHERE parent_document = note_id;
  RETURN QUERY DELETE FROM notes WHERE id = note_id RETURNING *;
END;
$$ LANGUAGE plpgsql;
