import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function CarouselControls({ onPrev, onNext, className = '' }) {
  const btn = "absolute top-1/2 z-50 grid h-11 w-11 -translate-y-1/2 place-items-center rounded-full border border-[#D6AD60]/35 bg-[#FFF9F3]/92 text-[#720D36] shadow-lg backdrop-blur transition hover:bg-[#720D36] hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD60]";
  return (
    <div className={className}>
      <button type="button" aria-label="Previous slide" onClick={onPrev} className={`${btn} left-2 sm:left-4 lg:left-8`}><ChevronLeft size={20} /></button>
      <button type="button" aria-label="Next slide" onClick={onNext} className={`${btn} right-2 sm:right-4 lg:right-8`}><ChevronRight size={20} /></button>
    </div>
  );
}
