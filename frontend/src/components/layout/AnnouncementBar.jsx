import { useEffect, useState } from 'react';
import { Gift, Sparkles, Truck } from 'lucide-react';

const messages = [
  { icon: Sparkles, text: 'Make Every Moment Special - Shop Thoughtful Gifts' },
  { icon: Truck, text: 'Free Delivery on Orders Above ₹999' },
  { icon: Gift, text: 'Personalised Gifts, Made With Love' },
  { icon: Sparkles, text: 'Exclusive Offers - Discover Something Special' },
];

export default function AnnouncementBar() {
  const [reduceMotion, setReduceMotion] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduceMotion(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (!reduceMotion) return undefined;
    const id = setInterval(() => setIndex((i) => (i + 1) % messages.length), 4000);
    return () => clearInterval(id);
  }, [reduceMotion]);

  if (reduceMotion) {
    const msg = messages[index];
    const Icon = msg.icon;
    return (
      <div className="relative overflow-hidden border-b border-accent/20 bg-[#171717] text-white">
        <div className="container-premium flex min-h-[42px] items-center justify-center py-2.5 text-center">
          <p className="inline-flex items-center justify-center gap-2 text-[11px] font-medium tracking-[0.04em] text-white/90 sm:text-[13px]">
            <span className="grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-accent ring-1 ring-accent/30"><Icon size={12} /></span>
            <span>{msg.text}</span>
          </p>
        </div>
      </div>
    );
  }

  const items = [...messages, ...messages];
  return (
    <div className="relative overflow-hidden border-b border-accent/20 bg-[#171717] text-white">
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-[#171717] to-transparent sm:w-16" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-[#171717] to-transparent sm:w-16" />
      <div className="flex min-h-[42px] items-center">
        <div className="flex w-max animate-[ticker-scroll_28s_linear_infinite] items-center gap-8 whitespace-nowrap py-2.5 hover:[animation-play-state:paused]">
          {items.map((msg, i) => {
            const Icon = msg.icon;
            return (
              <span key={`${msg.text}-${i}`} className="inline-flex items-center gap-2 px-2 text-[11px] font-medium tracking-[0.04em] text-white/90 sm:text-[13px]" aria-hidden={i >= messages.length}>
                <span className="grid h-5 w-5 place-items-center rounded-full bg-accent/15 text-accent ring-1 ring-accent/30"><Icon size={12} /></span>
                <span>{msg.text}</span>
                <span className="ml-6 text-accent/50">•</span>
              </span>
            );
          })}
        </div>
      </div>
      <style>{`@keyframes ticker-scroll{from{transform:translateX(0)}to{transform:translateX(-50%)}}`}</style>
    </div>
  );
}
