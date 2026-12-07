'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const { PRODUCTS } = require('../js/products.js');
const Store = require('../js/store.js');

test('catalog contains 8 valid products with existing local images', () => {
  assert.equal(PRODUCTS.length, 8);
  const rootDir = path.resolve(__dirname, '..');

  for (const product of PRODUCTS) {
    assert.ok(product.id);
    assert.ok(product.name);
    assert.ok(product.price > 0);
    assert.ok(Array.isArray(product.variants) && product.variants.length > 0);
    const relImg = product.image.replace(/^\.\//, '');
    assert.ok(
      fs.existsSync(path.join(rootDir, relImg)),
      `Missing product image: ${product.image}`
    );
  }
});

test('filterAndSortProducts filters by category and search query', () => {
  const ceramics = Store.filterAndSortProducts(PRODUCTS, { category: 'Ceramics' });
  assert.equal(ceramics.length, 2);
  assert.ok(ceramics.every((p) => p.category === 'Ceramics'));

  const searchWalnut = Store.filterAndSortProducts(PRODUCTS, { query: 'walnut' });
  assert.equal(searchWalnut.length, 1);
  assert.equal(searchWalnut[0].id, 'walnut-monitor-riser');
});

test('filterAndSortProducts sorts by price ascending and descending', () => {
  const asc = Store.filterAndSortProducts(PRODUCTS, { sortBy: 'price-asc' });
  for (let i = 1; i < asc.length; i += 1) {
    assert.ok(asc[i].price >= asc[i - 1].price);
  }

  const desc = Store.filterAndSortProducts(PRODUCTS, { sortBy: 'price-desc' });
  for (let i = 1; i < desc.length; i += 1) {
    assert.ok(desc[i].price <= desc[i - 1].price);
  }
});

test('cart mutations handle variants, stock caps, quantity updates, and removal', () => {
  const pourOver = PRODUCTS.find((p) => p.id === 'pour-over-set');
  let cart = [];

  cart = Store.addItemToCart(cart, pourOver, 'Oatmeal Speckle', 1);
  cart = Store.addItemToCart(cart, pourOver, 'Oatmeal Speckle', 2);
  cart = Store.addItemToCart(cart, pourOver, 'Raw Clay', 1);

  assert.equal(cart.length, 2);
  assert.equal(cart[0].quantity, 3);
  assert.equal(cart[1].quantity, 1);

  cart = Store.updateCartItemQuantity(cart, pourOver.id, 'Oatmeal Speckle', -1, false);
  assert.equal(cart[0].quantity, 2);

  cart = Store.updateCartItemQuantity(cart, pourOver.id, 'Raw Clay', -1, false);
  assert.equal(cart.length, 1);

  cart = Store.removeCartItem(cart, pourOver.id, 'Oatmeal Speckle');
  assert.equal(cart.length, 0);
});

test('calculateCartTotals handles free shipping threshold and promo discounts', () => {
  const tumbler = PRODUCTS.find((p) => p.id === 'insulated-tumbler'); // $34
  const lamp = PRODUCTS.find((p) => p.id === 'brass-task-lamp'); // $135

  const emptyTotals = Store.calculateCartTotals([], 'MORROW10');
  assert.equal(emptyTotals.itemCount, 0);
  assert.equal(emptyTotals.total, 0);
  assert.equal(emptyTotals.shipping, 0);

  // Under $75 threshold: $34 + $8 shipping = $42
  const singleCart = Store.addItemToCart([], tumbler, 'Sage Green', 1);
  const underTotals = Store.calculateCartTotals(singleCart, '');
  assert.equal(underTotals.subtotal, 34);
  assert.equal(underTotals.shipping, Store.STANDARD_SHIPPING_FEE);
  assert.equal(underTotals.qualifiesForFreeShipping, false);
  assert.equal(underTotals.freeShippingRemaining, 41);
  assert.equal(underTotals.total, 42);

  // Over $75 with 10% promo: $135 - $13.50 = $121.50, free shipping
  const freeCart = Store.addItemToCart([], lamp, 'Matte Black / Brass', 1);
  const promoTotals = Store.calculateCartTotals(freeCart, 'morrow10');
  assert.equal(promoTotals.subtotal, 135);
  assert.equal(promoTotals.discount, 13.5);
  assert.equal(promoTotals.shipping, 0);
  assert.equal(promoTotals.qualifiesForFreeShipping, true);
  assert.equal(promoTotals.total, 121.5);
});

test('validatePromoCode and validateCheckoutForm return clear validation states', () => {
  assert.equal(Store.validatePromoCode('CRAFT15').valid, true);
  assert.equal(Store.validatePromoCode('INVALID').valid, false);

  const badCheckout = Store.validateCheckoutForm({
    fullName: 'A',
    email: 'not-an-email',
    address: '12',
    city: '',
    postalCode: '1'
  });
  assert.equal(badCheckout.valid, false);
  assert.equal(Object.keys(badCheckout.errors).length, 5);

  const goodCheckout = Store.validateCheckoutForm({
    fullName: 'Kailas T',
    email: 'kailas@example.com',
    address: '420 Oakwood Avenue',
    city: 'Portland',
    postalCode: '97205'
  });
  assert.equal(goodCheckout.valid, true);
});
