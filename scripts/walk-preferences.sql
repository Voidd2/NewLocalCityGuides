CREATE TABLE IF NOT EXISTS walk_preferences (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  place_id TEXT NOT NULL,
  choice TEXT NOT NULL CHECK(choice IN ('seen','liked','passed','neutral')),
  PRIMARY KEY (user_id,place_id)
);
