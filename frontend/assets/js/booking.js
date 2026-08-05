// Modal dat phong / dat tour - dung chung cho rooms.html va tours.html.
let currentBookingContext = null; // { type: 'room'|'tour', item: {id,name,price} }

async function initBookingModal() {
  buildPayOptions('payOptionsBooking');
  const overlay = document.getElementById('overlay');
  const form = document.getElementById('bookingFormEl');
  if (overlay) overlay.addEventListener('click', closeBookingModal);
  if (form) form.addEventListener('submit', submitBooking);
}

function openBookingModal(type, item) {
  currentBookingContext = { type, item };
  document.getElementById('bookingForm').style.display = 'block';
  document.getElementById('bookingSuccess').style.display = 'none';
  const form = document.getElementById('bookingFormEl');
  form.reset();

  // Neu nguoi dung da tim nhanh o trang chu, dien san ngay/so khach.
  if (window.__qsDefaults) {
    if (window.__qsDefaults.in) form.date_from.value = window.__qsDefaults.in;
    if (window.__qsDefaults.out) form.date_to.value = window.__qsDefaults.out;
  }

  buildPayOptions('payOptionsBooking');
  document.getElementById('bookingTitle').textContent = (type === 'tour' ? 'Đặt tour: ' : 'Đặt phòng: ') + item.name;
  document.getElementById('bookingSub').textContent =
    type === 'tour'
      ? 'Chúng tôi sẽ liên hệ xác nhận giờ khởi hành trong 30 phút.'
      : 'Điền thông tin, chúng tôi xác nhận qua điện thoại trong 30 phút.';
  document.getElementById('overlay').classList.add('show');
  document.getElementById('bookingModal').classList.add('show');
}

function closeBookingModal() {
  document.getElementById('overlay').classList.remove('show');
  document.getElementById('bookingModal').classList.remove('show');
}

async function submitBooking(e) {
  e.preventDefault();
  if (!currentBookingContext) return;
  const form = e.target;
  const fd = new FormData(form);
  const payMethod = form.querySelector('.pay-options input:checked')?.value || 'bank';
  const { type, item } = currentBookingContext;

  const payload = {
    type,
    source: 'website',
    customer_name: fd.get('customer_name'),
    customer_phone: fd.get('customer_phone'),
    contact_channel: 'website',
    date_from: fd.get('date_from'),
    date_to: fd.get('date_to'),
    guests: fd.get('guests'),
    payment_method: payMethod,
    items: [{ item_type: type, item_id: item.id, item_name: item.name, quantity: 1, unit_price: item.price }],
  };

  const submitBtn = form.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Đang xử lý...';

  try {
    const order = await API.createOrder(payload);
    const payment = await API.mockPayment(order.id, payMethod);
    showBookingSuccess(order.code, payment);
  } catch (err) {
    alert(err.message);
  } finally {
    submitBtn.disabled = false;
    submitBtn.textContent = 'Xác nhận đặt';
  }
}

function showBookingSuccess(code, payment) {
  document.getElementById('bookingForm').style.display = 'none';
  const s = document.getElementById('bookingSuccess');
  s.style.display = 'block';
  const paidText = payment.status === 'cod_pending' ? 'Thanh toán khi nhận' : 'Đã thanh toán';
  s.innerHTML = `
    <div class="success-view">
      <div class="success-icon"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg></div>
      <h3>Đã ghi nhận yêu cầu!</h3>
      <p class="sub" style="margin-bottom:0;">Mã đặt lịch của bạn</p>
      <div class="booking-code">${code}</div>
      <p class="sub">${paidText} · Chúng tôi sẽ gọi lại xác nhận sớm.</p>
      <button class="btn btn-outline-dark btn-full" onclick="closeBookingModal()">Đóng</button>
    </div>`;
}
