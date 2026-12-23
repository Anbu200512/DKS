export default function CarouselPagination({ items, activeIndex, onSelect }) {
  return (
    <div className="mt-6 flex items-center justify-center gap-1 sm:mt-8">
      {items.map((item, i) => {
        const active = i === activeIndex;
        return (
          <button
            key={item.slug}
            type="button"
            aria-label={`Go to ${item.name}`}
            aria-current={active ? 'true' : undefined}
            onClick={() => onSelect(i)}
            className="grid h-11 w-11 place-items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D6AD60] focus-visible:ring-offset-2"
          >
            <span className={`h-2.5 rounded-full transition-all duration-300 ${active ? 'w-8 bg-[#720D36] shadow-[0_0_0_4px_rgba(214,173,96,0.18)]' : 'w-2.5 bg-[#D6AD60]/45 hover:bg-[#720D36]/55'}`} />
          </button>
        );
      })}
    </div>
  );
}
