import jwt from 'jsonwebtoken';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import { initDb } from './db/init.js';
import authRouter from './routes/auth.js';
import { upload as multerUpload, UPLOAD_DIR } from './middleware/upload.js';
import { publicList as roomsPublicList, publicGet as roomsPublicGet, create as roomsCreate, update as roomsUpdate, deleteRoom as roomsDelete } from './routes/rooms.js';
import { publicList as toursPublicList, publicGet as toursPublicGet, create as toursCreate, update as toursUpdate, deleteTour as toursDelete } from './routes/tours.js';
import { publicList as productsPublicList, publicGet as productsPublicGet, create as productsCreate, update as productsUpdate, deleteProduct as productsDelete } from './routes/products.js';
import { publicCreate as ordersPublicCreate, list as ordersList, get as ordersGet, updateStatus as ordersUpdateStatus, fullUpdate as ordersFullUpdate } from './routes/orders.js';
import { publicMock as paymentsPublicMock, create as paymentsCreate } from './routes/payments.js';
import requireAdmin from './middleware/requireAdmin.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Lazy DB initialization (for serverless cold starts)
let dbInitialized = false;
const ensureDb = async (req, res, next) => {
  if (!dbInitialized) {
    try {
      await initDb();
      dbInitialized = true;
    } catch (err) {
      console.error('DB init failed:', err);
      return res.status(503).json({ error: 'Database không khởi động được, thử lại sau.' });
    }
  }
  next();
};

// CORS: cho phep dev local va production domain tren Vercel
const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:5210',
];
if (process.env.CORS_ORIGIN) {
  allowedOrigins.push(...process.env.CORS_ORIGIN.split(',').map(o => o.trim()));
}
app.use(cors({
  origin: function(origin, callback) {
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    if (/\.vercel\.app$/.test(origin) || /\.vercel\.com$/.test(origin)) return callback(null, true);
    callback(new Error('CORS not allowed'));
  },
  credentials: true
}));
app.use(express.json());

// Apply DB initialization to all routes
app.use(ensureDb);

// Optional admin: set req._isAdmin if valid JWT present (non-blocking)
const optionalAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (token) {
    try { jwt.verify(token, process.env.JWT_SECRET || 'dev-secret'); req._isAdmin = true; } catch { req._isAdmin = false; }
  }
  next();
};

app.get('/api/health', (req, res) => res.json({ ok: true }));

// --- Auth routes (public) ---
app.use('/api/admin', authRouter);

// --- Public routes (frontend khach hang) ---
app.get('/api/rooms', roomsPublicList);
app.get('/api/rooms/:id', roomsPublicGet);
app.get('/api/tours', toursPublicList);
app.get('/api/tours/:id', toursPublicGet);
app.get('/api/products', productsPublicList);
app.get('/api/products/:id', productsPublicGet);
app.post('/api/orders', optionalAdmin, ordersPublicCreate);
app.post('/api/payments/mock/:orderId', paymentsPublicMock);

// --- Protected routes (can requireAdmin) ---
app.post('/api/rooms', requireAdmin, roomsCreate);
app.put('/api/rooms/:id', requireAdmin, roomsUpdate);
app.delete('/api/rooms/:id', requireAdmin, roomsDelete);

app.post('/api/tours', requireAdmin, toursCreate);
app.put('/api/tours/:id', requireAdmin, toursUpdate);
app.delete('/api/tours/:id', requireAdmin, toursDelete);

app.post('/api/products', requireAdmin, productsCreate);
app.put('/api/products/:id', requireAdmin, productsUpdate);
app.delete('/api/products/:id', requireAdmin, productsDelete);

app.get('/api/orders', requireAdmin, ordersList);
app.get('/api/orders/:id', requireAdmin, ordersGet);
app.put('/api/orders/:id/status', requireAdmin, ordersUpdateStatus);
app.put('/api/orders/:id', requireAdmin, ordersFullUpdate);

app.post('/api/payments', requireAdmin, paymentsCreate);

// --- Static files ---
// Serve uploaded images
app.use('/uploads', express.static(UPLOAD_DIR));

// Upload endpoint (admin only)
app.post('/api/upload', requireAdmin, multerUpload.array('files', 20), (req, res) => {
  if (!req.files || req.files.length === 0) return res.status(400).json({ error: 'Không có file nào được gửi lên' });
  const urls = req.files.map(f => `/uploads/${f.filename}`);
  res.json({ urls });
});

// Serve admin production build
app.use('/admin', express.static(path.join(__dirname, '..', 'admin', 'dist')));

// SPA fallback cho admin (React Router)
app.get('/admin', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'admin', 'dist', 'index.html'));
});
app.get('/admin/*', (req, res) => {
  res.sendFile(path.join(__dirname, '..', 'admin', 'dist', 'index.html'));
});

// Frontend tinh (HTML/CSS/JS thuan) duoc phuc vu truc tiep tu day.
app.use(express.static(path.join(__dirname, '..', 'frontend')));

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Không tìm thấy endpoint' });
  }
  res.status(404).sendFile(path.join(__dirname, '..', 'frontend', 'index.html'));
});

// Global error handler cho async route errors
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Lỗi server nội bộ' });
});

// Export app for Vercel serverless
export default app;

// Chi khoi dong local server khi chay truc tiep (khong phai khi import boi Vercel)
// Kiem tra bang cach xem file nay co phai la entry point hay khong
const isMain = process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1]);
if (isMain) {
  const PORT = process.env.PORT || 5210;
  app.listen(PORT, () => {
    console.log(`Nha cua Fieul dang chay tai http://localhost:${PORT}`);
  });
}
