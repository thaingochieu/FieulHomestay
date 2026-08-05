import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

export const publicList = asyncHandler(async (req, res) => {
  const rows = await dbAll('SELECT * FROM rooms WHERE is_visible = 1');
  res.json(rows.map((r) => ({ ...r, tags: JSON.parse(r.tags || '[]') })));
});

export const publicGet = asyncHandler(async (req, res) => {
  const row = await dbGet('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy phòng' });
  res.json({ ...row, tags: JSON.parse(row.tags || '[]') });
});

export const create = asyncHandler(async (req, res) => {
  const { name, description, price, capacity, tags = [] } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Thiếu tên hoặc giá phòng' });
  const info = await dbRun(
    'INSERT INTO rooms (name, description, price, capacity, tags) VALUES (?,?,?,?,?)',
    [name, description || '', price, capacity || '', JSON.stringify(tags)]
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

export const update = asyncHandler(async (req, res) => {
  const { name, description, price, capacity, tags, is_visible } = req.body;
  const existing = await dbGet('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy phòng' });
  await dbRun(
    'UPDATE rooms SET name=?, description=?, price=?, capacity=?, tags=?, is_visible=? WHERE id=?',
    [
      name ?? existing.name,
      description ?? existing.description,
      price ?? existing.price,
      capacity ?? existing.capacity,
      tags ? JSON.stringify(tags) : existing.tags,
      is_visible ?? existing.is_visible,
      req.params.id
    ]
  );
  res.json({ ok: true });
});

export const deleteRoom = asyncHandler(async (req, res) => {
  await dbRun('UPDATE rooms SET is_visible = 0 WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

const router = express.Router();
router.get('/', publicList);
router.get('/:id', publicGet);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', deleteRoom);

export default router;
