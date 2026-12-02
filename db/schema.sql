-- ============================================================================
-- CampusClaim: LPU Exclusive Lost & Found Management Platform
-- Cloudflare D1 (SQLite-compatible) Database Schema
-- Scope: Strictly Lovely Professional University (Phagwara, Punjab, India)
-- ============================================================================

CREATE TABLE IF NOT EXISTS items (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  category TEXT NOT NULL CHECK (
    category IN (
      'Electronics',
      'ID Cards',
      'Bags',
      'Wallets',
      'Keys',
      'Books',
      'Accessories',
      'Other'
    )
  ),
  location TEXT NOT NULL CHECK (
    location IN (
      'Block 26',
      'Block 29',
      'Block 34',
      'Block 38',
      'Central Library',
      'Central Security Office',
      'Mess Hall 1',
      'Mess Hall 2 (North)'
    )
  ),
  room TEXT NOT NULL,
  description TEXT NOT NULL,
  image_url TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending Deposit' CHECK (
    status IN (
      'Pending Deposit',
      'Available at Security',
      'Claim Requested',
      'Verification Successful',
      'Collected',
      'Closed'
    )
  ),
  -- Four-digit custody PIN: NEVER exposed on public item listings or cards
  pin TEXT NOT NULL CHECK (length(pin) = 4),
  secret_question TEXT NOT NULL,
  -- SHA-256 hex digest of normalized secret answer: NEVER expose publicly
  secret_answer_hash TEXT NOT NULL,
  finder_reg_no TEXT,
  claimant_reg_no TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS claims (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL,
  claimant_reg_no TEXT NOT NULL,
  verification_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    verification_status IN ('pending', 'verified', 'locked', 'rejected')
  ),
  attempts INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0 AND attempts <= 3),
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS custody (
  id TEXT PRIMARY KEY,
  item_id TEXT NOT NULL UNIQUE,
  security_desk TEXT NOT NULL CHECK (
    security_desk IN (
      'Block 26 Security Desk',
      'Block 29 Security Desk',
      'Block 34 Security Desk',
      'Block 38 Security Desk',
      'Central Library Security Desk',
      'Central Security Office',
      'Mess Hall 1 Security Desk',
      'Mess Hall 2 (North) Security Desk'
    )
  ),
  deposit_status TEXT NOT NULL DEFAULT 'pending' CHECK (
    deposit_status IN ('pending', 'in_custody')
  ),
  handover_status TEXT NOT NULL DEFAULT 'awaiting' CHECK (
    handover_status IN ('awaiting', 'ready_for_handover', 'handed_over')
  ),
  deposited_at TEXT,
  collected_at TEXT,
  FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_items_location ON items(location);
CREATE INDEX IF NOT EXISTS idx_items_category ON items(category);
CREATE INDEX IF NOT EXISTS idx_items_status ON items(status);
CREATE INDEX IF NOT EXISTS idx_claims_item_id ON claims(item_id);
CREATE INDEX IF NOT EXISTS idx_custody_security_desk ON custody(security_desk);
