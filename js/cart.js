/* ============================================================
   JERSEYZONE BD – cart.js
   Cart Management System
   ============================================================ */

const DHAKA_DELIVERY = 80;
const OUTSIDE_DELIVERY = 120;

/* ── GET CART ── */
function getCart() {
  return JSON.parse(localStorage.getItem('jz_cart') || '[]');
}

/* ── SAVE CART ── */
function saveCart(cart) {
  localStorage.setItem('jz_cart', JSON.stringify(cart));
  updateCartBadge();
}

/* ── UPDATE CART BADGE ── */
function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((s, i) => s + i.qty, 0);
  document.querySelectorAll('#cartCount').forEach(el => el.textContent = total);
}

/* ── ADD TO CART ── */
function addToCart(id, name, price, image, size = '') {
  const cart = getCart();
  const key = `${id}-${size}`;
  const existing = cart.find(i => i.key === key);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({
      key, id: Number(id), name, price: Number(price),
      image, size, qty: 1
    });
  }

  saveCart(cart);
  showToast(`✅ "${name}" added to cart!`, 'success');
  updateCartBadge();
  animateCartIcon();
}

/* ── REMOVE FROM CART ── */
function removeFromCart(key) {
  const cart = getCart().filter(i => i.key !== key);
  saveCart(cart);
  if (typeof renderCart === 'function') renderCart();
}

/* ── UPDATE QTY ── */
function updateCartQty(key, qty) {
  const cart = getCart();
  const item = cart.find(i => i.key === key);
  if (item) {
    if (qty < 1) { removeFromCart(key); return; }
    item.qty = qty;
  }
  saveCart(cart);
  if (typeof renderCart === 'function') renderCart();
}

/* ── CART TOTALS ── */
function getCartSubtotal() {
  return getCart().reduce((s, i) => s + (i.price * i.qty), 0);
}

function getDeliveryCharge(location = 'dhaka') {
  return location.toLowerCase() === 'dhaka' ? DHAKA_DELIVERY : OUTSIDE_DELIVERY;
}

function getCartTotal(location = 'dhaka') {
  return getCartSubtotal() + getDeliveryCharge(location);
}

/* ── ANIMATE CART ICON ── */
function animateCartIcon() {
  const icons = document.querySelectorAll('.nav-icon .fa-shopping-cart');
  icons.forEach(icon => {
    icon.style.transform = 'scale(1.4)';
    icon.style.color = 'var(--accent)';
    setTimeout(() => {
      icon.style.transform = '';
      icon.style.color = '';
    }, 300);
  });
}

/* ── RENDER CART PAGE ── */
function renderCart() {
  const cart = getCart();
  const container = document.getElementById('cartItemsContainer');
  const emptyState = document.getElementById('cartEmpty');
  const cartContent = document.getElementById('cartContent');

  if (!container) return;

  if (cart.length === 0) {
    if (emptyState) emptyState.style.display = 'block';
    if (cartContent) cartContent.style.display = 'none';
    return;
  }

  if (emptyState) emptyState.style.display = 'none';
  if (cartContent) cartContent.style.display = 'block';

  container.innerHTML = cart.map(item => `
    <div class="cart-item d-flex align-items-center gap-3 flex-wrap">
      <img src="${item.image || 'images/placeholder.jpg'}"
           class="cart-item-img"
           onerror="this.src='images/placeholder.jpg'"
           alt="${escHtml(item.name)}"/>
      <div class="flex-grow-1">
        <div class="fw-bold" style="color:var(--text-primary)">${escHtml(item.name)}</div>
        <div class="small text-muted">${item.size ? 'Size: ' + item.size : 'One Size'}</div>
        <div style="color:var(--accent);font-weight:700">৳${Number(item.price).toLocaleString()}</div>
      </div>
      <div class="d-flex align-items-center gap-2">
        <button class="qty-btn" onclick="updateCartQty('${item.key}', ${item.qty - 1})">−</button>
        <input type="number" value="${item.qty}" min="1"
               class="qty-input"
               onchange="updateCartQty('${item.key}', parseInt(this.value))"
               style="width:56px;text-align:center;background:var(--bg-card);border:1px solid var(--border);color:var(--text-primary);border-radius:6px;padding:6px"/>
        <button class="qty-btn" onclick="updateCartQty('${item.key}', ${item.qty + 1})">+</button>
      </div>
      <div style="color:var(--text-primary);font-weight:700;min-width:80px;text-align:right">
        ৳${(item.price * item.qty).toLocaleString()}
      </div>
      <button class="btn btn-sm"
              style="background:rgba(255,59,92,0.1);border:1px solid rgba(255,59,92,0.3);color:var(--accent-red);border-radius:6px"
              onclick="removeFromCart('${item.key}')">
        <i class="fas fa-trash"></i>
      </button>
    </div>`).join('');

  updateCartSummary();
}

/* ── CART SUMMARY ── */
function updateCartSummary() {
  const loc = document.getElementById('deliveryLocation')?.value || 'dhaka';
  const subtotal = getCartSubtotal();
  const delivery = getDeliveryCharge(loc);
  const total = subtotal + delivery;

  const el = (id, val) => {
    const e = document.getElementById(id);
    if (e) e.textContent = val;
  };

  el('summarySubtotal', '৳' + subtotal.toLocaleString());
  el('summaryDelivery', '৳' + delivery.toLocaleString());
  el('summaryTotal', '৳' + total.toLocaleString());
  el('cartItemCount', getCart().reduce((s, i) => s + i.qty, 0));

  // Update checkout button
  const checkoutBtn = document.getElementById('checkoutBtn');
  if (checkoutBtn) {
    checkoutBtn.disabled = getCart().length === 0;
  }
}

/* ── CLEAR CART ── */
function clearCart() {
  saveCart([]);
  updateCartBadge();
}

// Init badge on load
document.addEventListener('DOMContentLoaded', updateCartBadge);
