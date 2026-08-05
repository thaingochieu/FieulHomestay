// Trang chi tiet phong

const AMENITY_LABELS = {
  wifi: "📶 WiFi",
  dieu_hoa: "❄️ Điều hòa",
  quat_tran: "🌀 Quạt trần",
  nuoc_nong: "🚿 Nước nóng",
  ban_cong: "🌿 Ban công / Hiên",
  view_ruong: "🌾 View ruộng bậc thang",
  view_nui: "⛰️ View núi",
  bep_lua: "🔥 Bếp lửa",
  bon_ngam: "🛁 Bồn ngâm gỗ",
  tu_do: "👕 Tủ đồ",
  bua_sang: "🍚 Bữa sáng",
  bua_toi: "🍲 Bữa tối",
  khan_tam: "🛁 Khăn tắm",
  phong_rieng: "🚪 Phòng riêng",
  wc_rieng: "🚽 WC riêng",
};

// Lightbox state
let _lbImages = [];
let _lbCurrent = 0;

window.openLightbox = function (images, index) {
  _lbImages = images;
  _lbCurrent = index;
  const lb = document.getElementById('lightbox');
  lb.style.display = 'flex';
  renderLightbox();
  document.body.style.overflow = 'hidden';
};

window.closeLightbox = function () {
  document.getElementById('lightbox').style.display = 'none';
  document.body.style.overflow = '';
};

window.lightboxNav = function (dir) {
  _lbCurrent = (_lbCurrent + dir + _lbImages.length) % _lbImages.length;
  renderLightbox();
};

function renderLightbox() {
  document.getElementById('lightbox-img').src = _lbImages[_lbCurrent];
  document.getElementById('lightbox-caption').textContent = `${_lbCurrent + 1} / ${_lbImages.length}`;
}

// Close on backdrop click
document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('lightbox')?.addEventListener('click', function (e) {
    if (e.target === this) closeLightbox();
  });
  // Close on Escape
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') lightboxNav(-1);
    if (e.key === 'ArrowRight') lightboxNav(1);
  });
});

// Gallery HTML
function galleryHTML(images) {
  if (!images || images.length === 0) {
    return `<div class="room-gallery-placeholder">
      <svg viewBox="0 0 300 180" width="100%"><rect width="300" height="180" fill="#E9DFC4" rx="12"/>
      <polygon points="150,50 220,110 80,110" fill="#D9A441" opacity="0.6"/>
      <circle cx="200" cy="70" r="18" fill="#D9A441" opacity="0.5"/>
      </svg>
    </div>`;
  }

  const imgs = images.slice(0, 5);
  const count = imgs.length;

  const imgTag = (url, i, cls = '') =>
    `<div class="gallery-cell ${cls}" onclick='openLightbox(${JSON.stringify(images)}, ${i})'>
      <img src="${url}" alt="Ảnh phòng ${i + 1}" loading="lazy" />
      ${i === 4 && images.length > 5 ? `<div class="gallery-more">+${images.length - 5} ảnh</div>` : ''}
    </div>`;

  if (count === 1) {
    return `<div class="room-gallery gallery-1">${imgTag(imgs[0], 0, 'cell-main')}</div>`;
  }
  if (count === 2) {
    return `<div class="room-gallery gallery-2">${imgs.map((u, i) => imgTag(u, i)).join('')}</div>`;
  }
  if (count === 3) {
    return `<div class="room-gallery gallery-3">
      ${imgTag(imgs[0], 0, 'cell-main')}
      <div class="gallery-side">${imgs.slice(1).map((u, i) => imgTag(u, i + 1)).join('')}</div>
    </div>`;
  }
  // 4-5 ảnh: main + 3-4 nhỏ
  return `<div class="room-gallery gallery-4">
    ${imgTag(imgs[0], 0, 'cell-main')}
    <div class="gallery-side">${imgs.slice(1, 5).map((u, i) => imgTag(u, i + 1)).join('')}</div>
  </div>`;
}

// Amenities HTML
function amenitiesHTML(amenities) {
  if (!amenities || amenities.length === 0) return '';
  return `
  <section class="room-section">
    <h2 class="room-section-title">Tiện ích & Đặc tính</h2>
    <div class="amenities-grid">
      ${amenities.map(a => `<div class="amenity-chip">${AMENITY_LABELS[a] || a}</div>`).join('')}
    </div>
  </section>`;
}

// Tags HTML
function tagsHTML(tags, capacity) {
  const all = [capacity, ...(tags || [])].filter(Boolean);
  return all.map(t => `<span class="tag">${t}</span>`).join('');
}

// Main render
function renderRoom(r) {
  const images = r.images || [];
  const amenities = r.amenities || [];
  const bookingItem = JSON.stringify({ id: r.id, name: r.name, price: r.price }).replace(/'/g, '&#39;');

  document.title = `${r.name} — Nhà của Fieul`;

  return `
  <div class="room-detail">
    ${galleryHTML(images)}

    <div class="wrap room-detail-body">
      <div class="room-detail-left">
        <p class="eyebrow"><a href="rooms.html">← Tất cả phòng</a></p>
        <h1 class="room-detail-title">${r.name}</h1>
        <div class="card-tags" style="margin:12px 0 24px">${tagsHTML(r.tags, r.capacity)}</div>

        ${r.description
          ? `<section class="room-section">
              <h2 class="room-section-title">Giới thiệu</h2>
              <div class="room-prose">${r.description}</div>
            </section>`
          : ''}

        ${amenitiesHTML(amenities)}
      </div>

      <aside class="room-detail-aside">
        <div class="room-booking-card">
          <p class="price">${fmtVND(r.price)}<span> /đêm</span></p>
          <p class="room-capacity">👥 ${r.capacity}</p>
          <button class="btn btn-gold btn-full" onclick='openBookingModal("room", ${bookingItem})'>
            Đặt phòng này
          </button>
          <p class="room-note">Miễn phí huỷ trước 48 giờ</p>
        </div>
      </aside>
    </div>
  </div>`;
}

async function loadRoomDetail() {
  const root = document.getElementById('room-detail-root');
  const params = new URLSearchParams(location.search);
  const id = params.get('id');

  if (!id) {
    root.innerHTML = '<div class="wrap" style="padding:80px 28px"><p class="cart-empty">Không tìm thấy phòng. <a href="rooms.html">Xem tất cả phòng</a></p></div>';
    return;
  }

  try {
    const room = await API.getRoom(id);
    root.innerHTML = renderRoom(room);
  } catch (e) {
    root.innerHTML = '<div class="wrap" style="padding:80px 28px"><p class="cart-empty">Không tải được thông tin phòng. <a href="rooms.html">Quay lại</a></p></div>';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await includeHTML('#booking-modal-container', '/partials/booking-modal.html');
  await initBookingModal();
  await loadRoomDetail();
});
