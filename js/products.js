(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  } else {
    root.MorrowCatalog = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const PRODUCTS = [
    {
      id: 'pour-over-set',
      name: 'Stoneware Pour-Over Set',
      category: 'Ceramics',
      price: 48,
      rating: 4.9,
      reviews: 124,
      badge: 'Bestseller',
      image: './assets/images/pour-over.webp',
      alt: 'Speckled cream ceramic pour-over coffee dripper resting on a matching carafe',
      summary: 'Hand-glazed cone dripper and carafe for clean morning extraction.',
      description:
        'Wheel-thrown in small batches from iron-rich stoneware with a matte oatmeal speckle glaze. Spiral interior ribs regulate flow rate for balanced sweetness and clarity.',
      variants: ['Oatmeal Speckle', 'Raw Clay', 'Charcoal Glaze'],
      specs: {
        Capacity: '500 ml (2 cups)',
        Material: 'High-fire stoneware',
        Origin: 'Kyoto / Small-batch kiln',
        Care: 'Dishwasher safe'
      },
      stock: 14,
      featuredOrder: 1
    },
    {
      id: 'brass-task-lamp',
      name: 'Articulated Brass Desk Lamp',
      category: 'Workspace',
      price: 135,
      rating: 4.8,
      reviews: 89,
      badge: 'New',
      image: './assets/images/desk-lamp.webp',
      alt: 'Matte black and brushed brass articulated architectural desk lamp',
      summary: 'Weighted steel base with warm 2700K glare-free task illumination.',
      description:
        'Precision-machined brass knuckles hold their position smoothly without springs or exposed cables. Includes an integrated rotary dimmer and high-CRI warm LED module.',
      variants: ['Matte Black / Brass', 'Warm Stone / Brass'],
      specs: {
        Dimensions: '44 cm H × 16 cm base',
        Material: 'Powder-coated steel & solid brass',
        Light: '2700K · 95+ CRI · Dimmable',
        Cable: '2.0 m braided linen cord'
      },
      stock: 9,
      featuredOrder: 2
    },
    {
      id: 'waxed-daypack',
      name: 'Waxed Canvas Daypack',
      category: 'Carry',
      price: 118,
      rating: 4.9,
      reviews: 152,
      badge: 'Bestseller',
      image: './assets/images/daypack.webp',
      alt: 'Olive waxed canvas everyday backpack with cognac leather straps',
      summary: 'Weather-resistant 18oz dry-waxed canvas with 16-inch laptop sleeve.',
      description:
        'Built for daily commutes and weekend departures. Cut from Halley Stevensons dry-waxed cotton with full-grain vegetable-tanned bridle straps and solid cast brass hardware.',
      variants: ['Olive / Cognac', 'Slate / Black', 'Sand / Natural'],
      specs: {
        Volume: '20 Liters',
        Material: '18oz dry-waxed Scottish canvas',
        Laptop: 'Padded sleeve up to 16"',
        Weight: '940 g'
      },
      stock: 11,
      featuredOrder: 3
    },
    {
      id: 'walnut-monitor-riser',
      name: 'Walnut Monitor Shelf',
      category: 'Workspace',
      price: 92,
      rating: 4.7,
      reviews: 67,
      badge: null,
      image: './assets/images/monitor-riser.webp',
      alt: 'Solid oiled American walnut monitor stand with matte black aluminum legs',
      summary: 'Solid oiled walnut deck that elevates screens and tucks keyboards away.',
      description:
        'Milled from FSC-certified American black walnut and finished with hand-rubbed plant oil. Raises displays to ergonomic eye level while creating tucked storage underneath.',
      variants: ['American Walnut', 'Natural White Oak'],
      specs: {
        Dimensions: '62 cm W × 23 cm D × 11 cm H',
        Material: 'Solid hardwood & anodized aluminum',
        Capacity: 'Up to 25 kg',
        Finish: 'Zero-VOC hardwax oil'
      },
      stock: 7,
      featuredOrder: 4
    },
    {
      id: 'matcha-bowl',
      name: 'Speckled Matcha Bowl',
      category: 'Ceramics',
      price: 38,
      rating: 4.9,
      reviews: 73,
      badge: null,
      image: './assets/images/matcha-bowl.webp',
      alt: 'Hand-thrown speckled oatmeal stoneware matcha chawan bowl',
      summary: 'Generous wide-base stoneware bowl crafted for whisking and sipping.',
      description:
        'Shaped with subtle thumb indentations for a grounded feel in both hands. A satin mineral interior makes bamboo whisking effortless and easy to rinse.',
      variants: ['Oatmeal', 'Moss Celadon'],
      specs: {
        Capacity: '420 ml',
        Material: 'Speckled stoneware',
        Diameter: '12.5 cm',
        Care: 'Hand wash recommended'
      },
      stock: 18,
      featuredOrder: 5
    },
    {
      id: 'leather-valet-tray',
      name: 'Full-Grain Desk Valet Tray',
      category: 'Carry',
      price: 42,
      rating: 4.8,
      reviews: 108,
      badge: 'Low Stock',
      image: './assets/images/valet-tray.webp',
      alt: 'Cognac vegetable-tanned leather snap-corner catchall tray',
      summary: 'Snap-corner saddle leather catchall that packs flat for travel.',
      description:
        'Cut from 2.2 mm Italian vegetable-tanned shoulder leather that develops a rich amber patina over years of daily use. Solid brass snaps let it fold flat in a carry-on.',
      variants: ['Cognac', 'Espresso', 'Natural Tan'],
      specs: {
        Dimensions: '18 cm × 18 cm × 3.5 cm',
        Material: 'Full-grain Tuscan leather',
        Hardware: 'Solid brass corner snaps',
        Packing: 'Folds completely flat'
      },
      stock: 4,
      featuredOrder: 6
    },
    {
      id: 'machined-pen-dock',
      name: 'Machined Pen & Desk Dock',
      category: 'Workspace',
      price: 64,
      rating: 4.9,
      reviews: 95,
      badge: 'New',
      image: './assets/images/machined-pen.webp',
      alt: 'Bead-blasted titanium pen standing upright in a matte black desk dock',
      summary: 'Grade-5 titanium rollerball pen balanced in a weighted aluminum stand.',
      description:
        'CNC-turned from solid Grade-5 titanium with micro-grooved grip rings and zero tip rattle. Ships with a ceramic rollerball cartridge and silicone-footed desk dock.',
      variants: ['Bead-Blasted Titanium', 'Matte Black Anodized'],
      specs: {
        Length: '138 mm · 32 g pen',
        Material: 'Grade-5 titanium & 6061 aluminum',
        Refill: 'Standard Schmidt P8126',
        Dock: '140 g weighted base'
      },
      stock: 12,
      featuredOrder: 7
    },
    {
      id: 'insulated-tumbler',
      name: 'Cork-Base Travel Tumbler',
      category: 'Carry',
      price: 34,
      rating: 4.7,
      reviews: 141,
      badge: null,
      image: './assets/images/tumbler.webp',
      alt: 'Matte sage green insulated stainless steel travel tumbler with cork base',
      summary: 'Double-wall 12oz tumbler with silent cork coaster base and leakproof lid.',
      description:
        'Keeps pour-overs hot for 6 hours without metallic taste thanks to an inner ceramic-lined coating. The natural cork base sets down quietly on wood desks and tables.',
      variants: ['Sage Green', 'Warm Chalk', 'Obsidian'],
      specs: {
        Capacity: '355 ml (12 oz)',
        Material: '18/8 steel, ceramic coat & cork',
        Dimensions: 'Fits standard cup holders',
        Care: 'Hand wash body, dishwasher-safe lid'
      },
      stock: 22,
      featuredOrder: 8
    }
  ];

  return {
    PRODUCTS: PRODUCTS
  };
});
