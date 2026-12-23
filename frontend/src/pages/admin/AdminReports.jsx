import { useEffect, useState } from 'react';
import { BarChart3, TrendingUp, Package } from 'lucide-react';
import api from '../../services/api';
import { formatINR } from '../../utils/format';
import AdminPage from '../../components/admin/AdminPage';

export default function AdminReports() {
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/admin/analytics').then((r) => setData(r.data.data)).catch(() => {}); }, []);
  const maxCat = Math.max(...(data?.salesByCategory || []).map((c) => c.revenue || 0), 1);

  return (
    <AdminPage title="Reports" subtitle="Sales and performance analytics.">
      <div className="grid gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2"><TrendingUp size={18} className="text-accent" /><p className="font-heading text-2xl text-ink">Monthly Revenue</p></div>
          <div className="space-y-2">
            {(data?.byMonth || []).map((m) => (
              <div key={`${m._id.y}-${m._id.m}`} className="flex items-center justify-between border-b border-line/60 py-2 text-sm last:border-0">
                <span className="text-muted">{String(m._id.m).padStart(2, '0')}/{m._id.y}</span>
                <span className="font-medium text-ink">{formatINR(m.revenue)} <span className="text-muted font-normal">({m.orders} orders)</span></span>
              </div>
            ))}
            {!data?.byMonth?.length && <p className="text-sm text-muted">No data yet.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-card">
          <div className="mb-4 flex items-center gap-2"><Package size={18} className="text-accent" /><p className="font-heading text-2xl text-ink">Top Products</p></div>
          <div className="space-y-2">
            {(data?.topProducts || []).map((p) => (
              <div key={p._id} className="flex items-center justify-between border-b border-line/60 py-2 text-sm last:border-0">
                <span className="truncate pr-3 text-muted">{p._id}</span>
                <span className="shrink-0 font-medium text-ink">{p.qty} sold · {formatINR(p.revenue)}</span>
              </div>
            ))}
            {!data?.topProducts?.length && <p className="text-sm text-muted">No data yet.</p>}
          </div>
        </div>

        <div className="rounded-2xl border border-line bg-white p-5 shadow-card xl:col-span-2">
          <div className="mb-4 flex items-center gap-2"><BarChart3 size={18} className="text-accent" /><p className="font-heading text-2xl text-ink">Sales by Category</p></div>
          <div className="space-y-3">
            {(data?.salesByCategory || []).map((c) => (
              <div key={c._id}>
                <div className="mb-1 flex justify-between text-sm"><span className="text-muted">{c._id}</span><span className="font-medium text-ink">{formatINR(c.revenue)}</span></div>
                <div className="h-2 rounded-full bg-surface"><div className="h-2 rounded-full bg-accent/80" style={{ width: `${Math.max(4, (c.revenue / maxCat) * 100)}%` }} /></div>
              </div>
            ))}
            {!data?.salesByCategory?.length && <p className="text-sm text-muted">No data yet.</p>}
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
