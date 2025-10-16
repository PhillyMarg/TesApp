/*
  # SideBet Database Schema

  1. New Tables
    - `users`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `created_at` (timestamptz)
    
    - `groups`
      - `id` (uuid, primary key)
      - `name` (text, unique)
      - `created_at` (timestamptz)
    
    - `group_members`
      - `id` (uuid, primary key)
      - `group_id` (uuid, foreign key to groups)
      - `user_id` (uuid, foreign key to users)
      - `credits` (integer, default 1000)
      - `win_streak` (integer, default 0)
      - `lose_streak` (integer, default 0)
      - `joined_at` (timestamptz)
    
    - `bets`
      - `id` (uuid, primary key)
      - `group_id` (uuid, foreign key to groups)
      - `creator_id` (uuid, foreign key to users)
      - `type` (text) - yesno, overunder, or guess
      - `title` (text)
      - `description` (text)
      - `wager` (integer)
      - `line` (text)
      - `deadline` (timestamptz)
      - `settled` (boolean, default false)
      - `correct_answer` (text)
      - `created_at` (timestamptz)
    
    - `bet_participants`
      - `id` (uuid, primary key)
      - `bet_id` (uuid, foreign key to bets)
      - `user_id` (uuid, foreign key to users)
      - `choice` (text)
      - `value` (text)
      - `is_winner` (boolean, default false)
      - `placed_at` (timestamptz)

  2. Security
    - Enable RLS on all tables
    - Allow public read/write access for simple name-based authentication
*/

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view users"
  ON users FOR SELECT
  USING (true);

CREATE POLICY "Public can create users"
  ON users FOR INSERT
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS groups (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE groups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view groups"
  ON groups FOR SELECT
  USING (true);

CREATE POLICY "Public can create groups"
  ON groups FOR INSERT
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS group_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  credits integer DEFAULT 1000 NOT NULL,
  win_streak integer DEFAULT 0 NOT NULL,
  lose_streak integer DEFAULT 0 NOT NULL,
  joined_at timestamptz DEFAULT now(),
  UNIQUE(group_id, user_id)
);

ALTER TABLE group_members ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view memberships"
  ON group_members FOR SELECT
  USING (true);

CREATE POLICY "Public can create memberships"
  ON group_members FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update memberships"
  ON group_members FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE TABLE IF NOT EXISTS bets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE NOT NULL,
  creator_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  type text NOT NULL CHECK (type IN ('yesno', 'overunder', 'guess')),
  title text NOT NULL,
  description text DEFAULT '',
  wager integer NOT NULL,
  line text DEFAULT '',
  deadline timestamptz NOT NULL,
  settled boolean DEFAULT false NOT NULL,
  correct_answer text DEFAULT '',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE bets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view bets"
  ON bets FOR SELECT
  USING (true);

CREATE POLICY "Public can create bets"
  ON bets FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update bets"
  ON bets FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Public can delete bets"
  ON bets FOR DELETE
  USING (true);

CREATE TABLE IF NOT EXISTS bet_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bet_id uuid REFERENCES bets(id) ON DELETE CASCADE NOT NULL,
  user_id uuid REFERENCES users(id) ON DELETE CASCADE NOT NULL,
  choice text NOT NULL,
  value text DEFAULT '',
  is_winner boolean DEFAULT false NOT NULL,
  placed_at timestamptz DEFAULT now(),
  UNIQUE(bet_id, user_id)
);

ALTER TABLE bet_participants ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can view participants"
  ON bet_participants FOR SELECT
  USING (true);

CREATE POLICY "Public can create participants"
  ON bet_participants FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Public can update participants"
  ON bet_participants FOR UPDATE
  USING (true)
  WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_group_members_group_id ON group_members(group_id);
CREATE INDEX IF NOT EXISTS idx_group_members_user_id ON group_members(user_id);
CREATE INDEX IF NOT EXISTS idx_bets_group_id ON bets(group_id);
CREATE INDEX IF NOT EXISTS idx_bets_settled ON bets(settled);
CREATE INDEX IF NOT EXISTS idx_bet_participants_bet_id ON bet_participants(bet_id);
