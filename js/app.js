/* ============================================================
   JERSEYZONE BD – app.js
   Core Application Logic
   ============================================================ */

/* ── NAVBAR SCROLL ── */
window.addEventListener('scroll', () => {
  const nav = document.getElementById('mainNav');
  if (nav) {
    nav.classList.toggle('scrolled', window.scrollY > 50);
  }
});

/* ── BUILD PRODUCT CARD HTML ── */
function buildProductCard(p) {
  const discount = p.old_price && p.old_price > p.price
    ? Math.round((1 - p.price / p.old_price) * 100)
    : 0;
  const rating = p.rating || 4.5;
  const stars = buildStars(rating);
  const isWishlisted = isInWishlist(p.id);

  const badges = [];
  if (discount > 0) badges.push(`<span class="badge-discount">-${discount}%</span>`);
  if (p.is_new == 1) badges.push(`<span class="badge-new">NEW</span>`);
  if (p.is_hot == 1) badges.push(`<span class="badge-hot">HOT</span>`);

  return `
    <div class="col-6 col-md-4 col-lg-3">
      <div class="product-card h-100">
        <div class="product-img-wrap">
          <img src="${p.image_url || 'images/placeholder.jpg'}"
               alt="${escHtml(p.name)}"
               loading="lazy"
               onerror="this.src='images/placeholder.jpg'"/>
          <div class="product-badges">${badges.join('')}</div>
          <div class="product-actions">
            <button class="action-btn ${isWishlisted ? 'wishlisted' : ''}"
                    onclick="toggleWishlist(event, ${p.id})"
                    title="Wishlist">
              <i class="fa${isWishlisted ? 's' : 'r'} fa-heart"></i>
            </button>
            <a class="action-btn" href="product.html?id=${p.id}" title="View Details">
              <i class="fas fa-eye"></i>
            </a>
          </div>
          <button class="quick-view-btn" onclick="quickView(${p.id})">
            <i class="fas fa-expand-alt me-1"></i> Quick View
          </button>
        </div>
        <div class="product-body">
          <div class="product-category">${escHtml(p.category || '')}</div>
          <div class="product-name">${escHtml(p.name)}</div>
          <div class="product-team"><i class="fas fa-shield-alt me-1"></i>${escHtml(p.team_name || 'Sports Collection')}</div>
          <div class="product-rating">
            <span class="stars">${stars}</span>
            <span class="rating-count">(${p.review_count || Math.floor(Math.random()*200)+10})</span>
          </div>
          <div class="product-price">
            <span class="price-current">৳${Number(p.price).toLocaleString()}</span>
            ${p.old_price > p.price ? `<span class="price-old">৳${Number(p.old_price).toLocaleString()}</span>` : ''}
          </div>
          <div class="product-footer">
            <button class="btn-add-cart" onclick="addToCart(${p.id}, '${escHtml(p.name)}', ${p.price}, '${p.image_url || ''}')">
              <i class="fas fa-cart-plus me-1"></i> Add to Cart
            </button>
          </div>
        </div>
      </div>
    </div>`;
}

/* ── STARS ── */
function buildStars(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  const empty = 5 - full - (half ? 1 : 0);
  return '★'.repeat(full) + (half ? '½' : '') + '☆'.repeat(empty);
}

/* ── QUICK VIEW ── */
function quickView(id) {
  fetch(`php/get_products.php?id=${id}`)
    .then(r => r.json())
    .then(data => {
      if (!data.success || !data.product) return;
      const p = data.product;
      const discount = p.old_price > p.price ? Math.round((1 - p.price / p.old_price) * 100) : 0;
      const sizes = p.sizes ? p.sizes.split(',') : ['S', 'M', 'L', 'XL', 'XXL'];

      document.getElementById('quickViewBody').innerHTML = `
        <div class="row g-0">
          <div class="col-md-6">
            <img src="${p.image_url || 'images/placeholder.jpg'}"
                 class="quick-detail-img"
                 onerror="this.src='images/placeholder.jpg'"
                 alt="${escHtml(p.name)}"/>
          </div>
          <div class="col-md-6 p-4">
            <span class="product-category">${escHtml(p.category)}</span>
            <h4 class="fw-bold mt-1 mb-1" style="color:var(--text-primary)">${escHtml(p.name)}</h4>
            <div class="product-team mb-2"><i class="fas fa-shield-alt me-1"></i>${escHtml(p.team_name || '')}</div>
            <div class="product-rating mb-3">
              <span class="stars">${buildStars(p.rating || 4.5)}</span>
              <span class="rating-count ms-2">(${p.review_count || 42} reviews)</span>
            </div>
            <div class="product-price mb-3">
              <span class="price-current" style="font-size:1.4rem">৳${Number(p.price).toLocaleString()}</span>
              ${p.old_price > p.price ? `<span class="price-old ms-2">৳${Number(p.old_price).toLocaleString()}</span>
              <span class="badge-discount ms-2">${discount}% OFF</span>` : ''}
            </div>
            <p style="color:var(--text-secondary);font-size:0.9rem;margin-bottom:16px">${escHtml(p.description || 'Premium quality sports jersey.')}</p>
            <div class="mb-3">
              <label class="form-label-dark mb-2">Size:</label>
              <div class="d-flex gap-2 flex-wrap">
                ${sizes.map((s, i) => `<button class="size-btn ${i===0?'active':''}" onclick="selectSize(this,'${s.trim()}')">${s.trim()}</button>`).join('')}
              </div>
            </div>
            <div class="d-flex align-items-center gap-2 mb-4">
              <label class="form-label-dark mb-0">Qty:</label>
              <button class="qty-btn" onclick="changeQty(-1,'qv-qty')">−</button>
              <input type="number" id="qv-qty" value="1" min="1" class="qty-input"/>
              <button class="qty-btn" onclick="changeQty(1,'qv-qty')">+</button>
            </div>
            <div class="d-flex gap-2 flex-wrap">
              <button class="btn btn-gradient flex-fill"
                onclick="addToCartQty(${p.id},'${escHtml(p.name)}',${p.price},'${p.image_url||''}','qv-qty')">
                <i class="fas fa-cart-plus me-1"></i> Add to Cart
              </button>
              <a href="product.html?id=${p.id}" class="btn btn-glass flex-fill">
                <i class="fas fa-external-link-alt me-1"></i> Full Details
              </a>
            </div>
            <a href="https://wa.me/8801XXXXXXXXX?text=I want to order: ${encodeURIComponent(p.name)} - ৳${p.price}"
               class="btn btn-whatsapp w-100 mt-2" target="_blank">
              <i class="fab fa-whatsapp me-2"></i> Order via WhatsApp
            </a>
          </div>
        </div>`;
      new bootstrap.Modal(document.getElementById('quickViewModal')).show();
    })
    .catch(() => showToast('Could not load product details.', 'error'));
}

function selectSize(btn, size) {
  document.querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  window._selectedSize = size;
}

function changeQty(delta, inputId) {
  const inp = document.getElementById(inputId);
  if (inp) {
    const val = Math.max(1, parseInt(inp.value || 1) + delta);
    inp.value = val;
  }
}

function addToCartQty(id, name, price, image, qtyInputId) {
  const qty = parseInt(document.getElementById(qtyInputId)?.value || 1);
  for (let i = 0; i < qty; i++) addToCart(id, name, price, image);
  bootstrap.Modal.getInstance(document.getElementById('quickViewModal'))?.hide();
}

/* ── WISHLIST ── */
function getWishlist() {
  return JSON.parse(localStorage.getItem('jz_wishlist') || '[]');
}

function saveWishlist(list) {
  localStorage.setItem('jz_wishlist', JSON.stringify(list));
  updateWishlistBadge();
}

function isInWishlist(id) {
  return getWishlist().some(p => p.id == id);
}

function toggleWishlist(event, id) {
  event.stopPropagation();
  const btn = event.currentTarget;
  const list = getWishlist();
  const idx = list.findIndex(p => p.id == id);

  if (idx > -1) {
    list.splice(idx, 1);
    btn.classList.remove('wishlisted');
    btn.innerHTML = '<i class="far fa-heart"></i>';
    showToast('Removed from wishlist.', 'warning');
  } else {
    // Fetch product and add
    fetch(`php/get_products.php?id=${id}`)
      .then(r => r.json())
      .then(data => {
        if (data.success && data.product) {
          list.push(data.product);
          saveWishlist(list);
          btn.classList.add('wishlisted');
          btn.innerHTML = '<i class="fas fa-heart"></i>';
          showToast('❤️ Added to wishlist!', 'success');
        }
      }).catch(() => {});
    return;
  }
  saveWishlist(list);
}

function updateWishlistBadge() {
  const count = getWishlist().length;
  const el = document.getElementById('wishlistCount');
  if (el) el.textContent = count;
}

function removeFromWishlist(id) {
  const list = getWishlist().filter(p => p.id != id);
  saveWishlist(list);
  if (typeof openWishlist === 'function') openWishlist();
}

function addToCartFromWishlist(id) {
  const list = getWishlist();
  const p = list.find(item => item.id == id);
  if (p) {
    addToCart(p.id, p.name, p.price, p.image_url || '');
  }
}

/* ── TOAST ── */
function showToast(message, type = 'success') {
  const toast = document.getElementById('mainToast');
  const msg = document.getElementById('toastMsg');
  if (!toast || !msg) return;
  msg.textContent = message;
  toast.className = 'toast align-items-center border-0 toast-' + type;
  const t = new bootstrap.Toast(toast, { delay: 3000 });
  t.show();
}

/* ── UTILS ── */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/* ── INTERSECTION OBSERVER – FADE IN ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('fade-in-up');
      observer.unobserve(e.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.product-card, .cat-card, .review-card').forEach(el => observer.observe(el));
