-- 段の本体に続けて、同じ送信で送る吹き出し（JSON配列 [{type, content}]、最大4つ）。
-- 段ごとに送ると2つ目から月の通数を使うので、まとめて1回で送るために足す（独自改造）。
ALTER TABLE scenario_steps ADD COLUMN extra_messages TEXT;
