import { createClient } from '@libsql/client';

// Khởi tạo client Turso
// Nếu có TURSO_DATABASE_URL và TURSO_AUTH_TOKEN, dùng Turso.
// Ngược lại, fallback về SQLite local file (hỗ trợ dev local).
let _client = null;

export function getDb() {
  if (_client) return _client;
  _client = createClient({
    url: process.env.TURSO_DATABASE_URL || 'file:local.sqlite',
    authToken: process.env.TURSO_AUTH_TOKEN || undefined,
  });
  return _client;
}

// Helper: thực thi query và trả về mảng kết quả
export async function dbAll(sql, params = []) {
  const result = await getDb().execute({ sql, args: params });
  return result.rows;
}

// Helper: thực thi query và trả về dòng đầu tiên (hoặc null)
export async function dbGet(sql, params = []) {
  const result = await getDb().execute({ sql, args: params });
  return result.rows[0] || null;
}

// Helper: thực thi query không trả về dữ liệu (INSERT/UPDATE/DELETE)
export async function dbRun(sql, params = []) {
  const result = await getDb().execute({ sql, args: params });
  return { lastInsertRowid: result.lastInsertRowid != null ? Number(result.lastInsertRowid) : null, changes: result.rowsAffected };
}

export default getDb;
