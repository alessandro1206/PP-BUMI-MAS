import json
import os
import sqlite3
from datetime import datetime
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DIST_DIR = os.path.join(BASE_DIR, 'dist')
DB_FILE = os.path.join(BASE_DIR, 'bumi_mas.db')

app = Flask(__name__, static_folder=DIST_DIR, static_url_path='')


@app.after_request
def after_request(response):
    response.headers.add('Access-Control-Allow-Origin', '*')
    response.headers.add('Access-Control-Allow-Headers', 'Content-Type,Authorization')
    response.headers.add('Access-Control-Allow-Methods', 'GET,PUT,POST,DELETE,OPTIONS')
    return response


def get_db():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    # Rolling JSON snapshot table for instant multi-device sync + automatic 30-snapshot backup history
    cursor.execute('''
    CREATE TABLE IF NOT EXISTS erp_state_snapshots (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        updated_at TEXT NOT NULL,
        payload_json TEXT NOT NULL
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS suppliers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        bank_name TEXT NOT NULL,
        bank_account_number TEXT NOT NULL,
        phone TEXT,
        address TEXT,
        status TEXT DEFAULT 'AKTIF'
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS customers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        contact_person TEXT NOT NULL,
        phone TEXT NOT NULL,
        address TEXT,
        credit_limit REAL DEFAULT 0,
        payment_term TEXT DEFAULT 'TEMPO_7_HARI',
        status TEXT DEFAULT 'AKTIF'
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS products (
        id TEXT PRIMARY KEY,
        code TEXT NOT NULL,
        name TEXT NOT NULL,
        unit TEXT DEFAULT 'SAK',
        weight_per_unit REAL DEFAULT 25,
        empty_bag_stock INTEGER DEFAULT 0,
        finished_goods_stock_kg REAL DEFAULT 0,
        base_price_per_kg REAL DEFAULT 0
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS expenses (
        id TEXT PRIMARY KEY,
        expense_date TEXT NOT NULL,
        category TEXT NOT NULL,
        amount REAL NOT NULL,
        payment_source TEXT NOT NULL,
        recipient_name TEXT NOT NULL,
        description TEXT,
        logged_by TEXT NOT NULL
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS weighbridge_in (
        id TEXT PRIMARY KEY,
        ticket_number TEXT UNIQUE NOT NULL,
        datetime_in TEXT NOT NULL,
        nopol TEXT NOT NULL,
        supplier_id TEXT NOT NULL,
        supplier_name TEXT NOT NULL,
        gross_weight REAL NOT NULL,
        tare_weight REAL DEFAULT 0,
        bag_deduction REAL DEFAULT 0,
        net_weight REAL NOT NULL,
        price_per_kg REAL,
        total_payment REAL,
        transfer_plan_date TEXT,
        transfer_status TEXT DEFAULT 'PENDING_PRICE',
        transfer_proof_file TEXT
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS sales_delivery_orders (
        id TEXT PRIMARY KEY,
        do_number TEXT UNIQUE NOT NULL,
        invoice_number TEXT,
        customer_name TEXT NOT NULL,
        product_name TEXT NOT NULL,
        total_kg REAL NOT NULL,
        selling_price_per_kg REAL,
        total_invoice_amount REAL,
        payment_status TEXT DEFAULT 'UNPAID',
        created_at TEXT NOT NULL
    )''')

    cursor.execute('''
    CREATE TABLE IF NOT EXISTS petty_cash_transactions (
        id TEXT PRIMARY KEY,
        transaction_time TEXT NOT NULL,
        type TEXT NOT NULL,
        amount REAL NOT NULL,
        source_destination TEXT NOT NULL,
        recipient_payer TEXT NOT NULL,
        description TEXT,
        quick_tag TEXT NOT NULL
    )''')

    conn.commit()
    conn.close()


try:
    init_db()
except Exception as exc:
    print("DB Init Error:", exc)


@app.route('/api/health', methods=['GET'])
def api_health():
    conn = get_db()
    row = conn.execute('SELECT id, updated_at FROM erp_state_snapshots ORDER BY id DESC LIMIT 1').fetchone()
    conn.close()
    return jsonify({
        'status': 'ONLINE',
        'service': 'PP BUMI MAS - SQLite Sync & Backup Server',
        'latest_snapshot_id': row['id'] if row else None,
        'latest_updated_at': row['updated_at'] if row else None
    })


@app.route('/api/state', methods=['GET', 'POST', 'OPTIONS'])
def api_state():
    if request.method == 'OPTIONS':
        return ('', 204)

    conn = get_db()
    cursor = conn.cursor()

    if request.method == 'GET':
        row = cursor.execute('SELECT id, updated_at, payload_json FROM erp_state_snapshots ORDER BY id DESC LIMIT 1').fetchone()
        conn.close()
        if not row:
            return jsonify({'success': True, 'updated_at': None, 'state': None})
        return jsonify({
            'success': True,
            'snapshot_id': row['id'],
            'updated_at': row['updated_at'],
            'state': json.loads(row['payload_json'])
        })

    data = request.get_json(silent=True)
    if not data or not isinstance(data, dict):
        conn.close()
        return jsonify({'success': False, 'error': 'Invalid JSON payload'}), 400

    now_iso = datetime.now().isoformat(timespec='seconds')
    cursor.execute(
        'INSERT INTO erp_state_snapshots (updated_at, payload_json) VALUES (?, ?)',
        (now_iso, json.dumps(data, ensure_ascii=False))
    )
    # Keep rolling 30 snapshots so history does not bloat SQLite
    cursor.execute('''
        DELETE FROM erp_state_snapshots
        WHERE id NOT IN (SELECT id FROM erp_state_snapshots ORDER BY id DESC LIMIT 30)
    ''')

    # Mirror core relational tables for SQL reporting
    for sup in data.get('suppliers', []):
        cursor.execute(
            'INSERT OR REPLACE INTO suppliers (id, name, bank_name, bank_account_number, phone, address, status) VALUES (?, ?, ?, ?, ?, ?, ?)',
            (sup.get('id'), sup.get('name', ''), sup.get('bank_name', 'BCA'), sup.get('bank_account_number', ''), sup.get('phone', ''), sup.get('address', ''), sup.get('status', 'AKTIF'))
        )
    for prod in data.get('products', []):
        cursor.execute(
            'INSERT OR REPLACE INTO products (id, code, name, unit, weight_per_unit, empty_bag_stock, finished_goods_stock_kg, base_price_per_kg) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
            (prod.get('id'), prod.get('code', ''), prod.get('name', ''), prod.get('unit', 'SAK'), prod.get('weight_per_unit', 25), prod.get('empty_bag_stock', 0), prod.get('finished_goods_stock_kg', 0), prod.get('base_price_per_kg', 0))
        )

    conn.commit()
    conn.close()
    return jsonify({'success': True, 'updated_at': now_iso})


@app.route('/')
def index():
    if os.path.exists(os.path.join(DIST_DIR, 'index.html')):
        return send_from_directory(DIST_DIR, 'index.html')
    return jsonify({'service': 'PP BUMI MAS ERP Sync Server', 'api': '/api/state'})


@app.route('/<path:path>')
def serve_static(path):
    file_path = os.path.join(DIST_DIR, path)
    if os.path.exists(file_path):
        return send_from_directory(DIST_DIR, path)
    if os.path.exists(os.path.join(DIST_DIR, 'index.html')):
        return send_from_directory(DIST_DIR, 'index.html')
    return "File not found", 404


if __name__ == '__main__':
    port = int(os.environ.get('ERP_SYNC_PORT', '5001'))
    print(f"PP BUMI MAS SQLite Sync Server running on http://0.0.0.0:{port}")
    app.run(host='0.0.0.0', port=port, debug=False)
