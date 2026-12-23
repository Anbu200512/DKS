import { useEffect, useState } from 'react';
import { ArrowRight, BadgeCheck, Sparkles, Star } from 'lucide-react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import SectionHeading from '../components/common/SectionHeading';
import ProductCard from '../components/product/ProductCard';
import RecipientCarousel from '../components/home/RecipientCarousel';
import InstagramGallery from '../components/gallery/InstagramGallery';
import { testimonials } from '../data/siteData';
import { products as fallbackProducts } from '../data/products';
import api from '../services/api';
import homeHeroBg from '../images/hero_banner/hero1.png';
import alternateHeroBg from '../images/hero_banner/hero2.png';
import thirdHeroBg from '../images/hero_banner/hero3.png';
import birthdayCategoryImage from '../images/Category/birthday.png';
import anniversaryCategoryImage from '../images/Category/anniversary.png';
import corporateCategoryImage from '../images/Category/corporate.png';
import kidsCategoryImage from '../images/Category/kids.png';
import weddingCategoryImage from '../images/Category/wedding.png';
import personalizedCategoryImage from '../images/Category/Personalized.png';
import bulkOrdersBg from '../assets/bg.png';
import { handleImgError } from '../utils/image';

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] } }),
};

function Reveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div className={className} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} custom={delay}>
      {children}
    </motion.div>
  );
}





function HeroCarousel() {
  const [activeSlide, setActiveSlide] = useState(0);
  const slides = [
    {
      background: homeHeroBg,
      eyebrow: 'Made for the Ones You Love',
      title: <>A little gift. <span className="text-[#E6C57B]">A lot of love.</span></>,
      copy: 'Discover thoughtfully curated gifts for anniversaries, birthdays, and the little moments that deserve a heartfelt surprise.',
      primary: 'Shop Gifts',
      primaryTo: '/shop',
      secondary: 'Anniversary Gifts',
      secondaryTo: '/shop?category=anniversary-gifts',
    },
    {
      background: alternateHeroBg,
      eyebrow: 'Corporate Gifting',
      title: <>Gifts that bring <span className="text-[#E6C57B]">teams together.</span></>,
      copy: 'Create a memorable experience for your team and clients with custom hampers, thoughtful details, and coordinated delivery.',
      primary: 'Request a Quote',
      primaryTo: '/bulk-orders',
      secondary: 'Explore Gift Collections',
      secondaryTo: '/shop',
    },
    {
      background: thirdHeroBg,
      eyebrow: 'Personalized Gifts',
      title: <>Made personal. <span className="text-[#E6C57B]">Made memorable.</span></>,
      copy: 'Make every gesture uniquely theirs with personalized keepsakes, meaningful messages, and thoughtful finishing touches.',
      primary: 'Personalize a Gift',
      primaryTo: '/shop?category=personalized-gifts',
      secondary: 'Explore Gifts',
      secondaryTo: '/shop',
    },
  ];

  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide((current) => (current + 1) % slides.length), 5000);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const slide = slides[activeSlide];
  return (
    <section className="relative h-[390px] overflow-hidden bg-[#790D36] text-white sm:h-[360px] lg:h-[400px]">
      <div className="absolute inset-0">
        <AnimatePresence mode="sync" initial={false}>
          <motion.img key={slide.background} src={slide.background} alt="" className="absolute inset-0 h-full w-full object-cover object-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.7 }} onError={handleImgError} />
        </AnimatePresence>
        <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(39,5,19,0.72)_0%,rgba(89,8,38,0.52)_48%,rgba(50,14,29,0.68)_100%)] lg:hidden" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_20%,rgba(214,173,88,0.18),transparent_38%)] lg:hidden" />
        <div className="absolute inset-x-5 inset-y-3 rounded-[1.5rem] border border-[#D6AD58]/15 sm:inset-x-8 sm:inset-y-4 sm:rounded-[2rem]" />
        <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#D6AD58]/20 sm:-right-12 sm:-top-36 sm:h-96 sm:w-96" />
        <div className="absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-white/10 sm:-bottom-40 sm:-left-12 sm:h-96 sm:w-96" />
      </div>
      <div className="container-premium relative flex h-full items-center justify-start py-5 sm:py-6">
        <AnimatePresence mode="wait">
          <motion.div key={activeSlide} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -18 }} transition={{ duration: 0.45 }} className={`w-full pl-3 text-left sm:pl-6 ${activeSlide === 1 ? 'max-w-full sm:max-w-[58%] lg:max-w-[52%] lg:pl-12' : 'max-w-full sm:max-w-[58%] lg:max-w-[60%] lg:pl-12'}`}>
            <p className="eyebrow !text-[#E6C57B]">{slide.eyebrow}</p>
            <h1 className={`mt-5 font-heading text-3xl font-semibold leading-[1.05] [text-shadow:0_5px_28px_rgba(0,0,0,0.3)] sm:text-5xl lg:text-6xl ${activeSlide === 1 ? 'max-w-xl' : 'max-w-2xl'}`}>{slide.title}</h1>
            <p className="mt-6 max-w-2xl text-sm leading-7 text-white/85 sm:mt-7 sm:text-lg sm:leading-8">{slide.copy}</p>
            <div className="mt-8 flex flex-col items-start justify-start gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4">
              <Button as={Link} to={slide.primaryTo} className="w-full !bg-[#E6C57B] !text-[#30201C] hover:!bg-white sm:w-auto">{slide.primary} <ArrowRight size={16} /></Button>
              <Button as={Link} to={slide.secondaryTo} variant="secondary" className="w-full border-[#E6C57B]/60 bg-white/5 text-white hover:bg-white hover:text-[#30201C] sm:w-auto">{slide.secondary}</Button>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
      <div className="absolute bottom-3 left-1/2 z-20 flex -translate-x-1/2 gap-2" aria-label={`Banner ${activeSlide + 1} of ${slides.length}`}>
        {slides.map((item, index) => <button key={item.background} type="button" aria-label={`Show banner ${index + 1}`} onClick={() => setActiveSlide(index)} className={`h-2 rounded-full transition-all ${index === activeSlide ? 'w-7 bg-[#E6C57B]' : 'w-2 bg-white/60 hover:bg-white'}`} />)}
      </div>
    </section>
  );
}

function ProductSection({ id, eyebrow, title, copy, items, link, className = '', cardVariant = 'default', mobileScroll = false, mobileItemClassName = 'w-[74vw] min-w-[240px] max-w-[300px]' }) {
  return (
    <section id={id} className={`section-space ${className}`.trim()}>
      <div className="container-premium">
        <Reveal><SectionHeading eyebrow={eyebrow} title={title} copy={copy} actions={link ? <Link to={link} className="inline-flex items-center gap-2 text-sm font-medium text-ink transition hover:text-accent">View all <ArrowRight size={16} /></Link> : null} /></Reveal>
        {mobileScroll ? (
          <>
            <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory sm:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {items.map((p, i) => (
                <div key={p._id || p.id || p.slug || i} className={`${mobileItemClassName} shrink-0 snap-start`}>
                  <div className="h-full"><ProductCard product={p} variant={cardVariant} /></div>
                </div>
              ))}
            </div>
            <div className="hidden gap-6 sm:grid sm:grid-cols-2 xl:grid-cols-4">
              {items.map((p, i) => (
                <Reveal key={p._id || p.id || p.slug || i} delay={i}>
                  <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="h-full">
                    <ProductCard product={p} variant={cardVariant} />
                  </motion.div>
                </Reveal>
              ))}
            </div>
          </>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {items.map((p, i) => (
              <Reveal key={p._id || p.id || p.slug || i} delay={i}>
                <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="h-full">
                  <ProductCard product={p} variant={cardVariant} />
                </motion.div>
              </Reveal>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  const [email, setEmail] = useState('');
  const [homeProducts, setHomeProducts] = useState(fallbackProducts);
  const productCats = [
    { name: 'Birthday Gifts', slug: 'birthday-gifts', image: birthdayCategoryImage },
    { name: 'Anniversary Gifts', slug: 'anniversary-gifts', image: anniversaryCategoryImage },
    { name: 'Corporate Gifts', slug: 'corporate-gifts', image: corporateCategoryImage },
    { name: 'Kids Gifts', slug: 'kids-gifts', image: kidsCategoryImage },
    { name: 'Wedding Gifts', slug: 'wedding-gifts', image: weddingCategoryImage },
    { name: 'Personalized Gifts', slug: 'personalized-gifts', image: personalizedCategoryImage },
  ];
  const bestsellers = homeProducts.filter((p) => p.isBestseller).slice(0, 4);
  const newArrivals = homeProducts.filter((p) => p.isNew).slice(0, 4);
  const trending = homeProducts.filter((p) => (p.tags || []).includes('trending') || p.isFeatured).slice(0, 4);
  const personalized = homeProducts.filter((p) => (p.category?.name || p.category) === 'Personalized Gifts').slice(0, 4);
  const under499 = homeProducts.filter((p) => p.price <= 499).slice(0, 4);
  const premium = homeProducts.filter((p) => p.price >= 2000).slice(0, 4);
  const subscribe = async (e) => { e.preventDefault(); try { await api.post('/engagement/newsletter/subscribe', { email }); toast.success('Subscribed successfully'); setEmail(''); } catch (err) { toast.error(err.response?.data?.message || 'Subscription failed'); } };
  useEffect(() => {
    api.get('/products?limit=100').then(r => {
      const items = r.data?.data?.items || [];
      const merged = [...items, ...fallbackProducts.filter((fp) => !items.some((i) => (i.slug || i._id) === (fp.slug || fp.id)))];
      setHomeProducts(merged.length ? merged : fallbackProducts);
    }).catch(() => setHomeProducts(fallbackProducts));
  }, []);

  return (
    <>
      <HeroCarousel />

      <section className="section-space">
        <div className="container-premium">
          <Reveal><SectionHeading eyebrow="Shop by Category" title="Explore curated collections for every gifting moment." align="center" /></Reveal>
          <div className="mt-8 overflow-hidden md:hidden">
            <div className="flex w-max gap-3 pb-2 animate-[cat-scroll_28s_linear_infinite] hover:[animation-play-state:paused] motion-reduce:animate-none">
              {[...productCats, ...productCats].map((c, i) => (
                <div key={`${c.slug}-${i}`} className="w-[42vw] min-w-[150px] max-w-[180px] shrink-0" aria-hidden={i >= productCats.length ? 'true' : undefined}>
                  <Link to={`/shop?category=${encodeURIComponent(c.slug)}`} className={`group relative block overflow-hidden rounded-2xl border border-[#D6AD58]/50 bg-white pt-3 shadow-card transition duration-300 ${c.slug === 'birthday-gifts' ? 'ring-1 ring-accent/30' : ''}`}>
                    <img src={c.image} alt={i >= productCats.length ? '' : c.name} className="aspect-[4/4.5] h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" onError={handleImgError} />
                  </Link>
                  <p className="mt-2 text-center text-sm font-medium text-ink">{c.name}</p>
                </div>
              ))}
            </div>
            <style>{`@keyframes cat-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
          </div>
          <div className="mt-8 hidden gap-4 md:grid md:grid-cols-3 lg:grid-cols-6">
              {productCats.map((c, i) => (
                <Reveal key={c.slug} delay={i * 0.5}>
                  <Link to={`/shop?category=${encodeURIComponent(c.slug)}`} className={`group relative block overflow-hidden rounded-2xl border border-[#D6AD58]/50 bg-white pt-3 shadow-card transition duration-300 hover:-translate-y-1 hover:shadow-soft ${c.slug === 'birthday-gifts' ? 'ring-1 ring-accent/30' : ''}`}>
                    <img src={c.image} alt={c.name} className="aspect-square h-full w-full object-cover transition duration-700 group-hover:scale-110" loading="lazy" onError={handleImgError} />
                  </Link>
                  <p className="mt-3 text-center text-sm font-medium text-ink">{c.name}</p>
                </Reveal>
            ))}
          </div>
        </div>
      </section>


      <ProductSection eyebrow="Bestselling Gifts" title="Loved, gifted, and remembered." copy="Our most cherished picks, chosen by customers for moments that matter." items={bestsellers} link="/shop?filter=bestsellers" cardVariant="bestseller" mobileScroll mobileItemClassName="w-[46vw] min-w-[150px] max-w-[185px]" />
      <div className="bg-surface/50"><ProductSection eyebrow="New Arrivals" title="Fresh finds for thoughtful giving." copy="Discover newly curated gifts designed to surprise and delight." items={newArrivals} link="/shop?sort=newest" cardVariant="overlay" mobileScroll mobileItemClassName="w-[40vw] min-w-[135px] max-w-[165px]" /></div>
      <ProductSection eyebrow="Trending Gifts" title="What everyone is gifting now." copy="Popular selections that blend style, sentiment, and premium craftsmanship." items={trending} link="/shop?filter=trending" cardVariant="trending" mobileScroll mobileItemClassName="w-[36vw] min-w-[124px] max-w-[150px]" />

      <RecipientCarousel />

      <ProductSection eyebrow="Personalized Gifts" title="Make it unmistakably theirs." copy="Custom details turn a beautiful gift into a lasting memory." items={personalized} link="/shop?category=personalized-gifts" cardVariant="personalized" mobileScroll mobileItemClassName="w-[46vw] min-w-[150px] max-w-[185px]" />
      <div className="bg-surface/50"><ProductSection eyebrow="Gifts Under ₹499" title="Thoughtful gifting, beautifully priced." copy="Small gestures with premium charm, curated for everyday celebrations." items={under499} link="/shop?maxPrice=499" cardVariant="value" mobileScroll mobileItemClassName="w-[46vw] min-w-[150px] max-w-[185px]" /></div>
      <section className="section-space">
        <div className="container-premium">
          <Reveal>
            <div className="mb-10 flex flex-col gap-5 sm:mb-12 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-2xl">
                <p className="eyebrow">Premium Gift Collections</p>
                <h2 className="section-title">Luxury, wrapped with intention.</h2>
                <p className="section-copy">Elevated selections for moments that deserve something extraordinary.</p>
              </div>
              <Link to="/shop?collection=premium" className="inline-flex items-center gap-2 text-sm font-medium text-ink transition hover:text-accent">
                Explore Collection <ArrowRight size={16} />
              </Link>
            </div>
          </Reveal>
          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory sm:hidden [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {premium.map((p, i) => (
              <div key={p._id || p.id || p.slug || i} className="w-[46vw] min-w-[150px] max-w-[185px] shrink-0 snap-start">
                <ProductCard product={p} variant="premium" />
              </div>
            ))}
          </div>
          <div className="hidden gap-6 sm:grid sm:grid-cols-2 xl:grid-cols-4">
            {premium.map((p, i) => (
              <Reveal key={p._id || p.id || p.slug || i} delay={i}>
                <motion.div whileHover={{ y: -6 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="h-full">
                  <ProductCard product={p} variant="premium" />
                </motion.div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-premium">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-line text-white">
              <img src={bulkOrdersBg} alt="" className="absolute inset-0 h-full w-full object-cover"  onError={handleImgError} />
              <div className="absolute inset-0 bg-black/55" />
                <div className="relative grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-2 lg:p-14">
                  <div>
                    <p className="eyebrow !text-accent">Bulk Orders</p>
                    <h2 className="mt-3 font-heading text-3xl font-semibold leading-tight sm:text-5xl">Gifting at scale, made effortless.</h2>
                    <p className="mt-4 max-w-xl text-sm leading-7 text-white/80 sm:mt-5 sm:text-base sm:leading-8">Corporate hampers, festive gifting, and event giveaways — share your brief and our team will curate options, pricing, and delivery timelines.</p>
                    <Button as={Link} to="/bulk-orders" className="mt-7 w-full bg-accent text-ink hover:bg-white sm:mt-8 sm:w-auto">Request Bulk Order <Sparkles size={16} /></Button>
                  </div>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    {['Share Brief', 'Get Quote', 'Approve', 'Delivered'].map((step, i) => (
                      <motion.div key={step} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1, duration: 0.45 }} whileHover={{ y: -4, borderColor: 'rgba(212,175,55,0.7)' }} className="rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-sm transition sm:p-5">
                        <p className="text-[11px] uppercase tracking-[0.18em] text-accent sm:text-xs sm:tracking-[0.2em]">Step {i + 1}</p>
                        <p className="mt-2 font-heading text-xl sm:mt-3 sm:text-2xl">{step}</p>
                      </motion.div>
                    ))}
                  </div>
                </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="section-space overflow-hidden bg-surface/40">
        <div className="container-premium">
          <Reveal>
            <div className="mb-10 text-center sm:mb-12">
              <p className="eyebrow">Customer Stories</p>
              <h2 className="section-title">Trusted for life's special moments.</h2>
              <div className="mt-4 flex flex-col items-center justify-center gap-2 sm:flex-row sm:gap-3">
                <div className="flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2 shadow-card">
                  <svg width="20" height="20" viewBox="0 0 24 24" aria-label="Google" role="img"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                  <span className="text-sm font-medium text-ink">Google Reviews</span>
                  <span className="flex gap-0.5 text-[#FBBC05]">{[...Array(5)].map((_,i)=><Star key={i} size={14} className="fill-[#FBBC05]" />)}</span>
                  <span className="text-sm font-semibold text-ink">4.8</span>
                </div>
                <span className="text-sm text-muted">Based on 120+ happy customers</span>
              </div>
            </div>
          </Reveal>
        </div>
        <div className="group relative">
          <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-12 bg-gradient-to-r from-surface/95 to-transparent sm:w-24" />
          <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-12 bg-gradient-to-l from-surface/95 to-transparent sm:w-24" />
          <div className="flex w-max gap-5 animate-[reviews-marquee_38s_linear_infinite] group-hover:[animation-play-state:paused] motion-reduce:animate-none motion-reduce:flex-wrap motion-reduce:w-full motion-reduce:justify-center motion-reduce:px-4">
            {[...testimonials, ...testimonials].map((t, i) => (
              <article key={`${t.name}-${i}`} className="w-[min(320px,calc(100vw-2.5rem))] shrink-0 rounded-2xl border border-line bg-white p-5 shadow-card sm:w-[360px] sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ backgroundColor: t.color || '#D4AF37' }}>{t.avatar || t.name[0]}</div>
                    <div>
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">{t.name} <BadgeCheck size={15} className="text-[#4285F4]" /></p>
                      <p className="text-xs text-muted">{t.date || t.role}</p>
                    </div>
                  </div>
                   <svg width="18" height="18" viewBox="0 0 24 24" className="shrink-0" aria-label="Google" role="img"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
                </div>
                <div className="mt-4 flex gap-0.5 text-[#FBBC05]">{[...Array(5)].map((_, j) => <Star key={j} size={15} className={j < t.rating ? 'fill-[#FBBC05] text-[#FBBC05]' : 'fill-[#E0E0E0] text-[#E0E0E0]'} />)}</div>
                <p className="mt-3 text-sm leading-7 text-muted">{t.quote}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <InstagramGallery />

      <section className="pb-16 sm:pb-20 lg:pb-24">
        <div className="container-premium">
          <Reveal>
            <div className="relative overflow-hidden rounded-[2rem] border border-line bg-surface px-6 py-12 text-center sm:px-10">
              <div className="pointer-events-none absolute -left-16 -top-16 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-16 -right-16 h-40 w-40 rounded-full bg-accent/10 blur-3xl" />
              <p className="eyebrow">Newsletter</p>
              <h2 className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">Join the D-KartS gifting circle.</h2>
              <p className="mx-auto mt-4 max-w-2xl text-muted">Be the first to discover new arrivals, exclusive offers, and thoughtful gifting inspiration.</p>
              <form className="mx-auto mt-8 flex max-w-xl flex-col gap-3 sm:flex-row" onSubmit={subscribe}>
                <input type="email" required value={email} onChange={(e)=>setEmail(e.target.value)} placeholder="Enter your email address" className="w-full min-w-0 rounded-full border border-line bg-white px-5 py-3.5 text-sm outline-none transition focus:border-accent focus:ring-2 focus:ring-accent/20" />
                <Button type="submit" className="w-full sm:w-auto sm:shrink-0">Subscribe</Button>
              </form>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
