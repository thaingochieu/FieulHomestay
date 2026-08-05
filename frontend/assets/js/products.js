// Trang danh sách đặc sản.

const PRODUCT_ICONS = [
  '<path d="M12 3c-3 3-5 6-5 9a5 5 0 0 0 10 0c0-3-2-6-5-9Z"/><path d="M7 20h10"/>',
  '<path d="M12 3c3 1 5 4 5 7 0 4-2 7-5 11-3-4-5-7-5-11 0-3 2-6 5-7Z"/><path d="M8 10h8M8 14h8"/>',
  '<rect x="6" y="7" width="12" height="10" rx="2"/><path d="M9 7V5h6v2"/>',
  '<path d="M9 3h6l1 6-3 3v9h-2v-9l-3-3 1-6Z"/>',
];

async function loadProducts() {
  const grid = document.getElementById('productsGrid');
  try {
    const products = await API.getProducts();
    if (products.length === 0) {
      grid.innerHTML = '<p class="cart-empty">Hiện chưa có đặc sản nào được đăng.</p>';
      return;
    }
    grid.innerHTML = products.map((p, i) => productCardHTML(p, i)).join('');
  } catch (e) {
    grid.innerHTML = '<p class="cart-empty">Không tải được danh sách đặc sản. Vui lòng thử lại sau.</p>';
  }
}

function productCardHTML(p, i) {
  const icon = PRODUCT_ICONS[i % PRODUCT_ICONS.length];
  const outOfStock = p.stock <= 0;
  const cartItem = JSON.stringify({ id: p.id, name: p.name, price: p.price }).replace(/'/g, '&#39;');
  return `
  <div class="product-card">
    <div class="product-art"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.3">${icon}</svg></div>
    <div class="product-body">
      <h4>${p.name}</h4>
      <p class="price">${fmtVND(p.price)}<span> /sản phẩm</span></p>
      ${
        outOfStock
          ? '<p class="stock-empty">Tạm hết hàng</p>'
          : `
      <div class="qty-row">
        <div class="stepper">
          <button type="button" onclick="stepQty(${p.id},-1)" aria-label="Giảm">−</button>
          <span id="qty-${p.id}">0</span>
          <button type="button" onclick="stepQty(${p.id},1)" aria-label="Tăng">+</button>
        </div>
        <button class="add-btn" onclick='addProductToCart(${cartItem})'>Thêm vào giỏ</button>
      </div>`
      }
    </div>
  </div>`;
}

function stepQty(id, delta) {
  const el = document.getElementById('qty-' + id);
  let v = parseInt(el.textContent, 10) + delta;
  if (v < 0) v = 0;
  el.textContent = v;
}

function addProductToCart(product) {
  const el = document.getElementById('qty-' + product.id);
  let v = parseInt(el.textContent, 10);
  if (v <= 0) v = 1;
  addToCart(product, v);
  el.textContent = 0;
  flashCartBadge();
}

document.addEventListener('DOMContentLoaded', loadProducts);
