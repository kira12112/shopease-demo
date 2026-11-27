/* ==========================================
   SHOPEASE - E.script.js
   ==========================================

   HOW TO CONNECT A BACKEND / DATABASE
   -----------------------------------
   1) Put your server address in API_BASE_URL below, for example:
        const API_BASE_URL = 'https://api.mystore.com';
      While it is an empty string, the page runs in DEMO MODE and uses LOCAL_PRODUCTS.
      No other change is needed in the HTML or the CSS.

   2) The server must offer these 4 endpoints (all JSON):

      GET  /api/products
           -> returns an array of products:
              {
                id:       1,                       // number or string, must be unique
                title:    "Premium Running Shoes",
                category: "Sports",                // must match a category card name
                price:    89.00,
                oldPrice: 120.00,                  // or null
                rating:   5,                       // 0 - 5
                reviews:  120,
                image:    "https://...",
                badge:    { type: "sale", text: "-25%" }   // or null
                                                   // type is one of: "sale" | "hot" | "new"
              }

      POST /api/cart       body: { productId, quantity }
           -> sets the quantity of one cart item (quantity 0 = remove it)

      POST /api/favorites  body: { productId, isFavorite }
           -> adds / removes one product from the wishlist

      POST /api/checkout   body: { items: [ { productId, quantity } ] }
           -> optional reply { redirectUrl: "https://..." } to send the user to a payment page.
              Any other successful reply = order placed, and the cart is cleared.

   3) Cart and wishlist are also saved in the browser (localStorage), so they
      survive a page refresh. The server calls above run on top of that.
   ========================================== */

'use strict';

/* ==========================================
   1. CONFIG & DATA LAYER  (the ONLY place that talks to a server)
   ========================================== */
const API_BASE_URL = ''; // '' = demo mode

const CURRENCY_SYMBOL = '$';
const MAX_QTY = 99;
const CART_KEY = 'shopease_cart';
const FAV_KEY = 'shopease_favorites';
const BADGE_TYPES = ['sale', 'hot', 'new'];

// Demo data. Same shape as the server response described above.
const LOCAL_PRODUCTS = [
    {
        id: 1, title: 'Premium Running Shoes', category: 'Sports',
        price: 89.00, oldPrice: 120.00, rating: 5, reviews: 120,
        image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'sale', text: '-25%' }
    },
    {
        id: 2, title: 'Studio Pro Wireless Headphones', category: 'Electronics',
        price: 149.99, oldPrice: 199.99, rating: 5, reviews: 128,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'sale', text: '-25%' }
    },
    {
        id: 3, title: 'Ultra Fit Smart Watch', category: 'Accessories',
        price: 220.00, oldPrice: null, rating: 5, reviews: 95,
        image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'hot', text: 'Best Seller' }
    },
    {
        id: 4, title: 'Wireless Wooden Bass Speaker', category: 'Electronics',
        price: 85.00, oldPrice: null, rating: 5, reviews: 42,
        image: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'new', text: 'New' }
    },
    {
        id: 5, title: 'Vintage 4K Instant Camera', category: 'Electronics',
        price: 320.00, oldPrice: 530.00, rating: 5, reviews: 210,
        image: 'https://images.unsplash.com/photo-1526170375885-4d8ecf77b99f?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'sale', text: '-40%' }
    },
    {
        id: 6, title: 'Polarized Classic Sunglasses', category: 'Accessories',
        price: 65.00, oldPrice: null, rating: 4, reviews: 18,
        image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80',
        badge: null
    },
    {
        id: 7, title: 'Royal Oud Eau de Parfum', category: 'Beauty & Care',
        price: 135.00, oldPrice: 150.00, rating: 5, reviews: 88,
        image: 'https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'sale', text: '-10%' }
    },
    {
        id: 8, title: 'Ergonomic Wireless Mouse', category: 'Electronics',
        price: 49.99, oldPrice: null, rating: 4, reviews: 53,
        image: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'new', text: 'New' }
    },
    {
        id: 9, title: 'Classic Cotton T-Shirt', category: 'Fashion',
        price: 24.99, oldPrice: 34.99, rating: 4, reviews: 76,
        image: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'sale', text: '-29%' }
    },
    {
        id: 10, title: 'Urban Leather Jacket', category: 'Fashion',
        price: 159.00, oldPrice: null, rating: 5, reviews: 64,
        image: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'new', text: 'New' }
    },
    {
        id: 11, title: 'Modern Linen Sofa', category: 'Home & Living',
        price: 549.00, oldPrice: 699.00, rating: 5, reviews: 37,
        image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=800&q=80',
        badge: { type: 'sale', text: '-21%' }
    },
    {
        id: 12, title: 'Minimal Desk Lamp', category: 'Home & Living',
        price: 39.99, oldPrice: null, rating: 4, reviews: 29,
        image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
        badge: null
    }
];

async function request(path, { method = 'GET', body } = {}) {
    const response = await fetch(API_BASE_URL + path, {
        method,
        headers: body ? { 'Content-Type': 'application/json' } : undefined,
        body: body ? JSON.stringify(body) : undefined
    });
    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }
    return response.status === 204 ? null : response.json();
}

const api = {
    async getProducts() {
        if (!API_BASE_URL) return LOCAL_PRODUCTS;
        return request('/api/products');
    },
    async setCartQuantity(productId, quantity) {
        if (!API_BASE_URL) return { ok: true };
        return request('/api/cart', { method: 'POST', body: { productId, quantity } });
    },
    async setFavorite(productId, isFavorite) {
        if (!API_BASE_URL) return { ok: true };
        return request('/api/favorites', { method: 'POST', body: { productId, isFavorite } });
    },
    async checkout(items) {
        if (!API_BASE_URL) return { demo: true };
        return request('/api/checkout', { method: 'POST', body: { items } });
    }
};

/* ==========================================
   2. SMALL HELPERS
   ========================================== */
// Escapes text before putting it inside HTML (protects the page from bad data)
function esc(value) {
    return String(value ?? '').replace(/[&<>"']/g, (c) => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

function formatPrice(value) {
    return CURRENCY_SYMBOL + (Number(value) || 0).toFixed(2);
}

function ratingValue(rating) {
    return Math.max(0, Math.min(5, Math.round(Number(rating) || 0)));
}

function starsText(rating) {
    const r = ratingValue(rating);
    return '★'.repeat(r) + '☆'.repeat(5 - r);
}

function formatBadge(count) {
    return count > 99 ? '99+' : String(count);
}

function loadJSON(key, fallback) {
    try {
        const raw = localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
    } catch (error) {
        return fallback;
    }
}

function saveJSON(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
        /* storage is blocked (private mode, etc.) - the page still works without it */
    }
}

/* ==========================================
   3. APP
   ========================================== */
document.addEventListener('DOMContentLoaded', () => {
    const $ = (id) => document.getElementById(id);

    const grid = $('products-grid');
    const searchForm = $('navbar-search-form');
    const searchInput = $('search-input');
    const categoryCards = document.querySelectorAll('.category-card');
    const cartCountEl = $('cart-count');
    const wishlistCountEl = $('wishlist-count');

    const drawer = $('drawer');
    const drawerOverlay = $('drawer-overlay');
    const drawerTitle = $('drawer-title');
    const drawerBody = $('drawer-body');
    const drawerFooter = $('drawer-footer');
    const drawerClose = $('drawer-close');

    const qvOverlay = $('qv-overlay');
    const qvModal = $('qv-modal');
    const qvContent = $('qv-content');
    const qvClose = $('qv-close');

    const toastEl = $('toast');

    /* ---------- State ---------- */
    let products = [];
    let activeCategory = '';
    let drawerMode = null; // 'cart' | 'wishlist' | null
    let lastFocus = null;
    let toastTimer = null;

    // cart is { "productId": quantity }
    const storedCart = loadJSON(CART_KEY, {});
    const cart = {};
    if (storedCart && typeof storedCart === 'object' && !Array.isArray(storedCart)) {
        Object.keys(storedCart).forEach((id) => {
            const qty = Math.floor(Number(storedCart[id]));
            if (qty > 0) cart[id] = Math.min(qty, MAX_QTY);
        });
    }

    const storedFavs = loadJSON(FAV_KEY, []);
    const favorites = new Set(Array.isArray(storedFavs) ? storedFavs.map(String) : []);

    const byId = (id) => products.find((p) => String(p.id) === String(id));
    const cartTotalQty = () => Object.values(cart).reduce((sum, qty) => sum + qty, 0);

    /* ---------- Toast ---------- */
    function showToast(message) {
        if (!toastEl) return;
        toastEl.textContent = message;
        toastEl.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2800);
    }

    /* ---------- Badges (numbers on the navbar icons) ---------- */
    function updateBadges() {
        if (cartCountEl) cartCountEl.textContent = formatBadge(cartTotalQty());
        if (wishlistCountEl) wishlistCountEl.textContent = formatBadge(favorites.size);
    }

    /* ---------- Products: loading, errors, rendering ---------- */
    function showStatus(type) {
        if (!grid) return;
        grid.setAttribute('aria-busy', type === 'loading' ? 'true' : 'false');

        if (type === 'loading') {
            grid.innerHTML =
                '<div class="products-status">' +
                '<span class="spinner" aria-hidden="true"></span>' +
                '<span>Loading products...</span>' +
                '</div>';
        } else {
            grid.innerHTML =
                '<div class="products-status">' +
                '<p>Couldn\'t load the products. Please check your connection and try again.</p>' +
                '<button type="button" class="retry-btn" data-action="retry">Try again</button>' +
                '</div>';
        }
    }

    function productCardHTML(p) {
        const id = esc(p.id);
        const fav = favorites.has(String(p.id));
        const favLabel = fav ? 'Remove from Wishlist' : 'Add to Wishlist';
        const rating = ratingValue(p.rating);

        const badge = p.badge && BADGE_TYPES.includes(p.badge.type)
            ? `<span class="badge badge-${p.badge.type}">${esc(p.badge.text)}</span>`
            : '';
        const oldPrice = p.oldPrice
            ? `<span class="old-price">${formatPrice(p.oldPrice)}</span>`
            : '';

        return `
            <article class="product-card" data-product-id="${id}" data-category="${esc(p.category)}">
                <div class="product-image-wrapper">
                    ${badge}
                    <div class="product-actions">
                        <button type="button" class="action-btn btn-favorite${fav ? ' active-fav' : ''}" data-action="fav" data-id="${id}" aria-label="${favLabel}" aria-pressed="${fav}" title="${favLabel}">
                            <i class="${fav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                        </button>
                        <button type="button" class="action-btn btn-quickview" data-action="quickview" data-id="${id}" aria-label="Quick View" title="Quick View">
                            <i class="fa-solid fa-eye"></i>
                        </button>
                    </div>
                    <img src="${esc(p.image)}" alt="${esc(p.title)}" class="product-image" loading="lazy" onerror="this.style.display='none'">
                </div>
                <div class="product-content">
                    <span class="product-category">${esc(p.category)}</span>
                    <h3 class="product-title">${esc(p.title)}</h3>
                    <div class="product-rating">
                        <div class="stars" aria-label="Rated ${rating} out of 5">${starsText(p.rating)}</div>
                        <span class="reviews-count">(${esc(p.reviews ?? 0)} Reviews)</span>
                    </div>
                    <div class="product-footer">
                        <div class="product-price">
                            <span class="current-price">${formatPrice(p.price)}</span>
                            ${oldPrice}
                        </div>
                        <button type="button" class="btn-add-to-cart" data-action="add" data-id="${id}" aria-label="Add to Cart">
                            <i class="fa-solid fa-cart-shopping"></i>
                            <span>Add</span>
                        </button>
                    </div>
                </div>
            </article>`;
    }

    function getFilteredProducts() {
        const query = searchInput ? searchInput.value.trim().toLowerCase() : '';
        const category = activeCategory.toLowerCase();

        return products.filter((p) => {
            const title = String(p.title || '').toLowerCase();
            const productCategory = String(p.category || '').toLowerCase();
            const matchesQuery = !query || title.includes(query) || productCategory.includes(query);
            const matchesCategory = !category || productCategory === category;
            return matchesQuery && matchesCategory;
        });
    }

    function renderProducts() {
        if (!grid) return;
        grid.setAttribute('aria-busy', 'false');

        if (products.length === 0) {
            grid.innerHTML = '<p class="empty-products-message">No products available yet.</p>';
            return;
        }

        const list = getFilteredProducts();
        grid.innerHTML = list.length
            ? list.map(productCardHTML).join('')
            : '<p class="empty-products-message">No matching products found.</p>';
    }

    function updateCategoryCounts() {
        categoryCards.forEach((card) => {
            const category = String(card.dataset.category || '').toLowerCase();
            const count = products.filter((p) => String(p.category).toLowerCase() === category).length;
            const el = card.querySelector('.category-items-count');
            if (el) el.textContent = `${count} ${count === 1 ? 'Item' : 'Items'}`;
        });
    }

    // Removes cart / wishlist entries of products that no longer exist
    function pruneState() {
        const validIds = new Set(products.map((p) => String(p.id)));
        Object.keys(cart).forEach((id) => { if (!validIds.has(id)) delete cart[id]; });
        [...favorites].forEach((id) => { if (!validIds.has(id)) favorites.delete(id); });
        saveJSON(CART_KEY, cart);
        saveJSON(FAV_KEY, [...favorites]);
    }

    async function loadProducts() {
        showStatus('loading');
        try {
            const data = await api.getProducts();
            if (!Array.isArray(data)) throw new Error('Invalid products response');
            products = data;
            pruneState();
            updateBadges();
            updateCategoryCounts();
            renderProducts();
        } catch (error) {
            console.error('[ShopEase] Could not load products:', error);
            showStatus('error');
        }
    }

    /* ---------- Wishlist ---------- */
    function refreshFavButtons() {
        document.querySelectorAll('[data-action="fav"]').forEach((btn) => {
            const fav = favorites.has(btn.dataset.id);
            const label = fav ? 'Remove from Wishlist' : 'Add to Wishlist';
            btn.classList.toggle('active-fav', fav);
            btn.setAttribute('aria-pressed', String(fav));
            btn.setAttribute('aria-label', label);
            btn.title = label;
            const icon = btn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-solid', fav);
                icon.classList.toggle('fa-regular', !fav);
            }
        });
    }

    function toggleFavorite(id) {
        id = String(id);
        const nowFav = !favorites.has(id);
        if (nowFav) favorites.add(id); else favorites.delete(id);

        saveJSON(FAV_KEY, [...favorites]);
        updateBadges();
        refreshFavButtons();
        if (drawerMode === 'wishlist') renderDrawer();

        const product = byId(id);
        api.setFavorite(product ? product.id : id, nowFav).catch((error) => {
            console.error('[ShopEase] Wishlist sync failed:', error);
            showToast('Couldn\'t sync your wishlist with the server.');
        });
    }

    /* ---------- Cart ---------- */
    function setQty(id, qty) {
        id = String(id);
        if (qty <= 0) delete cart[id];
        else cart[id] = Math.min(qty, MAX_QTY);

        saveJSON(CART_KEY, cart);
        updateBadges();
        if (drawerMode === 'cart') renderDrawer();

        const product = byId(id);
        api.setCartQuantity(product ? product.id : id, cart[id] || 0).catch((error) => {
            console.error('[ShopEase] Cart sync failed:', error);
            showToast('Couldn\'t sync your cart with the server.');
        });
    }

    function addToCart(id) {
        setQty(id, (cart[String(id)] || 0) + 1);
    }

    // Briefly turns the button green and shows "Added!" (the button is never locked)
    function flashAdded(btn) {
        const label = btn.querySelector('span');
        if (!label) return;
        if (!btn.dataset.label) btn.dataset.label = label.textContent;

        label.textContent = 'Added!';
        btn.classList.add('is-added');
        clearTimeout(btn._flashTimer);
        btn._flashTimer = setTimeout(() => {
            label.textContent = btn.dataset.label;
            btn.classList.remove('is-added');
        }, 1200);
    }

    async function checkout() {
        const items = Object.keys(cart).map((id) => {
            const product = byId(id);
            return { productId: product ? product.id : id, quantity: cart[id] };
        });
        if (items.length === 0) return;

        try {
            const result = await api.checkout(items);

            if (result && result.demo) {
                showToast('Checkout is not connected yet (demo mode).');
                return;
            }
            if (result && result.redirectUrl) {
                window.location.href = result.redirectUrl;
                return;
            }

            Object.keys(cart).forEach((id) => delete cart[id]);
            saveJSON(CART_KEY, cart);
            updateBadges();
            renderDrawer();
            showToast('Order placed successfully!');
        } catch (error) {
            console.error('[ShopEase] Checkout failed:', error);
            showToast('Checkout failed. Please try again.');
        }
    }

    /* ---------- Drawer (cart + wishlist panel) ---------- */
    function emptyDrawerHTML(iconClass, message) {
        return `<div class="drawer-empty"><i class="${iconClass}"></i><p>${message}</p></div>`;
    }

    function renderDrawer() {
        if (!drawerMode) return;

        // Remember which button had focus so keyboard users don't lose their place
        const active = document.activeElement;
        const focusKey = active && drawer.contains(active) && active.dataset.action
            ? { action: active.dataset.action, id: active.dataset.id }
            : null;

        if (drawerMode === 'cart') {
            drawerTitle.textContent = 'Shopping Cart';
            const items = Object.keys(cart)
                .map((id) => ({ product: byId(id), qty: cart[id] }))
                .filter((item) => item.product);

            if (items.length === 0) {
                drawerBody.innerHTML = emptyDrawerHTML('fa-solid fa-bag-shopping', 'Your cart is empty.');
                drawerFooter.innerHTML = '';
            } else {
                drawerBody.innerHTML = items.map(({ product: p, qty }) => {
                    const id = esc(p.id);
                    return `
                        <div class="drawer-item">
                            <img src="${esc(p.image)}" alt="${esc(p.title)}" onerror="this.style.visibility='hidden'">
                            <div class="drawer-item-info">
                                <h3 class="drawer-item-title">${esc(p.title)}</h3>
                                <span class="drawer-item-price">${formatPrice(p.price)}</span>
                                <div class="qty-control">
                                    <button type="button" class="qty-btn" data-action="dec" data-id="${id}" aria-label="Decrease quantity">&minus;</button>
                                    <span class="qty-value" aria-live="polite">${qty}</span>
                                    <button type="button" class="qty-btn" data-action="inc" data-id="${id}" aria-label="Increase quantity">+</button>
                                </div>
                            </div>
                            <button type="button" class="remove-btn" data-action="remove-cart" data-id="${id}" aria-label="Remove ${esc(p.title)} from cart">
                                <i class="fa-regular fa-trash-can"></i>
                            </button>
                        </div>`;
                }).join('');

                const total = items.reduce((sum, { product, qty }) => sum + (Number(product.price) || 0) * qty, 0);
                drawerFooter.innerHTML =
                    `<div class="drawer-total"><span>Total</span><strong>${formatPrice(total)}</strong></div>` +
                    '<button type="button" class="drawer-checkout" data-action="checkout">Checkout</button>';
            }
        } else {
            drawerTitle.textContent = 'My Wishlist';
            const items = [...favorites].map(byId).filter(Boolean);

            if (items.length === 0) {
                drawerBody.innerHTML = emptyDrawerHTML('fa-regular fa-heart', 'Your wishlist is empty.');
            } else {
                drawerBody.innerHTML = items.map((p) => {
                    const id = esc(p.id);
                    return `
                        <div class="drawer-item">
                            <img src="${esc(p.image)}" alt="${esc(p.title)}" onerror="this.style.visibility='hidden'">
                            <div class="drawer-item-info">
                                <h3 class="drawer-item-title">${esc(p.title)}</h3>
                                <span class="drawer-item-price">${formatPrice(p.price)}</span>
                                <button type="button" class="drawer-add-btn" data-action="add" data-id="${id}">
                                    <i class="fa-solid fa-cart-shopping"></i>
                                    <span>Add</span>
                                </button>
                            </div>
                            <button type="button" class="remove-btn" data-action="remove-fav" data-id="${id}" aria-label="Remove ${esc(p.title)} from wishlist">
                                <i class="fa-regular fa-trash-can"></i>
                            </button>
                        </div>`;
                }).join('');
            }
            drawerFooter.innerHTML = '';
        }

        // Put the focus back where it was (or on the close button if that item is gone)
        if (focusKey) {
            const selector = `[data-action="${focusKey.action}"][data-id="${CSS.escape(focusKey.id || '')}"]`;
            const same = drawerBody.querySelector(selector) || drawerFooter.querySelector(`[data-action="${focusKey.action}"]`);
            (same || drawerClose).focus();
        }
    }

    function openDrawer(mode) {
        lastFocus = document.activeElement;
        drawerMode = mode;
        renderDrawer();
        drawer.classList.add('is-open');
        drawerOverlay.classList.add('is-open');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.classList.add('no-scroll');
        drawerClose.focus();
    }

    function closeDrawer() {
        drawerMode = null;
        drawer.classList.remove('is-open');
        drawerOverlay.classList.remove('is-open');
        drawer.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('no-scroll');
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    /* ---------- Quick View modal ---------- */
    function openQuickView(id) {
        const p = byId(id);
        if (!p) return;

        lastFocus = document.activeElement;
        const pid = esc(p.id);
        const fav = favorites.has(String(p.id));
        const rating = ratingValue(p.rating);
        const oldPrice = p.oldPrice ? `<span class="old-price">${formatPrice(p.oldPrice)}</span>` : '';

        qvContent.innerHTML = `
            <div class="qv-image">
                <img src="${esc(p.image)}" alt="${esc(p.title)}" onerror="this.style.display='none'">
            </div>
            <div class="qv-info">
                <span class="product-category">${esc(p.category)}</span>
                <h2 class="qv-title" id="qv-title">${esc(p.title)}</h2>
                <div class="product-rating">
                    <div class="stars" aria-label="Rated ${rating} out of 5">${starsText(p.rating)}</div>
                    <span class="reviews-count">(${esc(p.reviews ?? 0)} Reviews)</span>
                </div>
                <div class="qv-price">
                    <span class="current-price">${formatPrice(p.price)}</span>
                    ${oldPrice}
                </div>
                <div class="qv-actions">
                    <button type="button" class="btn-add-to-cart qv-add" data-action="add" data-id="${pid}">
                        <i class="fa-solid fa-cart-shopping"></i>
                        <span>Add to Cart</span>
                    </button>
                    <button type="button" class="qv-fav${fav ? ' active-fav' : ''}" data-action="fav" data-id="${pid}" aria-pressed="${fav}">
                        <i class="${fav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
                        <span>Wishlist</span>
                    </button>
                </div>
            </div>`;

        qvOverlay.classList.add('is-open');
        document.body.classList.add('no-scroll');
        qvClose.focus();
    }

    function closeQuickView() {
        qvOverlay.classList.remove('is-open');
        document.body.classList.remove('no-scroll');
        if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
    }

    /* ---------- One click handler for all buttons ---------- */
    document.addEventListener('click', (event) => {
        const el = event.target.closest('[data-action]');

        if (el) {
            const { action, id } = el.dataset;
            switch (action) {
                case 'fav':           toggleFavorite(id); break;
                case 'quickview':     openQuickView(id); break;
                case 'add':           addToCart(id); flashAdded(el); break;
                case 'inc':           setQty(id, (cart[id] || 0) + 1); break;
                case 'dec':           setQty(id, (cart[id] || 0) - 1); break;
                case 'remove-cart':   setQty(id, 0); break;
                case 'remove-fav':    toggleFavorite(id); break;
                case 'open-cart':     openDrawer('cart'); break;
                case 'open-wishlist': openDrawer('wishlist'); break;
                case 'close-drawer':  closeDrawer(); break;
                case 'close-quickview': closeQuickView(); break;
                case 'checkout':      checkout(); break;
                case 'retry':         loadProducts(); break;
                default: break;
            }
            return;
        }

        // Click on the dark area behind the panel / modal closes it
        if (event.target === drawerOverlay) closeDrawer();
        if (event.target === qvOverlay) closeQuickView();
    });

    /* ---------- Keyboard: Escape closes, Tab stays inside the open panel ---------- */
    document.addEventListener('keydown', (event) => {
        const quickViewOpen = qvOverlay.classList.contains('is-open');
        const drawerOpen = drawer.classList.contains('is-open');

        if (event.key === 'Escape') {
            if (quickViewOpen) closeQuickView();
            else if (drawerOpen) closeDrawer();
            return;
        }

        if (event.key === 'Tab' && (quickViewOpen || drawerOpen)) {
            const container = quickViewOpen ? qvModal : drawer;
            const focusable = container.querySelectorAll('button:not([disabled]), [href], input, [tabindex]:not([tabindex="-1"])');
            if (focusable.length === 0) return;

            const first = focusable[0];
            const last = focusable[focusable.length - 1];

            if (event.shiftKey && document.activeElement === first) {
                event.preventDefault();
                last.focus();
            } else if (!event.shiftKey && document.activeElement === last) {
                event.preventDefault();
                first.focus();
            }
        }
    });

    /* ---------- Search ---------- */
    if (searchForm) {
        searchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            renderProducts();
            const section = $('featured-products');
            if (section) section.scrollIntoView({ behavior: 'smooth' });
        });
    }

    if (searchInput) {
        searchInput.addEventListener('input', renderProducts);
    }

    /* ---------- Category filter ---------- */
    categoryCards.forEach((card) => {
        card.addEventListener('click', () => {
            const clicked = card.dataset.category || '';

            if (activeCategory === clicked) {
                activeCategory = '';
                card.classList.remove('active-category');
            } else {
                categoryCards.forEach((c) => c.classList.remove('active-category'));
                activeCategory = clicked;
                card.classList.add('active-category');
            }

            renderProducts();
        });
    });

    /* ---------- Start ---------- */
    const yearEl = $('footer-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    updateBadges();
    loadProducts();
});