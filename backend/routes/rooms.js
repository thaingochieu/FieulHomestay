import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

function parseRoom(r) {
  return {
    ...r,
    tags: JSON.parse(r.tags || '[]'),
    images: JSON.parse(r.images || '[]'),
    amenities: JSON.parse(r.amenities || '[]'),
  };
}

export const publicList = asyncHandler(async (req, res) => {
  const rows = await dbAll('SELECT * FROM rooms WHERE is_visible = 1');
  res.json(rows.map(parseRoom));
});

export const publicGet = asyncHandler(async (req, res) => {
  const row = await dbGet('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy phòng' });
  res.json(parseRoom(row));
});

export const create = asyncHandler(async (req, res) => {
  const { name, description, price, capacity, tags = [], images = [], amenities = [] } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Thiếu tên hoặc giá phòng' });
  const info = await dbRun(
    'INSERT INTO rooms (name, description, price, capacity, tags, images, amenities) VALUES (?,?,?,?,?,?,?)',
    [name, description || '', price, capacity || '', JSON.stringify(tags), JSON.stringify(images), JSON.stringify(amenities)]
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

export const update = asyncHandler(async (req, res) => {
  const { name, description, price, capacity, tags, is_visible, images, amenities } = req.body;
  const existing = await dbGet('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy phòng' });
  await dbRun(
    'UPDATE rooms SET name=?, description=?, price=?, capacity=?, tags=?, is_visible=?, images=?, amenities=? WHERE id=?',
    [
      name ?? existing.name,
      description ?? existing.description,
      price ?? existing.price,
      capacity ?? existing.capacity,
      tags ? JSON.stringify(tags) : existing.tags,
      is_visible ?? existing.is_visible,
      images ? JSON.stringify(images) : (existing.images || '[]'),
      amenities ? JSON.stringify(amenities) : (existing.amenities || '[]'),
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
