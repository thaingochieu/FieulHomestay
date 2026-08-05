// Trang chu: nut "Tim phong" o quick-search dieu huong sang rooms.html kem tham so.
document.addEventListener('DOMContentLoaded', () => {
  const btn = document.getElementById('qsSubmit');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const inDate = document.getElementById('qsIn').value;
    const outDate = document.getElementById('qsOut').value;
    const guests = document.getElementById('qsGuests').value;
    const params = new URLSearchParams({ in: inDate, out: outDate, guests });
    window.location.href = 'rooms.html?' + params.toString();
  });
});
