export default function AdminStat({ icon: Icon, label, value, tone = 'gold', change, compare, children, onClick }) {
  const tones = {
    gold: 'bg-[#FFF8DC] text-[#B8860B]',
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    amber: 'bg-amber-50 text-amber-600',
  };
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag onClick={onClick} className={`w-full rounded-xl border border-[#EEEEEE] bg-white p-5 text-left shadow-[0_1px_3px_rgba(0,0,0,0.04)] ${onClick ? 'transition hover:border-[#FFD700]/60 hover:shadow-sm' : ''}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#777777]">{label}</p>
          <p className="mt-2 text-2xl font-semibold tracking-tight text-[#222222]">{value ?? '-'}</p>
          {(change !== undefined || compare) && (
            <div className="mt-2 flex items-center gap-2 text-xs">
              {change !== undefined && <span className={`font-medium ${Number(change) >= 0 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>{Number(change) >= 0 ? '+' : ''}{Number(change).toFixed(1)}%</span>}
              {compare && <span className="text-[#777777]">{compare}</span>}
            </div>
          )}
        </div>
        {Icon && <div className={`shrink-0 rounded-lg p-2.5 ${tones[tone] || tones.gold}`}><Icon size={20} /></div>}
      </div>
      {children && <div className="mt-4">{children}</div>}
    </Tag>
  );
}
