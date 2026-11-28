-- =============================================================================
-- PP BUMI MAS ERP - Cloudflare D1 Primary Database Schema (SQLite / Edge SQL)
-- =============================================================================

CREATE TABLE IF NOT EXISTS erp_meta (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

INSERT OR IGNORE INTO erp_meta (key, value) VALUES ('revision', '0');
INSERT OR IGNORE INTO erp_meta (key, value) VALUES ('updated_at', '');
INSERT OR IGNORE INTO erp_meta (key, value) VALUES ('client_id', '');

CREATE TABLE IF NOT EXISTS erp_state_snapshots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  revision INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  client_id TEXT,
  updated_by TEXT,
  payload_json TEXT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_snapshots_rev ON erp_state_snapshots(revision DESC);

CREATE TABLE IF NOT EXISTS suppliers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  bank_name TEXT NOT NULL,
  bank_account_number TEXT NOT NULL,
  phone TEXT,
  address TEXT,
  status TEXT DEFAULT 'AKTIF'
);

CREATE TABLE IF NOT EXISTS customers (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  brand_aka TEXT,
  contact_person TEXT NOT NULL,
  phone TEXT NOT NULL,
  address TEXT,
  expedition_destination TEXT,
  credit_limit REAL DEFAULT 0,
  payment_term TEXT DEFAULT 'TEMPO_14_HARI',
  status TEXT DEFAULT 'AKTIF'
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  unit TEXT DEFAULT 'SAK',
  weight_per_unit REAL DEFAULT 25,
  empty_bag_stock INTEGER DEFAULT 0,
  finished_goods_stock_kg REAL DEFAULT 0,
  base_price_per_kg REAL DEFAULT 0,
  packaging_config TEXT
);

CREATE TABLE IF NOT EXISTS stapel_piles (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  quality_grade TEXT,
  stock_kg REAL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS weighbridge_tickets (
  id TEXT PRIMARY KEY,
  ticket_number TEXT UNIQUE NOT NULL,
  ticket_type TEXT DEFAULT 'PURCHASE_IN',
  linked_do_id TEXT,
  datetime_in TEXT NOT NULL,
  datetime_out TEXT,
  nopol TEXT NOT NULL,
  supplier_id TEXT NOT NULL,
  supplier_name TEXT NOT NULL,
  customer_name TEXT,
  goods TEXT,
  gross_weight REAL NOT NULL,
  tare_weight REAL DEFAULT 0,
  bag_deduction REAL DEFAULT 0,
  moisture_pct REAL DEFAULT 14,
  impurity_pct REAL DEFAULT 0,
  rafaksi_kg REAL DEFAULT 0,
  net_weight REAL NOT NULL,
  payable_net_weight REAL DEFAULT 0,
  price_per_kg REAL,
  total_payment REAL,
  transfer_plan_date TEXT,
  transfer_status TEXT DEFAULT 'PENDING_PRICE',
  transfer_proof_file TEXT,
  status TEXT DEFAULT 'MASUK'
);

CREATE TABLE IF NOT EXISTS delivery_orders (
  id TEXT PRIMARY KEY,
  do_number TEXT UNIQUE NOT NULL,
  invoice_number TEXT,
  customer_name TEXT NOT NULL,
  brand_aka TEXT,
  nopol TEXT,
  delivery_date TEXT,
  product_name TEXT NOT NULL,
  total_kg REAL NOT NULL,
  verified_scale_netto_kg REAL,
  selling_price_per_kg REAL,
  total_invoice_amount REAL,
  paid_amount REAL DEFAULT 0,
  remaining_balance REAL,
  payment_status TEXT DEFAULT 'UNPAID',
  status TEXT DEFAULT 'RENCANA_JADWAL',
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS expenses (
  id TEXT PRIMARY KEY,
  expense_date TEXT NOT NULL,
  category TEXT NOT NULL,
  amount REAL NOT NULL,
  payment_source TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  description TEXT,
  logged_by TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS petty_cash (
  id TEXT PRIMARY KEY,
  transaction_time TEXT NOT NULL,
  type TEXT NOT NULL,
  amount REAL NOT NULL,
  source_destination TEXT NOT NULL,
  recipient_payer TEXT NOT NULL,
  description TEXT,
  quick_tag TEXT NOT NULL,
  linked_source TEXT
);

CREATE TABLE IF NOT EXISTS byproduct_sales (
  id TEXT PRIMARY KEY,
  sale_date TEXT NOT NULL,
  buyer_name TEXT NOT NULL,
  item_type TEXT NOT NULL,
  qty_kg REAL NOT NULL,
  price_per_kg REAL NOT NULL,
  total_amount REAL NOT NULL,
  payment_method TEXT NOT NULL,
  logged_by TEXT
);

CREATE TABLE IF NOT EXISTS cash_opnames (
  id TEXT PRIMARY KEY,
  opname_date TEXT NOT NULL,
  closed_at TEXT NOT NULL,
  system_balance REAL NOT NULL,
  physical_cash_counted REAL NOT NULL,
  variance REAL NOT NULL,
  notes TEXT,
  closed_by TEXT
);

CREATE TABLE IF NOT EXISTS transfer_receipts (
  id TEXT PRIMARY KEY,
  ticket_id TEXT,
  mime_type TEXT NOT NULL,
  data_base64 TEXT NOT NULL,
  created_at TEXT NOT NULL
);
