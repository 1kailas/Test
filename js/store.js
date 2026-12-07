(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.MorrowStore = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const FREE_SHIPPING_THRESHOLD = 75;
  const STANDARD_SHIPPING_FEE = 8;
  const PROMO_CODES = {
    MORROW10: { code: 'MORROW10', rate: 0.1, label: '10% Studio Welcome' },
    CRAFT15: { code: 'CRAFT15', rate: 0.15, label: '15% Makers Discount' }
  };

  function filterAndSortProducts(products, options) {
    const opts = options || {};
    const category = opts.category || 'All';
    const query = String(opts.query || '').trim().toLowerCase();
    const sortBy = opts.sortBy || 'featured';

    const filtered = products.filter(function (product) {
      const matchesCategory = category === 'All' || product.category === category;
      if (!matchesCategory) return false;
      if (!query) return true;

      const haystack = [
        product.name,
        product.category,
        product.summary,
        product.description
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(query);
    });

    const sorted = filtered.slice();
    sorted.sort(function (a, b) {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'rating') return b.rating - a.rating || b.reviews - a.reviews;
      return (a.featuredOrder || 0) - (b.featuredOrder || 0);
    });

    return sorted;
  }

  function addItemToCart(cartItems, product, variant, quantity) {
    const qty = Math.max(1, Math.floor(Number(quantity) || 1));
    const chosenVariant =
      variant || (product.variants && product.variants[0]) || 'Standard';
    const maxStock = typeof product.stock === 'number' ? product.stock : 99;
    const next = cartItems.map(function (item) {
      return Object.assign({}, item);
    });

    const existing = next.find(function (item) {
      return item.id === product.id && item.variant === chosenVariant;
    });

    if (existing) {
      existing.quantity = Math.min(maxStock, existing.quantity + qty);
    } else {
      next.push({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        alt: product.alt || product.name,
        variant: chosenVariant,
        quantity: Math.min(maxStock, qty),
        stock: maxStock
      });
    }

    return next;
  }

  function updateCartItemQuantity(cartItems, id, variant, deltaOrValue, isAbsolute) {
    const next = [];
    for (let i = 0; i < cartItems.length; i += 1) {
      const item = cartItems[i];
      if (item.id === id && item.variant === variant) {
        const targetQty = isAbsolute
          ? Math.floor(Number(deltaOrValue) || 0)
          : item.quantity + Number(deltaOrValue || 0);
        if (targetQty > 0) {
          const maxStock = typeof item.stock === 'number' ? item.stock : 99;
          next.push(
            Object.assign({}, item, {
              quantity: Math.min(maxStock, targetQty)
            })
          );
        }
      } else {
        next.push(Object.assign({}, item));
      }
    }
    return next;
  }

  function removeCartItem(cartItems, id, variant) {
    return cartItems.filter(function (item) {
      return !(item.id === id && item.variant === variant);
    });
  }

  function validatePromoCode(rawCode) {
    const normalized = String(rawCode || '').trim().toUpperCase();
    if (!normalized) {
      return { valid: false, promo: null, message: 'Enter a promo code.' };
    }
    const found = PROMO_CODES[normalized];
    if (!found) {
      return {
        valid: false,
        promo: null,
        message: 'Code not recognized. Try MORROW10.'
      };
    }
    return {
      valid: true,
      promo: found,
      message: found.label + ' applied.'
    };
  }

  function calculateCartTotals(cartItems, promoCode) {
    let itemCount = 0;
    let subtotal = 0;

    for (let i = 0; i < cartItems.length; i += 1) {
      const item = cartItems[i];
      itemCount += item.quantity;
      subtotal += item.price * item.quantity;
    }

    subtotal = roundMoney(subtotal);

    const promoResult = promoCode ? validatePromoCode(promoCode) : { valid: false, promo: null };
    const discount =
      promoResult.valid && subtotal > 0
        ? roundMoney(subtotal * promoResult.promo.rate)
        : 0;
    const discountedSubtotal = Math.max(0, roundMoney(subtotal - discount));
    const freeShippingRemaining = Math.max(
      0,
      roundMoney(FREE_SHIPPING_THRESHOLD - discountedSubtotal)
    );
    const qualifiesForFreeShipping =
      discountedSubtotal >= FREE_SHIPPING_THRESHOLD && itemCount > 0;
    const shipping =
      itemCount === 0 || qualifiesForFreeShipping ? 0 : STANDARD_SHIPPING_FEE;
    const total = roundMoney(discountedSubtotal + shipping);
    const shippingProgress =
      itemCount === 0
        ? 0
        : Math.min(100, Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100));

    return {
      itemCount: itemCount,
      subtotal: subtotal,
      discount: discount,
      promo: promoResult.valid ? promoResult.promo : null,
      shipping: shipping,
      total: total,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      freeShippingRemaining: freeShippingRemaining,
      qualifiesForFreeShipping: qualifiesForFreeShipping,
      shippingProgress: shippingProgress
    };
  }

  function validateCheckoutForm(data) {
    const errors = {};
    const form = data || {};
    const fullName = String(form.fullName || '').trim();
    const email = String(form.email || '').trim();
    const address = String(form.address || '').trim();
    const city = String(form.city || '').trim();
    const postalCode = String(form.postalCode || '').trim();

    if (fullName.length < 2) {
      errors.fullName = 'Please enter your full name.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = 'Please enter a valid email address.';
    }
    if (address.length < 5) {
      errors.address = 'Please enter your street address.';
    }
    if (city.length < 2) {
      errors.city = 'Please enter your city.';
    }
    if (postalCode.length < 3) {
      errors.postalCode = 'Please enter a valid postal code.';
    }

    return {
      valid: Object.keys(errors).length === 0,
      errors: errors
    };
  }

  function formatCurrency(amount) {
    const num = Number(amount || 0);
    return Number.isInteger(num) ? '$' + num : '$' + num.toFixed(2);
  }

  function roundMoney(value) {
    return Math.round((value + Number.EPSILON) * 100) / 100;
  }

  return {
    FREE_SHIPPING_THRESHOLD: FREE_SHIPPING_THRESHOLD,
    STANDARD_SHIPPING_FEE: STANDARD_SHIPPING_FEE,
    PROMO_CODES: PROMO_CODES,
    filterAndSortProducts: filterAndSortProducts,
    addItemToCart: addItemToCart,
    updateCartItemQuantity: updateCartItemQuantity,
    removeCartItem: removeCartItem,
    validatePromoCode: validatePromoCode,
    calculateCartTotals: calculateCartTotals,
    validateCheckoutForm: validateCheckoutForm,
    formatCurrency: formatCurrency
  };
});
