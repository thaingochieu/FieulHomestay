// Trang danh sach phong.

function readQuerySearchDefaults() {
  const params = new URLSearchParams(location.search);
  if (params.has('in') || params.has('out') || params.has('guests')) {
    window.__qsDefaults = {
      in: params.get('in') || '',
      out: params.get('out') || '',
      guests: params.get('guests') || '',
    };
  }
}

async function loadRooms() {
  const grid = document.getElementById('roomsGrid');
  try {
    const rooms = await API.getRooms();
    if (rooms.length === 0) {
      grid.innerHTML = '<p class="cart-empty">Hiện chưa có phòng nào được đăng.</p>';
      return;
    }
    grid.innerHTML = rooms.map((r, i) => roomCardHTML(r, i)).join('');
  } catch (e) {
    grid.innerHTML = '<p class="cart-empty">Không tải được danh sách phòng. Vui lòng thử lại sau.</p>';
  }
}

function roomCardHTML(r, i) {
  const artClass = 'room-' + ((i % 3) + 1);
  const tags = (r.tags || []).map((t) => `<span class="tag">${t}</span>`).join('');
  const bookingItem = JSON.stringify({ id: r.id, name: r.name, price: r.price }).replace(/'/g, '&#39;');
  return `
  <div class="card">
    <div class="card-art ${artClass}">
      <svg viewBox="0 0 300 180"><polygon points="150,30 240,80 60,80" fill="#F1EAD6" opacity="0.9"/><rect x="80" y="80" width="140" height="70" fill="#F1EAD6" opacity="0.85"/></svg>
    </div>
    <div class="card-body">
      <h3>${r.name}</h3>
      <div class="card-tags"><span class="tag">${r.capacity}</span>${tags}</div>
      <p class="card-desc">${r.description}</p>
      <div class="card-foot">
        <p class="price">${fmtVND(r.price)}<span> /đêm</span></p>
        <button class="btn btn-outline-dark" style="padding:10px 18px;" onclick='openBookingModal("room", ${bookingItem})'>Đặt phòng này</button>
      </div>
    </div>
  </div>`;
}

document.addEventListener('DOMContentLoaded', async () => {
  readQuerySearchDefaults();
  await includeHTML('#booking-modal-container', '/partials/booking-modal.html');
  await initBookingModal();
  loadRooms();
});
