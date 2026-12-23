export const products = [
  {
    id: 'p1',
    name: 'Personalized Memory Frame',
    slug: 'personalized-memory-frame',
    category: 'Personalized Gifts',
    subcategory: 'Photo Gifts',
    occasion: ['Anniversary', 'Birthday'],
    color: 'Gold',
    price: 1499,
    compareAt: 1999,
    rating: 4.8,
    reviewsCount: 124,
    stock: 18,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80'],
    description: 'A refined keepsake frame crafted to preserve your most cherished moments with elegant personalization. Finished with premium materials and thoughtful detailing, it turns memories into a timeless display.',
    specifications: {
      Material: 'Metal & Glass',
      Size: '10 x 12 inches',
      Finish: 'Brushed Gold',
      Personalization: 'Name and date engraving'
    },
    variants: [
      {
        type: 'Size',
        options: ['8x10', '10x12']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Name', 'Special Date']
    },
    tags: ['personalized', 'bestseller', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p2',
    name: 'Artisan Celebration Hamper',
    slug: 'artisan-celebration-hamper',
    category: 'Gift Hampers',
    subcategory: 'Gourmet Hampers',
    occasion: ['Festive', 'Thank You', 'Corporate'],
    color: 'Brown',
    price: 2499,
    compareAt: 3199,
    rating: 4.9,
    reviewsCount: 86,
    stock: 12,
    badge: 'Premium',
    image: 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1200&q=80'],
    description: 'A thoughtfully curated hamper featuring artisanal treats, elegant packaging, and a warm celebratory feel. Designed for moments that deserve a generous, premium gesture.',
    specifications: {
      Contents: 'Gourmet snacks, candle, note card',
      Packaging: 'Premium gift box',
      Weight: '1.8 kg'
    },
    variants: [
      {
        type: 'Ribbon',
        options: ['Gold', 'Ivory']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Gift Message']
    },
    tags: ['premium', 'trending'],
    isBestseller: true,
    isNew: false,
    isFeatured: true,
    available: true
  },
  {
    id: 'p3',
    name: 'Golden Petal Jewellery Box',
    slug: 'golden-petal-jewellery-box',
    category: 'Jewellery',
    subcategory: 'Jewellery Storage',
    occasion: ['Wedding', 'Anniversary', 'Birthday'],
    color: 'Gold',
    price: 1899,
    compareAt: 2299,
    rating: 4.7,
    reviewsCount: 58,
    stock: 20,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?auto=format&fit=crop&w=1200&q=80'],
    description: 'An elegant jewellery box with delicate detailing, soft lining, and a refined silhouette. A beautiful gift for someone who treasures the little things.',
    specifications: {
      Material: 'Metal & Velvet',
      Compartments: '6',
      Color: 'Gold'
    },
    variants: [
      {
        type: 'Finish',
        options: ['Gold', 'Rose Gold']
      }
    ],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['new', 'premium'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p4',
    name: 'Serene Ceramic Vase Set',
    slug: 'serene-ceramic-vase-set',
    category: 'Home Decor',
    subcategory: 'Vases',
    occasion: ['Housewarming', 'Wedding'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.6,
    reviewsCount: 42,
    stock: 25,
    badge: 'Trending',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=1200&q=80'],
    description: 'Minimal ceramic vases that bring calm sophistication to any living space. Their sculptural form makes them a graceful gift for new homes and refined interiors.',
    specifications: {
      Material: 'Ceramic',
      Set: '2 pieces',
      Height: '8 in & 6 in'
    },
    variants: [
      {
        type: 'Color',
        options: ['White', 'Sand']
      }
    ],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['trending', 'decor'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p5',
    name: 'Cuddle Bloom Soft Toy',
    slug: 'cuddle-bloom-soft-toy',
    category: 'Soft Toys',
    subcategory: 'Plush Toys',
    occasion: ['Birthday', 'Baby Shower'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.8,
    reviewsCount: 73,
    stock: 30,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1559715541-5daf8a0296d0?auto=format&fit=crop&w=1200&q=80'],
    description: 'A plush, premium soft toy designed to bring comfort and smiles. Crafted with ultra-soft fabric and a charming finish for gifting all ages.',
    specifications: {
      Material: 'Premium plush',
      Height: '12 inches',
      Care: 'Surface clean'
    },
    variants: [
      {
        type: 'Size',
        options: ['Small', 'Medium']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Name Tag']
    },
    tags: ['kids', 'bestseller'],
    isBestseller: true,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p6',
    name: 'Signature Wedding Keepsake',
    slug: 'signature-wedding-keepsake',
    category: 'Wedding Gifts',
    subcategory: 'Keepsakes',
    occasion: ['Wedding'],
    color: 'Ivory',
    price: 3499,
    compareAt: 4299,
    rating: 4.9,
    reviewsCount: 39,
    stock: 10,
    badge: 'Premium',
    image: 'https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1522673607200-164d1b6ce486?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=1200&q=80'],
    description: 'A luxurious wedding gift crafted to honor a couple\'s new chapter. Elegant, meaningful, and beautifully packaged for a lasting impression.',
    specifications: {
      Material: 'Wood & Acrylic',
      Size: '12 x 10 inches',
      Packaging: 'Premium box'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Couple Names', 'Wedding Date']
    },
    tags: ['premium', 'wedding'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p7',
    name: 'Festive Glow Gift Box',
    slug: 'festive-glow-gift-box',
    category: 'Festival Gifts',
    subcategory: 'Festive Boxes',
    occasion: ['Festive', 'Housewarming'],
    color: 'Red',
    price: 1699,
    compareAt: 2199,
    rating: 4.7,
    reviewsCount: 51,
    stock: 22,
    badge: 'Festive',
    image: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1200&q=80'],
    description: 'A warm festive curation with premium accents, celebratory charm, and elegant packaging designed for joyful occasions.',
    specifications: {
      Contents: 'Decor candle, sweets, festive card',
      Packaging: 'Rigid gift box'
    },
    variants: [
      {
        type: 'Card Style',
        options: ['Classic', 'Modern']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Greeting Message']
    },
    tags: ['festival', 'trending'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p8',
    name: 'Executive Desk Elegance Kit',
    slug: 'executive-desk-elegance-kit',
    category: 'Corporate Gifts',
    subcategory: 'Desk Accessories',
    occasion: ['Corporate', 'Thank You'],
    color: 'Black',
    price: 2199,
    compareAt: 2799,
    rating: 4.5,
    reviewsCount: 34,
    stock: 16,
    badge: 'Corporate',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1512909006721-3d6018887383?auto=format&fit=crop&w=1200&q=80'],
    description: 'A polished corporate gift set designed for professional appreciation. Refined, useful, and presented with understated luxury.',
    specifications: {
      Includes: 'Notebook, pen, card holder',
      Material: 'Faux leather & metal'
    },
    variants: [
      {
        type: 'Color',
        options: ['Black', 'Tan']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Company/Name Engraving']
    },
    tags: ['corporate'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p9',
    name: 'Little Wonder Birthday Kit',
    slug: 'little-wonder-birthday-kit',
    category: 'Kids Gifts',
    subcategory: 'Gift Sets',
    occasion: ['Birthday'],
    color: 'Blue',
    price: 799,
    compareAt: 999,
    rating: 4.6,
    reviewsCount: 47,
    stock: 28,
    badge: 'Kids Pick',
    image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?auto=format&fit=crop&w=1200&q=80'],
    description: 'A playful birthday bundle packed with delight for little celebrants. Colorful, cheerful, and thoughtfully assembled.',
    specifications: {
      Age: '3+ years',
      Contents: 'Toy, card, treats pouch'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Child Name']
    },
    tags: ['kids'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p10',
    name: 'Blush Anniversary Candle Duo',
    slug: 'blush-anniversary-candle-duo',
    category: 'Anniversary Gifts',
    subcategory: 'Candles',
    occasion: ['Anniversary'],
    color: 'Pink',
    price: 499,
    compareAt: 699,
    rating: 4.4,
    reviewsCount: 29,
    stock: 35,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1518199266791-5375a83190b7?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1200&q=80'],
    description: 'A romantic candle duo that sets the mood for intimate celebrations. Soft fragrance, elegant jars, and beautiful gifting appeal.',
    specifications: {
      BurnTime: '18 hours each',
      Wax: 'Soy blend',
      Fragrance: 'Rose & Vanilla'
    },
    variants: [
      {
        type: 'Fragrance',
        options: ['Rose & Vanilla', 'Amber Musk']
      }
    ],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['under499', 'anniversary'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p11',
    name: 'Custom Name Charm Bracelet',
    slug: 'custom-name-charm-bracelet',
    category: 'Personalized Gifts',
    subcategory: 'Jewellery',
    occasion: ['Birthday', 'Anniversary'],
    color: 'Silver',
    price: 1199,
    compareAt: 1499,
    rating: 4.7,
    reviewsCount: 66,
    stock: 14,
    badge: 'Personalized',
    image: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1611591437281-460bfbe1220a?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80'],
    description: 'A delicate personalized bracelet designed to carry a name close to heart. Elegant, meaningful, and perfect for everyday wear.',
    specifications: {
      Material: 'Stainless steel',
      Finish: 'Silver',
      Adjustable: 'Yes'
    },
    variants: [
      {
        type: 'Finish',
        options: ['Silver', 'Gold']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Name/Initials']
    },
    tags: ['personalized', 'trending'],
    isBestseller: true,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p12',
    name: 'Luxe Floral Birthday Bouquet Box',
    slug: 'luxe-floral-birthday-bouquet-box',
    category: 'Birthday Gifts',
    subcategory: 'Flowers & Boxes',
    occasion: ['Birthday'],
    color: 'Pink',
    price: 1599,
    compareAt: 1999,
    rating: 4.8,
    reviewsCount: 91,
    stock: 19,
    badge: 'Bestseller',
    image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=1200&q=80'],
    description: 'An elegant floral gift box that makes birthdays feel truly unforgettable. Premium blooms and refined presentation in one beautiful gesture.',
    specifications: {
      Arrangement: 'Preserved florals',
      Box: 'Premium rigid box',
      Size: 'Medium'
    },
    variants: [
      {
        type: 'Color Theme',
        options: ['Blush', 'Ruby']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Birthday Message']
    },
    tags: ['birthday', 'bestseller'],
    isBestseller: true,
    isNew: false,
    isFeatured: true,
    available: true
  },
  {
    id: 'p13',
    name: 'Midnight Aura Perfume Gift Set',
    slug: 'midnight-aura-perfume-gift-set',
    category: 'Premium Gifts',
    subcategory: 'Fragrance',
    occasion: ['Anniversary', 'Birthday', 'Thank You'],
    color: 'Black',
    price: 2999,
    compareAt: 3699,
    rating: 4.9,
    reviewsCount: 52,
    stock: 11,
    badge: 'Premium',
    image: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=1200&q=80'],
    description: 'A luxurious fragrance gift set with a captivating profile and premium presentation. Designed for unforgettable gifting moments.',
    specifications: {
      Volume: '100ml + 15ml',
      Notes: 'Amber, musk, bergamot',
      Packaging: 'Luxury box'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Gift Note']
    },
    tags: ['premium', 'trending'],
    isBestseller: true,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p14',
    name: 'Handcrafted Terracotta Decor Pair',
    slug: 'handcrafted-terracotta-decor-pair',
    category: 'Home Decor',
    subcategory: 'Art Pieces',
    occasion: ['Housewarming', 'Festive'],
    color: 'Brown',
    price: 1099,
    compareAt: 1399,
    rating: 4.5,
    reviewsCount: 24,
    stock: 17,
    badge: 'Handcrafted',
    image: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=1200&q=80'],
    description: 'Warm, handcrafted decor pieces that add earthy elegance to modern homes. A thoughtful housewarming gift with artisanal character.',
    specifications: {
      Material: 'Terracotta',
      Set: '2 pieces',
      Finish: 'Matte'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['decor'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p15',
    name: 'Velvet Promise Ring Box',
    slug: 'velvet-promise-ring-box',
    category: 'Jewellery',
    subcategory: 'Rings',
    occasion: ['Anniversary', 'Wedding'],
    color: 'Red',
    price: 2499,
    compareAt: 2999,
    rating: 4.8,
    reviewsCount: 33,
    stock: 8,
    badge: 'Premium',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1605100804763-247f67b3557e?auto=format&fit=crop&w=1200&q=80', 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=1200&q=80'],
    description: 'A refined ring presentation with a luxurious velvet finish, perfect for promises, anniversaries, and heartfelt milestones.',
    specifications: {
      Material: 'Velvet & Alloy',
      Size: 'Standard',
      Packaging: 'Gift box included'
    },
    variants: [
      {
        type: 'Size',
        options: ['6', '7', '8']
      }
    ],
    personalization: {
      allowed: true,
      fields: ['Initials Engraving']
    },
    tags: ['premium', 'anniversary'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p16',
    name: 'Celebration Snack Treasure',
    slug: 'celebration-snack-treasure',
    category: 'Gift Hampers',
    subcategory: 'Snack Hampers',
    occasion: ['Birthday', 'Thank You', 'Festive'],
    color: 'Gold',
    price: 1399,
    compareAt: 1699,
    rating: 4.6,
    reviewsCount: 41,
    stock: 20,
    badge: 'Popular',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=1200&q=80'],
    description: 'A delightful assortment of premium snacks in a festive keepsake box, perfect for cheerful celebrations and thoughtful thank-yous.',
    specifications: {
      Contents: 'Assorted gourmet snacks',
      Weight: '1.2 kg'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Gift Message']
    },
    tags: ['trending'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p101',
    name: 'Neon Birthday Surprise Box',
    slug: 'neon-birthday-surprise-box',
    category: 'Birthday Gifts',
    subcategory: 'Birthday Gifts',
    occasion: ['Birthday'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 12,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo birthday gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Birthday Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p102',
    name: 'Confetti Celebration Candle',
    slug: 'confetti-celebration-candle',
    category: 'Birthday Gifts',
    subcategory: 'Birthday Gifts',
    occasion: ['Birthday'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 17,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo birthday gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Birthday Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p103',
    name: 'Birthday Memory Scrap Kit',
    slug: 'birthday-memory-scrap-kit',
    category: 'Birthday Gifts',
    subcategory: 'Birthday Gifts',
    occasion: ['Birthday'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 22,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo birthday gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Birthday Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p104',
    name: 'Balloon Joy Gift Set',
    slug: 'balloon-joy-gift-set',
    category: 'Birthday Gifts',
    subcategory: 'Birthday Gifts',
    occasion: ['Birthday'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 27,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1531956531700-dc0ee0f1f9a5?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1531956531700-dc0ee0f1f9a5?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo birthday gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Birthday Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p105',
    name: 'Rosewood Couple Keepsake',
    slug: 'rosewood-couple-keepsake',
    category: 'Anniversary Gifts',
    subcategory: 'Anniversary Gifts',
    occasion: ['Anniversary'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 15,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo anniversary gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Anniversary Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p106',
    name: 'Starlight Date Night Hamper',
    slug: 'starlight-date-night-hamper',
    category: 'Anniversary Gifts',
    subcategory: 'Anniversary Gifts',
    occasion: ['Anniversary'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 20,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo anniversary gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Anniversary Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p107',
    name: 'Anniversary Love Letter Frame',
    slug: 'anniversary-love-letter-frame',
    category: 'Anniversary Gifts',
    subcategory: 'Anniversary Gifts',
    occasion: ['Anniversary'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 25,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo anniversary gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Anniversary Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p108',
    name: 'Golden Promise Duo',
    slug: 'golden-promise-duo',
    category: 'Anniversary Gifts',
    subcategory: 'Anniversary Gifts',
    occasion: ['Anniversary'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 30,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1455659817273-f96807779a8a?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo anniversary gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Anniversary Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p109',
    name: 'Custom Name Acrylic Lamp',
    slug: 'custom-name-acrylic-lamp',
    category: 'Personalized Gifts',
    subcategory: 'Personalized Gifts',
    occasion: ['Birthday'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 18,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo personalized gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Personalized Gifts'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Name']
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p110',
    name: 'Engraved Photo Keychain',
    slug: 'engraved-photo-keychain',
    category: 'Personalized Gifts',
    subcategory: 'Personalized Gifts',
    occasion: ['Birthday'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 23,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo personalized gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Personalized Gifts'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Name']
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p111',
    name: 'Personalized Story Cushion',
    slug: 'personalized-story-cushion',
    category: 'Personalized Gifts',
    subcategory: 'Personalized Gifts',
    occasion: ['Birthday'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 28,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo personalized gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Personalized Gifts'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Name']
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p112',
    name: 'Monogram Keepsake Tray',
    slug: 'monogram-keepsake-tray',
    category: 'Personalized Gifts',
    subcategory: 'Personalized Gifts',
    occasion: ['Birthday'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 33,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1519682337058-a94d519337bc?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo personalized gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Personalized Gifts'
    },
    variants: [],
    personalization: {
      allowed: true,
      fields: ['Name']
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p113',
    name: 'Executive Bamboo Desk Set',
    slug: 'executive-bamboo-desk-set',
    category: 'Corporate Gifts',
    subcategory: 'Corporate Gifts',
    occasion: ['Corporate'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 21,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1489515217757-5fd1be406fef?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1563901935883-cb61f5d49be4?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo corporate gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Corporate Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p114',
    name: 'Branded Appreciation Hamper',
    slug: 'branded-appreciation-hamper',
    category: 'Corporate Gifts',
    subcategory: 'Corporate Gifts',
    occasion: ['Corporate'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 26,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo corporate gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Corporate Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p115',
    name: 'Modern Workspace Organizer',
    slug: 'modern-workspace-organizer',
    category: 'Corporate Gifts',
    subcategory: 'Corporate Gifts',
    occasion: ['Corporate'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 31,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo corporate gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Corporate Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p116',
    name: 'Premium Client Thank You Box',
    slug: 'premium-client-thank-you-box',
    category: 'Corporate Gifts',
    subcategory: 'Corporate Gifts',
    occasion: ['Corporate'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 36,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo corporate gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Corporate Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p117',
    name: 'Minimal Aura Table Vase',
    slug: 'minimal-aura-table-vase',
    category: 'Home Decor',
    subcategory: 'Home Decor',
    occasion: ['Housewarming'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 24,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo home decor curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Home Decor'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p118',
    name: 'Boho Wall Accent Set',
    slug: 'boho-wall-accent-set',
    category: 'Home Decor',
    subcategory: 'Home Decor',
    occasion: ['Housewarming'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 29,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1616046229478-9901c5536a45?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo home decor curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Home Decor'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p119',
    name: 'Marble Glow Candle Stand',
    slug: 'marble-glow-candle-stand',
    category: 'Home Decor',
    subcategory: 'Home Decor',
    occasion: ['Housewarming'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 34,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo home decor curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Home Decor'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p120',
    name: 'Linen Texture Decor Trio',
    slug: 'linen-texture-decor-trio',
    category: 'Home Decor',
    subcategory: 'Home Decor',
    occasion: ['Housewarming'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 39,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo home decor curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Home Decor'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p121',
    name: 'Cloud Hug Bunny Plush',
    slug: 'cloud-hug-bunny-plush',
    category: 'Soft Toys',
    subcategory: 'Soft Toys',
    occasion: ['Birthday'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 27,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1559454403-b8fb88521f11?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo soft toys curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Soft Toys'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p122',
    name: 'Dreamy Bear Comfort Toy',
    slug: 'dreamy-bear-comfort-toy',
    category: 'Soft Toys',
    subcategory: 'Soft Toys',
    occasion: ['Birthday'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 32,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo soft toys curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Soft Toys'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p123',
    name: 'Pastel Elephant Cuddle Pal',
    slug: 'pastel-elephant-cuddle-pal',
    category: 'Soft Toys',
    subcategory: 'Soft Toys',
    occasion: ['Birthday'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 37,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo soft toys curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Soft Toys'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p124',
    name: 'Starry Dino Plush Friend',
    slug: 'starry-dino-plush-friend',
    category: 'Soft Toys',
    subcategory: 'Soft Toys',
    occasion: ['Birthday'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 42,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1563901935883-cb61f5d49be4?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1563901935883-cb61f5d49be4?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1576082866980-0fdfbc2a4876?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo soft toys curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Soft Toys'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p125',
    name: 'Pearl Drop Pendant',
    slug: 'pearl-drop-pendant',
    category: 'Jewellery',
    subcategory: 'Jewellery',
    occasion: ['Anniversary'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 30,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1535632066927-ab7c9ab60908?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1602523069642-1e3d3b8f47f4?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo jewellery curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Jewellery'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p126',
    name: 'Crystal Bloom Bracelet',
    slug: 'crystal-bloom-bracelet',
    category: 'Jewellery',
    subcategory: 'Jewellery',
    occasion: ['Anniversary'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 35,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1611652022419-a9419f74343d?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1472457897821-70d3819a0e24?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo jewellery curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Jewellery'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p127',
    name: 'Minimal Charm Ring',
    slug: 'minimal-charm-ring',
    category: 'Jewellery',
    subcategory: 'Jewellery',
    occasion: ['Anniversary'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 40,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1573408301185-9146fe634ad0?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo jewellery curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Jewellery'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p128',
    name: 'Moonstone Stud Gift Set',
    slug: 'moonstone-stud-gift-set',
    category: 'Jewellery',
    subcategory: 'Jewellery',
    occasion: ['Anniversary'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 45,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1599643478518-a784e5dc4c8f?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo jewellery curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Jewellery'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p129',
    name: 'Gourmet Delight Basket',
    slug: 'gourmet-delight-basket',
    category: 'Gift Hampers',
    subcategory: 'Gift Hampers',
    occasion: ['Festive'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 33,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1549488344-1f9b8d2bd1f3?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo gift hampers curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Gift Hampers'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p130',
    name: 'Tea & Treats Hamper',
    slug: 'tea-treats-hamper',
    category: 'Gift Hampers',
    subcategory: 'Gift Hampers',
    occasion: ['Festive'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 38,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1607344645866-009c320b63e0?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo gift hampers curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Gift Hampers'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p131',
    name: 'Celebration Snack Crate',
    slug: 'celebration-snack-crate',
    category: 'Gift Hampers',
    subcategory: 'Gift Hampers',
    occasion: ['Festive'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 43,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1515934751635-c81c6bc9a2d8?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo gift hampers curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Gift Hampers'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p132',
    name: 'Festive Indulgence Box',
    slug: 'festive-indulgence-box',
    category: 'Gift Hampers',
    subcategory: 'Gift Hampers',
    occasion: ['Festive'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 48,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1465495976277-4387d4b0b4c6?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo gift hampers curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Gift Hampers'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p133',
    name: 'Elegant Couple Toast Set',
    slug: 'elegant-couple-toast-set',
    category: 'Wedding Gifts',
    subcategory: 'Wedding Gifts',
    occasion: ['Wedding'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 36,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo wedding gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Wedding Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p134',
    name: 'Wedding Blessings Keepsake',
    slug: 'wedding-blessings-keepsake',
    category: 'Wedding Gifts',
    subcategory: 'Wedding Gifts',
    occasion: ['Wedding'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 41,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1516627145497-ae6968895b74?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo wedding gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Wedding Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p135',
    name: 'Ivory Floral Gift Chest',
    slug: 'ivory-floral-gift-chest',
    category: 'Wedding Gifts',
    subcategory: 'Wedding Gifts',
    occasion: ['Wedding'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 46,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1576082866980-0fdfbc2a4876?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1576082866980-0fdfbc2a4876?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo wedding gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Wedding Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p136',
    name: 'Mr & Mrs Memory Box',
    slug: 'mr-mrs-memory-box',
    category: 'Wedding Gifts',
    subcategory: 'Wedding Gifts',
    occasion: ['Wedding'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 51,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1602523069642-1e3d3b8f47f4?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1602523069642-1e3d3b8f47f4?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo wedding gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Wedding Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p137',
    name: 'Rainbow Art Activity Kit',
    slug: 'rainbow-art-activity-kit',
    category: 'Kids Gifts',
    subcategory: 'Kids Gifts',
    occasion: ['Birthday'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 39,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1472457897821-70d3819a0e24?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1472457897821-70d3819a0e24?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo kids gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Kids Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p138',
    name: 'Adventure Puzzle Gift Pack',
    slug: 'adventure-puzzle-gift-pack',
    category: 'Kids Gifts',
    subcategory: 'Kids Gifts',
    occasion: ['Birthday'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 44,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1523293182086-7651a899d37f?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1513885535751-8b9238bd345a?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo kids gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Kids Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p139',
    name: 'Mini Explorer Craft Box',
    slug: 'mini-explorer-craft-box',
    category: 'Kids Gifts',
    subcategory: 'Kids Gifts',
    occasion: ['Birthday'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 49,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1594035910387-fea47794261f?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1527529482837-4698179dc6ce?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo kids gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Kids Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p140',
    name: 'Happy Dino Play Set',
    slug: 'happy-dino-play-set',
    category: 'Kids Gifts',
    subcategory: 'Kids Gifts',
    occasion: ['Birthday'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 54,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1464349095431-e9a21285b5f3?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo kids gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Kids Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p141',
    name: 'Diwali Glow Gift Box',
    slug: 'diwali-glow-gift-box',
    category: 'Festival Gifts',
    subcategory: 'Festival Gifts',
    occasion: ['Festive'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 42,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1611085583191-a3b181a88401?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1531956531700-dc0ee0f1f9a5?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo festival gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Festival Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p142',
    name: 'Festive Sweet Harmony Hamper',
    slug: 'festive-sweet-harmony-hamper',
    category: 'Festival Gifts',
    subcategory: 'Festival Gifts',
    occasion: ['Festive'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 47,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1478146059778-26028b07395a?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo festival gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Festival Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p143',
    name: 'Traditional Celebration Set',
    slug: 'traditional-celebration-set',
    category: 'Festival Gifts',
    subcategory: 'Festival Gifts',
    occasion: ['Festive'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 52,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1526047932273-341f2a7631f9?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo festival gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Festival Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p144',
    name: 'Golden Lantern Gift Pack',
    slug: 'golden-lantern-gift-pack',
    category: 'Festival Gifts',
    subcategory: 'Festival Gifts',
    occasion: ['Festive'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 57,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1481391319762-47dff72954d9?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1519225421980-715cb0215aed?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo festival gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Festival Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  },
  {
    id: 'p145',
    name: 'Luxury Scent & Candle Set',
    slug: 'luxury-scent-candle-set',
    category: 'Premium Gifts',
    subcategory: 'Premium Gifts',
    occasion: ['Thank You'],
    color: 'Gold',
    price: 399,
    compareAt: 499,
    rating: 4.5,
    reviewsCount: 45,
    stock: 10,
    badge: 'Under 499',
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1455659817273-f96807779a8a?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo premium gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Premium Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new', 'under499'],
    isBestseller: false,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p146',
    name: 'Signature Premium Hamper',
    slug: 'signature-premium-hamper',
    category: 'Premium Gifts',
    subcategory: 'Premium Gifts',
    occasion: ['Thank You'],
    color: 'Pink',
    price: 899,
    compareAt: 1199,
    rating: 4.6,
    reviewsCount: 50,
    stock: 17,
    badge: 'New',
    image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1618220179428-22790b461013?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo premium gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Premium Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: true,
    isFeatured: true,
    available: true
  },
  {
    id: 'p147',
    name: 'Velvet Keepsake Collection',
    slug: 'velvet-keepsake-collection',
    category: 'Premium Gifts',
    subcategory: 'Premium Gifts',
    occasion: ['Thank You'],
    color: 'White',
    price: 1299,
    compareAt: 1599,
    rating: 4.7,
    reviewsCount: 55,
    stock: 24,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1513201099705-a9746e1e201f?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo premium gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Premium Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: true,
    isNew: true,
    isFeatured: false,
    available: true
  },
  {
    id: 'p148',
    name: 'Opulent Celebration Chest',
    slug: 'opulent-celebration-chest',
    category: 'Premium Gifts',
    subcategory: 'Premium Gifts',
    occasion: ['Thank You'],
    color: 'Black',
    price: 1599,
    compareAt: 1899,
    rating: 4.8,
    reviewsCount: 60,
    stock: 31,
    badge: 'Demo',
    image: 'https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80',
    images: ['https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=900&q=80', 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?auto=format&fit=crop&w=900&q=80'],
    description: 'A demo premium gifts curated for D-KartS, featuring a fresh presentation and premium gifting appeal.',
    specifications: {
      Material: 'Premium mix',
      Packaging: 'Gift-ready',
      Category: 'Premium Gifts'
    },
    variants: [],
    personalization: {
      allowed: false,
      fields: []
    },
    tags: ['demo', 'new'],
    isBestseller: false,
    isNew: false,
    isFeatured: false,
    available: true
  }
];

export const getProductBySlug = (slug) => products.find((p) => p.slug === slug);
export const getRelatedProducts = (product, limit = 4) =>
  products.filter((p) => p.id !== product.id && (p.category === product.category || p.occasion.some((o) => product.occasion.includes(o)))).slice(0, limit);
