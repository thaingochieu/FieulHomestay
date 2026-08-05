// Call backend API + shared functions used across multiple pages.

const API = {
  async getRooms() { return (await fetch('/api/rooms')).json(); },
  async getRoom(id) { return (await fetch(`/api/rooms/${id}`)).json(); },
  async getTours() { return (await fetch('/api/tours')).json(); },
  async getTour(id) { return (await fetch(`/api/tours/${id}`)).json(); },
  async getProducts() { return (await fetch('/api/products')).json(); },
  async createOrder(payload) {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Có lỗi xảy ra, vui lòng thử lại.');
    }
    return res.json();
  },
  async mockPayment(orderId, method) {
    const res = await fetch(`/api/payments/mock/${orderId}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ method }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Thanh toán thất bại, vui lòng thử lại.');
    }
    return res.json();
  },
};

function fmtVND(n) {
  return Number(n || 0).toLocaleString('vi-VN') + 'đ';
}

// Payment methods displayed in booking/checkout forms.
// When integrating real gateway, only change display name, do not touch other logic.
const PAY_METHODS = [
  { v: 'bank', label: 'Chuyển khoản ngân hàng' },
  { v: 'momo', label: 'Ví MoMo' },
  { v: 'cod', label: 'Thanh toán khi nhận' },
];

function buildPayOptions(containerId) {
  const c = document.getElementById(containerId);
  if (!c) return;
  c.innerHTML = PAY_METHODS.map(
    (m, i) => `
    <label class="pay-option ${i === 0 ? 'selected' : ''}">
      <input type="radio" name="${containerId}" value="${m.v}" ${i === 0 ? 'checked' : ''} onchange="selectPay(this,'${containerId}')">
      ${m.label}
    </label>`
  ).join('');
}

function selectPay(input, containerId) {
  document.querySelectorAll('#' + containerId + ' .pay-option').forEach((el) => el.classList.remove('selected'));
  input.closest('.pay-option').classList.add('selected');
}