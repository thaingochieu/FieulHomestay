import express from 'express';
import { dbAll, dbGet, dbRun } from '../db/client.js';
import asyncHandler from '../middleware/asyncHandler.js';

function parseProduct(p) {
  return { ...p, images: JSON.parse(p.images || '[]') };
}

export const publicList = asyncHandler(async (req, res) => {
  const rows = await dbAll('SELECT * FROM products WHERE is_visible = 1');
  res.json(rows.map(parseProduct));
});

export const publicGet = asyncHandler(async (req, res) => {
  const row = await dbGet('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!row) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  res.json(parseProduct(row));
});

export const create = asyncHandler(async (req, res) => {
  const { name, description, price, stock, images = [] } = req.body;
  if (!name || !price) return res.status(400).json({ error: 'Thiếu tên hoặc giá sản phẩm' });
  const info = await dbRun(
    'INSERT INTO products (name, description, price, stock, images) VALUES (?,?,?,?,?)',
    [name, description || '', price, stock ?? 100, JSON.stringify(images)]
  );
  res.status(201).json({ id: info.lastInsertRowid });
});

export const update = asyncHandler(async (req, res) => {
  const { name, description, price, stock, is_visible, images } = req.body;
  const existing = await dbGet('SELECT * FROM products WHERE id = ?', [req.params.id]);
  if (!existing) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' });
  await dbRun(
    'UPDATE products SET name=?, description=?, price=?, stock=?, is_visible=?, images=? WHERE id=?',
    [
      name ?? existing.name,
      description ?? existing.description,
      price ?? existing.price,
      stock ?? existing.stock,
      is_visible ?? existing.is_visible,
      images ? JSON.stringify(images) : (existing.images || '[]'),
      req.params.id
    ]
  );
  res.json({ ok: true });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  await dbRun('UPDATE products SET is_visible = 0 WHERE id = ?', [req.params.id]);
  res.json({ ok: true });
});

const router = express.Router();
router.get('/', publicList);
router.get('/:id', publicGet);
router.post('/', create);
router.put('/:id', update);
router.delete('/:id', deleteProduct);

export default router;
