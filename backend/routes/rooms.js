import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

function parseRoom(r) {
  return {
    ...r,
    tags: JSON.parse(r.tags || '[]'),
    images: JSON.parse(r.images || '[]'),
    amenities: JSON.parse(r.amenities || '[]'),
    adults: r.adults ?? 2,
    children: r.children ?? 0,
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
  const { name, description, price, capacity, tags = [], images = [], amenities = [], adults = 2, children = 0 } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Thiếu tên hoặc giá phòng' });
  const capacityStr = capacity || `${adults} người lớn${children > 0 ? `, ${children} trẻ em` : ''}`;
  const info = await dbRun(
    'INSERT INTO rooms (name, description, price, capacity, tags, images, amenities, adults, children) VALUES (?,?,?,?,?,?,?,?,?)',
    [name, description || '', price, capacityStr, JSON.stringify(tags), JSON.stringify(images), JSON.stringify(amenities), adults, children]
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

export const update = asyncHandler(async (req, res) => {
  const { name, description, price, tags, is_visible, images, amenities, adults, children } = req.body;
  const existing = await dbGet('SELECT * FROM rooms WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy phòng' });
  const newAdults = adults ?? existing.adults ?? 2;
  const newChildren = children ?? existing.children ?? 0;
  const capacityStr = `${newAdults} người lớn${newChildren > 0 ? `, ${newChildren} trẻ em` : ''}`;
  await dbRun(
    'UPDATE rooms SET name=?, description=?, price=?, capacity=?, tags=?, is_visible=?, images=?, amenities=?, adults=?, children=? WHERE id=?',
    [
      name ?? existing.name,
      description ?? existing.description,
      price ?? existing.price,
      capacityStr,
      tags ? JSON.stringify(tags) : existing.tags,
      is_visible ?? existing.is_visible,
      images ? JSON.stringify(images) : (existing.images || '[]'),
      amenities ? JSON.stringify(amenities) : (existing.amenities || '[]'),
      newAdults,
      newChildren,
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
