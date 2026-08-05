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
  const coverImg = (r.images && r.images[0])
    ? `<a href="room-detail.html?id=${r.id}" class="card-img-link"><img src="${r.images[0]}" alt="${r.name}" class="card-cover-img" /></a>`
    : `<a href="room-detail.html?id=${r.id}" class="card-art ${artClass}">
        <svg viewBox="0 0 300 180"><polygon points="150,30 240,80 60,80" fill="#F1EAD6" opacity="0.9"/><rect x="80" y="80" width="140" height="70" fill="#F1EAD6" opacity="0.85"/></svg>
      </a>`;
  return `
  <div class="card">
    ${coverImg}
    <div class="card-body">
      <h3><a href="room-detail.html?id=${r.id}" class="room-name-link">${r.name}</a></h3>
      <div class="card-tags"><span class="tag">${r.capacity}</span>${tags}</div>
      <p class="card-desc">${r.description?.replace(/<[^>]*>/g, '').substring(0, 100) || ''}${r.description?.length > 100 ? '...' : ''}</p>
      <div class="card-foot">
        <p class="price">${fmtVND(r.price)}<span> /đêm</span></p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a href="room-detail.html?id=${r.id}" class="btn btn-outline-dark" style="padding:10px 16px;font-size:0.88rem;">Xem chi tiết</a>
          <button class="btn btn-gold" style="padding:10px 16px;font-size:0.88rem;" onclick='openBookingModal("room", ${bookingItem})'>Đặt phòng</button>
        </div>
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
