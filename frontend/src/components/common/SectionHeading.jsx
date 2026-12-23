export default function SectionHeading({ eyebrow, title, copy, align = 'left', actions, className = '' }) {
  const alignClass = align === 'center' ? 'text-center mx-auto' : '';
  return (
    <div className={`mb-8 flex flex-col gap-4 sm:mb-12 sm:gap-6 ${align === 'center' ? 'items-center' : 'lg:flex-row lg:items-end lg:justify-between'} ${className}`}>
      <div className={`min-w-0 w-full ${alignClass}`}>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="section-title">{title}</h2>
        {copy && <p className={`section-copy ${align === 'center' ? 'mx-auto' : ''}`}>{copy}</p>}
      </div>
      {actions ? <div className={`w-full shrink-0 sm:w-auto ${align === 'center' ? 'flex justify-center' : ''}`}>{actions}</div> : null}
    </div>
  );
}
