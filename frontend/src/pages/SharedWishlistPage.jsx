import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ProductCard from '../components/product/ProductCard';

export default function SharedWishlistPage() {
  const { token } = useParams();
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api.get(`/wishlist/shared/${token}`).then(r => setItems(r.data.data.wishlist.products || [])).catch(() => setError('Wishlist not found or private.')); }, [token]);
  return <section className="section-space"><div className="container-premium"><p className="eyebrow">Shared Wishlist</p><h1 className="mt-3 font-heading text-4xl text-ink sm:text-5xl">A curated gift selection</h1>
    {error ? <div className="mt-8 rounded-premium border border-line bg-surface p-10 text-center text-muted">{error} <Link to="/shop" className="text-ink hover:text-accent">Explore gifts</Link></div> :
    <div className="mt-10 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">{items.map(p => <ProductCard key={p._id} product={p} />)}{!items.length && <div className="col-span-full text-muted">No items in this wishlist.</div>}</div>}
  </div></section>;
}
