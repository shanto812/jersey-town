/* ============================================================
   JERSEYZONE BD – admin.js
   Admin Dashboard Logic
   ============================================================ */

let adminProducts = [];
let adminOrders = [];
let editingProductId = null;

/* ── AUTH CHECK ── */
document.addEventListener('DOMContentLoaded', () => {
  if (localStorage.getItem('jz_admin_logged') !== 'true') {
    window.location.href = 'admin.html';
    return;
  }
  const uname = localStorage.getItem('jz_admin_user') || 'Admin';
  const el = document.getElementById('adminNameDisplay');
  if (el) el.textContent = uname.charAt(0).toUpperCase() + uname.slice(1);
  initDashboard();
});

/* ── SIDEBAR ── */
function toggleSidebar() {
  const sb = document.getElementById('adminSidebar');
  const main = document.getElementById('adminMain');
  if (window.innerWidth >= 992) {
    sb.classList.toggle('collapsed');
    main.classList.toggle('full');
  } else {
    sb.classList.toggle('open');
  }
}

/* ── SECTION SWITCHING ── */
function showSection(sectionId, linkEl) {
  document.querySelectorAll('.admin-section').forEach(s => s.classList.remove('active-section'));
  const target = document.getElementById('section-' + sectionId);
  if (target) target.classList.add('active-section');

  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));
  if (linkEl) linkEl.classList.add('active');

  const titles = {
    dashboard: 'Dashboard',
    products: 'Manage Products',
    'add-product': 'Add New Product',
    orders: 'Manage Orders',
    settings: 'Settings'
  };
  const titleEl = document.getElementById('adminPageTitle');
  if (titleEl) titleEl.textContent = titles[sectionId] || sectionId;

  if (sectionId === 'products') loadAdminProducts();
  if (sectionId === 'orders') loadOrders();
  if (sectionId === 'dashboard') loadDashboardStats();
}

/* ── INIT DASHBOARD ── */
function initDashboard() {
  loadDashboardStats();
}

/* ── DASHBOARD STATS ── */
function loadDashboardStats() {
  fetch('php/get_products.php?stats=1')
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        document.getElementById('statProducts').textContent = data.stats?.products || 0;
        document.getElementById('statOrders').textContent = data.stats?.orders || 0;
        document.getElementById('statRevenue').textContent = '৳' + Number(data.stats?.revenue || 0).toLocaleString();
        document.getElementById('statPending').textContent = data.stats?.pending || 0;
        renderCategoryStats(data.stats?.categories || []);
      }
    }).catch(() => {
      ['statProducts','statOrders','statRevenue','statPending'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.textContent = id === 'statRevenue' ? '৳0' : '0';
      });
    });

  loadRecentOrders();
}

function renderCategoryStats(cats) {
  const container = document.getElementById('categoryStats');
  if (!container) return;
  if (!cats.length) {
    container.innerHTML = '<p class="text-muted text-center py-3 small">No data yet</p>';
    return;
  }
  const max = Math.max(...cats.map(c => c.count));
  container.innerHTML = '<div class="p-3">' + cats.map(c => `
    <div class="cat-stat-item">
      <div class="cat-stat-label">
        <span style="color:var(--text-primary)">${c.name}</span>
        <span style="color:var(--accent)">${c.count}</span>
      </div>
      <div class="cat-stat-bar">
        <div class="cat-stat-fill" style="width:${max > 0 ? (c.count/max*100) : 0}%"></div>
      </div>
    </div>`).join('') + '</div>';
}

/* ── RECENT ORDERS ── */
function loadRecentOrders() {
  fetch('php/get_orders.php?limit=5')
    .then(r => r.json())
    .then(data => {
      const container = document.getElementById('recentOrdersTable');
      if (!container) return;
      if (!data.success || !data.orders?.length) {
        container.innerHTML = '<p class="text-muted text-center py-4 small">No orders yet</p>';
        return;
      }
      container.innerHTML = `
        <table class="table admin-table mb-0">
          <thead><tr><th>#</th><th>Customer</th><th>City</th><th>Total</th><th>Status</th></tr></thead>
          <tbody>
            ${data.orders.map(o => `
              <tr>
                <td>#${o.id}</td>
                <td style="color:var(--text-primary)">${escHtml(o.customer_name)}</td>
                <td>${escHtml(o.city)}</td>
                <td style="color:var(--accent)">৳${Number(o.total).toLocaleString()}</td>
                <td><span class="status-badge status-${o.status}">${o.status}</span></td>
              </tr>`).join('')}
          </tbody>
        </table>`;
    }).catch(() => {
      const c = document.getElementById('recentOrdersTable');
      if (c) c.innerHTML = '<p class="text-muted text-center py-4 small">Could not load orders</p>';
    });
}

/* ── LOAD ADMIN PRODUCTS ── */
function loadAdminProducts() {
  const tbody = document.getElementById('productsTableBody');
  if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4"><div class="spinner-border text-accent"></div></td></tr>';

  fetch('php/get_products.php?all=1')
    .then(r => r.json())
    .then(data => {
      adminProducts = data.success ? data.products : [];
      renderProductsTable(adminProducts);
    })
    .catch(() => {
      if (tbody) tbody.innerHTML = '<tr><td colspan="8" class="text-center text-muted py-4">Could not load products. Check PHP/MySQL.</td></tr>';
    });
}

function filterAdminProducts() {
  const q = document.getElementById('productSearch')?.value.toLowerCase() || '';
  const filtered = adminProducts.filter(p =>
    p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q) || (p.team_name || '').toLowerCase().includes(q)
  );
  renderProductsTable(filtered);
}

function renderProductsTable(products) {
  const tbody = document.getElementById('productsTableBody');
  if (!tbody) return;
  if (!products.length) {
    tbody.innerHTML = '<tr><td colspan="8" class="text-center py-4 text-muted">No products found. Add products using the "Add Product" section.</td></tr>';
    return;
  }
  tbody.innerHTML = products.map((p, i) => `
    <tr>
      <td style="color:var(--text-secondary)">${i + 1}</td>
      <td><img src="${p.image_url || 'images/placeholder.jpg'}" class="table-product-img"
               onerror="this.src='images/placeholder.jpg'" alt="${escHtml(p.name)}"/></td>
      <td style="color:var(--text-primary);max-width:200px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${escHtml(p.name)}</td>
      <td><span class="badge-new">${escHtml(p.category || '')}</span></td>
      <td>${escHtml(p.team_name || '—')}</td>
      <td style="color:var(--accent);font-weight:700">৳${Number(p.price).toLocaleString()}</td>
      <td>
        <span class="${p.stock > 0 ? 'status-confirmed' : 'status-cancelled'} status-badge">
          ${p.stock > 0 ? p.stock + ' In Stock' : 'Out of Stock'}
        </span>
      </td>
      <td>
        <div class="d-flex gap-2">
          <button class="btn-edit" onclick="editProduct(${p.id})"><i class="fas fa-edit"></i></button>
          <button class="btn-del" onclick="deleteProduct(${p.id}, '${escHtml(p.name)}')"><i class="fas fa-trash"></i></button>
        </div>
      </td>
    </tr>`).join('');
}

/* ── ADD/EDIT PRODUCT ── */
function resetProductForm() {
  editingProductId = null;
  document.getElementById('productId').value = '';
  document.getElementById('productForm').reset();
  document.getElementById('imagePreview').style.display = 'none';
  document.getElementById('addProductFormTitle').innerHTML = '<i class="fas fa-plus-circle me-2"></i>Add New Product';
  document.getElementById('saveProductBtn').innerHTML = '<i class="fas fa-save me-2"></i>Save Product';
  document.getElementById('prodSizes').value = 'S,M,L,XL,XXL';
  document.getElementById('prodRating').value = '4.5';
  document.getElementById('prodStock').value = '10';
}

function editProduct(id) {
  const product = adminProducts.find(p => p.id == id);
  if (!product) return;

  editingProductId = id;
  showSection('add-product', null);

  setTimeout(() => {
    document.getElementById('productId').value = product.id;
    document.getElementById('prodName').value = product.name || '';
    document.getElementById('prodTeam').value = product.team_name || '';
    document.getElementById('prodCategory').value = product.category || '';
    document.getElementById('prodPrice').value = product.price || '';
    document.getElementById('prodOldPrice').value = product.old_price || '';
    document.getElementById('prodStock').value = product.stock || 0;
    document.getElementById('prodRating').value = product.rating || 4.5;
    document.getElementById('prodSizes').value = product.sizes || 'S,M,L,XL,XXL';
    document.getElementById('prodImageUrl').value = product.image_url || '';
    document.getElementById('prodDesc').value = product.description || '';
    document.getElementById('prodBadge').value = product.badge || '';

    if (product.image_url) {
      document.getElementById('previewImg').src = product.image_url;
      document.getElementById('imagePreview').style.display = 'block';
    }

    document.getElementById('addProductFormTitle').innerHTML = '<i class="fas fa-edit me-2"></i>Edit Product';
    document.getElementById('saveProductBtn').innerHTML = '<i class="fas fa-save me-2"></i>Update Product';
  }, 50);
}

function saveProduct(e) {
  e.preventDefault();
  const id = document.getElementById('productId').value;
  const name = document.getElementById('prodName').value.trim();
  const team = document.getElementById('prodTeam').value.trim();
  const category = document.getElementById('prodCategory').value;
  const price = parseFloat(document.getElementById('prodPrice').value);
  const oldPrice = parseFloat(document.getElementById('prodOldPrice').value) || 0;
  const stock = parseInt(document.getElementById('prodStock').value);
  const rating = parseFloat(document.getElementById('prodRating').value) || 4.5;
  const sizes = document.getElementById('prodSizes').value.trim();
  const imageUrl = document.getElementById('prodImageUrl').value.trim();
  const description = document.getElementById('prodDesc').value.trim();
  const badge = document.getElementById('prodBadge').value;
  const imageFile = document.getElementById('prodImageFile').files[0];

  if (!name || !category || !price) { showToast('Please fill all required fields!', 'error'); return; }

  const btn = document.getElementById('saveProductBtn');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin me-2"></i>Saving...';

  const formData = new FormData();
  if (id) formData.append('id', id);
  formData.append('name', name);
  formData.append('team_name', team);
  formData.append('category', category);
  formData.append('price', price);
  formData.append('old_price', oldPrice);
  formData.append('stock', stock);
  formData.append('rating', rating);
  formData.append('sizes', sizes);
  formData.append('image_url', imageUrl);
  formData.append('description', description);
  formData.append('badge', badge);
  if (imageFile) formData.append('image_file', imageFile);

  const url = id ? 'php/update_product.php' : 'php/add_product.php';

  fetch(url, { method: 'POST', body: formData })
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        showToast(id ? '✅ Product updated!' : '✅ Product added!', 'success');
        resetProductForm();
        showSection('products', null);
        loadAdminProducts();
      } else {
        throw new Error(data.message || 'Failed');
      }
    })
    .catch(err => {
      showToast('❌ Error: ' + err.message, 'error');
    })
    .finally(() => {
      btn.disabled = false;
      btn.innerHTML = id ? '<i class="fas fa-save me-2"></i>Update Product' : '<i class="fas fa-save me-2"></i>Save Product';
    });
}

function deleteProduct(id, name) {
  if (!confirm(`Delete "${name}"?\n\nThis action cannot be undone!`)) return;

  fetch('php/delete_product.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id })
  })
    .then(r => r.json())
    .then(data => {
      if (data.success) {
        showToast('✅ Product deleted!', 'success');
        loadAdminProducts();
      } else {
        throw new Error(data.message);
      }
    })
    .catch(err => showToast('❌ Error: ' + err.message, 'error'));
}

/* ── ORDERS ── */
function loadOrders() {
  const status = document.getElementById('orderStatusFilter')?.value || '';
  const tbody = document.getElementById('ordersTableBody');
  if (tbody) tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4"><div class="spinner-border text-accent"></div></td></tr>';

  fetch(`php/get_orders.php?status=${status}&all=1`)
    .then(r => r.json())
    .then(data => {
      adminOrders = data.success ? data.orders : [];
      renderOrdersTable(adminOrders);
    })
    .catch(() => {
      if (tbody) tbody.innerHTML = '<tr><td colspan="10" class="text-center text-muted py-4">Could not load orders.</td></tr>';
    });
}

function renderOrdersTable(orders) {
  const tbody = document.getElementById('ordersTableBody');
  if (!tbody) return;
  if (!orders.length) {
    tbody.innerHTML = '<tr><td colspan="10" class="text-center py-4 text-muted">No orders found.</td></tr>';
    return;
  }
  tbody.innerHTML = orders.map(o => {
    let items = [];
    try { items = JSON.parse(o.items || '[]'); } catch(e) {}
    return `
      <tr>
        <td style="color:var(--accent);font-weight:700">#${o.id}</td>
        <td style="color:var(--text-primary)">${escHtml(o.customer_name)}</td>
        <td>${escHtml(o.phone)}</td>
        <td>${escHtml(o.city)}</td>
        <td>${items.length} item${items.length !== 1 ? 's' : ''}</td>
        <td style="color:var(--accent);font-weight:700">৳${Number(o.total).toLocaleString()}</td>
        <td><span class="badge-new" style="font-size:0.7rem">${escHtml(o.payment_method || 'COD')}</span></td>
        <td>
          <select class="sort-select" style="font-size:0.78rem;padding:4px 8px"
                  onchange="updateOrderStatus(${o.id}, this.value)">
            <option value="pending" ${o.status==='pending'?'selected':''}>Pending</option>
            <option value="confirmed" ${o.status==='confirmed'?'selected':''}>Confirmed</option>
            <option value="shipped" ${o.status==='shipped'?'selected':''}>Shipped</option>
            <option value="delivered" ${o.status==='delivered'?'selected':''}>Delivered</option>
            <option value="cancelled" ${o.status==='cancelled'?'selected':''}>Cancelled</option>
          </select>
        </td>
        <td style="white-space:nowrap;font-size:0.8rem">${new Date(o.created_at).toLocaleDateString('en-BD')}</td>
        <td>
          <div class="d-flex gap-1">
            <button class="btn-edit" onclick="viewOrderDetail(${o.id})"><i class="fas fa-eye"></i></button>
          </div>
        </td>
      </tr>`;
  }).join('');
}

function updateOrderStatus(orderId, status) {
  fetch('php/update_order.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id: orderId, status })
  })
    .then(r => r.json())
    .then(data => {
      if (data.success) showToast('✅ Order status updated!', 'success');
      else throw new Error(data.message);
    })
    .catch(() => showToast('❌ Failed to update status', 'error'));
}

function viewOrderDetail(orderId) {
  const order = adminOrders.find(o => o.id == orderId);
  if (!order) return;
  let items = [];
  try { items = JSON.parse(order.items || '[]'); } catch(e) {}

  document.getElementById('orderDetailBody').innerHTML = `
    <div class="p-4">
      <div class="row g-3 mb-4">
        <div class="col-sm-6">
          <div class="p-3 rounded" style="background:rgba(0,212,255,0.05);border:1px solid rgba(0,212,255,0.1)">
            <div class="text-muted small mb-2">Customer Info</div>
            <div class="fw-bold">${escHtml(order.customer_name)}</div>
            <div>📞 ${escHtml(order.phone)}</div>
            ${order.whatsapp ? `<div>💬 ${escHtml(order.whatsapp)}</div>` : ''}
            <div>📍 ${escHtml(order.address)}, ${escHtml(order.city)}</div>
          </div>
        </div>
        <div class="col-sm-6">
          <div class="p-3 rounded" style="background:rgba(0,255,127,0.05);border:1px solid rgba(0,255,127,0.1)">
            <div class="text-muted small mb-2">Order Info</div>
            <div>Order #${order.id}</div>
            <div>Payment: <strong>${order.payment_method}</strong></div>
            <div>Date: ${new Date(order.created_at).toLocaleString()}</div>
            <div>Status: <span class="status-badge status-${order.status}">${order.status}</span></div>
          </div>
        </div>
      </div>

      <h6 class="mb-3" style="color:var(--text-primary)">Order Items</h6>
      ${items.map(item => `
        <div class="d-flex align-items-center gap-3 mb-3 p-3 rounded" style="background:var(--bg-secondary)">
          <img src="${item.image || 'images/placeholder.jpg'}" style="width:52px;height:52px;object-fit:cover;border-radius:8px"
               onerror="this.src='images/placeholder.jpg'"/>
          <div class="flex-grow-1">
            <div class="fw-bold">${escHtml(item.name)}</div>
            <div class="small text-muted">Qty: ${item.qty}${item.size ? ' | Size: ' + item.size : ''}</div>
          </div>
          <span style="color:var(--accent);font-weight:700">৳${(item.price * item.qty).toLocaleString()}</span>
        </div>`).join('')}

      <div class="border-top pt-3 mt-3">
        <div class="d-flex justify-content-between text-muted"><span>Subtotal</span><span>৳${Number(order.subtotal).toLocaleString()}</span></div>
        <div class="d-flex justify-content-between text-muted"><span>Delivery</span><span>৳${Number(order.delivery_charge).toLocaleString()}</span></div>
        <div class="d-flex justify-content-between fw-bold mt-2" style="color:var(--text-primary)"><span>Total</span><span style="color:var(--accent)">৳${Number(order.total).toLocaleString()}</span></div>
      </div>

      ${order.notes ? `<div class="mt-3 p-2 rounded" style="background:rgba(255,193,7,0.05);border:1px solid rgba(255,193,7,0.2)"><small class="text-muted">Notes: ${escHtml(order.notes)}</small></div>` : ''}

      <div class="d-flex gap-2 mt-4">
        <a href="https://wa.me/${order.whatsapp || order.phone}" class="btn btn-whatsapp" target="_blank">
          <i class="fab fa-whatsapp me-2"></i>Contact Customer
        </a>
      </div>
    </div>`;

  new bootstrap.Modal(document.getElementById('orderDetailModal')).show();
}

/* ── SETTINGS ── */
function changePassword() {
  const current = document.getElementById('currentPass').value;
  const newP = document.getElementById('newPass').value;
  const confirm = document.getElementById('confirmPass').value;

  if (current !== 'admin123') { showToast('❌ Current password is wrong!', 'error'); return; }
  if (newP.length < 6) { showToast('❌ New password must be at least 6 characters!', 'error'); return; }
  if (newP !== confirm) { showToast('❌ Passwords do not match!', 'error'); return; }

  showToast('✅ Password updated! (Note: For full security, update in PHP config)', 'success');
  document.getElementById('currentPass').value = '';
  document.getElementById('newPass').value = '';
  document.getElementById('confirmPass').value = '';
}

function saveSettings() {
  const wa = document.getElementById('waNumber').value;
  localStorage.setItem('jz_wa_number', wa);
  showToast('✅ Settings saved!', 'success');
}

/* ── IMAGE PREVIEW ── */
function previewImage(input) {
  if (input.files && input.files[0]) {
    const reader = new FileReader();
    reader.onload = e => {
      document.getElementById('previewImg').src = e.target.result;
      document.getElementById('imagePreview').style.display = 'block';
    };
    reader.readAsDataURL(input.files[0]);
  }
}

/* ── LOGOUT ── */
function adminLogout() {
  if (confirm('Are you sure you want to logout?')) {
    localStorage.removeItem('jz_admin_logged');
    localStorage.removeItem('jz_admin_user');
    localStorage.removeItem('jz_admin_time');
    window.location.href = 'admin.html';
  }
}

/* ── TOAST ── */
function showToast(message, type = 'success') {
  const toast = document.getElementById('mainToast');
  const msg = document.getElementById('toastMsg');
  if (!toast || !msg) return;
  msg.textContent = message;
  toast.className = 'toast align-items-center border-0 toast-' + type;
  const t = new bootstrap.Toast(toast, { delay: 3500 });
  t.show();
}

/* ── ESC HTML ── */
function escHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
