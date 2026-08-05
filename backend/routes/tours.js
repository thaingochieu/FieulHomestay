import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

export const publicList = asyncHandler(async (req, res) => {
  const rows = await dbAll('SELECT * FROM tours WHERE is_visible = 1');
  res.json(rows);
});

export const publicGet = asyncHandler(async (req, res) => {
  const row = await dbGet('SELECT * FROM tours WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy tour' });
  res.json(row);
});

export const create = asyncHandler(async (req, res) => {
  const { name, description, price, duration, max_guests } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Thiếu tên hoặc giá tour' });
  const info = await dbRun(
    'INSERT INTO tours (name, description, price, duration, max_guests) VALUES (?,?,?,?,?)',
    [name, description || '', price, duration || '', max_guests || null]
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

export const update = asyncHandler(async (req, res) => {
  const { name, description, price, duration, max_guests, is_visible } = req.body;
  const existing = await dbGet('SELECT * FROM tours WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy tour' });
  await dbRun(
    'UPDATE tours SET name=?, description=?, price=?, duration=?, max_guests=?, is_visible=? WHERE id=?',
    [
      name ?? existing.name,
      description ?? existing.description,
      price ?? existing.price,
      duration ?? existing.duration,
      max_guests ?? existing.max_guests,
      is_visible ?? existing.is_visible,
      req.params.id
    ]
  );
  res.json({ ok: true });
});

export const deleteTour = asyncHandler(async (req, res) => {
  await dbRun('UPDATE tours SET is_visible = 0 WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

const router = express.Router();
router.get('/', publicList);
router.get('/:id', publicGet);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', deleteTour);

export default router;
