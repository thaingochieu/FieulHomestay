// Trang giỏ hàng & thanh toán.

function renderCartPage() {
  const cart = getCart();
  const ids = Object.keys(cart);
  const listEl = document.getElementById('cartList');
  const summaryTotal = document.getElementById('summaryTotal');
  const checkoutSection = document.getElementById('checkoutSection');

  if (ids.length === 0) {
    listEl.innerHTML = '<p class="cart-empty">Giỏ đặc sản đang trống.<br>Ghé <a href="products.html">trang Đặc sản</a> để chọn vài món nhé.</p>';
    summaryTotal.textContent = fmtVND(0);
    if (checkoutSection) checkoutSection.style.display = 'none';
    return;
  }

  if (checkoutSection) checkoutSection.style.display = 'block';

  listEl.innerHTML = ids
    .map((id) => {
      const item = cart[id];
      const sub = item.qty * item.price;
      return `<div class="cart-item">
        <div class="swatch"></div>
        <div class="info">
          <h5>${item.name}</h5>
          <div class="meta">${item.qty} × ${fmtVND(item.price)} = ${fmtVND(sub)}</div>
        </div>
        <button class="remove" onclick="removeCartItem('${id}')">Xoá</button>
      </div>`;
    })
    .join('');

  summaryTotal.textContent = fmtVND(cartTotal());
}

function removeCartItem(id) {
  removeFromCart(id);
  renderCartPage();
}

async function submitCheckout(e) {
  e.preventDefault();
  const cart = getCart();
  const ids = Object.keys(cart);
  if (ids.length === 0) return;

  const form = e.target;
  const fd = new FormData(form);
  const payMethod = form.querySelector('.pay-options input:checked')?.value || 'bank';

  const items = ids.map((id) => {
    const it = cart[id];
    return { item_type: 'product', item_id: it.id, item_name: it.name, quantity: it.qty, unit_price: it.price };
  });

  const address = fd.get('address') || '';
  const payload = {
    type: 'product',
    source: 'website',
    customer_name: fd.get('customer_name'),
    customer_phone: fd.get('customer_phone'),
    contact_channel: 'website',
    internal_note: address ? 'Địa chỉ giao hàng: ' + address : '',
    payment_method: payMethod,
    items,
  };

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Đang xử lý...';

  try {
    const order = await API.createOrder(payload);
    const payment = await API.mockPayment(order.id, payMethod);
    clearCart();
    showCheckoutSuccess(order.code, payment);
  } catch (err) {
    alert(err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Xác nhận thanh toán';
  }
}

function showCheckoutSuccess(code, payment) {
  const paidText = payment.status === 'cod_pending' ? 'Thanh toán khi nhận hàng' : 'Đã thanh toán';
  document.getElementById('cartPageBody').innerHTML = `
    <div class="success-view" style="max-width:480px;margin:60px auto;">
      <div class="success-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg></div>
      <h3>Đặt hàng thành công!</h3>
      <p class="sub" style="margin-bottom:0;">Mã đơn hàng của bạn</p>
      <div class="booking-code">${code}</div>
      <p class="sub">${paidText} · Đặc sản sẽ được đóng gói và gửi trong 2-3 ngày.</p>
      <a class="btn btn-gold btn-full" href="products.html">Tiếp tục mua sắm</a>
    </div>`;
}

document.addEventListener('DOMContentLoaded', () => {
  renderCartPage();
  buildPayOptions('payOptionsCheckout');
  const form = document.getElementById('checkoutFormEl');
  if (form) form.addEventListener('submit', submitCheckout);
});
