import express from 'express';
import { processPayment } from '../services/paymentProvider.js';
import { dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

export const publicMock = asyncHandler(async (req, res) => {
  const { method } = req.body;
  const order = await dbGet('SELECT * FROM orders WHERE id = ?', [req.params.orderId]);
  if (!order) return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
  if (!method) return res.status(400).json({ error: 'Thiếu phương thức thanh toán' });

  const result = processPayment({ order, method });

  await dbRun('UPDATE orders SET payment_status = ?, payment_method = ?, status = ? WHERE id = ?', [
    result.status, method, 'confirmed', order.id
  ]);
  await dbRun(
    'INSERT INTO payments (order_id, method, status, transaction_code, amount) VALUES (?,?,?,?,?)',
    [order.id, method, result.status, result.transactionCode, order.total_amount]
  );

  res.json({ orderId: order.id, orderCode: order.code, ...result });
});

export const create = asyncHandler(async (req, res) => {
  res.json({ ok: true });
});

const router = express.Router();
router.post('/mock/:orderId', publicMock);
router.post('/', create);

export default router;
