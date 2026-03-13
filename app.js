/* ============================================================
   INRL — APP.JS
   Cart logic, navigation, slider, filters, animations
   ============================================================ */

/* ── CART STATE ── */
const Cart = (() => {
  const STORAGE_KEY = 'inrl_cart';

  function getItems() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch { return []; }
  }

  function save(items) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    updateBadges();
    dispatchEvent(new CustomEvent('cart:update', { detail: { items } }));
  }

  function addItem(product) {
    const items = getItems();
    const key = `${product.id}__${product.size}__${product.color}`;
    const existing = items.find(i => i.key === key);
    if (existing) {
      existing.qty = Math.min(existing.qty + product.qty, 10);
    } else {
      items.push({ ...product, key });
    }
    save(items);
    showToast(`Added to cart — ${product.name}`);
  }

  function removeItem(key) {
    save(getItems().filter(i => i.key !== key));
  }

  function updateQty(key, qty) {
    const items = getItems();
    const item = items.find(i => i.key === key);
    if (!item) return;
    if (qty < 1) { removeItem(key); return; }
    item.qty = Math.min(qty, 10);
    save(items);
  }

  function getCount() {
    return getItems().reduce((sum, i) => sum + i.qty, 0);
  }

  function getSubtotal() {
    return getItems().reduce((sum, i) => sum + (i.price * i.qty), 0);
  }

  function clear() {
    save([]);
  }

  function updateBadges() {
    const count = getCount();
    document.querySelectorAll('.cart-badge').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  }

  return { getItems, addItem, removeItem, updateQty, getCount, getSubtotal, clear, updateBadges };
})();

/* ── TOAST NOTIFICATION ── */
function showToast(msg, icon = '✓') {
  let toast = document.querySelector('.toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.innerHTML = `<span class="toast-icon">${icon}</span>${msg}`;
  toast.classList.add('show');
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ── NAVIGATION ── */
function initNav() {
  const toggle = document.querySelector('.menu-toggle');
  const mobileNav = document.querySelector('.mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', () => {
      mobileNav.classList.toggle('open');
      document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
      const spans = toggle.querySelectorAll('span');
      if (mobileNav.classList.contains('open')) {
        spans[0].style.transform = 'rotate(45deg) translate(5px, 5px)';
        spans[1].style.opacity = '0';
        spans[2].style.transform = 'rotate(-45deg) translate(5px, -5px)';
      } else {
        spans.forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
      }
    });
  }

  // Close mobile nav on link click
  document.querySelectorAll('.mobile-nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (mobileNav) mobileNav.classList.remove('open');
      document.body.style.overflow = '';
    });
  });

  // Scroll shadow
  window.addEventListener('scroll', () => {
    const nav = document.querySelector('.nav');
    if (nav) {
      nav.style.boxShadow = window.scrollY > 20
        ? '0 4px 40px rgba(0,0,0,0.4)'
        : 'none';
    }
  }, { passive: true });
}

/* ── HERO SLIDER ── */
function initHeroSlider() {
  const slides = document.querySelectorAll('.hero-slide-content');
  const dots = document.querySelectorAll('.hero-dot');
  const prevBtn = document.querySelector('.hero-prev');
  const nextBtn = document.querySelector('.hero-next');
  const labelEl = document.querySelector('.hero-slide-label');

  if (!slides.length) return;

  let current = 0;
  let timer;

  function goTo(idx) {
    slides[current].classList.remove('active');
    dots[current]?.classList.remove('active');
    current = (idx + slides.length) % slides.length;
    slides[current].classList.add('active');
    dots[current]?.classList.add('active');
    if (labelEl) labelEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(slides.length).padStart(2, '0')}`;
  }

  function startAuto() {
    clearInterval(timer);
    timer = setInterval(() => goTo(current + 1), 5000);
  }

  dots.forEach((dot, i) => dot.addEventListener('click', () => { goTo(i); startAuto(); }));
  prevBtn?.addEventListener('click', () => { goTo(current - 1); startAuto(); });
  nextBtn?.addEventListener('click', () => { goTo(current + 1); startAuto(); });

  goTo(0);
  startAuto();

  // Keyboard
  document.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft') { goTo(current - 1); startAuto(); }
    if (e.key === 'ArrowRight') { goTo(current + 1); startAuto(); }
  });
}

/* ── PRODUCT DETAIL ── */
function initProductDetail() {
  // Size selection
  document.querySelectorAll('.size-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (btn.classList.contains('out')) return;
      btn.closest('.size-grid').querySelectorAll('.size-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lbl = document.querySelector('.selected-size');
      if (lbl) lbl.textContent = btn.dataset.size || btn.textContent.trim();
    });
  });

  // Color selection
  document.querySelectorAll('.color-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.closest('.color-grid').querySelectorAll('.color-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const lbl = document.querySelector('.selected-color');
      if (lbl) lbl.textContent = btn.dataset.color || btn.title || '';
    });
  });

  // Gallery thumbs
  document.querySelectorAll('.gallery-thumb').forEach((thumb, i) => {
    thumb.addEventListener('click', () => {
      document.querySelectorAll('.gallery-thumb').forEach(t => t.classList.remove('active'));
      thumb.classList.add('active');
      const main = document.querySelector('.gallery-main-img');
      if (main) {
        main.style.background = thumb.style.background || '';
        const text = thumb.querySelector('span');
        const mainText = main.querySelector('span');
        if (text && mainText) mainText.textContent = text.textContent;
      }
    });
  });

  // Quantity
  const qtyNum = document.querySelector('.qty-num');
  document.querySelector('.qty-minus')?.addEventListener('click', () => {
    if (qtyNum) qtyNum.value = Math.max(1, parseInt(qtyNum.value || 1) - 1);
  });
  document.querySelector('.qty-plus')?.addEventListener('click', () => {
    if (qtyNum) qtyNum.value = Math.min(10, parseInt(qtyNum.value || 1) + 1);
  });

  // Add to cart button
  const addBtn = document.querySelector('.add-to-cart-btn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      const size = document.querySelector('.size-btn.active')?.dataset.size
                || document.querySelector('.size-btn.active')?.textContent.trim()
                || 'M';
      const color = document.querySelector('.color-btn.active')?.dataset.color || 'Black';
      const qty = parseInt(document.querySelector('.qty-num')?.value || 1);
      const id = addBtn.dataset.productId || 'product-1';
      const name = addBtn.dataset.productName || document.querySelector('.product-info-name')?.textContent || 'Product';
      const price = parseFloat(addBtn.dataset.productPrice || 89);
      const emoji = addBtn.dataset.productEmoji || '👕';

      Cart.addItem({ id, name, price, size, color, qty, emoji });

      addBtn.textContent = '✓ Added!';
      addBtn.classList.add('btn-ghost');
      setTimeout(() => {
        addBtn.textContent = 'Add to Cart';
        addBtn.classList.remove('btn-ghost');
      }, 2000);
    });
  }

  // Wishlist btn
  document.querySelectorAll('.wishlist-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      btn.classList.toggle('active');
      btn.textContent = btn.classList.contains('active') ? '♥' : '♡';
      if (btn.classList.contains('active')) {
        btn.style.color = '#FF3366';
        showToast('Saved to wishlist', '♥');
      }
    });
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.tab;
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
      btn.classList.add('active');
      document.querySelector(`.tab-panel[data-tab="${target}"]`)?.classList.add('active');
    });
  });
}

/* ── CART PAGE ── */
function initCartPage() {
  const cartContainer = document.querySelector('.cart-items-list');
  const emptyState    = document.querySelector('.cart-empty');
  const cartContent   = document.querySelector('.cart-content');
  if (!cartContainer) return;

  function renderCart() {
    const items = Cart.getItems();
    cartContainer.innerHTML = '';

    if (items.length === 0) {
      if (emptyState) emptyState.style.display = 'block';
      if (cartContent) cartContent.style.display = 'none';
      return;
    }
    if (emptyState) emptyState.style.display = 'none';
    if (cartContent) cartContent.style.display = 'grid';

    items.forEach(item => {
      const div = document.createElement('div');
      div.className = 'cart-item';
      div.innerHTML = `
        <div class="cart-item-img">${item.emoji || '📦'}</div>
        <div class="cart-item-details">
          <div class="cart-item-name">${escHtml(item.name)}</div>
          <div class="cart-item-meta">Size: ${escHtml(item.size)} &nbsp;·&nbsp; Color: ${escHtml(item.color)}</div>
          <div class="cart-item-bottom">
            <div class="cart-item-price">$${(item.price * item.qty).toFixed(2)}</div>
            <div class="cart-item-controls">
              <button class="cart-qty-btn" data-key="${escHtml(item.key)}" data-action="minus">−</button>
              <span class="cart-qty-num">${item.qty}</span>
              <button class="cart-qty-btn" data-key="${escHtml(item.key)}" data-action="plus">+</button>
              <button class="cart-remove" data-key="${escHtml(item.key)}" aria-label="Remove item">✕</button>
            </div>
          </div>
        </div>`;
      cartContainer.appendChild(div);
    });

    // Subtotal
    const sub = Cart.getSubtotal();
    const shipping = sub >= 150 ? 0 : 12;
    const tax = sub * 0.08;
    const total = sub + shipping + tax;
    document.querySelector('.subtotal-val')?.let?.(el => el.textContent = `$${sub.toFixed(2)}`);
    document.querySelector('.shipping-val')?.let?.(el => el.textContent = shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`);
    document.querySelector('.tax-val')?.let?.(el => el.textContent = `$${tax.toFixed(2)}`);
    document.querySelector('.total-val')?.let?.(el => el.textContent = `$${total.toFixed(2)}`);

    // Text update helper
    const setText = (sel, val) => { const el = document.querySelector(sel); if (el) el.textContent = val; };
    setText('.subtotal-val', `$${sub.toFixed(2)}`);
    setText('.shipping-val', shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`);
    setText('.tax-val', `$${tax.toFixed(2)}`);
    setText('.total-val', `$${total.toFixed(2)}`);
    setText('.cart-item-count', `${Cart.getCount()} Item${Cart.getCount() !== 1 ? 's' : ''}`);
  }

  // Event delegation
  document.addEventListener('click', e => {
    const qtyBtn = e.target.closest('.cart-qty-btn');
    const removeBtn = e.target.closest('.cart-remove');

    if (qtyBtn) {
      const key = qtyBtn.dataset.key;
      const items = Cart.getItems();
      const item = items.find(i => i.key === key);
      if (!item) return;
      const newQty = qtyBtn.dataset.action === 'plus' ? item.qty + 1 : item.qty - 1;
      Cart.updateQty(key, newQty);
      renderCart();
    }

    if (removeBtn) {
      const key = removeBtn.dataset.key;
      removeBtn.closest('.cart-item').style.opacity = '0';
      removeBtn.closest('.cart-item').style.transform = 'translateX(-20px)';
      setTimeout(() => {
        Cart.removeItem(key);
        renderCart();
      }, 200);
    }

    // Checkout
    if (e.target.closest('.checkout-btn')) {
      if (Cart.getCount() === 0) return;
      showToast('Redirecting to checkout…', '🔒');
    }
  });

  // Promo code
  document.querySelector('.promo-apply')?.addEventListener('click', () => {
    const code = document.querySelector('.promo-input')?.value.trim().toUpperCase();
    if (code === 'INRL20') showToast('20% discount applied!', '🎉');
    else if (code) showToast('Invalid promo code', '✕');
  });

  renderCart();
}

/* ── SHOP FILTERS ── */
function initShopFilters() {
  const pills = document.querySelectorAll('.cat-pill');
  const cards = document.querySelectorAll('.product-card[data-cat]');
  const sortEl = document.querySelector('.shop-sort select');
  const countEl = document.querySelector('.shop-count-num');

  function filter() {
    const active = document.querySelector('.cat-pill.active')?.dataset.cat || 'all';
    let visible = 0;
    cards.forEach(card => {
      const match = active === 'all' || card.dataset.cat === active;
      card.style.display = match ? '' : 'none';
      card.style.opacity = '0';
      if (match) {
        visible++;
        setTimeout(() => { card.style.opacity = '1'; card.style.transition = 'opacity 0.3s'; }, 50);
      }
    });
    if (countEl) countEl.textContent = visible;
  }

  pills.forEach(pill => {
    pill.addEventListener('click', () => {
      pills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      filter();
    });
  });

  if (sortEl) {
    sortEl.addEventListener('change', () => {
      const grid = document.querySelector('.products-grid');
      if (!grid) return;
      const visCards = [...grid.querySelectorAll('.product-card[data-cat]:not([style*="display: none"])')];
      const sorted = [...visCards].sort((a, b) => {
        const aPrice = parseFloat(a.dataset.price || 0);
        const bPrice = parseFloat(b.dataset.price || 0);
        const aName = a.dataset.name || '';
        const bName = b.dataset.name || '';
        switch (sortEl.value) {
          case 'price-asc':  return aPrice - bPrice;
          case 'price-desc': return bPrice - aPrice;
          case 'name':       return aName.localeCompare(bName);
          default:           return 0;
        }
      });
      sorted.forEach(card => grid.appendChild(card));
    });
  }
}

/* ── QUICK ADD (home + shop) ── */
function initQuickAdd() {
  document.querySelectorAll('.quick-add-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      const id    = btn.dataset.id;
      const name  = btn.dataset.name;
      const price = parseFloat(btn.dataset.price);
      const emoji = btn.dataset.emoji || '📦';
      Cart.addItem({ id, name, price, size: 'M', color: 'Black', qty: 1, emoji });

      btn.textContent = '✓ Added';
      setTimeout(() => { btn.textContent = 'Quick Add'; }, 2000);
    });
  });
}

/* ── WISHLIST (product cards) ── */
function initWishlistCards() {
  document.querySelectorAll('.product-card-wishlist').forEach(btn => {
    btn.addEventListener('click', e => {
      e.preventDefault();
      e.stopPropagation();
      btn.classList.toggle('active');
      btn.textContent = btn.classList.contains('active') ? '♥' : '♡';
      if (btn.classList.contains('active')) showToast('Saved to wishlist', '♥');
    });
  });
}

/* ── SCROLL REVEAL ── */
function initScrollReveal() {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

/* ── NEWSLETTER FORM ── */
function initNewsletter() {
  document.querySelectorAll('.newsletter-form').forEach(form => {
    form.addEventListener('submit', e => {
      e.preventDefault();
      const input = form.querySelector('input[type="email"]');
      if (!input?.value) return;
      showToast(`You're on the list! Welcome, ${input.value.split('@')[0]}`, '🎉');
      input.value = '';
    });
  });
}

/* ── PRODUCT CARD HOVER (product-link routing) ── */
function initCardLinks() {
  document.querySelectorAll('.product-card[data-href]').forEach(card => {
    card.addEventListener('click', e => {
      if (e.target.closest('.quick-add-btn, .product-card-wishlist')) return;
      window.location.href = card.dataset.href;
    });
    card.style.cursor = 'pointer';
  });
}

/* ── HELPER ── */
function escHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  Cart.updateBadges();
  initNav();
  initHeroSlider();
  initProductDetail();
  initCartPage();
  initShopFilters();
  initQuickAdd();
  initWishlistCards();
  initScrollReveal();
  initNewsletter();
  initCardLinks();

  // Page loader dismiss
  const loader = document.querySelector('.page-loader');
  if (loader) {
    setTimeout(() => {
      loader.style.opacity = '0';
      loader.style.pointerEvents = 'none';
      setTimeout(() => loader.remove(), 500);
    }, 700);
  }
});
