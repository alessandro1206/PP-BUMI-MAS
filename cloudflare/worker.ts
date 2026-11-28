export interface Env {
  DB: D1Database;
  ASSETS?: Fetcher;
}

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Id'
};

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...CORS_HEADERS
    }
  });
}

async function ensureSchemaInitialized(db: D1Database): Promise<void> {
  await db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS erp_meta (key TEXT PRIMARY KEY, value TEXT NOT NULL)'),
    db.prepare("INSERT OR IGNORE INTO erp_meta (key, value) VALUES ('revision', '0')"),
    db.prepare("INSERT OR IGNORE INTO erp_meta (key, value) VALUES ('updated_at', '')"),
    db.prepare("INSERT OR IGNORE INTO erp_meta (key, value) VALUES ('client_id', '')"),
    db.prepare(`CREATE TABLE IF NOT EXISTS erp_state_snapshots (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      revision INTEGER NOT NULL,
      updated_at TEXT NOT NULL,
      client_id TEXT,
      updated_by TEXT,
      payload_json TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS suppliers (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, bank_name TEXT NOT NULL,
      bank_account_number TEXT NOT NULL, phone TEXT, address TEXT, status TEXT DEFAULT 'AKTIF'
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS customers (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, brand_aka TEXT, contact_person TEXT NOT NULL,
      phone TEXT NOT NULL, address TEXT, expedition_destination TEXT,
      credit_limit REAL DEFAULT 0, payment_term TEXT DEFAULT 'TEMPO_14_HARI', status TEXT DEFAULT 'AKTIF'
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY, code TEXT NOT NULL, name TEXT NOT NULL, unit TEXT DEFAULT 'SAK',
      weight_per_unit REAL DEFAULT 25, empty_bag_stock INTEGER DEFAULT 0,
      finished_goods_stock_kg REAL DEFAULT 0, base_price_per_kg REAL DEFAULT 0, packaging_config TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS stapel_piles (
      id TEXT PRIMARY KEY, name TEXT NOT NULL, quality_grade TEXT, stock_kg REAL DEFAULT 0
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS weighbridge_tickets (
      id TEXT PRIMARY KEY, ticket_number TEXT UNIQUE NOT NULL, ticket_type TEXT DEFAULT 'PURCHASE_IN',
      linked_do_id TEXT, datetime_in TEXT NOT NULL, datetime_out TEXT, nopol TEXT NOT NULL,
      supplier_id TEXT NOT NULL, supplier_name TEXT NOT NULL, customer_name TEXT, goods TEXT,
      gross_weight REAL NOT NULL, tare_weight REAL DEFAULT 0, bag_deduction REAL DEFAULT 0,
      moisture_pct REAL DEFAULT 14, impurity_pct REAL DEFAULT 0, rafaksi_kg REAL DEFAULT 0,
      net_weight REAL NOT NULL, payable_net_weight REAL DEFAULT 0, price_per_kg REAL,
      total_payment REAL, transfer_plan_date TEXT, transfer_status TEXT DEFAULT 'PENDING_PRICE',
      transfer_proof_file TEXT, status TEXT DEFAULT 'MASUK'
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS delivery_orders (
      id TEXT PRIMARY KEY, do_number TEXT UNIQUE NOT NULL, invoice_number TEXT,
      customer_name TEXT NOT NULL, brand_aka TEXT, nopol TEXT, delivery_date TEXT,
      product_name TEXT NOT NULL, total_kg REAL NOT NULL, verified_scale_netto_kg REAL,
      selling_price_per_kg REAL, total_invoice_amount REAL, paid_amount REAL DEFAULT 0,
      remaining_balance REAL, payment_status TEXT DEFAULT 'UNPAID',
      status TEXT DEFAULT 'RENCANA_JADWAL', created_at TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS expenses (
      id TEXT PRIMARY KEY, expense_date TEXT NOT NULL, category TEXT NOT NULL,
      amount REAL NOT NULL, payment_source TEXT NOT NULL, recipient_name TEXT NOT NULL,
      description TEXT, logged_by TEXT NOT NULL
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS petty_cash (
      id TEXT PRIMARY KEY, transaction_time TEXT NOT NULL, type TEXT NOT NULL,
      amount REAL NOT NULL, source_destination TEXT NOT NULL, recipient_payer TEXT NOT NULL,
      description TEXT, quick_tag TEXT NOT NULL, linked_source TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS byproduct_sales (
      id TEXT PRIMARY KEY, sale_date TEXT NOT NULL, buyer_name TEXT NOT NULL,
      item_type TEXT NOT NULL, qty_kg REAL NOT NULL, price_per_kg REAL NOT NULL,
      total_amount REAL NOT NULL, payment_method TEXT NOT NULL, logged_by TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS cash_opnames (
      id TEXT PRIMARY KEY, opname_date TEXT NOT NULL, closed_at TEXT NOT NULL,
      system_balance REAL NOT NULL, physical_cash_counted REAL NOT NULL,
      variance REAL NOT NULL, notes TEXT, closed_by TEXT
    )`),
    db.prepare(`CREATE TABLE IF NOT EXISTS transfer_receipts (
      id TEXT PRIMARY KEY, ticket_id TEXT, mime_type TEXT NOT NULL,
      data_base64 TEXT NOT NULL, created_at TEXT NOT NULL
    )`)
  ]);
}

async function getMetaState(db: D1Database): Promise<{ revision: number; updated_at: string; client_id: string }> {
  const { results } = await db.prepare('SELECT key, value FROM erp_meta').all<{ key: string; value: string }>();
  const map: Record<string, string> = {};
  for (const r of results || []) {
    map[r.key] = r.value;
  }
  return {
    revision: parseInt(map.revision || '0', 10) || 0,
    updated_at: map.updated_at || '',
    client_id: map.client_id || ''
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    if (path.startsWith('/api/')) {
      try {
        await ensureSchemaInitialized(env.DB);

        // 1. Health & D1 SQL Table Summary
        if (path === '/api/health' && request.method === 'GET') {
          const meta = await getMetaState(env.DB);
          const counts = await env.DB.batch([
            env.DB.prepare('SELECT COUNT(*) as c FROM suppliers'),
            env.DB.prepare('SELECT COUNT(*) as c FROM products'),
            env.DB.prepare('SELECT COUNT(*) as c FROM weighbridge_tickets'),
            env.DB.prepare('SELECT COUNT(*) as c FROM delivery_orders')
          ]);
          return jsonResponse({
            status: 'ONLINE',
            engine: 'Cloudflare Workers + D1 SQLite',
            revision: meta.revision,
            updated_at: meta.updated_at,
            tables: {
              suppliers: (counts[0].results?.[0] as any)?.c ?? 0,
              products: (counts[1].results?.[0] as any)?.c ?? 0,
              weighbridge_tickets: (counts[2].results?.[0] as any)?.c ?? 0,
              delivery_orders: (counts[3].results?.[0] as any)?.c ?? 0
            }
          });
        }

        // 2. Lightweight Multi-Device Revision Check
        if (path === '/api/version' && request.method === 'GET') {
          const meta = await getMetaState(env.DB);
          return jsonResponse({ success: true, ...meta });
        }

        // 3. Primary ERP State Read / Write (Snapshot + Normalized D1 SQL Tables)
        if (path === '/api/state') {
          if (request.method === 'GET') {
            const meta = await getMetaState(env.DB);
            const latest = await env.DB.prepare(
              'SELECT revision, updated_at, client_id, payload_json FROM erp_state_snapshots ORDER BY id DESC LIMIT 1'
            ).first<{ revision: number; updated_at: string; client_id: string; payload_json: string }>();

            if (!latest) {
              return jsonResponse({ success: true, revision: 0, updated_at: null, client_id: null, state: null });
            }
            return jsonResponse({
              success: true,
              revision: latest.revision || meta.revision,
              updated_at: latest.updated_at,
              client_id: latest.client_id,
              state: JSON.parse(latest.payload_json)
            });
          }

          if (request.method === 'POST') {
            const body = (await request.json()) as Record<string, any>;
            if (!body || typeof body !== 'object') {
              return jsonResponse({ success: false, error: 'Invalid state payload' }, 400);
            }

            const clientId = request.headers.get('X-Client-Id') || body.client_id || '';
            const updatedBy = body.updated_by || 'erp-client';
            const meta = await getMetaState(env.DB);
            const nextRevision = meta.revision + 1;
            const nowIso = new Date().toISOString();

            const statements: D1PreparedStatement[] = [
              env.DB.prepare("INSERT OR REPLACE INTO erp_meta (key, value) VALUES ('revision', ?)").bind(String(nextRevision)),
              env.DB.prepare("INSERT OR REPLACE INTO erp_meta (key, value) VALUES ('updated_at', ?)").bind(nowIso),
              env.DB.prepare("INSERT OR REPLACE INTO erp_meta (key, value) VALUES ('client_id', ?)").bind(clientId),
              env.DB.prepare(
                'INSERT INTO erp_state_snapshots (revision, updated_at, client_id, updated_by, payload_json) VALUES (?, ?, ?, ?, ?)'
              ).bind(nextRevision, nowIso, clientId, updatedBy, JSON.stringify(body)),
              env.DB.prepare(
                'DELETE FROM erp_state_snapshots WHERE id NOT IN (SELECT id FROM erp_state_snapshots ORDER BY id DESC LIMIT 30)'
              )
            ];

            // Sync Normalized SQL Tables in D1 for direct SQL inspection & analytics
            if (Array.isArray(body.suppliers)) {
              statements.push(env.DB.prepare('DELETE FROM suppliers'));
              for (const s of body.suppliers.slice(0, 250)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO suppliers (id, name, bank_name, bank_account_number, phone, address, status) VALUES (?, ?, ?, ?, ?, ?, ?)'
                  ).bind(s.id, s.name || '', s.bank_name || 'BCA', s.bank_account_number || '', s.phone || '', s.address || '', s.status || 'AKTIF')
                );
              }
            }

            if (Array.isArray(body.customers)) {
              statements.push(env.DB.prepare('DELETE FROM customers'));
              for (const c of body.customers.slice(0, 250)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO customers (id, name, brand_aka, contact_person, phone, address, expedition_destination, credit_limit, payment_term, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
                  ).bind(
                    c.id, c.name || '', c.brand_aka || '', c.contact_person || '', c.phone || '',
                    c.address || '', c.expedition_destination || '', c.credit_limit || 0,
                    c.payment_term || 'TEMPO_14_HARI', c.status || 'AKTIF'
                  )
                );
              }
            }

            if (Array.isArray(body.products)) {
              statements.push(env.DB.prepare('DELETE FROM products'));
              for (const p of body.products.slice(0, 150)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO products (id, code, name, unit, weight_per_unit, empty_bag_stock, finished_goods_stock_kg, base_price_per_kg, packaging_config) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
                  ).bind(
                    p.id, p.code || '', p.name || '', p.unit || 'SAK', p.weight_per_unit || 25,
                    p.empty_bag_stock || 0, p.finished_goods_stock_kg || 0, p.base_price_per_kg || 0,
                    p.packaging_config || ''
                  )
                );
              }
            }

            if (Array.isArray(body.stapelPiles)) {
              statements.push(env.DB.prepare('DELETE FROM stapel_piles'));
              for (const st of body.stapelPiles.slice(0, 100)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO stapel_piles (id, name, quality_grade, stock_kg) VALUES (?, ?, ?, ?)'
                  ).bind(st.id, st.name || '', st.quality_grade || '', st.stock_kg || 0)
                );
              }
            }

            if (Array.isArray(body.weighbridgeInList)) {
              statements.push(env.DB.prepare('DELETE FROM weighbridge_tickets'));
              for (const w of body.weighbridgeInList.slice(0, 300)) {
                statements.push(
                  env.DB.prepare(
                    `INSERT OR REPLACE INTO weighbridge_tickets (
                      id, ticket_number, ticket_type, linked_do_id, datetime_in, datetime_out, nopol,
                      supplier_id, supplier_name, customer_name, goods, gross_weight, tare_weight,
                      bag_deduction, moisture_pct, impurity_pct, rafaksi_kg, net_weight, payable_net_weight,
                      price_per_kg, total_payment, transfer_plan_date, transfer_status, transfer_proof_file, status
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
                  ).bind(
                    w.id, w.ticket_number, w.ticket_type || 'PURCHASE_IN', w.linked_do_id || null,
                    w.datetime_in || '', w.datetime_out || null, w.nopol || '',
                    w.supplier_id || '', w.supplier_name || '', w.customer_name || '', w.goods || '',
                    w.gross_weight || 0, w.tare_weight || 0, w.bag_deduction || 0,
                    w.moisture_pct ?? 14, w.impurity_pct ?? 0, w.rafaksi_kg ?? 0,
                    w.net_weight || 0, w.payable_net_weight ?? w.net_weight ?? 0,
                    w.price_per_kg ?? null, w.total_payment ?? null, w.transfer_plan_date ?? null,
                    w.transfer_status || 'PENDING_PRICE', w.transfer_proof_file ?? null, w.status || 'MASUK'
                  )
                );
              }
            }

            if (Array.isArray(body.deliveryOrders)) {
              statements.push(env.DB.prepare('DELETE FROM delivery_orders'));
              for (const d of body.deliveryOrders.slice(0, 300)) {
                statements.push(
                  env.DB.prepare(
                    `INSERT OR REPLACE INTO delivery_orders (
                      id, do_number, invoice_number, customer_name, brand_aka, nopol, delivery_date,
                      product_name, total_kg, verified_scale_netto_kg, selling_price_per_kg,
                      total_invoice_amount, paid_amount, remaining_balance, payment_status, status, created_at
                    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
                  ).bind(
                    d.id, d.do_number, d.invoice_number ?? null, d.customer_name || '',
                    d.brand_aka || '', d.nopol || '', d.delivery_date || '', d.product_name || '',
                    d.total_kg || 0, d.verified_scale_netto_kg ?? null, d.selling_price_per_kg ?? null,
                    d.total_invoice_amount ?? null, d.paid_amount ?? 0, d.remaining_balance ?? null,
                    d.payment_status || 'UNPAID', d.status || 'RENCANA_JADWAL', d.created_at || nowIso
                  )
                );
              }
            }

            if (Array.isArray(body.expenses)) {
              statements.push(env.DB.prepare('DELETE FROM expenses'));
              for (const e of body.expenses.slice(0, 300)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO expenses (id, expense_date, category, amount, payment_source, recipient_name, description, logged_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
                  ).bind(e.id, e.expense_date || '', e.category || '', e.amount || 0, e.payment_source || '', e.recipient_name || '', e.description || '', e.logged_by || '')
                );
              }
            }

            if (Array.isArray(body.pettyCash)) {
              statements.push(env.DB.prepare('DELETE FROM petty_cash'));
              for (const pc of body.pettyCash.slice(0, 300)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO petty_cash (id, transaction_time, type, amount, source_destination, recipient_payer, description, quick_tag, linked_source) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
                  ).bind(pc.id, pc.transaction_time || '', pc.type || '', pc.amount || 0, pc.source_destination || '', pc.recipient_payer || '', pc.description || '', pc.quick_tag || '', pc.linked_source || null)
                );
              }
            }

            if (Array.isArray(body.byproductSales)) {
              statements.push(env.DB.prepare('DELETE FROM byproduct_sales'));
              for (const bs of body.byproductSales.slice(0, 200)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO byproduct_sales (id, sale_date, buyer_name, item_type, qty_kg, price_per_kg, total_amount, payment_method, logged_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
                  ).bind(bs.id, bs.sale_date || '', bs.buyer_name || '', bs.item_type || '', bs.qty_kg || 0, bs.price_per_kg || 0, bs.total_amount || 0, bs.payment_method || 'TUNAI', bs.logged_by || '')
                );
              }
            }

            if (Array.isArray(body.cashOpnames)) {
              statements.push(env.DB.prepare('DELETE FROM cash_opnames'));
              for (const co of body.cashOpnames.slice(0, 150)) {
                statements.push(
                  env.DB.prepare(
                    'INSERT OR REPLACE INTO cash_opnames (id, opname_date, closed_at, system_balance, physical_cash_counted, variance, notes, closed_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
                  ).bind(co.id, co.opname_date || '', co.closed_at || '', co.system_balance || 0, co.physical_cash_counted || 0, co.variance || 0, co.notes || '', co.closed_by || '')
                );
              }
            }

            await env.DB.batch(statements);
            return jsonResponse({ success: true, revision: nextRevision, updated_at: nowIso, client_id: clientId });
          }
        }

        // 4. Transfer Receipt Image Upload & Serving via D1
        if (path === '/api/receipts' && request.method === 'POST') {
          const { ticket_id, mime_type = 'image/jpeg', data_base64 } = (await request.json()) as any;
          if (!data_base64) return jsonResponse({ success: false, error: 'Missing data_base64' }, 400);
          const id = `rcpt-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
          const cleanB64 = String(data_base64).includes(',') ? String(data_base64).split(',')[1] : String(data_base64);
          await env.DB.prepare(
            'INSERT INTO transfer_receipts (id, ticket_id, mime_type, data_base64, created_at) VALUES (?, ?, ?, ?, ?)'
          ).bind(id, ticket_id || null, mime_type, cleanB64, new Date().toISOString()).run();
          return jsonResponse({ success: true, id, url: `/api/receipts/${id}` });
        }

        if (path.startsWith('/api/receipts/') && request.method === 'GET') {
          const id = path.replace('/api/receipts/', '').trim();
          const row = await env.DB.prepare('SELECT mime_type, data_base64 FROM transfer_receipts WHERE id = ?')
            .bind(id)
            .first<{ mime_type: string; data_base64: string }>();
          if (!row) return jsonResponse({ error: 'Receipt not found' }, 404);
          const binaryStr = atob(row.data_base64);
          const bytes = new Uint8Array(binaryStr.length);
          for (let i = 0; i < binaryStr.length; i++) bytes[i] = binaryStr.charCodeAt(i);
          return new Response(bytes, {
            status: 200,
            headers: {
              'Content-Type': row.mime_type || 'image/jpeg',
              'Cache-Control': 'public, max-age=31536000, immutable',
              ...CORS_HEADERS
            }
          });
        }

        // 5. Google Calendar iCal CORS Proxy (replaces Vercel serverless function on Cloudflare)
        if (path === '/api/ical-proxy' && request.method === 'GET') {
          let target = (url.searchParams.get('url') || '').trim();
          if (!target) return jsonResponse({ error: 'Parameter url wajib diisi.' }, 400);
          if (target.startsWith('webcal://')) {
            target = 'https://' + target.substring(9);
          }
          const upstream = await fetch(target, {
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; PPBumiMasERP/1.0)' }
          });
          if (!upstream.ok) {
            return jsonResponse({ error: `Google Calendar HTTP ${upstream.status}` }, upstream.status);
          }
          const icsText = await upstream.text();
          return new Response(icsText, {
            status: 200,
            headers: {
              'Content-Type': 'text/calendar; charset=utf-8',
              ...CORS_HEADERS
            }
          });
        }

        return jsonResponse({ error: `Unknown API endpoint: ${path}` }, 404);
      } catch (err: any) {
        return jsonResponse({ success: false, error: err?.message || String(err) }, 500);
      }
    }

    if (env.ASSETS) {
      const assetRes = await env.ASSETS.fetch(request);
      if (!assetRes.headers.get('content-type')) {
        const headers = new Headers(assetRes.headers);
        const lower = url.pathname.toLowerCase();
        const mime =
          lower.endsWith('.js') || lower.endsWith('.mjs')
            ? 'application/javascript; charset=utf-8'
            : lower.endsWith('.css')
            ? 'text/css; charset=utf-8'
            : lower.endsWith('.svg')
            ? 'image/svg+xml'
            : lower.endsWith('.png')
            ? 'image/png'
            : lower.endsWith('.jpg') || lower.endsWith('.jpeg')
            ? 'image/jpeg'
            : lower.endsWith('.json')
            ? 'application/json; charset=utf-8'
            : 'text/html; charset=utf-8';
        headers.set('Content-Type', mime);
        return new Response(assetRes.body, {
          status: assetRes.status,
          statusText: assetRes.statusText,
          headers,
        });
      }
      return assetRes;
    }

    return jsonResponse({ service: 'PP BUMI MAS Cloudflare D1 API', status: 'ONLINE' });
  }
};
