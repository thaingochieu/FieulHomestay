// Load shared header/footer/chat-widget on all pages (avoid duplicated markup).

async function includeHTML(selector, url) {
  const el = document.querySelector(selector);
  if (!el) return;
  const res = await fetch(url);
  el.innerHTML = await res.text();
}

function setActiveNav() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.nav-links a').forEach((a) => {
    if (a.getAttribute('href') === path) a.classList.add('active');
  });
}

function initMobileNav() {
  const toggle = document.querySelector('.nav-toggle');
  const links = document.querySelector('.nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', () => links.classList.toggle('show-mobile'));
  }
}

function initChatWidget() {
  const wrap = document.getElementById('chatWrap');
  const toggle = document.getElementById('chatToggle');
  if (toggle && wrap) toggle.addEventListener('click', () => wrap.classList.toggle('open'));
}

document.addEventListener('DOMContentLoaded', async () => {
  await includeHTML('#site-header', '/partials/nav.html');
  setActiveNav();
  initMobileNav();
  updateCartBadge();

  await includeHTML('#site-footer', '/partials/footer.html');

  await includeHTML('#chat-widget', '/partials/chat-widget.html');
  initChatWidget();
});