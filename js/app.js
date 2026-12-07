(function () {
  'use strict';

  const PRODUCTS = window.MorrowCatalog.PRODUCTS;
  const Store = window.MorrowStore;

  const CART_STORAGE_KEY = 'morrow_supply_cart_v1';
  const PROMO_STORAGE_KEY = 'morrow_supply_promo_v1';

  const state = {
    category: 'All',
    query: '',
    sortBy: 'featured',
    cart: loadStorage(CART_STORAGE_KEY, []),
    promoCode: loadStorage(PROMO_STORAGE_KEY, ''),
    activeProductId: null,
    modalVariant: '',
    modalQty: 1,
    lastFocusedElement: null
  };

  const els = {
    navLinks: document.querySelectorAll('[data-nav-category]'),
    categoryPills: document.querySelectorAll('#category-pills .pill'),
    searchFocusBtn: document.getElementById('search-focus-btn'),
    searchInput: document.getElementById('search-input'),
    searchClearBtn: document.getElementById('search-clear-btn'),
    sortSelect: document.getElementById('sort-select'),
    resultsSummary: document.getElementById('results-summary'),
    productGrid: document.getElementById('product-grid'),
    emptyCatalog: document.getElementById('empty-catalog'),
    resetFiltersBtn: document.getElementById('reset-filters-btn'),
    heroFeaturedBtn: document.getElementById('hero-featured-btn'),

    cartCount: document.getElementById('cart-count'),
    openCartBtn: document.getElementById('open-cart-btn'),
    closeCartBtn: document.getElementById('close-cart-btn'),
    cartDrawer: document.getElementById('cart-drawer'),
    drawerItemLabel: document.getElementById('drawer-item-label'),
    shippingText: document.getElementById('shipping-text'),
    shippingProgressBar: document.getElementById('shipping-progressbar'),
    shippingFill: document.getElementById('shipping-fill'),
    cartItemsContainer: document.getElementById('cart-items-container'),
    drawerFooter: document.getElementById('drawer-footer'),

    promoForm: document.getElementById('promo-form'),
    promoInput: document.getElementById('promo-input'),
    promoFeedback: document.getElementById('promo-feedback'),
    summarySubtotal: document.getElementById('summary-subtotal'),
    summaryDiscountRow: document.getElementById('summary-discount-row'),
    summaryDiscountLabel: document.getElementById('summary-discount-label'),
    summaryDiscount: document.getElementById('summary-discount'),
    summaryShipping: document.getElementById('summary-shipping'),
    summaryTotal: document.getElementById('summary-total'),
    openCheckoutBtn: document.getElementById('open-checkout-btn'),

    backdrop: document.getElementById('backdrop'),
    productModal: document.getElementById('product-modal'),
    modalCloseBtn: document.getElementById('modal-close-btn'),
    modalImage: document.getElementById('modal-image'),
    modalCategory: document.getElementById('modal-category'),
    modalRating: document.getElementById('modal-rating'),
    modalTitle: document.getElementById('modal-title'),
    modalPrice: document.getElementById('modal-price'),
    modalDescription: document.getElementById('modal-description'),
    modalVariants: document.getElementById('modal-variants'),
    modalQtyDec: document.getElementById('modal-qty-dec'),
    modalQtyVal: document.getElementById('modal-qty-val'),
    modalQtyInc: document.getElementById('modal-qty-inc'),
    modalAddBtn: document.getElementById('modal-add-btn'),
    modalSpecs: document.getElementById('modal-specs'),

    checkoutModal: document.getElementById('checkout-modal'),
    checkoutCloseBtn: document.getElementById('checkout-close-btn'),
    checkoutFormView: document.getElementById('checkout-form-view'),
    checkoutSuccessView: document.getElementById('checkout-success-view'),
    checkoutForm: document.getElementById('checkout-form'),
    checkoutItemsCount: document.getElementById('checkout-items-count'),
    checkoutTotalPreview: document.getElementById('checkout-total-preview'),
    confirmedOrderId: document.getElementById('confirmed-order-id'),
    confirmedOrderCopy: document.getElementById('confirmed-order-copy'),
    continueShoppingBtn: document.getElementById('continue-shopping-btn'),

    newsletterForm: document.getElementById('newsletter-form'),
    newsletterEmail: document.getElementById('newsletter-email'),
    newsletterFeedback: document.getElementById('newsletter-feedback'),
    toast: document.getElementById('toast')
  };

  let toastTimer = null;

  function loadStorage(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function saveStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (_) {
      // Ignore storage quota or private-mode restrictions.
    }
  }

  function showToast(message) {
    els.toast.textContent = message;
    els.toast.hidden = false;
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      els.toast.hidden = true;
    }, 2800);
  }

  function updateCategoryCounts() {
    const counts = { All: PRODUCTS.length };
    PRODUCTS.forEach(function (product) {
      counts[product.category] = (counts[product.category] || 0) + 1;
    });
    Object.keys(counts).forEach(function (cat) {
      const el = document.querySelector('[data-count-for="' + cat + '"]');
      if (el) el.textContent = String(counts[cat]);
    });
  }

  function setCategory(nextCategory) {
    state.category = nextCategory;
    els.categoryPills.forEach(function (pill) {
      const active = pill.dataset.category === nextCategory;
      pill.classList.toggle('is-active', active);
      pill.setAttribute('aria-selected', String(active));
    });
    els.navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.dataset.navCategory === nextCategory);
    });
    renderCatalog();
  }

  function getItemQtyInCart(productId) {
    return state.cart.reduce(function (sum, item) {
      return item.id === productId ? sum + item.quantity : sum;
    }, 0);
  }

  function createEl(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text !== undefined && text !== null) el.textContent = text;
    return el;
  }

  function renderCatalog() {
    const items = Store.filterAndSortProducts(PRODUCTS, {
      category: state.category,
      query: state.query,
      sortBy: state.sortBy
    });

    els.productGrid.innerHTML = '';

    const suffix = items.length === 1 ? 'object' : 'objects';
    els.resultsSummary.textContent =
      items.length === PRODUCTS.length
        ? 'Showing ' + items.length + ' ' + suffix
        : 'Showing ' + items.length + ' of ' + PRODUCTS.length + ' ' + suffix;

    if (items.length === 0) {
      els.emptyCatalog.hidden = false;
      return;
    }

    els.emptyCatalog.hidden = true;

    const fragment = document.createDocumentFragment();

    items.forEach(function (product) {
      const card = createEl('article', 'product-card');

      const mediaBtn = createEl('button', 'product-media');
      mediaBtn.type = 'button';
      mediaBtn.setAttribute('aria-label', 'Inspect ' + product.name);
      mediaBtn.addEventListener('click', function () {
        openProductModal(product.id, mediaBtn);
      });

      const img = document.createElement('img');
      img.src = product.image;
      img.alt = product.alt;
      img.width = 600;
      img.height = 600;
      img.loading = 'lazy';
      mediaBtn.appendChild(img);

      if (product.badge) {
        const badgeClass =
          product.badge === 'Low Stock' || product.badge === 'New'
            ? 'product-badge is-accent'
            : 'product-badge';
        mediaBtn.appendChild(createEl('span', badgeClass, product.badge));
      }

      mediaBtn.appendChild(createEl('span', 'quick-view-pill', 'Quick View'));
      card.appendChild(mediaBtn);

      const body = createEl('div', 'product-body');
      const meta = createEl('div', 'product-meta');
      meta.appendChild(createEl('span', 'product-category', product.category));

      const rating = createEl('span', 'product-rating');
      const star = createEl('span', 'star', '★ ');
      rating.appendChild(star);
      rating.appendChild(document.createTextNode(product.rating.toFixed(1)));
      meta.appendChild(rating);
      body.appendChild(meta);

      const titleBtn = createEl('button', 'product-title-btn', product.name);
      titleBtn.type = 'button';
      titleBtn.addEventListener('click', function () {
        openProductModal(product.id, titleBtn);
      });
      body.appendChild(titleBtn);

      body.appendChild(createEl('p', 'product-summary', product.summary));

      const footer = createEl('div', 'product-footer');
      footer.appendChild(createEl('span', 'product-price', Store.formatCurrency(product.price)));

      const qtyInCart = getItemQtyInCart(product.id);
      const addBtn = createEl(
        'button',
        qtyInCart > 0 ? 'add-btn in-bag' : 'add-btn',
        qtyInCart > 0 ? 'In Bag (' + qtyInCart + ')' : 'Add to Bag'
      );
      addBtn.type = 'button';
      addBtn.addEventListener('click', function () {
        handleAddToCart(product, product.variants[0], 1);
      });
      footer.appendChild(addBtn);

      body.appendChild(footer);
      card.appendChild(body);
      fragment.appendChild(card);
    });

    els.productGrid.appendChild(fragment);
  }

  function handleAddToCart(product, variant, quantity) {
    state.cart = Store.addItemToCart(state.cart, product, variant, quantity);
    saveStorage(CART_STORAGE_KEY, state.cart);
    renderCart();
    renderCatalog();
    showToast('Added "' + product.name + '" to your bag');
  }

  function renderCart() {
    const totals = Store.calculateCartTotals(state.cart, state.promoCode);
    els.cartCount.textContent = String(totals.itemCount);
    els.drawerItemLabel.textContent =
      totals.itemCount + (totals.itemCount === 1 ? ' item' : ' items');

    if (totals.itemCount === 0) {
      els.shippingText.textContent =
        'Add ' + Store.formatCurrency(totals.freeShippingThreshold) + ' for complimentary shipping';
    } else if (totals.qualifiesForFreeShipping) {
      els.shippingText.textContent = 'Complimentary shipping unlocked.';
    } else {
      els.shippingText.textContent =
        'Add ' + Store.formatCurrency(totals.freeShippingRemaining) + ' more for complimentary shipping';
    }

    els.shippingFill.style.width = totals.shippingProgress + '%';
    els.shippingProgressBar.setAttribute('aria-valuenow', String(totals.shippingProgress));

    els.cartItemsContainer.innerHTML = '';

    if (state.cart.length === 0) {
      const empty = createEl('div', 'cart-empty');
      empty.appendChild(createEl('p', '', 'Your studio bag is currently empty.'));
      const browseBtn = createEl('button', 'btn btn-secondary', 'Browse Objects');
      browseBtn.type = 'button';
      browseBtn.addEventListener('click', closeOverlays);
      empty.appendChild(browseBtn);
      els.cartItemsContainer.appendChild(empty);
      els.drawerFooter.hidden = true;
      return;
    }

    els.drawerFooter.hidden = false;
    const fragment = document.createDocumentFragment();

    state.cart.forEach(function (item) {
      const row = createEl('div', 'cart-item');

      const img = document.createElement('img');
      img.className = 'cart-item-img';
      img.src = item.image;
      img.alt = item.alt || item.name;
      row.appendChild(img);

      const details = createEl('div');
      const top = createEl('div', 'cart-item-top');
      top.appendChild(createEl('h3', 'cart-item-title', item.name));
      top.appendChild(
        createEl('strong', '', Store.formatCurrency(item.price * item.quantity))
      );
      details.appendChild(top);

      details.appendChild(createEl('p', 'cart-item-variant', item.variant));

      const actions = createEl('div', 'cart-item-actions');
      const qtyBox = createEl('div', 'cart-qty');

      const decBtn = createEl('button', '', '−');
      decBtn.type = 'button';
      decBtn.setAttribute('aria-label', 'Decrease quantity of ' + item.name);
      decBtn.addEventListener('click', function () {
        state.cart = Store.updateCartItemQuantity(state.cart, item.id, item.variant, -1, false);
        saveStorage(CART_STORAGE_KEY, state.cart);
        renderCart();
        renderCatalog();
      });

      const qtyText = createEl('span', '', String(item.quantity));

      const incBtn = createEl('button', '', '+');
      incBtn.type = 'button';
      incBtn.setAttribute('aria-label', 'Increase quantity of ' + item.name);
      incBtn.addEventListener('click', function () {
        state.cart = Store.updateCartItemQuantity(state.cart, item.id, item.variant, 1, false);
        saveStorage(CART_STORAGE_KEY, state.cart);
        renderCart();
        renderCatalog();
      });

      qtyBox.appendChild(decBtn);
      qtyBox.appendChild(qtyText);
      qtyBox.appendChild(incBtn);
      actions.appendChild(qtyBox);

      const removeBtn = createEl('button', 'cart-remove-btn', 'Remove');
      removeBtn.type = 'button';
      removeBtn.addEventListener('click', function () {
        state.cart = Store.removeCartItem(state.cart, item.id, item.variant);
        saveStorage(CART_STORAGE_KEY, state.cart);
        renderCart();
        renderCatalog();
      });
      actions.appendChild(removeBtn);

      details.appendChild(actions);
      row.appendChild(details);
      fragment.appendChild(row);
    });

    els.cartItemsContainer.appendChild(fragment);

    els.summarySubtotal.textContent = Store.formatCurrency(totals.subtotal);
    if (totals.discount > 0 && totals.promo) {
      els.summaryDiscountRow.hidden = false;
      els.summaryDiscountLabel.textContent = 'Discount (' + totals.promo.code + ')';
      els.summaryDiscount.textContent = '−' + Store.formatCurrency(totals.discount);
    } else {
      els.summaryDiscountRow.hidden = true;
    }

    els.summaryShipping.textContent =
      totals.shipping === 0 ? 'Complimentary' : Store.formatCurrency(totals.shipping);
    els.summaryTotal.textContent = Store.formatCurrency(totals.total);

    if (state.promoCode && totals.promo) {
      els.promoInput.value = totals.promo.code;
      els.promoFeedback.textContent = totals.promo.label + ' applied.';
      els.promoFeedback.classList.remove('is-error');
    }
  }

  function openProductModal(productId, triggerEl) {
    const product = PRODUCTS.find(function (p) {
      return p.id === productId;
    });
    if (!product) return;

    closeOverlays(true);
    state.lastFocusedElement = triggerEl || document.activeElement;
    state.activeProductId = product.id;
    state.modalVariant = product.variants[0];
    state.modalQty = 1;

    els.modalImage.src = product.image;
    els.modalImage.alt = product.alt;
    els.modalCategory.textContent = product.category;
    els.modalRating.textContent = '★ ' + product.rating.toFixed(1) + ' (' + product.reviews + ' reviews)';
    els.modalTitle.textContent = product.name;
    els.modalPrice.textContent = Store.formatCurrency(product.price);
    els.modalDescription.textContent = product.description;
    els.modalQtyVal.textContent = '1';

    renderModalVariants(product.variants);
    renderModalSpecs(product.specs);

    els.backdrop.hidden = false;
    els.productModal.hidden = false;
    document.body.style.overflow = 'hidden';
    els.modalCloseBtn.focus();
  }

  function renderModalVariants(variants) {
    els.modalVariants.innerHTML = '';
    variants.forEach(function (variant) {
      const btn = createEl(
        'button',
        variant === state.modalVariant ? 'variant-pill is-selected' : 'variant-pill',
        variant
      );
      btn.type = 'button';
      btn.addEventListener('click', function () {
        state.modalVariant = variant;
        renderModalVariants(variants);
      });
      els.modalVariants.appendChild(btn);
    });
  }

  function renderModalSpecs(specs) {
    els.modalSpecs.innerHTML = '';
    Object.keys(specs || {}).forEach(function (key) {
      const wrapper = document.createElement('div');
      wrapper.appendChild(createEl('dt', '', key));
      wrapper.appendChild(createEl('dd', '', specs[key]));
      els.modalSpecs.appendChild(wrapper);
    });
  }

  function openCartDrawer(triggerEl) {
    closeOverlays(true);
    state.lastFocusedElement = triggerEl || document.activeElement;
    renderCart();
    els.backdrop.hidden = false;
    els.cartDrawer.hidden = false;
    els.openCartBtn.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    els.closeCartBtn.focus();
  }

  function openCheckoutModal(triggerEl) {
    const totals = Store.calculateCartTotals(state.cart, state.promoCode);
    if (totals.itemCount === 0) return;

    closeOverlays(true);
    state.lastFocusedElement = triggerEl || document.activeElement;
    els.checkoutFormView.hidden = false;
    els.checkoutSuccessView.hidden = true;
    clearCheckoutErrors();
    els.checkoutItemsCount.textContent =
      totals.itemCount + (totals.itemCount === 1 ? ' object' : ' objects');
    els.checkoutTotalPreview.textContent = Store.formatCurrency(totals.total);

    els.backdrop.hidden = false;
    els.checkoutModal.hidden = false;
    document.body.style.overflow = 'hidden';
    document.getElementById('checkout-name').focus();
  }

  function closeOverlays(preserveFocus) {
    els.productModal.hidden = true;
    els.cartDrawer.hidden = true;
    els.checkoutModal.hidden = true;
    els.backdrop.hidden = true;
    els.openCartBtn.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';

    if (
      !preserveFocus &&
      state.lastFocusedElement &&
      typeof state.lastFocusedElement.focus === 'function'
    ) {
      const target =
        state.lastFocusedElement.offsetParent !== null
          ? state.lastFocusedElement
          : els.openCartBtn;
      target.focus();
      state.lastFocusedElement = null;
    }
  }

  function clearCheckoutErrors() {
    els.checkoutForm.querySelectorAll('.field-error').forEach(function (el) {
      el.textContent = '';
    });
    els.checkoutForm.querySelectorAll('input').forEach(function (input) {
      input.classList.remove('is-invalid');
    });
  }

  function bindEvents() {
    els.navLinks.forEach(function (link) {
      link.addEventListener('click', function () {
        setCategory(link.dataset.navCategory);
        document.getElementById('catalog').scrollIntoView({ behavior: 'smooth' });
      });
    });

    els.categoryPills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        setCategory(pill.dataset.category);
      });
    });

    els.searchFocusBtn.addEventListener('click', function () {
      els.searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(function () {
        els.searchInput.focus();
      }, 150);
    });

    els.searchInput.addEventListener('input', function () {
      state.query = els.searchInput.value;
      els.searchClearBtn.hidden = state.query.trim().length === 0;
      renderCatalog();
    });

    els.searchClearBtn.addEventListener('click', function () {
      state.query = '';
      els.searchInput.value = '';
      els.searchClearBtn.hidden = true;
      renderCatalog();
      els.searchInput.focus();
    });

    els.sortSelect.addEventListener('change', function () {
      state.sortBy = els.sortSelect.value;
      renderCatalog();
    });

    els.resetFiltersBtn.addEventListener('click', function () {
      state.query = '';
      state.sortBy = 'featured';
      els.searchInput.value = '';
      els.searchClearBtn.hidden = true;
      els.sortSelect.value = 'featured';
      setCategory('All');
    });

    els.heroFeaturedBtn.addEventListener('click', function () {
      openProductModal(PRODUCTS[0].id, els.heroFeaturedBtn);
    });

    els.openCartBtn.addEventListener('click', function () {
      openCartDrawer(els.openCartBtn);
    });

    els.closeCartBtn.addEventListener('click', function () {
      closeOverlays();
    });

    els.modalCloseBtn.addEventListener('click', function () {
      closeOverlays();
    });

    els.checkoutCloseBtn.addEventListener('click', function () {
      closeOverlays();
    });

    els.backdrop.addEventListener('click', function () {
      closeOverlays();
    });

    els.modalQtyDec.addEventListener('click', function () {
      state.modalQty = Math.max(1, state.modalQty - 1);
      els.modalQtyVal.textContent = String(state.modalQty);
    });

    els.modalQtyInc.addEventListener('click', function () {
      const product = PRODUCTS.find(function (p) {
        return p.id === state.activeProductId;
      });
      const maxStock = product ? product.stock : 10;
      state.modalQty = Math.min(maxStock, state.modalQty + 1);
      els.modalQtyVal.textContent = String(state.modalQty);
    });

    els.modalAddBtn.addEventListener('click', function () {
      const product = PRODUCTS.find(function (p) {
        return p.id === state.activeProductId;
      });
      if (!product) return;
      handleAddToCart(product, state.modalVariant, state.modalQty);
      closeOverlays();
    });

    els.promoForm.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!els.promoInput.value.trim() && state.promoCode) {
        state.promoCode = '';
        saveStorage(PROMO_STORAGE_KEY, '');
        els.promoFeedback.textContent = 'Promo code removed.';
        els.promoFeedback.classList.remove('is-error');
        renderCart();
        return;
      }
      const result = Store.validatePromoCode(els.promoInput.value);
      els.promoFeedback.textContent = result.message;
      els.promoFeedback.classList.toggle('is-error', !result.valid);
      if (result.valid) {
        state.promoCode = result.promo.code;
        saveStorage(PROMO_STORAGE_KEY, state.promoCode);
        renderCart();
      }
    });

    els.openCheckoutBtn.addEventListener('click', function () {
      openCheckoutModal(els.openCheckoutBtn);
    });

    els.checkoutForm.addEventListener('input', function (event) {
      const input = event.target;
      if (!input || !input.name) return;
      input.classList.remove('is-invalid');
      const errEl = els.checkoutForm.querySelector('[data-error-for="' + input.name + '"]');
      if (errEl) errEl.textContent = '';
    });

    els.checkoutForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const formData = new FormData(els.checkoutForm);
      const payload = {
        fullName: formData.get('fullName'),
        email: formData.get('email'),
        address: formData.get('address'),
        city: formData.get('city'),
        postalCode: formData.get('postalCode')
      };

      const validation = Store.validateCheckoutForm(payload);
      clearCheckoutErrors();

      if (!validation.valid) {
        Object.keys(validation.errors).forEach(function (field) {
          const input = els.checkoutForm.querySelector('[name="' + field + '"]');
          const errEl = els.checkoutForm.querySelector('[data-error-for="' + field + '"]');
          if (input) input.classList.add('is-invalid');
          if (errEl) errEl.textContent = validation.errors[field];
        });
        return;
      }

      const totals = Store.calculateCartTotals(state.cart, state.promoCode);
      const orderId = 'ORD-' + Math.floor(100000 + Math.random() * 900000);

      els.confirmedOrderId.textContent = orderId;
      els.confirmedOrderCopy.textContent =
        'Confirmation sent to ' +
        String(payload.email).trim() +
        ' for ' +
        totals.itemCount +
        (totals.itemCount === 1 ? ' object' : ' objects') +
        ' (' +
        Store.formatCurrency(totals.total) +
        ').';

      state.cart = [];
      state.promoCode = '';
      els.promoInput.value = '';
      els.promoFeedback.textContent = '';
      saveStorage(CART_STORAGE_KEY, state.cart);
      saveStorage(PROMO_STORAGE_KEY, state.promoCode);
      renderCart();
      renderCatalog();
      els.checkoutForm.reset();

      els.checkoutFormView.hidden = true;
      els.checkoutSuccessView.hidden = false;
    });

    els.continueShoppingBtn.addEventListener('click', function () {
      closeOverlays();
    });

    els.newsletterForm.addEventListener('submit', function (event) {
      event.preventDefault();
      const email = els.newsletterEmail.value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        els.newsletterFeedback.textContent = 'Please enter a valid email address.';
        els.newsletterFeedback.classList.add('is-error');
        return;
      }
      els.newsletterFeedback.textContent = 'Subscribed (' + email + '). Thank you for joining our studio notes.';
      els.newsletterFeedback.classList.remove('is-error');
      els.newsletterForm.reset();
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (!els.productModal.hidden || !els.cartDrawer.hidden || !els.checkoutModal.hidden) {
          closeOverlays();
        }
        return;
      }

      if (
        event.key === '/' &&
        document.activeElement &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName)
      ) {
        event.preventDefault();
        els.searchInput.focus();
      }
    });
  }

  function init() {
    updateCategoryCounts();
    renderCatalog();
    renderCart();
    bindEvents();
  }

  init();
})();
