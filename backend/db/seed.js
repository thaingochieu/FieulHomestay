import bcrypt from 'bcryptjs';
import { dbGet, dbRun } from './client.js';

export async function seedIfEmpty() {
  // Seed admin user if empty
  const adminCountRow = await dbGet('SELECT COUNT(*) as c FROM admin_users');
  const adminCount = adminCountRow ? adminCountRow.c : 0;
  if (adminCount === 0) {
    const adminPassword = process.env.ADMIN_SEED_PASSWORD || 'admin123';
    const passwordHash = await bcrypt.hash(adminPassword, 10);
    await dbRun(
      'INSERT INTO admin_users (username, password_hash, name) VALUES (?, ?, ?)',
      ['admin', passwordHash, 'Quản trị viên']
    );
  }

  const roomCountRow = await dbGet('SELECT COUNT(*) as c FROM rooms');
  const roomCount = roomCountRow ? roomCountRow.c : 0;
  if (roomCount === 0) {
    await dbRun(
      'INSERT INTO rooms (name, description, price, capacity, tags) VALUES (?,?,?,?,?)',
      [
        'Nhà Sàn Chàm',
        'Phòng lớn nhất, giữ khung nhà sàn gốc hơn 30 năm tuổi, cửa sổ mở thẳng ra thung lũng lúc sáng sớm.',
        850000,
        '2-4 khách',
        JSON.stringify(['View ruộng bậc thang', 'Bếp lửa chung'])
      ]
    );
    await dbRun(
      'INSERT INTO rooms (name, description, price, capacity, tags) VALUES (?,?,?,?,?)',
      [
        'Gác Lúa',
        'Gác nhỏ phía trên kho lúa cũ, chỉ đủ một chiếc đệm và một khung cửa nhìn ra sân phơi.',
        650000,
        '2 khách',
        JSON.stringify(['Yên tĩnh', 'Gác mái'])
      ]
    );
    await dbRun(
      'INSERT INTO rooms (name, description, price, capacity, tags) VALUES (?,?,?,?,?)',
      [
        'Villa Sương Sớm',
        'Dành cho nhóm hoặc gia đình, có bồn ngâm gỗ ngoài trời, thường mờ trong sương vào lúc 6 giờ sáng.',
        1450000,
        '4-6 khách',
        JSON.stringify(['2 phòng ngủ', 'Bồn ngâm gỗ'])
      ]
    );
  }

  const tourCountRow = await dbGet('SELECT COUNT(*) as c FROM tours');
  const tourCount = tourCountRow ? tourCountRow.c : 0;
  if (tourCount === 0) {
    await dbRun(
      'INSERT INTO tours (name, description, price, duration, max_guests) VALUES (?,?,?,?,?)',
      [
        'Trekking thác Bản Giốc',
        'Đi bộ xuyên rừng đến chân thác, dừng ăn trưa tại một điểm ngắm cả thung lũng.',
        350000,
        'Nửa ngày',
        8
      ]
    );
    await dbRun(
      'INSERT INTO tours (name, description, price, duration, max_guests) VALUES (?,?,?,?,?)',
      [
        'Chợ phiên & làm nông cùng dân bản',
        'Theo chân một gia đình trong bản đi chợ sáng, sau đó ra ruộng cấy hoặc gặt tùy mùa.',
        450000,
        'Cả ngày',
        6
      ]
    );
    await dbRun(
      'INSERT INTO tours (name, description, price, duration, max_guests) VALUES (?,?,?,?,?)',
      [
        'Đêm lửa trại & cồng chiêng',
        'Tối ngồi quanh lửa, nghe cồng chiêng và uống rượu men lá cùng người già trong bản kể chuyện cũ.',
        250000,
        '2 giờ tối',
        20
      ]
    );
  }

  const productCountRow = await dbGet('SELECT COUNT(*) as c FROM products');
  const productCount = productCountRow ? productCountRow.c : 0;
  if (productCount === 0) {
    await dbRun(
      'INSERT INTO products (name, description, price, stock) VALUES (?,?,?,?)',
      [
        'Trà Shan Tuyết cổ thụ',
        'Trà hái từ những cây chè cổ thụ trên núi, sao thủ công theo cách của người bản.',
        120000,
        50
      ]
    );
    await dbRun(
      'INSERT INTO products (name, description, price, stock) VALUES (?,?,?,?)',
      [
        'Mật ong rừng nguyên chất',
        'Mật ong thu từ tổ ong rừng tự nhiên quanh bản, không pha tạp.',
        180000,
        40
      ]
    );
    await dbRun(
      'INSERT INTO products (name, description, price, stock) VALUES (?,?,?,?)',
      [
        'Thịt trâu khô gác bếp',
        'Thịt trâu tẩm ướp và gác bếp theo cách truyền thống, giữ được lâu.',
        220000,
        30
      ]
    );
    await dbRun(
      'INSERT INTO products (name, description, price, stock) VALUES (?,?,?,?)',
      [
        'Rượu men lá',
        'Rượu ủ từ men lá rừng, theo công thức riêng của từng gia đình trong bản.',
        150000,
        25
      ]
    );
  }
}

export default seedIfEmpty;
