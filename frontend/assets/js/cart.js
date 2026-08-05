// Gio hang dac san - luu o localStorage, dung chung cho moi trang.
const CART_KEY = 'fieul_cart';

function getCart() {
  try {
    return JSON.parse(localStorage.getItem(CART_KEY)) || {};
  } catch (e) {
    return {};
  }
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartBadge();
}

function addToCart(product, qty) {
  const cart = getCart();
  const id = String(product.id);
  if (!cart[id]) cart[id] = { id: product.id, name: product.name, price: product.price, qty: 0 };
  cart[id].qty += qty;
  saveCart(cart);
}

function removeFromCart(id) {
  const cart = getCart();
  delete cart[String(id)];
  saveCart(cart);
}

function clearCart() {
  localStorage.removeItem(CART_KEY);
  updateCartBadge();
}

function cartCount() {
  return Object.values(getCart()).reduce((s, i) => s + i.qty, 0);
}

function cartTotal() {
  return Object.values(getCart()).reduce((s, i) => s + i.qty * i.price, 0);
}

function updateCartBadge() {
  const badge = document.getElementById('cartBadge');
  if (badge) badge.textContent = cartCount();
}

function flashCartBadge() {
  const b = document.getElementById('cartBadge');
  if (!b) return;
  b.style.transform = 'scale(1.35)';
  setTimeout(() => (b.style.transform = 'scale(1)'), 180);
}
