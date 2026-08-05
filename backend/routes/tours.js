import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

function parseTour(t) {
  return {
    ...t,
    images: JSON.parse(t.images || '[]'),
    amenities: JSON.parse(t.amenities || '[]'),
  };
}

export const publicList = asyncHandler(async (req, res) => {
  const rows = await dbAll('SELECT * FROM tours WHERE is_visible = 1');
  res.json(rows.map(parseTour));
});

export const publicGet = asyncHandler(async (req, res) => {
  const row = await dbGet('SELECT * FROM tours WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy tour' });
  res.json(parseTour(row));
});

export const create = asyncHandler(async (req, res) => {
  const { name, description, price, duration, max_guests, images = [], amenities = [] } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Thiếu tên hoặc giá tour' });
  const info = await dbRun(
    'INSERT INTO tours (name, description, price, duration, max_guests, images, amenities) VALUES (?,?,?,?,?,?,?)',
    [name, description || '', price, duration || '', max_guests || null, JSON.stringify(images), JSON.stringify(amenities)]
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

export const update = asyncHandler(async (req, res) => {
  const { name, description, price, duration, max_guests, is_visible, images, amenities } = req.body;
  const existing = await dbGet('SELECT * FROM tours WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy tour' });
  await dbRun(
    'UPDATE tours SET name=?, description=?, price=?, duration=?, max_guests=?, is_visible=?, images=?, amenities=? WHERE id=?',
    [
      name ?? existing.name,
      description ?? existing.description,
      price ?? existing.price,
      duration ?? existing.duration,
      max_guests ?? existing.max_guests,
      is_visible ?? existing.is_visible,
      images ? JSON.stringify(images) : (existing.images || '[]'),
      amenities ? JSON.stringify(amenities) : (existing.amenities || '[]'),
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
