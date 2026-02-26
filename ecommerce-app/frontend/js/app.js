const API = '/api';
let token = localStorage.getItem('token') || null;
let currentUser = JSON.parse(localStorage.getItem('user') || 'null');

// ---- Page Router ----
function showPage(name) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById(`page-${name}`).classList.add('active');
  if (name === 'products') loadProducts();
  if (name === 'cart') loadCart();
  if (name === 'orders') loadOrders();
}

// ---- Auth Header ----
function authHeaders() {
  return { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` };
}

// ---- Update Nav ----
function updateNav() {
  const btnLogin = document.getElementById('btn-login');
  const btnLogout = document.getElementById('btn-logout');
  const navUser = document.getElementById('nav-user');
  if (currentUser) {
    btnLogin.classList.add('hidden');
    btnLogout.classList.remove('hidden');
    navUser.textContent = `Hi, ${currentUser.name}`;
  } else {
    btnLogin.classList.remove('hidden');
    btnLogout.classList.add('hidden');
    navUser.textContent = '';
  }
}

// ---- Register ----
async function register() {
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value;
  const errEl = document.getElementById('reg-error');
  errEl.classList.add('hidden');

  const res = await fetch(`${API}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, email, password })
  });
  const data = await res.json();
  if (!res.ok) { errEl.textContent = data.detail || 'Registration failed'; errEl.classList.remove('hidden'); return; }
  alert('Account created! Please log in.');
  showPage('login');
}

// ---- Login ----
async function login() {
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  const errEl = document.getElementById('login-error');
  errEl.classList.add('hidden');

  // FastAPI OAuth2 expects form data
  const form = new URLSearchParams();
  form.append('username', email);
  form.append('password', password);

  const res = await fetch(`${API}/auth/login`, { method: 'POST', body: form });
  const data = await res.json();
  if (!res.ok) { errEl.textContent = data.detail || 'Login failed'; errEl.classList.remove('hidden'); return; }

  token = data.access_token;
  localStorage.setItem('token', token);

  // Fetch user profile
  const profileRes = await fetch(`${API}/auth/me`, { headers: authHeaders() });
  currentUser = await profileRes.json();
  localStorage.setItem('user', JSON.stringify(currentUser));

  updateNav();
  showPage('products');
}

// ---- Logout ----
function logout() {
  token = null;
  currentUser = null;
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  updateNav();
  showPage('products');
}

// ---- Load Products ----
async function loadProducts() {
  const grid = document.getElementById('product-grid');
  grid.innerHTML = '<p>Loading...</p>';
  const res = await fetch(`${API}/products`);
  const products = await res.json();
  if (!products.length) { grid.innerHTML = '<p class="empty-state">No products available.</p>'; return; }
  grid.innerHTML = products.map(p => `
    <div class="product-card">
      <img src="${p.image_url || 'https://placehold.co/300x180?text=Product'}" alt="${p.name}" />
      <h3>${p.name}</h3>
      <p>${p.description || ''}</p>
      <div class="price">$${parseFloat(p.price).toFixed(2)}</div>
      <div class="stock">${p.stock > 0 ? `${p.stock} in stock` : '<span style="color:#dc2626">Out of stock</span>'}</div>
      <button class="btn btn-primary btn-sm" onclick="addToCart(${p.id})" ${p.stock === 0 ? 'disabled' : ''}>Add to Cart</button>
    </div>
  `).join('');
}

// ---- Add to Cart ----
async function addToCart(productId) {
  if (!token) { alert('Please login first.'); showPage('login'); return; }
  const res = await fetch(`${API}/cart/add`, {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ product_id: productId, quantity: 1 })
  });
  if (res.ok) { updateCartCount(); alert('Added to cart!'); }
  else { const d = await res.json(); alert(d.detail || 'Failed to add'); }
}

// ---- Update Cart Count ----
async function updateCartCount() {
  if (!token) return;
  const res = await fetch(`${API}/cart`, { headers: authHeaders() });
  if (!res.ok) return;
  const items = await res.json();
  document.getElementById('cart-count').textContent = items.reduce((s, i) => s + i.quantity, 0);
}

// ---- Load Cart ----
async function loadCart() {
  const container = document.getElementById('cart-items');
  const footer = document.getElementById('cart-footer');
  if (!token) { container.innerHTML = '<p class="empty-state">Please login to view your cart.</p>'; return; }

  const res = await fetch(`${API}/cart`, { headers: authHeaders() });
  const items = await res.json();
  if (!items.length) { container.innerHTML = '<p class="empty-state">Your cart is empty.</p>'; footer.classList.add('hidden'); return; }

  let total = 0;
  container.innerHTML = items.map(item => {
    const subtotal = item.quantity * parseFloat(item.product.price);
    total += subtotal;
    return `
      <div class="cart-item">
        <div class="cart-item-info">
          <h4>${item.product.name}</h4>
          <span>$${parseFloat(item.product.price).toFixed(2)} × ${item.quantity} = $${subtotal.toFixed(2)}</span>
        </div>
        <button class="btn btn-danger btn-sm" onclick="removeFromCart(${item.id})">Remove</button>
      </div>`;
  }).join('');

  document.getElementById('cart-total').textContent = total.toFixed(2);
  footer.classList.remove('hidden');
}

// ---- Remove From Cart ----
async function removeFromCart(itemId) {
  await fetch(`${API}/cart/${itemId}`, { method: 'DELETE', headers: authHeaders() });
  loadCart();
  updateCartCount();
}

// ---- Place Order ----
async function placeOrder() {
  if (!token) { showPage('login'); return; }
  const res = await fetch(`${API}/orders`, { method: 'POST', headers: authHeaders() });
  if (res.ok) {
    alert('Order placed successfully!');
    updateCartCount();
    showPage('orders');
  } else {
    const d = await res.json();
    alert(d.detail || 'Failed to place order');
  }
}

// ---- Load Orders ----
async function loadOrders() {
  const container = document.getElementById('orders-list');
  if (!token) { container.innerHTML = '<p class="empty-state">Please login to view orders.</p>'; return; }
  const res = await fetch(`${API}/orders`, { headers: authHeaders() });
  const orders = await res.json();
  if (!orders.length) { container.innerHTML = '<p class="empty-state">No orders yet.</p>'; return; }
  container.innerHTML = orders.map(o => `
    <div class="order-card">
      <div class="order-header">
        <strong>Order #${o.id}</strong>
        <span class="badge badge-${o.status === 'completed' ? 'completed' : 'pending'}">${o.status}</span>
      </div>
      <div>Total: <strong>$${parseFloat(o.total).toFixed(2)}</strong></div>
      <div style="font-size:0.85rem;color:#64748b">Placed: ${new Date(o.created_at).toLocaleDateString()}</div>
    </div>
  `).join('');
}

// ---- Init ----
updateNav();
loadProducts();
if (token) updateCartCount();
