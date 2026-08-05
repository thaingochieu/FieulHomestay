import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

const ALLOWED_STATUSES = ['new', 'confirmed', 'checked_in', 'completed', 'cancelled'];

async function generateCode() {
  let code;
  let exists = true;
  while (exists) {
    code = 'FIEUL-' + Math.random().toString(36).slice(2, 7).toUpperCase();
    const row = await dbGet('SELECT 1 FROM orders WHERE code = ?', [code]);
    exists = !!row;
  }
  return code;
}

export const publicCreate = asyncHandler(async (req, res) => {
  const isAdmin = !!req._isAdmin;
  const {
    type,
    customer_name,
    customer_phone,
    customer_email,
    contact_channel,
    date_from,
    date_to,
    guests,
    payment_method,
    payment_status,
    internal_note,
    items,
  } = req.body;

  const source = isAdmin ? (req.body.source || 'admin') : 'website';
  const status = isAdmin ? (req.body.status || 'new') : 'new';

  if (!type || !customer_name || !customer_phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Thiếu thông tin bắt buộc: loại đơn, tên khách, số điện thoại, danh sách sản phẩm/dịch vụ' });
  }

  const total = items.reduce((sum, it) => sum + it.unit_price * (it.quantity || 1), 0);
  const code = await generateCode();

  const orderInfo = await dbRun(`
    INSERT INTO orders
      (code, type, source, customer_name, customer_phone, customer_email, contact_channel, date_from, date_to, guests, payment_method, payment_status, status, total_amount, internal_note)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)
  `, [
    code, type, source, customer_name, customer_phone, customer_email || null,
    contact_channel || 'website', date_from || null, date_to || null,
    guests || null, payment_method || null, payment_status || 'pending', status, total, internal_note || null
  ]);
  const orderId = orderInfo.lastInsertRowid;

  const PREFIX = { room: 'R', tour: 'T', product: 'P' };
  const insertItemSql = `INSERT INTO order_items (order_id, item_type, item_id, item_name, item_code, quantity, unit_price) VALUES (?,?,?,?,?,?,?)`;
  for (const it of items) {
    const typeKey = it.item_type || type;
    const code = it.item_id ? `${PREFIX[typeKey] || 'X'}${String(it.item_id).padStart(3,'0')}` : null;
    await dbRun(insertItemSql, [orderId, typeKey, it.item_id || null, it.item_name, code, it.quantity || 1, it.unit_price]);
  }

  const order = await dbGet('SELECT * FROM orders WHERE id = ?', [orderId]);
  res.status(201).json({ ...order, items });
});

export const list = asyncHandler(async (req, res) => {
  const { source, type, status, q } = req.query;
  let sql, params = [];

  if (q) {
    const like = `%${q}%`;
    sql = `
      SELECT o.* FROM orders o
      LEFT JOIN order_items oi ON oi.order_id = o.id
      WHERE (o.customer_name LIKE ? OR o.code LIKE ? OR o.customer_phone LIKE ?
             OR oi.item_name LIKE ? OR oi.item_code LIKE ?)
    `;
    params = [like, like, like, like, like];
    if (source) { sql += ' AND o.source = ?'; params.push(source); }
    if (type) { sql += ' AND o.type = ?'; params.push(type); }
    if (status) { sql += ' AND o.status = ?'; params.push(status); }
    sql += ' GROUP BY o.id ORDER BY o.created_at DESC';
  } else {
    sql = 'SELECT * FROM orders WHERE 1=1';
    if (source) { sql += ' AND source = ?'; params.push(source); }
    if (type) { sql += ' AND type = ?'; params.push(type); }
    if (status) { sql += ' AND status = ?'; params.push(status); }
    sql += ' ORDER BY created_at DESC';
  }

  res.json(await dbAll(sql, params));
});

export const get = asyncHandler(async (req, res) => {
  const order = await dbGet('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
  const items = await dbAll('SELECT * FROM order_items WHERE order_id = ?', [order.id]);
  res.json({ ...order, items });
});

export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  if (!ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
  const existing = await dbGet('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
  await dbRun('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ ok: true });
});

export const fullUpdate = asyncHandler(async (req, res) => {
  const existing = await dbGet('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });

  const {
    customer_name, customer_phone, customer_email, contact_channel,
    date_from, date_to, guests, payment_method, payment_status,
    status, total_amount, internal_note, items,
  } = req.body;

  if (status && !ALLOWED_STATUSES.includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ' });

  await dbRun(`
    UPDATE orders SET
      customer_name=?, customer_phone=?, customer_email=?, contact_channel=?,
      date_from=?, date_to=?, guests=?, payment_method=?, payment_status=?,
      status=?, total_amount=?, internal_note=?
    WHERE id=?
  `, [
    customer_name ?? existing.customer_name,
    customer_phone ?? existing.customer_phone,
    customer_email !== undefined ? customer_email : existing.customer_email,
    contact_channel ?? existing.contact_channel,
    date_from !== undefined ? date_from : existing.date_from,
    date_to !== undefined ? date_to : existing.date_to,
    guests !== undefined ? guests : existing.guests,
    payment_method ?? existing.payment_method,
    payment_status ?? existing.payment_status,
    status ?? existing.status,
    total_amount ?? existing.total_amount,
    internal_note !== undefined ? internal_note : existing.internal_note,
    req.params.id
  ]);

  if (Array.isArray(items)) {
    await dbRun('DELETE FROM order_items WHERE order_id = ?', [req.params.id]);
    const PREFIX = { room: 'R', tour: 'T', product: 'P' };
    for (const it of items) {
      const code = it.item_id ? `${PREFIX[it.item_type] || 'X'}${String(it.item_id).padStart(3,'0')}` : null;
      await dbRun(`INSERT INTO order_items (order_id, item_type, item_id, item_name, item_code, quantity, unit_price) VALUES (?,?,?,?,?,?,?)`,
        [req.params.id, it.item_type, it.item_id || null, it.item_name, code, it.quantity || 1, it.unit_price]);
    }
  }
  res.json({ ok: true });
});

const router = express.Router();
router.post('/', publicCreate);
router.get('/', list);
router.get('/:id', get);
router.put('/:id/status', updateStatus);
router.put('/:id', fullUpdate);

export default router;
