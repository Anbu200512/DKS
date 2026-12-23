import { useState } from 'react';
import { ArrowRight, Building2, CalendarDays, CheckCircle2, Gift, PackageCheck, Sparkles, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from '../components/common/Button';
import WhatsAppIcon from '../components/common/WhatsAppIcon';
import api from '../services/api';
import bulkOrdersBg from '../images/hero_banner/bulkorder.png';

const giftTypes = ['Corporate Gifts', 'Festive Hampers', 'Personalized Gifts', 'Event Giveaways', 'Employee Welcome Kits', 'Other'];

const emptyForm = { name: '', company: '', email: '', whatsapp: '', quantity: '', giftType: 'Corporate Gifts', deliveryDate: '', message: '' };
const today = new Date().toLocaleDateString('en-CA');

function Field({ label, children, required }) {
  return (
    <label className="block text-sm">
      <span className="mb-2 block font-medium text-ink">{label}{required && <span className="text-red-500"> *</span>}</span>
      {children}
    </label>
  );
}

export default function BulkOrdersPage() {
  const [form, setForm] = useState(emptyForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (key) => (e) => { setSubmitted(false); setForm((f) => ({ ...f, [key]: e.target.value })); };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/bulk-orders', { ...form, quantity: Number(form.quantity), source: 'Bulk Orders Page' });
      setForm(emptyForm);
      setSubmitted(true);
      toast.success('Bulk order inquiry submitted');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit inquiry');
    } finally {
      setSubmitting(false);
    }
  };

  const inputCls = 'w-full rounded-xl border border-line bg-[#fffdfa] px-4 py-3 text-sm text-ink outline-none transition placeholder:text-muted/70 hover:border-accent/40 focus:border-accent focus:bg-white focus:ring-4 focus:ring-accent/10';

  return (
    <section className="relative overflow-hidden bg-[#fbf7ef] pb-12 pt-0 sm:pb-16 lg:pb-20">
      <div className="pointer-events-none absolute -right-32 -top-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -left-24 h-96 w-96 rounded-full bg-[#790D36]/[0.06] blur-3xl" />
      <div className="container-premium relative">
        <div className="relative left-1/2 mb-10 w-screen -translate-x-1/2 overflow-hidden bg-[#790D36] px-5 py-9 text-left text-white sm:mb-12 sm:px-10 sm:py-12">
          <img src={bulkOrdersBg} alt="" className="absolute inset-0 h-full w-full object-cover" />
          <div className="absolute inset-0 bg-[linear-gradient(105deg,rgba(39,5,19,0.72)_0%,rgba(89,8,38,0.52)_48%,rgba(50,14,29,0.68)_100%)] lg:hidden" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_78%_20%,rgba(214,173,88,0.18),transparent_38%)] lg:hidden" />
          <div className="absolute inset-x-5 inset-y-3 rounded-[1.5rem] border border-[#D6AD58]/20 sm:inset-x-8 sm:inset-y-4 sm:rounded-[2rem]" />
          <div className="absolute -right-20 -top-24 h-64 w-64 rounded-full border border-[#D6AD58]/20 sm:-right-12 sm:-top-36 sm:h-96 sm:w-96" />
          <div className="absolute -bottom-32 -left-20 h-64 w-64 rounded-full border border-white/10 sm:-bottom-40 sm:-left-12 sm:h-96 sm:w-96" />
          <div className="relative mx-auto max-w-6xl">
            <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#E6C57B]">Bulk &amp; Corporate Gifting</p>
            <h1 className="mt-3 max-w-xl font-heading text-4xl font-semibold leading-tight sm:text-5xl lg:text-6xl">Gifting at scale, <span className="text-[#E6C57B]">made personal.</span></h1>
            <p className="mt-5 max-w-lg text-sm leading-7 text-white/80 sm:text-base sm:leading-8">Thoughtful gifts for teams, clients, and celebrations - curated to your brief and delivered with care.</p>
            <div className="mt-6 flex flex-wrap items-center justify-start gap-2">
              {['25+ gifts', 'Personalized options', 'Pan-India delivery'].map((item) => <span key={item} className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-sm"><CheckCircle2 size={14} className="text-[#E6C57B]" />{item}</span>)}
            </div>
            </div>
          </div>
        </div>

        <div className="mx-auto grid max-w-6xl items-stretch gap-6 lg:grid-cols-[0.82fr_1.18fr] lg:gap-8">
          <aside className="order-2 flex h-full flex-col rounded-[1.75rem] bg-[linear-gradient(145deg,#3B091D_0%,#790D36_62%,#4B0A25_100%)] p-6 text-white shadow-[0_24px_60px_rgba(64,8,32,0.16)] sm:p-8 lg:order-1">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#E6C57B]/35 bg-white/[0.08] text-[#E6C57B]"><Gift size={23} /></span>
            <h2 className="mt-6 font-heading text-3xl font-semibold">A smoother way to gift in bulk.</h2>
            <p className="mt-3 text-sm leading-6 text-white/75">Share a few details and our team will help shape a gifting experience that feels right for your people and your budget.</p>

            <div className="mt-6 flex flex-1 flex-col justify-between gap-3">
              {[
                { icon: Sparkles, title: 'Curated for your brief', text: 'Gift selections tailored to your occasion and budget.' },
                { icon: PackageCheck, title: 'Personal touches', text: 'Branding, notes, and packaging that make it yours.' },
                { icon: Truck, title: 'Coordinated delivery', text: 'Reliable delivery planning for multiple recipients.' },
              ].map((benefit) => {
                const Icon = benefit.icon;
                return <div key={benefit.title} className="flex gap-3"><span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-[#E6C57B]"><Icon size={17} /></span><div><p className="text-sm font-semibold leading-5">{benefit.title}</p><p className="mt-0.5 text-xs leading-4 text-white/65">{benefit.text}</p></div></div>;
              })}
            </div>

            <div className="mt-6 rounded-2xl border border-white/15 bg-white/[0.06] p-4">
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#E6C57B]">How it works</p>
              <div className="mt-3 grid grid-cols-3 gap-2 text-xs leading-4 text-white/75">
                <div><span className="mb-1 block font-semibold text-white">01</span>Share your brief</div>
                <div><span className="mb-1 block font-semibold text-white">02</span>Review gift options</div>
                <div><span className="mb-1 block font-semibold text-white">03</span>Plan delivery</div>
              </div>
            </div>

            <div className="mt-8 flex items-center gap-2 border-t border-white/15 pt-5 text-xs text-white/70"><CheckCircle2 size={16} className="shrink-0 text-[#E6C57B]" /> Minimum order starts at 25 units</div>
            <div className="mt-4 flex items-center gap-2 text-xs text-white/70"><Building2 size={16} className="shrink-0 text-[#E6C57B]" /> Corporate, festive, and event gifting</div>
          </aside>

          <div className="order-1 h-full overflow-hidden rounded-[1.75rem] border border-[#D6AD58]/30 bg-white shadow-[0_24px_60px_rgba(23,20,17,0.09)] lg:order-2">
            <div className="h-1.5 bg-gradient-to-r from-[#790D36] via-[#D6AD58] to-[#790D36]" />
            <div className="p-5 sm:p-8 lg:p-9">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Let's plan your order</p>
                  <h2 className="mt-2 font-heading text-2xl font-semibold text-ink sm:text-3xl">Tell us what you have in mind.</h2>
                </div>
                <p className="text-xs text-muted"><span className="text-red-500">*</span> Required fields</p>
              </div>
              {submitted && <div role="status" className="mt-5 flex gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm leading-6 text-emerald-800"><CheckCircle2 className="mt-0.5 shrink-0" size={18} />Thank you! Your inquiry has been submitted. Our team will contact you within one business day.</div>}
              <form onSubmit={handleSubmit} className="mt-7 grid gap-x-4 gap-y-5 sm:grid-cols-2">
                <Field label="Full name" required><input required autoComplete="name" value={form.name} onChange={update('name')} placeholder="Your name" className={inputCls} /></Field>
                <Field label="Company / Organisation"><input autoComplete="organization" value={form.company} onChange={update('company')} placeholder="Company name" className={inputCls} /></Field>
                <Field label="Work email" required><input required type="email" autoComplete="email" value={form.email} onChange={update('email')} placeholder="you@company.com" className={inputCls} /></Field>
                <Field label="WhatsApp number" required><div className="relative"><WhatsAppIcon className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2" /><input required type="tel" autoComplete="tel" value={form.whatsapp} onChange={update('whatsapp')} placeholder="+91 98765 43210" className={`${inputCls} pl-11`} /></div></Field>
                <Field label="Quantity (minimum 25)" required><input required type="number" min="25" step="1" value={form.quantity} onChange={update('quantity')} placeholder="e.g. 50" className={inputCls} /></Field>
                <Field label="Gifting need">
                  <select value={form.giftType} onChange={update('giftType')} className={inputCls}>
                    {giftTypes.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </Field>
                  <Field label="Required by"><div className="relative"><CalendarDays className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" /><input type="date" min={today} value={form.deliveryDate} onChange={update('deliveryDate')} className={`${inputCls} pl-10`} /></div></Field>
                <div className="hidden sm:block" />
                <div className="sm:col-span-2">
                  <Field label="Anything else we should know?"><textarea rows={4} value={form.message} onChange={update('message')} placeholder="Budget per gift, branding, delivery locations, or special requests..." className={`${inputCls} min-h-28 resize-y`} /></Field>
                </div>
                <div className="sm:col-span-2">
                  <Button type="submit" disabled={submitting} className="w-full !bg-ink !text-white hover:!bg-accent hover:!text-ink">{submitting ? 'Sending your inquiry...' : 'Send Bulk Inquiry'} <ArrowRight size={16} /></Button>
                  <p className="mt-3 text-center text-xs text-muted">Our gifting team will get back to you within one business day.</p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
