import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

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
  const {
    type,
    source = 'website',
    customer_name,
    customer_phone,
    contact_channel = 'website',
    date_from,
    date_to,
    guests,
    payment_method,
    internal_note,
    items,
  } = req.body;

  if (!type || !customer_name || !customer_phone || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      error: 'Thiếu thông tin bắt buộc: loại đơn, tên khách, số điện thoại, danh sách sản phẩm/dịch vụ',
    });
  }

  const total = items.reduce((sum, it) => sum + it.unit_price * (it.quantity || 1), 0);
  const code = await generateCode();

  const orderInfo = await dbRun(`
    INSERT INTO orders
      (code, type, source, customer_name, customer_phone, contact_channel, date_from, date_to, guests, payment_method, total_amount, internal_note)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?)
  `, [
    code, type, source, customer_name, customer_phone, contact_channel,
    date_from || null, date_to || null, guests || null, payment_method || null, total, internal_note || null
  ]);
  const orderId = orderInfo.lastInsertRowid;

  const insertItemSql = `
    INSERT INTO order_items (order_id, item_type, item_id, item_name, quantity, unit_price)
    VALUES (?,?,?,?,?,?)
  `;
  for (const it of items) {
    await dbRun(insertItemSql, [orderId, it.item_type || type, it.item_id || null, it.item_name, it.quantity || 1, it.unit_price]);
  }

  const order = await dbGet('SELECT * FROM orders WHERE id = ?', [orderId]);
  res.status(201).json({ ...order, items });
});

export const list = asyncHandler(async (req, res) => {
  const { source, type, status } = req.query;
  let sql = 'SELECT * FROM orders WHERE 1=1';
  const params = [];
  if (source) { sql += ' AND source = ?'; params.push(source); }
  if (type) { sql += ' AND type = ?'; params.push(type); }
  if (status) { sql += ' AND status = ?'; params.push(status); }
  sql += ' ORDER BY created_at DESC';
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
  const allowed = ['new', 'confirmed', 'completed', 'cancelled'];
  if (!allowed.includes(status)) return res.status(400).json({ error: 'Trạng thái không hợp lệ' });
  const existing = await dbGet('SELECT * FROM orders WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
  await dbRun('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);
  res.json({ ok: true });
});

const router = express.Router();
router.post('/', publicCreate);
router.get('/', list);
router.get('/:id', get);
router.put('/:id/status', updateStatus);

export default router;
