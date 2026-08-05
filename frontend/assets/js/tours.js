// Trang danh sách Tour.

const TOUR_ICONS = [
  '<path d="M3 20l6-14 4 8 3-5 5 11H3z"/>',
  '<path d="M4 10h16M6 10v9h12v-9M9 10V6a3 3 0 1 1 6 0v4"/>',
  '<circle cx="12" cy="14" r="4"/><path d="M12 2v4M12 6c-3 3-3 5 0 8 3-3 3-5 0-8Z"/>',
];

async function loadTours() {
  const grid = document.getElementById('toursGrid');
  try {
    const tours = await API.getTours();
    if (tours.length === 0) {
      grid.innerHTML = '<p class="cart-empty">Hiện chưa có Tour nào được đăng.</p>';
      return;
    }
    grid.innerHTML = tours.map((t, i) => tourCardHTML(t, i)).join('');
  } catch (e) {
    grid.innerHTML = '<p class="cart-empty">Không tải được danh sách Tour. Vui lòng thử lại sau.</p>';
  }
}

function tourCardHTML(t, i) {
  const icon = TOUR_ICONS[i % TOUR_ICONS.length];
  const bookingItem = JSON.stringify({ id: t.id, name: t.name, price: t.price }).replace(/'/g, '&#39;');
  return `
  <div class="Tour-card">
    <svg class="Tour-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.4">${icon}</svg>
    <h3>${t.name}</h3>
    <p class="card-desc">${t.description}</p>
    <div class="Tour-meta"><span>Thời gian: <b>${t.duration}</b></span><span>Nhóm: <b>≤ ${t.max_guests} người</b></span></div>
    <div class="card-foot">
      <p class="price">${fmtVND(t.price)}<span> /người</span></p>
      <button class="btn btn-outline-dark" style="padding:10px 18px;" onclick='openBookingModal("Tour", ${bookingItem})'>Đặt Tour</button>
    </div>
  </div>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  await includeHTML('#booking-modal-container', '/partials/booking-modal.html');
  await initBookingModal();
  loadTours();
});
