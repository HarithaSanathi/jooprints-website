/* ═══════════════════════════════════════
   JOOPRINTS — app.js
   Interactive logic for the website
═══════════════════════════════════════ */

// ─── SUPABASE CONFIG ─────────────────
const SUPABASE_URL = 'https://weiupifdkgwumiiizazr.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6IndlaXVwaWZka2d3dW1paWl6YXpyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwMjQ1MjgsImV4cCI6MjA4OTYwMDUyOH0.DAhE8XFrY-mr8BI_olsjTTFWveNJNBfHZQSBgvK_IlM';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

// ─── PRODUCTS STATE ──────────────────
let products = []; // Initialized as empty, fetched from DB later

async function fetchLiveProducts() {
  try {
    const { data, error } = await supabaseClient
      .from('products')
      .select('*');

    if (error) throw error;
    
    // Fallback images for any missing links in the database
    products = data.map(p => ({
      ...p,
      emoji: p.emoji || '🖼️',
      bgClass: p.bgClass || 'bg-orange',
      price: p.price || 999,
      oldPrice: p.oldPrice || 1299,
      discount: p.discount || '23% off',
      rating: p.rating || 5.0,
      reviews: p.reviews || 0
    }));
    
    renderProducts();
  } catch (err) {
    console.error("Supabase Fetch Error:", err);
    showToast("⚠️ Database sync failed. Using local demo.");
    // Fallback products for demo
    products = [
      { id: 1, name: "Sample Acrylic Frame", category: "Photo Frames", emoji: "🖼", price: 399, oldPrice: 599, discount: "33% off", rating: 4.8, reviews: 124, badge: "hot", bgClass: "bg-orange" }
    ];
    renderProducts();
  }
}

const bgGradients = {
  "bg-orange": "linear-gradient(135deg, #ff6b35, #f7c59f)",
  "bg-blue":   "linear-gradient(135deg, #228be6, #15aabf)",
  "bg-green":  "linear-gradient(135deg, #40c057, #94d82d)",
  "bg-pink":   "linear-gradient(135deg, #e64980, #cc5de8)",
  "bg-purple": "linear-gradient(135deg, #845ef7, #5c7cfa)",
  "bg-teal":   "linear-gradient(135deg, #20c997, #12b886)",
  "bg-amber":  "linear-gradient(135deg, #fab005, #fd7e14)",
  "bg-red":    "linear-gradient(135deg, #f03e3e, #e64980)",
};

// ─── CART STATE ──────────────────────
let cart = JSON.parse(localStorage.getItem('jooprints_cart') || '[]');

function saveCart() {
  localStorage.setItem('jooprints_cart', JSON.stringify(cart));
}

// ─── RENDER PRODUCTS ─────────────────
function renderProducts() {
  const grid = document.getElementById('productsGrid');
  if (!grid) return;
  grid.innerHTML = products.map(p => `
    <div class="product-card" id="product-${p.id}" onclick="addToCart(${p.id})">
      ${p.badge ? `<div class="product-badge badge-${p.badge}">${p.badge.toUpperCase()}</div>` : ''}
      <div class="product-img">
        <div class="product-img-bg" style="background:${p.img ? `url('${p.img}') center/cover` : bgGradients[p.bgClass]}"></div>
        ${p.img ? '' : `<div class="product-emoji">${p.emoji}</div>`}
        <div class="product-actions">
          <button class="product-action-btn" title="Wishlist" onclick="event.stopPropagation();showToast('Added to wishlist ❤️')">♡</button>
          <button class="product-action-btn" title="Quick View" onclick="event.stopPropagation();showToast('Quick view coming soon!')">👁</button>
        </div>
      </div>
      <div class="product-body">
        <div class="product-category">${p.category}</div>
        <div class="product-name">${p.name}</div>
        <div class="product-rating">
          <span class="stars-sm">${'★'.repeat(Math.floor(p.rating))}${p.rating % 1 ? '½' : ''}</span>
          <span class="rating-count">(${p.reviews})</span>
        </div>
        <div class="product-price-row">
          <div class="product-price">
            <span class="price-current">₹${p.price}</span>
            <span class="price-old">₹${p.oldPrice}</span>
            <span class="price-discount">${p.discount}</span>
          </div>
          <button class="add-to-cart-btn" onclick="event.stopPropagation();addToCart(${p.id})" title="Add to cart">+</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ─── CART FUNCTIONS ──────────────────
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(item => item.id === productId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`✅ "${product.name}" added to cart!`);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  renderCartItems();
}

function updateCartUI() {
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.getElementById('cartCount').textContent = total;
  document.getElementById('cartItemCount').textContent = `(${total} item${total !== 1 ? 's' : ''})`;
}

function renderCartItems() {
  const container = document.getElementById('cartItems');
  const footer = document.getElementById('cartFooter');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <div style="font-size:3rem;margin-bottom:16px">🛒</div>
        <p>Your cart is empty</p>
        <a href="#products" class="btn btn-primary" onclick="closeCart()">Start Shopping</a>
      </div>`;
    footer.style.display = 'none';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div class="cart-item-img">${item.emoji}</div>
      <div class="cart-item-details">
        <div class="cart-item-name">${item.name}</div>
        <div class="cart-item-price">₹${item.price} × ${item.qty}</div>
        <div class="cart-item-remove" onclick="removeFromCart(${item.id})">Remove</div>
      </div>
    </div>
  `).join('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  document.getElementById('cartSubtotal').textContent = `₹${subtotal}`;

  const note = document.querySelector('.cart-shipping-note');
  if (note) {
    note.textContent = subtotal >= 999
      ? '🎉 You qualify for FREE shipping!'
      : `Add ₹${999 - subtotal} more for free shipping`;
    note.style.color = subtotal >= 999 ? '#37b24d' : '#fab005';
  }

  footer.style.display = 'block';
}

function openCart(categoryName) {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
  renderCartItems();
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

async function checkout() {
  if (cart.length === 0) return showToast("🛒 Your cart is empty!");

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  
  // ─── RAZORPAY SETTINGS ────────────────
  const options = {
    "key": "rzp_test_YOUR_KEY_HERE", // ⚠️ Replace with your real Razorpay Key ID
    "amount": subtotal * 100, // Razorpay works in paise (₹1 = 100 paise)
    "currency": "INR",
    "name": "JOOPRINTS",
    "description": "Order for Customized Gifts",
    "image": "LOGO.jpeg",
    "handler": async function (response) {
      showToast("✅ Payment Successful! Creating your order...");
      
      const orderData = {
        customer_name: "Customer (Live Order)", // In a real app, collect this via a form
        items_summary: cart.map(i => `${i.name} (${i.qty})`).join(', '),
        total_qty: cart.reduce((sum, i) => sum + i.qty, 0),
        total_amount: subtotal,
        status: 'Paid',
        payment_id: response.razorpay_payment_id
      };

      try {
        const { error } = await supabaseClient.from('orders').insert([orderData]);
        if (error) throw error;

        // Clear Cart
        cart = [];
        saveCart();
        updateCartUI();
        closeCart();
        
        showToast("🚀 Order placed successfully! Check Admin panel.");
      } catch (err) {
        console.error("Order Creation Error:", err);
        showToast("⚠️ Payment successful but order failed to save. Contact support!");
      }
    },
    "prefill": {
      "name": "Jane Doe",
      "email": "jane.doe@example.com",
      "contact": "9999999999"
    },
    "theme": { "color": "#2fb7c8" }
  };

  const rzp = new Razorpay(options);
  rzp.on('payment.failed', function (response){
      showToast("❌ Payment Failed: " + response.error.description);
  });
  rzp.open();
}

// ─── CART BUTTON ─────────────────────
document.getElementById('cartBtn')?.addEventListener('click', (e) => {
  e.preventDefault();
  openCart();
});

// ─── TOAST ───────────────────────────
let toastTimer = null;
function showToast(message) {
  const toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

// ─── EMAIL SUBSCRIBE ─────────────────
function subscribeEmail() {
  const input = document.getElementById('emailInput');
  if (!input.value || !input.value.includes('@')) {
    showToast('⚠️ Please enter a valid email!');
    return;
  }
  showToast(`✅ Subscribed! Welcome to JOOPRINTS family, ${input.value.split('@')[0]}!`);
  input.value = '';
}

// ─── MOBILE MENU ─────────────────────
document.getElementById('mobileMenuBtn')?.addEventListener('click', () => {
  const nav = document.getElementById('navMenu');
  nav.classList.toggle('open');
  const btn = document.getElementById('mobileMenuBtn');
  btn.classList.toggle('active');
});

// ─── HEADER SCROLL EFFECT ────────────
window.addEventListener('scroll', () => {
  const header = document.getElementById('header');
  const backToTop = document.getElementById('backToTop');
  if (window.scrollY > 80) {
    header?.classList.add('scrolled');
    backToTop?.classList.add('visible');
  } else {
    header?.classList.remove('scrolled');
    backToTop?.classList.remove('visible');
  }
});

// ─── SEARCH ──────────────────────────
document.getElementById('searchBtn')?.addEventListener('click', () => {
  const query = document.getElementById('searchInput').value.trim();
  if (query) {
    showToast(`🔍 Searching for "${query}"...`);
    setTimeout(() => {
      const found = products.filter(p =>
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase())
      );
      showToast(found.length > 0
        ? `✅ Found ${found.length} result(s) for "${query}"`
        : `❌ No results for "${query}"`
      );
    }, 1200);
  }
});
document.getElementById('searchInput')?.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') document.getElementById('searchBtn').click();
});

// ─── SMOOTH SCROLL FOR NAV LINKS ─────
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ─── INTERSECTION OBSERVER ───────────
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.opacity = '1';
      entry.target.style.transform = 'translateY(0)';
    }
  });
}, { threshold: 0.1 });

// ─── INIT ────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  fetchLiveProducts(); // Fetch real products from Supabase
  updateCartUI();

  // Animate cards on scroll
  document.querySelectorAll('.cat-card, .product-card, .why-card, .testimonial-card, .step-card').forEach(el => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(20px)';
    el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(el);
  });

  // Restore cart from localStorage
  updateCartUI();
});
