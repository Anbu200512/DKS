import { useEffect, useState } from 'react';
import { Mail, MapPin, Package, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import logo from '../../assets/logo.png';
import { handleImgError } from '../../utils/image';
import { businessAddress } from '../../data/siteData';

function SocialIcon({ label, children, href = '#' }) {
  return (
    <a href={href} aria-label={label} target={href.startsWith('http') ? '_blank' : undefined} rel={href.startsWith('http') ? 'noreferrer' : undefined} className="grid h-10 w-10 place-items-center rounded-full border border-white/15 bg-white/5 text-white/75 shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-accent hover:bg-accent hover:text-ink">
      {children}
    </a>
  );
}

function FooterLink({ to, children }) {
  return <li><Link to={to} className="group inline-flex items-center gap-2 text-sm text-white/70 transition duration-300 hover:text-white"><span className="h-px w-0 bg-accent transition-all duration-300 group-hover:w-3" />{children}</Link></li>;
}

export default function Footer() {
  const [categories, setCategories] = useState([]);
  useEffect(() => { api.get('/categories?type=product').then(r => setCategories(r.data?.data?.items || [])).catch(() => {}); }, []);

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-[#111111] text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(212,175,55,0.16),transparent_28%),radial-gradient(circle_at_bottom_left,rgba(212,175,55,0.08),transparent_24%)]" />
      <div className="container-premium relative py-12 sm:py-14 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[1.15fr_.75fr_.75fr_1.35fr] lg:gap-12">
          <div>
            <Link to="/" className="inline-flex items-center">
              <img src={logo} alt="D-KartS" className="h-14 w-auto object-contain sm:h-16" onError={handleImgError} />
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-7 text-white/65">A premium gifting destination curating thoughtful presents, elegant packaging, and memorable experiences for every celebration.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <SocialIcon label="Instagram" href="https://www.instagram.com/dks.enterprise?gwpx=Z3U4MmZhZHl3andt"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1"/></svg></SocialIcon>
              <SocialIcon label="Facebook" href="https://www.facebook.com/"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/></svg></SocialIcon>
              <SocialIcon label="YouTube" href="https://www.youtube.com/"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/><polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/></svg></SocialIcon>
            </div>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Explore</p>
            <ul className="mt-5 space-y-3">
              {[['Shop All','/shop'],['Bestsellers','/shop?filter=bestsellers'],['Bulk Orders','/bulk-orders'],['About Us','/about'],['My Account','/account']].map(([item, href]) => <FooterLink key={item} to={href}>{item}</FooterLink>)}
            </ul>
          </div>

          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Categories</p>
            <ul className="mt-5 space-y-3">
              {(categories.length ? categories : [{ name: 'Birthday Gifts', slug: 'birthday-gifts' }, { name: 'Anniversary Gifts', slug: 'anniversary-gifts' }, { name: 'Personalized Gifts', slug: 'personalized-gifts' }, { name: 'Corporate Gifts', slug: 'corporate-gifts' }, { name: 'Wedding Gifts', slug: 'wedding-gifts' }]).slice(0, 6).map((c) => <FooterLink key={c.slug || c._id || c.name} to={`/shop?category=${encodeURIComponent(c.name)}`}>{c.name}</FooterLink>)}
            </ul>
          </div>

          <div className="rounded-[1.75rem] border border-white/10 bg-white/5 p-5 shadow-card backdrop-blur-sm sm:p-6">
            <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-accent">Contact</p>
            <ul className="mt-5 space-y-3 text-sm text-white/70">
              <li><a href={`https://maps.google.com/?q=${encodeURIComponent(businessAddress)}`} target="_blank" rel="noreferrer" className="group flex gap-3 transition hover:text-white"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-accent transition group-hover:bg-accent/15"><MapPin size={16} /></span><span>{businessAddress}</span></a></li>
              <li><a href="tel:+919876543210" className="group flex gap-3 transition hover:text-white"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-accent transition group-hover:bg-accent/15"><Phone size={16} /></span><span className="pt-1.5">+91 98765 43210</span></a></li>
              <li><a href="mailto:care@dkarts.com" className="group flex gap-3 transition hover:text-white"><span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10 text-accent transition group-hover:bg-accent/15"><Mail size={16} /></span><span className="pt-1.5">care@dkarts.com</span></a></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-4 border-t border-white/10 pt-6 pb-[calc(5.25rem+env(safe-area-inset-bottom))] text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between lg:pb-0">
          <p>Ac 2026 D-KartS. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <span className="inline-flex items-center gap-2"><Package size={14} className="text-accent" /> Crafted for thoughtful gifting</span>
            <span className="hidden h-3.5 w-px bg-white/15 sm:block" />
            <span>Chennai, India</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
