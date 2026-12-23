export const CATEGORY_OPTIONS = [
  'Birthday Gifts','Anniversary Gifts','Personalized Gifts','Corporate Gifts','Home Decor','Soft Toys','Jewellery','Gift Hampers','Wedding Gifts','Kids Gifts','Festival Gifts','Premium Gifts'
];

export const OCCASION_OPTIONS = ['Birthday','Anniversary','Wedding','Housewarming','Festive','Thank You','Baby Shower','Corporate'];
export const COLOR_OPTIONS = ['Gold','Silver','Black','White','Pink','Red','Brown','Ivory','Blue'];
export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'newest', label: 'Newest' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'popularity', label: 'Popularity' },
  { value: 'rating', label: 'Top Rated' },
];

export function filterProducts(products, params) {
  const q = (params.q || '').toLowerCase().trim();
  const category = params.category || '';
  const recipient = (params.recipient || '').toLowerCase();
  const occasion = params.occasion || '';
  const minPrice = Number(params.minPrice || 0);
  const maxPrice = Number(params.maxPrice || 100000);
  const minRating = Number(params.minRating || 0);
  const color = params.color || '';
  const availability = params.availability || '';
  const filter = params.filter || '';
  const collection = params.collection || '';

  let result = products.filter((p) => {
    if (q) {
      const hay = `${p.name} ${p.category} ${p.subcategory} ${p.description} ${p.tags.join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (category && p.category !== category) return false;
    if (recipient) {
      const hay = `${p.name} ${p.category} ${p.subcategory || ''} ${(p.tags || []).join(' ')} ${p.description || ''}`.toLowerCase();
      if (!hay.includes(recipient.replace(/-/g, ' '))) return false;
    }
    if (occasion && !p.occasion.includes(occasion)) return false;
    if (p.price < minPrice || p.price > maxPrice) return false;
    if (minRating && p.rating < minRating) return false;
    if (color && p.color !== color) return false;
    if (availability === 'in-stock' && p.stock <= 0) return false;
    if (availability === 'out-of-stock' && p.stock > 0) return false;
    if (filter === 'bestsellers' && !p.isBestseller) return false;
    if (filter === 'trending' && !p.tags.includes('trending') && !p.isFeatured) return false;
    if (filter === 'new' && !p.isNew) return false;
    if (collection === 'premium' && p.price < 2000) return false;
    return true;
  });

  switch (params.sort) {
    case 'newest': result = [...result].sort((a, b) => Number(b.isNew) - Number(a.isNew) || b.price - a.price); break;
    case 'price-asc': result = [...result].sort((a, b) => a.price - b.price); break;
    case 'price-desc': result = [...result].sort((a, b) => b.price - a.price); break;
    case 'popularity': result = [...result].sort((a, b) => b.reviewsCount - a.reviewsCount); break;
    case 'rating': result = [...result].sort((a, b) => b.rating - a.rating); break;
    default: result = [...result].sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured) || Number(b.isBestseller) - Number(a.isBestseller));
  }
  return result;
}

export function paginate(items, page = 1, perPage = 9) {
  const total = items.length;
  const totalPages = Math.max(1, Math.ceil(total / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * perPage;
  return { items: items.slice(start, start + perPage), total, totalPages, page: safePage };
}
