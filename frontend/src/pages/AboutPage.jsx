import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { animate, motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight, ChevronDown, Gift, Heart, MapPin, Package, ShieldCheck, Sparkles, Star, Truck } from 'lucide-react';
import Button from '../components/common/Button';
import { handleImgError } from '../utils/image';
import aboutHeroBg from '../images/about/about_hero_bg.png';
import ourStoryImage from '../images/about/Our_Story.png';
import { businessAddress } from '../data/siteData';

const ease = [0.22, 1, 0.36, 1];
const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: (i = 0) => ({ opacity: 1, y: 0, transition: { duration: 0.7, delay: i * 0.1, ease } }),
};

function Reveal({ children, className = '', delay = 0 }) {
  return (
    <motion.div className={className} variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }} custom={delay}>
      {children}
    </motion.div>
  );
}

const values = [
  { icon: Heart, title: 'Thoughtful Curation', text: 'Every gift is selected for meaning, beauty, and the emotion it carries long after the moment.' },
  { icon: Sparkles, title: 'Personal Touch', text: 'Custom details and refined finishing transform a beautiful gift into something unmistakably theirs.' },
  { icon: Package, title: 'Premium Presentation', text: 'Elegant packaging and careful handling create an unboxing experience worth remembering.' },
  { icon: ShieldCheck, title: 'Trusted Quality', text: 'We work with dependable makers and inspect every piece before it reaches your hands.' },
];

function AnimatedStatValue({ value }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const match = String(value).match(/^([\d.]+)(.*)$/);
  const target = match ? parseFloat(match[1]) : 0;
  const suffix = match ? match[2] : '';
  const decimals = String(match?.[1] || '').includes('.') ? String(match[1]).split('.')[1].length : 0;
  const motionVal = useMotionValue(0);
  const rounded = useTransform(motionVal, (v) => (decimals ? v.toFixed(decimals) : String(Math.round(v))));
  const [display, setDisplay] = useState(decimals ? (0).toFixed(decimals) : '0');

  useEffect(() => {
    if (!inView) return;
    const controls = animate(motionVal, target, { duration: 1.8, ease: 'easeOut' });
    const unsub = rounded.on('change', (v) => setDisplay(v));
    return () => { controls.stop(); unsub(); };
  }, [inView, motionVal, rounded, target]);

  return <span ref={ref}>{display}{suffix}</span>;
}

const stats = [
  { icon: Gift, value: '10k+', label: 'Gifts Delivered' },
  { icon: Star, value: '4.8/5', label: 'Customer Rating' },
  { icon: Truck, value: '48hr', label: 'Fast Dispatch' },
  { icon: ShieldCheck, value: '100%', label: 'Secure Checkout' },
];

const promise = [
  { icon: Gift, text: 'Curated collections designed for every occasion and recipient.' },
  { icon: Package, text: 'Signature packaging that makes every unboxing feel special.' },
  { icon: Truck, text: 'Reliable, careful delivery you can count on for important moments.' },
  { icon: ShieldCheck, text: 'Secure shopping with responsive, human customer support.' },
];

const faqs = [
  { question: 'What can I find at D-KartS?', answer: 'Explore curated gifts for different occasions and recipients, including personalized gifts, hampers, and corporate gifting options.' },
  { question: 'How do I personalize a gift?', answer: 'Choose a product marked for personalization and add your greeting message if available. After ordering, our team may ask you to share personalization details and reference photos through WhatsApp.' },
  { question: 'Can I place a bulk or corporate gift order?', answer: 'Yes. Submit the Bulk Orders inquiry with your quantity, gifting needs, and delivery details. Bulk orders start at 25 units.' },
  { question: 'Where can I track my order?', answer: 'Sign in to your account and open Your Orders to view order status and available tracking details.' },
  { question: 'Where does D-KartS deliver?', answer: 'D-KartS offers pan-India delivery. Delivery availability and timing can vary by product and destination.' },
];

export default function AboutPage() {
  return (
    <div className="bg-white">
      <section className="relative overflow-hidden bg-[#790D36] text-white">
        <div className="absolute inset-0">
          <img src={aboutHeroBg} alt="" className="h-full w-full object-cover object-center opacity-95" onError={handleImgError} />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(39,5,19,0.16)_0%,rgba(89,8,38,0.06)_48%,rgba(50,14,29,0.16)_100%)]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_20%,rgba(214,173,88,0.26),transparent_38%)]" />
          <div className="absolute inset-x-5 inset-y-3 rounded-[1.5rem] border border-[#D6AD58]/15 sm:inset-x-8 sm:inset-y-4 sm:rounded-[2rem]" />
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#D6AD58]/20 sm:-right-12 sm:-top-36 sm:h-96 sm:w-96" />
          <div className="absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-white/10 sm:-bottom-40 sm:-left-12 sm:h-96 sm:w-96" />
        </div>
        <div className="container-premium relative flex min-h-[14vh] items-center justify-center py-5 text-center sm:py-6">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, ease }} className="max-w-4xl">
            <p className="eyebrow !text-[#E6C57B]">About D-KartS</p>
            <h1 className="mt-5 font-heading text-4xl font-semibold leading-[1.05] [text-shadow:0_5px_28px_rgba(0,0,0,0.3)] sm:text-6xl lg:text-7xl">
              Gifting, crafted with <span className="text-[#E6C57B]">grace</span>.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-sm leading-7 text-white/85 sm:mt-7 sm:text-lg sm:leading-8">
              D-KartS is a premium gifting destination where thoughtful curation, elegant presentation, and heartfelt detail come together for life's most meaningful moments.
            </p>
            <div className="mt-8 flex flex-col justify-center gap-3 sm:mt-10 sm:flex-row sm:flex-wrap sm:gap-4">
              <Button as={Link} to="/shop" className="w-full !bg-[#D6AD58] !text-[#30201C] hover:!bg-white sm:w-auto">Explore Collection <ArrowRight size={16} /></Button>
              <Button as={Link} to="/bulk-orders" variant="secondary" className="w-full border-[#E6C57B]/60 bg-white/5 text-white hover:bg-white hover:text-[#30201C] sm:w-auto">Request Bulk Order</Button>
            </div>
          </motion.div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-premium grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <Reveal>
            <div className="relative">
              <div className="absolute -left-5 -top-5 h-28 w-28 rounded-full border border-accent/30" />
              <div className="absolute -bottom-6 -left-6 hidden h-32 w-32 rounded-[2rem] bg-accent/10 sm:block" />
              <img src={ourStoryImage} alt="Premium gifting details" className="relative h-[400px] w-full rounded-[2rem] object-cover shadow-[0_25px_60px_rgba(23,20,17,0.16)] sm:h-[500px]" onError={handleImgError} />
              <div className="relative mt-4 rounded-2xl border border-accent/20 bg-ink px-5 py-5 text-white shadow-soft sm:absolute sm:-bottom-6 sm:right-8 sm:mt-0 sm:px-7">
                <p className="text-xs uppercase tracking-[0.24em] text-accent">Our Philosophy</p>
                <p className="mt-2 font-heading text-xl sm:text-2xl">Every detail matters.</p>
              </div>
            </div>
          </Reveal>
          <Reveal delay={1}>
            <p className="eyebrow">Our Story</p>
            <h2 className="mt-3 font-heading text-4xl font-semibold leading-tight text-ink sm:text-5xl">Gifting, made <span className="text-accent">meaningful</span>.</h2>
            <p className="mt-6 text-base leading-8 text-muted sm:text-lg">
              We believe the finest gifts are more than beautiful objects. They are expressions of care, connection, and intention. D-KartS brings together curated collections, personalization, and reliable service so every gesture feels effortless and extraordinary.
            </p>
            <p className="mt-5 border-l-2 border-accent/40 pl-4 text-base leading-8 text-muted">
              From intimate celebrations to grand milestones, we obsess over quality, presentation, and the feeling a gift creates the moment it is opened.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {['Curated with intention', 'Delivered with care', 'Crafted to be remembered', 'Support you can trust'].map((item) => (
                <div key={item} className="flex items-center gap-3 rounded-xl border border-line bg-white px-4 py-4 shadow-card transition hover:border-accent/30 hover:shadow-soft">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-accent/15 text-accent"><Sparkles size={14} /></span>
                  <span className="text-sm font-medium text-ink">{item}</span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="relative z-10 mt-8 sm:mt-12">
        <div className="container-premium">
          <div className="relative overflow-hidden rounded-[2rem] border border-[#D6AD58]/50 bg-[linear-gradient(125deg,#3B091D_0%,#790D36_52%,#4B0A25_100%)] p-3 shadow-[0_24px_70px_rgba(64,8,32,0.22)] sm:p-5 lg:p-6">
            <div className="pointer-events-none absolute -right-16 -top-28 h-64 w-64 rounded-full border border-[#E6C57B]/20" />
            <div className="pointer-events-none absolute -bottom-32 left-[24%] h-64 w-64 rounded-full bg-[#D6AD58]/[0.07] blur-3xl" />
            <div className="relative mb-1 flex items-center justify-center gap-3 pb-2 pt-2 sm:mb-2 sm:pb-3">
              <span className="h-px w-8 bg-[#D6AD58]/70" /><p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#E6C57B] sm:text-[10px]">The D-KartS Promise</p><span className="h-px w-8 bg-[#D6AD58]/70" />
            </div>
            <div className="relative grid grid-cols-2 lg:grid-cols-4">
              {stats.map((s, i) => { const Icon = s.icon; return (
                <Reveal key={s.label} delay={i * 0.08} className={`relative ${i % 2 === 0 ? 'border-r border-[#E6C57B]/20' : ''} ${i < 2 ? 'border-b border-[#E6C57B]/20 lg:border-b-0' : ''} ${i === 2 || i === 1 ? 'lg:border-r' : ''} ${i === 3 ? 'border-r-0' : ''}`}>
                  <motion.div whileHover={{ y: -4 }} transition={{ type: 'spring', stiffness: 260, damping: 20 }} className="group rounded-2xl px-2 py-5 text-center sm:px-4 sm:py-7 lg:px-5">
                    <motion.div initial={{ scale: 0.75, opacity: 0 }} whileInView={{ scale: 1, opacity: 1 }} viewport={{ once: true, amount: 0.6 }} transition={{ duration: 0.45, delay: i * 0.08, ease }} className="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full border border-[#E6C57B]/40 bg-white/[0.06] text-[#E6C57B] shadow-[0_0_24px_rgba(214,173,88,0.12)] transition group-hover:bg-[#D6AD58] group-hover:text-[#3B091D] sm:mb-4 sm:h-12 sm:w-12"><Icon size={19} strokeWidth={1.6} /></motion.div>
                    <p className="font-heading text-3xl font-semibold leading-none tracking-[-0.03em] text-[#F2DDAA] sm:text-4xl lg:text-[2.65rem]"><AnimatedStatValue value={s.value} /></p>
                    <p className="mx-auto mt-2 max-w-[150px] text-[9px] font-medium uppercase leading-4 tracking-[0.14em] text-white/75 sm:mt-3 sm:text-[10px] sm:tracking-[0.19em]">{s.label}</p>
                    <span className="mx-auto mt-3 block h-px w-6 bg-[#D6AD58]/50 transition-all duration-500 group-hover:w-12 group-hover:bg-[#E6C57B] sm:mt-4" />
                  </motion.div>
                </Reveal>
              ); })}
            </div>
          </div>
        </div>
      </section>

      <section className="section-space relative overflow-hidden bg-[#fbf7ef] text-ink">
        <div className="pointer-events-none absolute -right-24 top-0 h-80 w-80 rounded-full bg-accent/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#790D36]/[0.06] blur-3xl" />
        <div className="container-premium relative grid gap-12 lg:grid-cols-[.95fr_1.05fr] lg:items-center">
          <Reveal>
            <p className="eyebrow">Our Promise</p>
            <h2 className="mt-3 font-heading text-4xl font-semibold sm:text-5xl">Premium gifts, delivered with <span className="text-accent">heart.</span></h2>
            <p className="mt-6 max-w-xl text-base leading-8 text-muted">
              Luxury is not just how a gift looks - it is how it makes someone feel. Our promise is to deliver that feeling with consistency, care, and elegance.
            </p>
            <Button as={Link} to="/shop" className="mt-8 w-full bg-ink text-white hover:bg-accent hover:text-ink sm:w-auto">Shop the Collection</Button>
          </Reveal>
          <div className="grid gap-4 sm:grid-cols-2">
            {promise.map((item, i) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.text} delay={i * 0.6}>
                  <motion.div whileHover={{ y: -6, borderColor: 'rgba(212,175,55,0.55)' }} className="h-full rounded-2xl border border-accent/20 bg-white/80 p-6 shadow-[0_12px_35px_rgba(64,8,32,0.07)] transition duration-300">
                    <div className="inline-flex rounded-xl bg-accent/15 p-3 text-accent"><Icon size={20} /></div>
                    <p className="mt-4 text-sm leading-7 text-muted sm:text-base">{item.text}</p>
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-space">
        <div className="container-premium">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">FAQs</p>
            <h2 className="mt-3 font-heading text-4xl font-semibold text-ink sm:text-5xl">A few helpful answers.</h2>
            <p className="mt-4 text-sm leading-7 text-muted sm:text-base">Quick details about shopping, personalization, and gifting with D-KartS.</p>
          </Reveal>
          <div className="mx-auto mt-9 max-w-3xl space-y-3">
            {faqs.map((faq) => (
              <details key={faq.question} className="group rounded-2xl border border-line bg-white px-5 py-4 shadow-card open:border-accent/35 sm:px-6">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium text-ink [&::-webkit-details-marker]:hidden">
                  {faq.question}
                  <ChevronDown size={18} className="shrink-0 text-accent transition-transform group-open:rotate-180" />
                </summary>
                <p className="mt-3 pr-7 text-sm leading-6 text-muted">{faq.answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-space bg-surface/30">
        <div className="container-premium">
          <Reveal className="mx-auto max-w-2xl text-center">
            <p className="eyebrow">Our Values</p>
            <h2 className="mt-3 font-heading text-4xl font-semibold text-ink sm:text-5xl">The art behind every gift.</h2>
            <p className="mt-5 text-base leading-8 text-muted">The principles that shape every collection we curate and every order we deliver.</p>
          </Reveal>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            {values.map((v, i) => {
              const Icon = v.icon;
              return (
                <Reveal key={v.title} delay={i * 0.6}>
                  <motion.div whileHover={{ y: -8 }} transition={{ type: 'spring', stiffness: 260, damping: 22 }} className="group h-full rounded-[1.75rem] border border-line bg-white p-7 shadow-card transition duration-300 hover:border-accent/30 hover:shadow-soft">
                    <div className="inline-flex rounded-2xl bg-accent/10 p-3.5 text-accent transition duration-300 group-hover:bg-accent group-hover:text-ink">
                      <Icon size={22} />
                    </div>
                    <h3 className="mt-6 font-heading text-2xl text-ink">{v.title}</h3>
                    <p className="mt-3 text-sm leading-7 text-muted">{v.text}</p>
                    <div className="mt-6 h-px w-12 bg-accent/40 transition-all duration-500 group-hover:w-20 group-hover:bg-accent" />
                  </motion.div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section-space bg-[#fbf7ef]">
        <div className="container-premium grid gap-6 md:grid-cols-[0.8fr_1.2fr] md:items-center">
          <div>
            <p className="eyebrow">Find Us</p>
            <h2 className="mt-3 font-heading text-3xl font-semibold text-ink sm:text-4xl">Visit D-KartS.</h2>
            <p className="mt-3 max-w-md text-sm leading-7 text-muted">We're based in Chennai, Tamil Nadu. View our location and get directions.</p>
          </div>
          <a href={`https://maps.google.com/?q=${encodeURIComponent(businessAddress)}`} target="_blank" rel="noreferrer" className="group flex items-start gap-4 rounded-2xl border border-accent/25 bg-white p-5 shadow-card transition hover:border-accent/50 hover:shadow-soft sm:p-6">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent"><MapPin size={22} /></span>
            <span><span className="block text-xs font-semibold uppercase tracking-[0.18em] text-accent">D-KartS Address</span><span className="mt-2 block text-sm leading-6 text-ink sm:text-base">{businessAddress}</span><span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-accent">Get directions <ArrowRight size={15} className="transition group-hover:translate-x-1" /></span></span>
          </a>
        </div>
      </section>

      <section className="section-space">
        <div className="container-premium">
          <Reveal>
            <div className="relative mx-auto max-w-5xl overflow-hidden rounded-[2rem] border border-[#D6AD58]/45 bg-[linear-gradient(120deg,#3B091D_0%,#790D36_54%,#4B0A25_100%)] px-6 py-10 text-center text-white shadow-[0_24px_70px_rgba(64,8,32,0.18)] sm:px-10 sm:py-14">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(230,197,123,0.24),transparent_55%)]" />
              <div className="absolute -left-20 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-[#E6C57B]/20" />
              <div className="absolute -right-20 top-1/2 h-56 w-56 -translate-y-1/2 rounded-full border border-[#E6C57B]/20" />
              <div className="absolute left-1/2 top-0 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-[#E6C57B]/70 to-transparent" />
              <div className="relative mx-auto max-w-3xl">
                <p className="inline-flex items-center gap-2 rounded-full border border-[#E6C57B]/30 bg-white/[0.07] px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#E6C57B] sm:text-xs">
                  <Sparkles size={14} /> Ready to Gift
                </p>
                <h2 className="mt-4 font-heading text-3xl font-semibold leading-tight sm:text-4xl lg:text-5xl">Make their moment <span className="text-[#E6C57B]">unforgettable.</span></h2>
                <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-white/80 sm:text-base sm:leading-7">Discover thoughtfully curated gifts that leave a lasting impression, or create a seamless gifting experience for your team, clients, and celebrations with our Bulk Orders team.</p>
                <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row sm:flex-wrap sm:gap-4">
                  <Button as={Link} to="/shop" className="w-full !bg-[#E6C57B] !text-[#30201C] hover:!bg-white sm:w-auto">Explore the Collection <ArrowRight size={16} /></Button>
                  <Button as={Link} to="/bulk-orders" variant="secondary" className="w-full border-[#E6C57B]/50 bg-white/[0.06] text-white hover:bg-white hover:text-ink sm:w-auto">Plan Your Bulk Gifting</Button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
