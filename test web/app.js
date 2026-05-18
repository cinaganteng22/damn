/* ================================================
   NIGHTSHOP — app.js
   Logika: Auth, Produk, Keranjang, Dashboard
   ================================================ */

// ================================================
// DATA PRODUK
// ================================================
const PRODUCTS = [
  { id: 1,  name: 'Laptop Gaming RGB',       category: 'elektronik', price: 12500000, emoji: '💻', featured: true  },
  { id: 2,  name: 'Earbuds Pro Wireless',     category: 'elektronik', price: 850000,  emoji: '🎧', featured: true  },
  { id: 3,  name: 'Smartwatch Ultra',         category: 'elektronik', price: 2750000, emoji: '⌚', featured: true  },
  { id: 4,  name: 'Jaket Hoodie Premium',     category: 'fashion',    price: 420000,  emoji: '🧥', featured: true  },
  { id: 5,  name: 'Sneakers Limited Edition', category: 'fashion',    price: 1150000, emoji: '👟', featured: false },
  { id: 6,  name: 'Topi Streetwear',          category: 'fashion',    price: 185000,  emoji: '🧢', featured: false },
  { id: 7,  name: 'Mouse Gaming 12000 DPI',   category: 'gaming',     price: 680000,  emoji: '🖱️', featured: true  },
  { id: 8,  name: 'Controller Wireless',      category: 'gaming',     price: 950000,  emoji: '🎮', featured: false },
  { id: 9,  name: 'Mechanical Keyboard',      category: 'gaming',     price: 1350000, emoji: '⌨️', featured: true  },
  { id: 10, name: 'Case HP Aesthetic',        category: 'aksesoris',  price: 95000,   emoji: '📱', featured: false },
  { id: 11, name: 'Kabel USB-C Braided',      category: 'aksesoris',  price: 75000,   emoji: '🔌', featured: false },
  { id: 12, name: 'Tas Ransel Laptop',        category: 'aksesoris',  price: 560000,  emoji: '🎒', featured: true  },
  { id: 13, name: 'Monitor 27" 144Hz',        category: 'elektronik', price: 4200000, emoji: '🖥️', featured: false },
  { id: 14, name: 'Action Camera 4K',         category: 'elektronik', price: 3100000, emoji: '📷', featured: false },
  { id: 15, name: 'Kemeja Flannel',           category: 'fashion',    price: 230000,  emoji: '👔', featured: false },
  { id: 16, name: 'Headset RGB 7.1',          category: 'gaming',     price: 780000,  emoji: '🎵', featured: false },
];

// ================================================
// STATE GLOBAL
// ================================================
let currentUser = null;
let cart = [];
let currentCategory = 'all';

// ================================================
// STORAGE HELPERS (simulasi database lokal)
// ================================================
function getUsers()  { return JSON.parse(localStorage.getItem('ns_users')  || '[]'); }
function saveUsers(u){ localStorage.setItem('ns_users', JSON.stringify(u)); }
function getSession(){ return JSON.parse(localStorage.getItem('ns_session') || 'null'); }
function saveSession(u){ localStorage.setItem('ns_session', JSON.stringify(u)); }
function clearSession(){ localStorage.removeItem('ns_session'); }

// ================================================
// AUTH — REGISTER
// ================================================
function handleRegister() {
  const name     = document.getElementById('regName').value.trim();
  const email    = document.getElementById('regEmail').value.trim().toLowerCase();
  const password = document.getElementById('regPassword').value;
  const phone    = document.getElementById('regPhone').value.trim();
  const errEl    = document.getElementById('regError');

  if (!name || !email || !password || !phone) {
    errEl.textContent = '❌ Semua kolom wajib diisi.'; return;
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errEl.textContent = '❌ Format email tidak valid.'; return;
  }
  if (password.length < 6) {
    errEl.textContent = '❌ Password minimal 6 karakter.'; return;
  }

  const users = getUsers();
  if (users.find(u => u.email === email)) {
    errEl.textContent = '❌ Email sudah terdaftar. Coba masuk.'; return;
  }

  const newUser = {
    id: Date.now(),
    name, email, password, phone,
    joinedAt: new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric' }),
    orders: [],
  };
  users.push(newUser);
  saveUsers(users);
  saveSession(newUser);
  currentUser = newUser;

  errEl.textContent = '';
  showToast('✅ Akun berhasil dibuat! Selamat datang, ' + name.split(' ')[0] + '!');
  launchApp();
}

// ================================================
// AUTH — LOGIN
// ================================================
function handleLogin() {
  const email    = document.getElementById('loginEmail').value.trim().toLowerCase();
  const password = document.getElementById('loginPassword').value;
  const errEl    = document.getElementById('loginError');

  if (!email || !password) {
    errEl.textContent = '❌ Masukkan email dan password.'; return;
  }

  const users = getUsers();
  const user  = users.find(u => u.email === email && u.password === password);
  if (!user) {
    errEl.textContent = '❌ Email atau password salah.'; return;
  }

  saveSession(user);
  currentUser = user;
  errEl.textContent = '';
  showToast('👋 Selamat datang kembali, ' + user.name.split(' ')[0] + '!');
  launchApp();
}

// ================================================
// AUTH — LOGOUT
// ================================================
function handleLogout() {
  clearSession();
  currentUser = null;
  cart = [];
  document.getElementById('app').classList.add('hidden');
  document.getElementById('authModal').classList.remove('hide');
  showLogin();
}

// ================================================
// SWITCH AUTH FORMS
// ================================================
function showRegister() {
  document.getElementById('loginBox').classList.add('hidden');
  document.getElementById('registerBox').classList.remove('hidden');
  document.getElementById('regError').textContent = '';
}
function showLogin() {
  document.getElementById('registerBox').classList.add('hidden');
  document.getElementById('loginBox').classList.remove('hidden');
  document.getElementById('loginError').textContent = '';
}

// ================================================
// LAUNCH APP
// ================================================
function launchApp() {
  document.getElementById('authModal').classList.add('hide');
  document.getElementById('app').classList.remove('hidden');

  // Isi navbar user chip
  const initials = currentUser.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  document.getElementById('userChip').textContent = '👤 ' + currentUser.name.split(' ')[0];

  renderFeaturedProducts();
  renderAllProducts();
  showPage('home');
}

// ================================================
// PAGE NAVIGATION
// ================================================
function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));

  const target = document.getElementById('page-' + pageId);
  if (target) target.classList.remove('hidden');

  const navEl = document.getElementById('nav-' + pageId);
  if (navEl) navEl.classList.add('active');

  // Refresh dashboard saat dibuka
  if (pageId === 'dashboard') renderDashboard();
  if (pageId === 'cart')      renderCart();
}

// ================================================
// PRODUCTS — RENDER
// ================================================
function renderFeaturedProducts() {
  const grid = document.getElementById('featuredGrid');
  const featured = PRODUCTS.filter(p => p.featured);
  grid.innerHTML = featured.map(productCardHTML).join('');
}

function renderAllProducts() {
  renderFilteredProducts(PRODUCTS);
}

function renderFilteredProducts(list) {
  const grid = document.getElementById('allProductsGrid');
  if (list.length === 0) {
    grid.innerHTML = '<p style="color:var(--text-muted);padding:40px 0;grid-column:1/-1">Tidak ada produk ditemukan.</p>';
    return;
  }
  grid.innerHTML = list.map(productCardHTML).join('');
}

function productCardHTML(p) {
  return `
    <div class="product-card">
      <div class="product-img">${p.emoji}</div>
      <div class="product-body">
        <div class="product-cat">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-price">${formatRp(p.price)}</div>
        <div class="product-actions">
          <button class="btn-cart" onclick="addToCart(${p.id})">+ Keranjang</button>
          <button class="btn-buy"  onclick="buyNow(${p.id})">Beli</button>
        </div>
      </div>
    </div>`;
}

// ================================================
// PRODUCTS — FILTER
// ================================================
function filterCategory(cat, btn) {
  currentCategory = cat;
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  applyFilter();
}

function filterProducts() {
  applyFilter();
}

function applyFilter() {
  const query = (document.getElementById('searchInput')?.value || '').toLowerCase();
  let list = PRODUCTS;
  if (currentCategory !== 'all') list = list.filter(p => p.category === currentCategory);
  if (query) list = list.filter(p => p.name.toLowerCase().includes(query));
  renderFilteredProducts(list);
}

// ================================================
// CART
// ================================================
function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(c => c.id === productId);
  if (existing) {
    existing.qty++;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  updateCartBadge();
  showToast('🛒 ' + product.name + ' ditambahkan ke keranjang!');
}

function buyNow(productId) {
  addToCart(productId);
  showPage('cart');
}

function updateCartBadge() {
  const total = cart.reduce((s, c) => s + c.qty, 0);
  document.getElementById('cartBadge').textContent = total;
}

function removeFromCart(productId) {
  cart = cart.filter(c => c.id !== productId);
  updateCartBadge();
  renderCart();
}

function changeQty(productId, delta) {
  const item = cart.find(c => c.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(productId);
  else renderCart();
}

function renderCart() {
  const container = document.getElementById('cartItems');
  const subtotalEl = document.getElementById('subtotal');
  const grandTotalEl = document.getElementById('grandTotal');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div class="icon">🛒</div>
        <p>Keranjang kamu kosong</p>
        <button class="btn-primary" onclick="showPage('products')">Mulai Belanja</button>
      </div>`;
    subtotalEl.textContent = 'Rp 0';
    grandTotalEl.textContent = 'Rp 15.000';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-emoji">${item.emoji}</div>
      <div class="cart-item-info">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">${formatRp(item.price)}</div>
      </div>
      <div class="cart-item-qty">
        <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
        <span class="qty-num">${item.qty}</span>
        <button class="qty-btn" onclick="changeQty(${item.id}, +1)">+</button>
      </div>
      <button class="btn-remove" onclick="removeFromCart(${item.id})" title="Hapus">🗑️</button>
    </div>`).join('');

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  subtotalEl.textContent  = formatRp(subtotal);
  grandTotalEl.textContent = formatRp(subtotal + 15000);
}

// ================================================
// CHECKOUT
// ================================================
function checkout() {
  if (cart.length === 0) { showToast('❌ Keranjang masih kosong!'); return; }

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const orderId  = 'NS-' + Date.now().toString().slice(-8);
  const orderDate = new Date().toLocaleDateString('id-ID', { day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit' });

  const newOrder = {
    id: orderId,
    date: orderDate,
    items: cart.map(c => `${c.name} (x${c.qty})`),
    total: subtotal + 15000,
    status: 'proses',
  };

  // Simpan ke data user
  const users = getUsers();
  const idx   = users.findIndex(u => u.id === currentUser.id);
  if (idx !== -1) {
    if (!users[idx].orders) users[idx].orders = [];
    users[idx].orders.unshift(newOrder);
    saveUsers(users);
    saveSession(users[idx]);
    currentUser = users[idx];
  }

  cart = [];
  updateCartBadge();
  renderCart();
  showToast('✅ Pesanan #' + orderId + ' berhasil dibuat!');
  setTimeout(() => showPage('dashboard'), 1200);
  setTimeout(() => showDashTab('orders', document.querySelector('.sidebar-link:nth-child(2)')), 1400);
}

// ================================================
// DASHBOARD
// ================================================
function renderDashboard() {
  if (!currentUser) return;

  // Refresh dari storage
  const users = getUsers();
  const fresh = users.find(u => u.id === currentUser.id);
  if (fresh) currentUser = fresh;

  const initials = currentUser.name.split(' ').map(w => w[0]).join('').slice(0,2).toUpperCase();
  document.getElementById('avatarCircle').textContent = initials;
  document.getElementById('sidebarName').textContent  = currentUser.name;
  document.getElementById('sidebarEmail').textContent = currentUser.email;

  // Profile tab
  document.getElementById('profName').textContent   = currentUser.name;
  document.getElementById('profEmail').textContent  = currentUser.email;
  document.getElementById('profPhone').textContent  = currentUser.phone   || '-';
  document.getElementById('profJoined').textContent = currentUser.joinedAt || '-';

  const orders = currentUser.orders || [];
  document.getElementById('profOrders').textContent = orders.length + ' pesanan';
  const totalSpend = orders.reduce((s, o) => s + (o.total || 0), 0);
  document.getElementById('profSpend').textContent  = formatRp(totalSpend);

  // Orders tab
  renderOrders(orders);
}

function renderOrders(orders) {
  const container = document.getElementById('ordersList');
  if (!orders || orders.length === 0) {
    container.innerHTML = `
      <div class="empty-orders">
        <div class="icon">📦</div>
        <p>Belum ada pesanan. Yuk mulai belanja!</p>
        <button class="btn-primary" style="margin-top:16px" onclick="showPage('products')">Belanja Sekarang</button>
      </div>`;
    return;
  }

  const statusLabel = { proses: 'Diproses', kirim: 'Dikirim', selesai: 'Selesai' };
  container.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-header">
        <span class="order-id">#${o.id}</span>
        <span class="order-date">${o.date}</span>
      </div>
      <div class="order-items">${o.items.join(' • ')}</div>
      <div class="order-footer">
        <span class="order-total">${formatRp(o.total)}</span>
        <span class="order-status status-${o.status}">${statusLabel[o.status] || o.status}</span>
      </div>
    </div>`).join('');
}

function showDashTab(tabId, clickedEl) {
  document.querySelectorAll('.dash-tab').forEach(t => t.classList.add('hidden'));
  document.querySelectorAll('.sidebar-link').forEach(l => l.classList.remove('active'));

  const tab = document.getElementById('dash-' + tabId);
  if (tab) tab.classList.remove('hidden');
  if (clickedEl) clickedEl.classList.add('active');

  if (tabId === 'orders') renderOrders(currentUser?.orders || []);
}

// ================================================
// UTILS
// ================================================
function formatRp(num) {
  return 'Rp ' + num.toLocaleString('id-ID');
}

let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3000);
}

// ================================================
// INIT — Cek sesi tersimpan
// ================================================
(function init() {
  const session = getSession();
  if (session) {
    // Refresh dari storage supaya data terbaru
    const users = getUsers();
    const fresh = users.find(u => u.id === session.id);
    currentUser = fresh || session;
    launchApp();
  }
  // Kalau tidak ada sesi, modal auth tampil otomatis (sudah di HTML)
})();